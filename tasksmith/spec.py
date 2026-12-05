"""Stage 8: spec-alignment gate.

A task is only fair if everything its hidden tests check is written in instruction.md,
the one file the agent sees. Mutation testing proves the tests are strong; this stage
proves they are *fair*. For every packaged task:

1. Trace. A judge model splits instruction.md into numbered requirements (R1..Rn) and maps
   every hidden test to the requirements it checks. A test that checks behaviour no
   requirement states is flagged as unstated; a requirement no test checks is flagged as
   untested.
2. Blind solve. An independent model (by default from a different family than the one
   that wrote the task) implements the feature from instruction.md and the source files
   the change touches. It never sees the tests or the reference solution. Its patch is
   graded by the task's own Harbor verifier, exactly like a real agent's patch.
3. Diagnose. Every hidden test the blind solution fails is classified by the judge as an
   instruction gap (the instruction does not determine the checked behaviour) or a solver
   error (the instruction is clear and the solver got it wrong).
4. Close gaps. Gaps (and unstated tests) are fixed by appending clarification sentences
   to instruction.md. Tests and the reference solution are frozen: the stage can never
   make a task easier to pass by weakening a check. The blind solve then runs again on the
   clarified instruction, and the Harbor nop/oracle matrix is re-run for changed tasks.

Everything is written to <run>/spec/<task>.json and summarised in <run>/spec/summary.json.
All model answers go through the same content-addressed cache as the rest of the pipeline,
so `--backend replay` reproduces the stage without a key.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from . import build
from .harbor_check import matrix, run_agent

CLARIFY_HEADING = "## Clarifications"
MAX_ROUNDS = 3

SOLVER_SYSTEM = (
    "You are a senior Python developer. You implement a feature request in an existing "
    "repository exactly as the request specifies. You see the request and the current source "
    "files. You do not see any tests and must not write any."
)

SOLVER_FORMAT = """Answer with edit blocks only, nothing else:

<edit file="path/relative/to/repo">
<<<<<<< SEARCH
exact existing lines copied verbatim from the file (enough to be unique)
=======
replacement lines
>>>>>>> REPLACE
</edit>

Rules: only edit the files shown below; every SEARCH text must appear exactly once in its file
(copy it character for character, including indentation); prefer several small SEARCH/REPLACE
pairs over one large one; several pairs may go in one <edit> block. Do not touch tests."""

JUDGE_SYSTEM = (
    "You audit coding-benchmark tasks for fairness. A task is fair when every behaviour its "
    "hidden tests check is stated or unambiguously implied by the instruction the solver sees. "
    "You are strict, concrete and brief. You answer in JSON only."
)


def _json(text: str) -> dict:
    m = re.search(r"\{.*\}", text, re.S)
    if not m:
        raise ValueError("judge answer has no JSON object")
    return json.loads(m.group(0))


def ask_json(llm, step: str, system: str, prompt: str, tries: int = 2) -> dict:
    """Judge call with JSON repair: a malformed answer goes back with its parse error."""
    raw = llm.ask(step, system, prompt)
    for n in range(tries + 1):
        try:
            return _json(raw)
        except (ValueError, json.JSONDecodeError) as e:
            if n == tries:
                raise
            print(f"[spec] answer for {step} is not valid JSON ({e}); asking for a corrected answer", flush=True)
            raw = llm.ask(f"{step}-jsonfix{n + 1}", system,
                          f"Your previous answer could not be parsed as JSON:\n\n{e}\n\n<previous>\n{raw[:60000]}\n"
                          f"</previous>\n\nReturn the same content as ONE valid JSON object and nothing else.")
    raise RuntimeError("unreachable")


def base_instruction(text: str) -> str:
    """instruction.md without a previously appended clarification section."""
    return text.split("\n" + CLARIFY_HEADING + "\n")[0].rstrip() + "\n"


def changed_files(patch: str) -> list[str]:
    files = re.findall(r"^diff --git a/(\S+) b/", patch, re.M)
    return [f for f in dict.fromkeys(files) if "/tests/" not in "/" + f and not f.startswith("tests/")]


def test_functions(src: str) -> list[str]:
    names, cls = [], None
    for line in src.splitlines():
        m = re.match(r"class (Test\w*)", line)
        if m:
            cls = m.group(1)
            continue
        m = re.match(r"(\s*)def (test_\w+)", line)
        if m:
            names.append(f"{cls}::{m.group(2)}" if (m.group(1) and cls) else m.group(2))
        elif line and not line[0].isspace():
            cls = None if not line.startswith("class ") else cls
    return names


# ---------------------------------------------------------------- 1. trace

def trace_prompt(instruction: str, tests: str) -> str:
    return f"""Instruction the solver sees:
