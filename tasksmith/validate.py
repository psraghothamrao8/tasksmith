"""Stage 4: fast validation loop in the task's own Docker environment.

Checks, in order (any failure goes back to the model as a repair prompt):
  1. feature tests are collected and every one FAILS on the untouched base
  2. the reference patch applies and every feature test PASSES, three runs in a row (flakiness)
  3. the full existing suite still passes with the patch (no regressions)
  4. mutation testing: small deliberate breakages of the patch must make feature tests fail
"""
from __future__ import annotations

import difflib
import json
import random
import re
import shutil
import subprocess
from pathlib import Path

from . import docker
from .profiles import RepoProfile
from .results import parse_pytest_ra

MUTATION_OPS = [
    ("==", "!="), ("!=", "=="), (" < ", " >= "), (" > ", " <= "), (" <= ", " > "), (" >= ", " < "),
    (" and ", " or "), (" or ", " and "), ("True", "False"), ("False", "True"), (" not ", " "),
    (" is None", " is not None"), (" is not None", " is None"), (" in ", " not in "),
]


def added_lines(diff: str) -> dict[str, list[int]]:
    """file -> 1-based line numbers (in the patched file) added by the diff."""
    out: dict[str, list[int]] = {}
    cur, ln = None, 0
    for line in diff.splitlines():
        if line.startswith("+++ b/"):
            cur = line[6:]
            out.setdefault(cur, [])
        elif line.startswith("@@"):
            m = re.search(r"\+(\d+)", line)
            ln = int(m.group(1)) - 1 if m else 0
        elif cur and line.startswith("+") and not line.startswith("+++"):
            ln += 1
            out[cur].append(ln)
        elif cur and not line.startswith("-"):
            ln += 1
    return out


def _docstring_lines(text: str) -> set[int]:
    import ast
    out: set[int] = set()
    for node in ast.walk(ast.parse(text)):
        if isinstance(node, ast.Expr) and isinstance(getattr(node, "value", None), ast.Constant) \
                and isinstance(node.value.value, str):
            out.update(range(node.lineno, (node.end_lineno or node.lineno) + 1))
    return out


def make_mutants(repo: Path, base: str, diff: str, limit: int = 24, seed: int = 7) -> list[dict]:
    subprocess.run(["git", "-C", str(repo), "checkout", "--quiet", "--force", base], check=True)
    p = subprocess.run(["git", "-C", str(repo), "apply", "-"], input=diff, text=True, capture_output=True)
    if p.returncode:
        raise RuntimeError("solution does not apply on host clone: " + p.stderr)
    mutants = []
    try:
        for path, lines in added_lines(diff).items():
            if not path.endswith(".py"):
                continue
            patched = (repo / path).read_text().splitlines(keepends=True)
            base_text = subprocess.run(["git", "-C", str(repo), "show", f"{base}:{path}"],
                                       capture_output=True, text=True, check=True).stdout
            skip = _docstring_lines("".join(patched))
            for ln in lines:
                src = patched[ln - 1]
                code = src.strip()
                if ln in skip or not code or code.startswith(("#", "@", "def ", "class ", '"""', "'''")):
                    continue
                variants = []
                for a, b in MUTATION_OPS:
                    if a in src:
                        variants.append((f"{a.strip()}->{b.strip()}", src.replace(a, b, 1)))
                m = re.search(r"(?<![\w.])(\d+)(?![\w.])", src)
                if m:
                    n = int(m.group(1))
                    variants.append((f"const {n}->{n+1}", src[:m.start()] + str(n + 1) + src[m.end():]))
                if code.startswith("return ") and code != "return None":
                    indent = src[: len(src) - len(src.lstrip())]
                    variants.append(("return->None", f"{indent}return None\n"))
                if not code.endswith((":", ",", "(", "[", "{")) and not code.startswith(("return", "raise")):
                    indent = src[: len(src) - len(src.lstrip())]
                    variants.append(("delete-statement", f"{indent}pass\n"))
                for op, new in variants:
                    mutated = patched.copy()
                    mutated[ln - 1] = new
                    text = "".join(mutated)
                    try:
                        compile(text, path, "exec")
                    except SyntaxError:
                        continue
                    udiff = "".join(difflib.unified_diff(
                        base_text.splitlines(keepends=True), mutated, f"a/{path}", f"b/{path}"))
                    mutants.append({"file": path, "line": ln, "op": op, "original": code,
                                    "mutated": new.strip(), "diff": udiff})
    finally:
        subprocess.run(["git", "-C", str(repo), "checkout", "--quiet", "--force", base], check=True)
    # Spread the sample over lines: one per line first, then the rest, deterministic.
    rnd = random.Random(seed)
    by_line: dict = {}
    for m in mutants:
        by_line.setdefault((m["file"], m["line"]), []).append(m)
    order = []
    for group in by_line.values():
        rnd.shuffle(group)
    while any(by_line.values()) and len(order) < limit:
        for key in list(by_line):
            if by_line[key] and len(order) < limit:
                order.append(by_line[key].pop(0))
    return order


