"""tasksmith command line.

  python -m tasksmith run --repo click --ref 8.5.1 --tasks 5 --backend replay --out runs/sample

Every stage writes its result under the run directory and is skipped when the
result already exists, so an interrupted run (or a manual-backend pause) resumes
where it stopped.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

from . import build, docker, harbor_check, package, propose, scan, validate
from .llm import LLM, AwaitingResponse
from .profiles import PROFILES

MAX_REPAIRS = 3
MIN_MUTATION_SCORE = 0.6


def log(msg: str) -> None:
    print(f"[tasksmith {time.strftime('%H:%M:%S')}] {msg}", flush=True)


def exists_at_base(repo: Path, base: str, dirs: list[str]):
    def f(name: str) -> bool:
        p = subprocess.run(["git", "-C", str(repo), "grep", "-q", "-w", name, base, "--", *dirs])
        return p.returncode == 0
    return f


def build_one(llm, profile, sc, p2p, feat, run_dir: Path) -> dict | None:
    tdir = run_dir / "work" / feat["slug"]
    tdir.mkdir(parents=True, exist_ok=True)
    state_f = tdir / "state.json"
    if state_f.exists():
        st = json.loads(state_f.read_text())
        if st.get("status") in ("accepted", "rejected"):
            return st
    repo = Path(sc["repo_path"])
    test_path = f"{profile.feature_test_dir}/test_tasksmith_{feat['slug'].replace('-', '_')}.py"
    files = build.read_files(repo, feat.get("files_to_change", []))
    attempts = []
    answer = llm.ask(f"build:{feat['slug']}", build.SYSTEM, build.build_prompt(sc, feat, files, test_path))
    for attempt in range(MAX_REPAIRS + 1):
        problems: list[str] = []
        built = None
        try:
            built = build.parse_answer(answer)
            built["test_path"] = test_path
            built["diff"] = build.apply_edits(repo, sc["base_commit"], built["edits"])
        except Exception as e:  # malformed answer, SEARCH miss, syntax error
            problems.append(f"could not apply the answer: {e}")
        report = None
        if built and not problems:
            warn = build.alignment_warnings(built["instruction"], built["tests"],
                                            exists_at_base(repo, sc["base_commit"], profile.source_dirs))
            if warn:
                problems.append("tests use names the instruction never mentions (solver could not know them): "
                                + ", ".join(warn))
            mutants = validate.make_mutants(repo, sc["base_commit"], built["diff"])
            report = validate.validate(profile, sc, p2p, built, tdir / f"validate_{attempt}", mutants)
            problems += report["problems"]
            mut = report.get("mutation") or {}
            if not report["problems"] and mut.get("score") is not None and mut["score"] < MIN_MUTATION_SCORE:
                survived = [d for d in mut["detail"] if d["result"] == "SURVIVED"]
                problems.append(f"mutation score {mut['score']} < {MIN_MUTATION_SCORE}: these deliberately broken "
                                f"implementations still pass the feature tests, so the tests are too weak:\n"
                                + json.dumps(survived[:10], indent=1))
        attempts.append({"attempt": attempt, "problems": problems,
                         "mutation": (report or {}).get("mutation", {}).get("score") if report else None})
        log(f"{feat['slug']}: attempt {attempt} -> {'OK' if not problems else str(len(problems)) + ' problem(s)'}")
        if not problems:
            models = sorted({c["model"] for c in llm.calls
                             if c["step"].endswith(":" + feat["slug"]) and c.get("model")})
            st = {"status": "accepted", "slug": feat["slug"], "attempts": attempts, "report": report,
                  "model": ", ".join(models) or llm.answer_model(),
                  "built": {k: built[k] for k in ("instruction", "diff", "tests", "test_path")}}
            state_f.write_text(json.dumps(st, indent=1))
            return st
        if attempt == MAX_REPAIRS:
            break
        answer = llm.ask(f"repair{attempt + 1}:{feat['slug']}", build.SYSTEM,
                         build.repair_prompt(answer, "\n\n".join(problems)[:12000], test_path))
    st = {"status": "rejected", "slug": feat["slug"], "attempts": attempts}
    state_f.write_text(json.dumps(st, indent=1))
    return st


def cmd_run(a) -> int:
    profile = PROFILES[a.repo]
    run_dir = Path(a.out)
    run_dir.mkdir(parents=True, exist_ok=True)
    llm = LLM(a.backend, Path(a.cache), a.model)
    t0 = time.time()
    sc_prev = json.loads((run_dir / "scan.json").read_text()) if (run_dir / "scan.json").exists() else None
    if sc_prev and not docker.image_exists(sc_prev["image"]):
        # A resumed run on a fresh Docker daemon (new container, new machine) has the
        # scan record but not its environment image: rebuild instead of failing later.
        log("scan: environment image missing on this Docker daemon, rebuilding")
        sc_prev = None
    if sc_prev:
        sc = sc_prev
        scan.ensure_clone(profile, Path(sc["repo_path"]), sc["base_commit"])
        log("scan: reused")
    else:
        log(f"scan: cloning {profile.name} at {a.ref}, building env, running baseline twice")
        sc = scan.run_scan(profile, Path(a.workdir), a.ref, run_dir)
    p2p = json.loads((run_dir / "pass_to_pass.base.json").read_text())
    log(f"scan: base {sc['base_commit']} | {len(p2p)} tests pass in both baseline runs")
    try:
        chosen = propose.run_propose(llm, sc, run_dir, profile.source_dirs, a.candidates, a.tasks + a.spare)
        log("propose: " + ", ".join(c["slug"] for c in chosen))
        accepted = []
        for feat in chosen:
            if len(accepted) >= a.tasks:
                break
            st = build_one(llm, profile, sc, p2p, feat, run_dir)
            if st["status"] == "accepted":
                accepted.append((feat, st))
    except AwaitingResponse as e:
        log(f"manual backend: waiting for a response to {e}")
        return 3
    out_tasks = run_dir / "tasks"
    out_tasks.mkdir(exist_ok=True)
    task_dirs = []
    for feat, st in accepted:
        built = st["built"]
        task_dirs.append(package.write_task(out_tasks, profile, sc, feat, built, st["report"], p2p, st.get("model") or llm.answer_model()))
    log(f"package: {len(task_dirs)} Harbor tasks in {out_tasks}")
    results = []
    if not a.skip_harbor:
        for td in task_dirs:
            r = harbor_check.matrix(td, run_dir / "harbor")
            log(f"harbor {td.name}: nop={r['nop']['reward']} oracle={r['oracle']['reward']} -> {'PASS' if r['pass'] else 'FAIL'}")
            results.append(r)
        (run_dir / "validation_matrix.json").write_text(json.dumps(results, indent=1))
    summary = {
        "repo": sc["repo"], "base_commit": sc["base_commit"], "ref": sc["ref"],
        "tasks": [td.name for td in task_dirs],
        "harbor_pass": sum(r["pass"] for r in results), "seconds": round(time.time() - t0, 1),
        "llm_calls": llm.calls,
    }
    (run_dir / "summary.json").write_text(json.dumps(summary, indent=1))
    log(f"done: {len(task_dirs)} tasks, harbor matrix pass {summary['harbor_pass']}/{len(results)}")
    return 0 if task_dirs else 1


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(prog="tasksmith")
    sub = ap.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run", help="scan -> propose -> build/validate -> package -> harbor matrix")
    r.add_argument("--repo", default="click", choices=sorted(PROFILES))
    r.add_argument("--ref", default="8.5.1", help="tag or commit to start from")
    r.add_argument("--tasks", type=int, default=5)
    r.add_argument("--spare", type=int, default=2, help="extra candidates built in case some are rejected")
    r.add_argument("--candidates", type=int, default=10)
    r.add_argument("--backend", default="replay", choices=["anthropic", "gemini", "manual", "replay"])
    r.add_argument("--model", default=None)
    r.add_argument("--cache", default="llm_cache")
    r.add_argument("--workdir", default=".tasksmith-work")
    r.add_argument("--out", default="runs/latest")
    r.add_argument("--skip-harbor", action="store_true")
    adv = sub.add_parser("adversarial", help="run cheating agents against packaged tasks; all must score 0")
    adv.add_argument("run_dir", help="a run directory, e.g. runs/sample")
    sc = sub.add_parser("scorecard", help="one-screen validation table for a run (no Docker needed)")
    sc.add_argument("run_dir", help="a run directory, e.g. runs/sample")
    sc.add_argument("--no-color", action="store_true")
    rep = sub.add_parser("report", help="self-contained offline HTML evidence dashboard")
    rep.add_argument("run_dir", help="a run directory, e.g. runs/sample")
    sp = sub.add_parser("spec", help="spec-alignment gate: requirement trace, blind solve by an independent "
                                     "model, gap diagnosis, instruction clarification (tests stay frozen)")
    sp.add_argument("run_dir", help="a run directory with packaged tasks, e.g. runs/sample")
    sp.add_argument("--backend", default="replay", choices=["anthropic", "gemini", "manual", "replay"])
    sp.add_argument("--model", default=None)
    sp.add_argument("--cache", default="llm_cache")
    sp.add_argument("--workdir", default=".tasksmith-work")
    sp.add_argument("--no-recheck", action="store_true", help="skip the Harbor nop/oracle re-run for clarified tasks")
    a = ap.parse_args(argv)
    if a.cmd == "spec":
        from . import spec
        run_dir = Path(a.run_dir)
        sc = json.loads((run_dir / "scan.json").read_text())
        profile = next(p for p in PROFILES.values() if p.name == sc["repo"]) if any(
            p.name == sc["repo"] for p in PROFILES.values()) else PROFILES["click"]
        repo = Path(a.workdir) / "spec-repo"
        scan.ensure_clone(profile, repo, sc["base_commit"])
        llm = LLM(a.backend, Path(a.cache), a.model)
        try:
            s = spec.run(llm, run_dir, repo, sc["base_commit"], recheck=not a.no_recheck)
        except AwaitingResponse as e:
            log(f"manual backend: waiting for a response to {e}")
            return 3
        log(f"spec: {s['tasks']} tasks, {s['requirements']} requirements, {s['tests']} hidden tests, "
            f"{s['unstated_tests_found']} unstated checks, {s['gaps_found']} gaps found, "
            f"{s['clarifications_added']} clarifications, {s['open_gaps']} open; matrix after: "
            f"{'OK' if s['matrix_after_ok'] else 'FAILED'}")
        return 0 if s["open_gaps"] == 0 and s["matrix_after_ok"] else 1
    if a.cmd == "scorecard":
        from . import scorecard
        return scorecard.run(Path(a.run_dir), color=not a.no_color)
    if a.cmd == "report":
        from . import report
        return report.run(Path(a.run_dir))
    if a.cmd == "adversarial":
        from . import adversarial
        run_dir = Path(a.run_dir)
        summary = adversarial.run(run_dir / "tasks", run_dir / "adversarial")
        return 0 if summary["all_scored_zero"] else 1
    return cmd_run(a)


if __name__ == "__main__":
    sys.exit(main())