<instruction>
{instruction}
</instruction>

Hidden tests (the solver never sees these):
<tests>
{tests}
</tests>

1. Split the instruction into atomic, numbered requirements R1..Rn (one observable rule each,
   in your own short words).
2. For every test function, list the requirement ids it checks. If the test checks a behaviour
   (a value, message text, type, ordering, exception class, default) that no requirement states
   or unambiguously implies, set "unstated" to a one-line description of that behaviour,
   otherwise null.

Answer JSON only:
{{"requirements": [{{"id": "R1", "text": "..."}}],
  "tests": [{{"test": "test_name or Class::test_name", "checks": ["R1"], "unstated": null}}]}}"""


# ---------------------------------------------------------------- 2. blind solve

def solver_prompt(instruction: str, files: dict[str, str]) -> str:
    blocks = "\n\n".join(f'<file path="{p}">\n{t}\n</file>' for p, t in files.items())
    return f"""Feature request:
<request>
{instruction}
</request>

Current source files you may edit:
{blocks}

{SOLVER_FORMAT}"""


def blind_solve(llm, step: str, instruction: str, repo: Path, base: str, files: list[str],
                feedback: tuple[str, str] | None = None) -> dict:
    """feedback = (previous answer, error seen when running the existing suite on it)."""
    src = build.read_files(repo, files, limit=120000)
    prompt = solver_prompt(instruction, src)
    if feedback:
        prompt += (f"\n\nYour previous answer was:\n<previous>\n{feedback[0][:40000]}\n</previous>\n\n"
                   f"With it applied, the project's EXISTING test suite (not the hidden tests) breaks like this:\n"
                   f"<error>\n{feedback[1]}\n</error>\n\nAnswer again with a complete, corrected set of edit "
                   f"blocks against the ORIGINAL files shown above.")
    answer = llm.ask(step, SOLVER_SYSTEM, prompt, max_tokens=32000)
    edits = []
    for path, body in build.EDIT_BLOCK.findall(answer):
        pairs = build.SR.findall(body)
        if pairs:
            edits.append((path.strip(), pairs))
    if not edits:
        return {"ok": False, "error": "answer had no usable edit blocks", "diff": "", "answer": answer}
    try:
        diff = build.apply_edits(repo, base, edits)
    except Exception as e:
        return {"ok": False, "error": f"edits did not apply: {e}"[:600], "diff": "", "answer": answer}
    return {"ok": True, "error": None, "diff": diff, "answer": answer}


def grade(task_dir: Path, diff: str, out_root: Path, tag: str) -> dict:
    """Grade a patch with the task's own Harbor verifier (as the adversarial stage does)."""
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / f"{task_dir.name}--{tag}"
        shutil.copytree(task_dir, copy)
        (copy / "solution" / "blind.patch").write_text(diff)
        (copy / "solution" / "solve.sh").write_text(
            "#!/bin/bash\nset -e\ncd /app\ngit apply --whitespace=nowarn /solution/blind.patch\n")
        r = run_agent(copy, "oracle", out_root)
    g = r.get("grading") or {}
    failing = (g.get("fail_to_pass") or {}).get("not_passed") or []
    suite = ""
    for f in Path(r["out_dir"]).glob("*/*/verifier/suite-output.txt"):
        suite = f.read_text(errors="replace")
    f2p = g.get("fail_to_pass") or {}
    p2p = g.get("pass_to_pass") or {}
    return {"reward": r["reward"], "failing": failing,
            "f2p_passed": f2p.get("passed"), "f2p_total": f2p.get("total"),
            "p2p_failed": p2p.get("failed", 0), "p2p_failed_examples": p2p.get("failed_examples", []),
            "p2p_total": p2p.get("total"), "first_error": stable(first_error(suite)),
            "failure_text": {t: stable(x) for t, x in failure_excerpts(suite, failing).items()}}