VALIDATE_SH = r"""
set -u
cd /app
cp /work/{test_name} {test_dir}/{test_name}
{files_cmd_base} > /work/out/base_feature.txt 2>&1
git apply /work/solution.diff || {{ echo APPLY_FAILED > /work/out/apply.txt; exit 0; }}
for i in 1 2 3; do {files_cmd_base} > /work/out/patched_feature_$i.txt 2>&1; done
{suite_cmd} > /work/out/patched_full.txt 2>&1
if [ -d /work/mutants ]; then
  for m in /work/mutants/*.diff; do
    git checkout --quiet -- . && git apply "$m" || {{ echo "$(basename $m) APPLY_FAILED" >> /work/out/mutants.txt; continue; }}
    if {files_cmd_base} -x > /dev/null 2>&1; then echo "$(basename $m) SURVIVED" >> /work/out/mutants.txt; else echo "$(basename $m) KILLED" >> /work/out/mutants.txt; fi
  done
  git checkout --quiet -- .
fi
"""


def validate(profile: RepoProfile, scan: dict, p2p: list[str], task: dict, work: Path,
             mutants: list[dict] | None) -> dict:
    if work.exists():
        shutil.rmtree(work)
    (work / "out").mkdir(parents=True)
    test_name = Path(task["test_path"]).name
    (work / test_name).write_text(task["tests"])
    (work / "solution.diff").write_text(task["diff"])
    if mutants:
        (work / "mutants").mkdir()
        for i, m in enumerate(mutants):
            (work / "mutants" / f"m{i:02d}.diff").write_text(m["diff"])
    files_cmd = profile.files_cmd.format(files=f"{profile.feature_test_dir}/{test_name}")
    script = VALIDATE_SH.format(test_name=test_name, test_dir=profile.feature_test_dir,
                                files_cmd_base=files_cmd, suite_cmd=profile.suite_cmd)
    docker.run_in(scan["image"], script, mounts={str(work.resolve()): "/work"}, timeout=3600)
    out = work / "out"
    rep: dict = {"ok": False, "problems": []}
    if (out / "apply.txt").exists():
        rep["problems"].append("solution.diff does not apply to the base commit")
        return rep
    base = parse_pytest_ra((out / "base_feature.txt").read_text())
    runs = [parse_pytest_ra((out / f"patched_feature_{i}.txt").read_text()) for i in (1, 2, 3)]
    f2p = sorted(runs[0])
    rep["fail_to_pass"] = f2p
    if len(f2p) < 5:
        rep["problems"].append(f"only {len(f2p)} feature tests collected; output:\n" +
                               (out / "patched_feature_1.txt").read_text()[-2500:])
    passing_on_base = [t for t in f2p if base.get(t) == "PASSED"]
    if passing_on_base:
        rep["problems"].append(f"feature tests pass WITHOUT the feature (they test nothing new): {passing_on_base}")
    not_passing = sorted({t for r in runs for t in f2p if r.get(t) != "PASSED"})
    if not_passing:
        rep["problems"].append("feature tests fail with the reference patch: " + json.dumps(not_passing) +
                               "\n" + (out / "patched_feature_1.txt").read_text()[-4000:])
    full = parse_pytest_ra((out / "patched_full.txt").read_text())
    regress = [t for t in p2p if full.get(t) != "PASSED"]
    rep["regressions"] = regress
    if regress:
        rep["problems"].append(f"{len(regress)} existing tests break with the patch: {regress[:15]}\n" +
                               (out / "patched_full.txt").read_text()[-3000:])
    if mutants is not None:
        lines = (out / "mutants.txt").read_text().splitlines() if (out / "mutants.txt").exists() else []
        res = dict(l.split(" ", 1) for l in lines)
        detail = []
        for i, m in enumerate(mutants):
            r = res.get(f"m{i:02d}.diff", "NOT_RUN")
            detail.append({k: m[k] for k in ("file", "line", "op", "original", "mutated")} | {"result": r})
        valid = [d for d in detail if d["result"] in ("KILLED", "SURVIVED")]
        killed = sum(d["result"] == "KILLED" for d in valid)
        rep["mutation"] = {"total": len(valid), "killed": killed,
                           "score": round(killed / len(valid), 3) if valid else None, "detail": detail}
    rep["ok"] = not rep["problems"]
    return rep
