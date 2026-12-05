# Build brief: Tasksmith evidence dashboard (Deliverable B)

Build Deliverable B of `docs/film/CREATIVE_SPEC.md` literally (design system, sections, components,
copy, micro-interactions), as a Python command in the Tasksmith repo
`C:\Users\Admin\Documents\contest_autopilot\innodata\tasksmith` (Python 3.12 as `python`, Windows 11).

## What to build
- `tasksmith/report.py`: standard library only. `build(run_dir) -> str` returns ONE self-contained HTML
  document (inline CSS/JS/SVG, no CDN, no external fonts: use a system font stack
  `ui-sans-serif, system-ui, "Segoe UI", Inter, Roboto, sans-serif` and `ui-monospace, "Cascadia Code", Consolas, monospace`),
  and `run(run_dir) -> int` writes `<run_dir>/REPORT.html` with `encoding="utf-8"` and prints the path.
- Add a `report` subcommand to `tasksmith/cli.py` (add a subparser `report` with positional `run_dir`, and dispatch
  `from . import report; return report.run(Path(a.run_dir))`). Change nothing else in cli.py.
- Light and dark themes (prefers-color-scheme plus a toggle), responsive to 390 px wide, prints cleanly.

## Real input files (the spec's file names are illustrative; use these)
- `<run>/summary.json` (repo, base_commit, ref, tasks, harbor_pass, seconds, llm_calls)
- `<run>/scan.json` (repo, base_commit, ref, ...), `<run>/pass_to_pass.base.json` (list of baseline test ids)
- `<run>/candidates.json` (proposed candidates)
- `<run>/validation_matrix.json`: list of `{task, nop:{reward,seconds,...}, oracle:{reward,...}, lint:[...], pass}`
- `<run>/adversarial/adversarial.json`: `{cheats, runs, all_scored_zero, results:[{task, cheat, reward, pass}]}`
- `<run>/tasks/<task>/task.toml` ([metadata] name, title, subsystem, change_kind, difficulty, fail_to_pass_count,
  pass_to_pass_count, mutation_score, base_commit, generator_model), `instruction.md`, `tests/feature/*.py`
- `<run>/spec/summary.json` and `<run>/spec/<task>.json` (trace.requirements, trace.tests, rounds[] with reward,
  f2p_passed, f2p_total, p2p_failed_examples, verdicts, self_repair; clarifications; matrix_after; summary)
- Optional positive control: `<run>/../spec-control/spec/click-option-conflicts.json` and `<run>/../spec-control/PLANTED_GAPS.md`.
- Optional live run: `<run>/../live-gemini/summary.json` (+ its validation_matrix.json, candidates.json, work/*/state.json).
  If missing, render the spec's "In Progress" card.
- Every number on the page must be computed from these files. No hard-coded metrics.

## QA
- Run `python -m tasksmith report runs/sample` and open the result with headless Chrome
  (`"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --hide-scrollbars
  --window-size=1440,900 --screenshot=<abs path> file:///<abs path>`; for a full-page image use a tall window such as
  1440x5200). Save `docs/media/dashboard_full.png` (1440 wide, full page), `docs/media/dashboard_hero.png`
  (1440x900), `docs/media/dashboard_mobile.png` (390x844). Look at them and iterate until it is premium-product polish
  (Linear / Vercel / Stripe level): perfect alignment, no overflow, readable contrast, strong hierarchy.
- Also run `python -m tasksmith scorecard runs/sample --no-color` to confirm nothing else broke.
- Write `docs/film/BUILD_REPORT_DASHBOARD.md`: what was built, sections, any deviation from the spec and why.

## Hard rules
- No git commands. Only create/edit `tasksmith/report.py`, the `report` subcommand in `tasksmith/cli.py`,
  `runs/sample/REPORT.html`, files in `docs/media/` and `docs/film/BUILD_REPORT_DASHBOARD.md`.
- Do not start Docker. Do not touch `docs/film/` other than the report file. Standard library only.