def stable(text: str) -> str:
    """Drop run-to-run noise (timings, object addresses) from test output before it goes into
    a prompt, so the prompt, its cache key and therefore `--backend replay` are deterministic."""
    text = re.sub(r"0x[0-9a-fA-F]{6,}", "0x?", text)
    text = re.sub(r" in \d+(?:\.\d+)?s\b", " in ?s", text)
    return re.sub(r"\(\d+:\d\d:\d\d(?:\.\d+)?\)", "(?)", text)


def first_error(suite: str, width: int = 2500) -> str:
    i = suite.find("\nE   ")
    if i < 0:
        return ""
    start = suite.rfind("\n_____", 0, i)
    return suite[max(start, i - 1500):i + 1000][:width]


def failure_excerpts(suite: str, failing: list[str], per_test: int = 1500) -> dict[str, str]:
    out = {}
    for t in failing:
        name = t.split("::")[-1]
        m = re.search(r"_{3,} [^\n]*" + re.escape(name) + r"[^\n]* _{3,}\n(.*?)(?=\n_{3,} |\n={3,} )", suite, re.S)
        out[t] = (m.group(1)[-per_test:] if m else "(no failure text captured)")
    return out


# ---------------------------------------------------------------- 3. diagnose

def diagnose_prompt(instruction: str, tests: str, diff: str, failures: dict[str, str]) -> str:
    fails = "\n\n".join(f"### {t}\n{txt}" for t, txt in failures.items())
    return f"""An independent developer implemented this instruction without seeing the tests.
Some hidden tests fail on their implementation. For each failing test decide:
- "instruction_gap": the instruction does not state or unambiguously imply what the test checks,
  so a careful developer could reasonably do something else; or
- "solver_error": the instruction clearly states the checked behaviour and the developer got it wrong.

<instruction>
{instruction}
</instruction>

<hidden_tests>
{tests}
</hidden_tests>

<developer_patch>
{diff[:30000]}
</developer_patch>

<failures>
{fails[:30000]}
</failures>

For each instruction_gap, write ONE clarification sentence that states the checked behaviour
precisely (exact values, message text, types), in the instruction's voice, without mentioning
tests, the reference solution or this audit. Copy every exact value and message text verbatim,
character for character, from the test assertions. If the instruction already has a
"Clarifications" section whose sentence for this behaviour is wrong, write the corrected sentence.
Answer JSON only:
{{"verdicts": [{{"test": "...", "verdict": "instruction_gap|solver_error", "why": "one line",
                 "clarification": "sentence or null"}}]}}"""


# ---------------------------------------------------------------- 4. orchestrate

def _frac(entry: dict) -> str | None:
    if entry.get("f2p_total"):
        return f"{entry['f2p_passed']}/{entry['f2p_total']}"
    return None


