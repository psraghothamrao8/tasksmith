"""Stage 1: read the repository at the base commit.

Produces <run>/scan.json with:
  * base commit (40 chars), tag, upstream HEAD used for the novelty check
  * a compact API digest (public classes, functions, signatures, docstring first lines)
  * the baseline test outcome, run twice in the task environment; only tests that
    PASS in both runs become pass_to_pass candidates (flaky tests are dropped and listed)
"""
from __future__ import annotations

import ast
import json
import subprocess
from pathlib import Path

from . import docker
from .profiles import RepoProfile
from .results import parse_pytest_ra


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True, check=True).stdout.strip()


def ensure_clone(profile: RepoProfile, dest: Path, ref: str) -> tuple[str, str]:
    if not (dest / ".git").exists():
        subprocess.run(["git", "clone", "--quiet", profile.url, str(dest)], check=True)
    else:
        subprocess.run(["git", "-C", str(dest), "fetch", "--quiet", "--tags", "origin"], check=True)
    subprocess.run(["git", "-C", str(dest), "checkout", "--quiet", "--force", ref], check=True)
    base = git(dest, "rev-parse", "HEAD")
    upstream = git(dest, "rev-parse", "origin/HEAD")
    return base, upstream


def api_digest(repo: Path, source_dirs: list[str], max_chars: int = 24000) -> str:
    lines: list[str] = []
    for sd in source_dirs:
        for f in sorted((repo / sd).glob("*.py")):
            rel = f.relative_to(repo)
            tree = ast.parse(f.read_text())
            entries = []
            for node in tree.body:
                if isinstance(node, (ast.FunctionDef, ast.ClassDef)) and not node.name.startswith("_"):
                    doc = (ast.get_docstring(node) or "").strip().split("\n")[0][:90]
                    if isinstance(node, ast.FunctionDef):
                        entries.append(f"  def {node.name}({_args(node)})  # {doc}")
                    else:
                        entries.append(f"  class {node.name}  # {doc}")
                        for sub in node.body:
                            if isinstance(sub, ast.FunctionDef) and (not sub.name.startswith("_") or sub.name == "__init__"):
                                entries.append(f"    def {sub.name}({_args(sub)})")
            if entries:
                lines.append(f"{rel} ({sum(1 for _ in f.open())} lines)")
                lines.extend(entries)
    text = "\n".join(lines)
    return text[:max_chars]


def _args(fn: ast.FunctionDef) -> str:
    names = [a.arg for a in fn.args.posonlyargs + fn.args.args]
    if fn.args.vararg:
        names.append("*" + fn.args.vararg.arg)
    names += [a.arg for a in fn.args.kwonlyargs]
    if fn.args.kwarg:
        names.append("**" + fn.args.kwarg.arg)
    s = ", ".join(n for n in names if n not in ("self", "cls"))
    return s if len(s) < 120 else s[:117] + "..."


def baseline(profile: RepoProfile, image: str) -> tuple[dict, list[str]]:
    runs = []
    for _ in range(2):
        p = docker.run_in(image, f"cd /app && {profile.suite_cmd}")
        runs.append(parse_pytest_ra(p.stdout))
    a, b = runs
    passed = sorted(t for t in a if a[t] == "PASSED" and b.get(t) == "PASSED")
    flaky = sorted(t for t in set(a) | set(b) if (a.get(t) == "PASSED") != (b.get(t) == "PASSED"))
    summary = {
        "total_reported": len(a),
        "passed_both_runs": len(passed),
        "flaky_dropped": flaky,
        "not_passing": sorted(t for t in a if a[t] not in ("PASSED",) and t not in flaky),
    }
    return summary, passed


def run_scan(profile: RepoProfile, workdir: Path, ref: str, run_dir: Path) -> dict:
    repo = workdir / profile.name.split("/")[-1]
    base, upstream = ensure_clone(profile, repo, ref)
    dockerfile = profile.dockerfile.format(commit=base)
    image = docker.build_image(dockerfile)
    summary, p2p = baseline(profile, image)
    if summary["passed_both_runs"] == 0:
        raise RuntimeError("baseline suite did not run; check the environment")
    scan = {
        "repo": profile.name,
        "repo_url": profile.url,
        "ref": ref,
        "base_commit": base,
        "upstream_head": upstream,
        "license": profile.license,
        "image": image,
        "dockerfile": dockerfile,
        "baseline": summary,
        "api_digest": api_digest(repo, profile.source_dirs),
        "repo_path": str(repo),
    }
    run_dir.mkdir(parents=True, exist_ok=True)
    (run_dir / "scan.json").write_text(json.dumps(scan, indent=1))
    (run_dir / "pass_to_pass.base.json").write_text(json.dumps(p2p, indent=0))
    return scan