def check_task(llm, task_dir: Path, run_dir: Path, repo: Path, base: str) -> dict:
    slug = task_dir.name
    out_root = run_dir / "spec" / "harbor"
    tests_src = "\n\n".join(f.read_text() for f in sorted((task_dir / "tests" / "feature").glob("*.py")))
    patch = (task_dir / "solution" / "solution.patch").read_text()
    files = changed_files(patch)
    original = base_instruction((task_dir / "instruction.md").read_text())
    rec: dict = {"task": slug, "solver_files": files, "rounds": []}

    tr = ask_json(llm, f"spec-trace:{slug}", JUDGE_SYSTEM, trace_prompt(original, tests_src))
    reqs = tr.get("requirements", [])
    mapped = tr.get("tests", [])
    all_tests = test_functions(tests_src)
    checked = {r for t in mapped for r in t.get("checks", [])}
    rec["trace"] = {
        "requirements": reqs,
        "tests": mapped,
        "tests_total": len(all_tests),
        "tests_mapped": sum(1 for t in mapped if t.get("checks")),
        "unstated": [t for t in mapped if t.get("unstated")],
        "untested_requirements": [r["id"] for r in reqs if r["id"] not in checked],
    }

    instruction = original
    # One clarification per test: a later round's sentence for the same test replaces the
    # earlier one (the judge can correct its own wording), so wrong text never accumulates.
    clar: dict[str, str] = {}
    key = lambda t: str(t or "").split("::")[-1].split("[")[0]
    for rnd in range(MAX_ROUNDS):
        step = f"spec-solve{rnd}:{slug}"
        sol = blind_solve(llm, step, instruction, repo, base, files)
        entry = {"round": rnd, "instruction_clarified": bool(clar), "applied": sol["ok"],
                 "error": sol["error"]}
        g = grade(task_dir, sol["diff"], out_root, f"blind{rnd}") if sol["ok"] else None
        if g and g["p2p_total"] and g["p2p_failed"] >= 0.5 * g["p2p_total"] and g["first_error"]:
            # The change broke the project as a whole (an agent would see this on its first test
            # run). One self-repair turn with that error, like a real agent; then grade again.
            entry["self_repair"] = {"p2p_failed_before": g["p2p_failed"], "error": g["first_error"][-600:]}
            sol2 = blind_solve(llm, f"spec-selfrepair{rnd}:{slug}", instruction, repo, base, files,
                               feedback=(sol["answer"], g["first_error"]))
            entry["self_repair"]["applied"] = sol2["ok"]
            if sol2["ok"]:
                sol, g = sol2, grade(task_dir, sol2["diff"], out_root, f"blind{rnd}r")
        if sol["ok"] and g:
            entry.update({k: g[k] for k in ("reward", "failing", "f2p_passed", "f2p_total",
                                            "p2p_failed", "p2p_failed_examples")})
            (run_dir / "spec" / f"{slug}.blind{rnd}.patch").write_text(sol["diff"])
            if g["failing"] and g["p2p_failed"] < 0.5 * (g["p2p_total"] or 1):
                d = ask_json(llm, f"spec-diagnose{rnd}:{slug}", JUDGE_SYSTEM,
                             diagnose_prompt(instruction, tests_src, sol["diff"], g["failure_text"]))
                entry["verdicts"] = d.get("verdicts", [])
        else:
            entry.update({"reward": 0.0, "failing": None})
        rec["rounds"].append(entry)
        before = dict(clar)
        for v in entry.get("verdicts", []):
            if v.get("verdict") == "instruction_gap" and v.get("clarification"):
                clar[key(v.get("test"))] = v["clarification"].strip()
        if rnd == 0:
            # Unstated checks the blind solve did not expose: the trace description is the
            # clarification (a test the diagnosis already covers keeps the diagnosis sentence).
            for t in rec["trace"]["unstated"]:
                k = key(t.get("test"))
                if k not in clar:
                    u = str(t["unstated"]).strip()
                    clar[k] = u if u.endswith(".") else u + "."
        if clar == before:
            break
        instruction = (original.rstrip() + f"\n\n{CLARIFY_HEADING}\n\n"
                       + "\n".join(f"* {c}" for c in clar.values()) + "\n")
    clarifications = list(clar.values())

    rec["clarifications"] = clarifications
    final = instruction if clarifications else original
    if (task_dir / "instruction.md").read_text() != final:  # also undoes a stale earlier clarification
        (task_dir / "instruction.md").write_text(final)
    last = rec["rounds"][-1]
    gaps = sum(1 for r in rec["rounds"] for v in r.get("verdicts", []) if v.get("verdict") == "instruction_gap")
    rec["summary"] = {
        "requirements": len(reqs),
        "tests": len(all_tests),
        "untested_requirements": len(rec["trace"]["untested_requirements"]),
        "unstated_tests_found": len(rec["trace"]["unstated"]),
        "gaps_found": gaps,
        "clarifications_added": len(clarifications),
        "blind_f2p_first": _frac(rec["rounds"][0]),
        "blind_f2p_final": _frac(last),
        "blind_regressions_final": last.get("p2p_failed_examples") or [],
        "blind_reward_first": rec["rounds"][0].get("reward"),
        "blind_reward_final": last.get("reward"),
        "open_gaps": sum(1 for v in last.get("verdicts", []) if v.get("verdict") == "instruction_gap")
                      if last.get("failing") else 0,
    }
    return rec


def run(llm, run_dir: Path, repo: Path, base: str, recheck: bool = True) -> dict:
    (run_dir / "spec").mkdir(parents=True, exist_ok=True)
    results = []
    for task_dir in sorted(p for p in (run_dir / "tasks").iterdir() if (p / "task.toml").exists()):
        f = run_dir / "spec" / f"{task_dir.name}.json"
        if f.exists():
            rec = json.loads(f.read_text())
        else:
            rec = check_task(llm, task_dir, run_dir, repo, base)
            if rec["clarifications"] and recheck:
                m = matrix(task_dir, run_dir / "spec" / "harbor-matrix")
                rec["matrix_after"] = {"nop": m["nop"]["reward"], "oracle": m["oracle"]["reward"],
                                       "lint": m["lint"], "pass": m["pass"]}
            f.write_text(json.dumps(rec, indent=1))
        s = rec["summary"]
        print(f"spec {task_dir.name}: R={s['requirements']} tests={s['tests']} untested={s['untested_requirements']} "
              f"unstated={s['unstated_tests_found']} gaps={s['gaps_found']} +{s['clarifications_added']} clarif. "
              f"blind feature tests {s.get('blind_f2p_first')} -> {s.get('blind_f2p_final')}, reward {s['blind_reward_first']} -> {s['blind_reward_final']}"
              + (f" | matrix after: nop={rec['matrix_after']['nop']} oracle={rec['matrix_after']['oracle']}"
                 if rec.get("matrix_after") else ""), flush=True)
        results.append(rec)
    summary = {
        "tasks": len(results),
        "requirements": sum(r["summary"]["requirements"] for r in results),
        "tests": sum(r["summary"]["tests"] for r in results),
        "untested_requirements": sum(r["summary"]["untested_requirements"] for r in results),
        "unstated_tests_found": sum(r["summary"]["unstated_tests_found"] for r in results),
        "gaps_found": sum(r["summary"]["gaps_found"] for r in results),
        "clarifications_added": sum(r["summary"]["clarifications_added"] for r in results),
        "open_gaps": sum(r["summary"]["open_gaps"] for r in results),
        "blind_solve_first": {r["task"]: r["summary"]["blind_reward_first"] for r in results},
        "blind_solve_final": {r["task"]: r["summary"]["blind_reward_final"] for r in results},
        "blind_feature_tests_final": {r["task"]: r["summary"].get("blind_f2p_final") for r in results},
        "blind_regressions_final": {r["task"]: r["summary"].get("blind_regressions_final") for r in results},
        "matrix_after_ok": all(r.get("matrix_after", {}).get("pass", True) for r in results),
        "solver_model": llm.answer_model(),
    }
    (run_dir / "spec" / "summary.json").write_text(json.dumps(summary, indent=1))
    return summary
