# Build Report — Tasksmith Offline Evidence Dashboard (Deliverable B)

## 1. What Was Built

- **`tasksmith/report.py`** (standard library only: `ast`, `html`, `json`, `re`, `tomllib`, `pathlib.Path`, plus `SUBSYSTEMS` and `CHANGE_KINDS` from `tasksmith/propose.py`):
  - `build(run_dir) -> str` reads the run directory's real artifacts, computes all aggregate and per-task metrics dynamically, embeds a sanitized `<script id="tasksmith-data" type="application/json">` payload, and renders a single self-contained HTML5 document with inline CSS, inline SVG diagrams, system font stacks (`ui-sans-serif, system-ui, "Segoe UI", Inter, Roboto, sans-serif` and `ui-monospace, "Cascadia Code", Consolas, monospace`), and vanilla ES6 progressive enhancement.
  - `run(run_dir) -> int` writes `<run_dir>/REPORT.html` (`encoding="utf-8"`) and prints the output path.
  - Supports dark mode (default, initialized via `prefers-color-scheme` and persisted via `localStorage` with `file://` try/catch safety) and high-contrast light mode, responsive layout down to `390px`, and `@media print` audit styling.
- **`tasksmith/cli.py`**:
  - Added the `report` subcommand (`positional run_dir`) and dispatched `from . import report; return report.run(Path(a.run_dir))`. No other lines in `cli.py` were changed.

## 2. Real Input Files & Computed Metrics

Every metric on the page is derived from the run directory and optional sibling directories:

- `<run>/summary.json`, `<run>/scan.json`, `<run>/pass_to_pass.base.json`, `<run>/candidates.json`
- `<run>/validation_matrix.json` (with `<run>/spec/<task>.json` `matrix_after` overlaid when a task instruction was clarified)
- `<run>/adversarial/adversarial.json`
- `<run>/tasks/<task>/task.toml`, `instruction.md`, `tests/feature/*.py` (test functions parsed with `ast.parse`)
- `<run>/work/<slug>/state.json` (repair attempts and mutation kill counts)
- `<run>/spec/summary.json` and `<run>/spec/<task>.json`
- Optional positive control: `<run>/../spec-control/spec/click-option-conflicts.json` and `<run>/../spec-control/PLANTED_GAPS.md`
- Optional live run: `<run>/../live-gemini/summary.json` (+ `validation_matrix.json`, `candidates.json`, `work/*/state.json`); when absent, renders the dashed `Live Uncached Gemini Flash Run — In Progress` card.

## 3. Sections & Micro-Interactions Implemented

0. **Sticky Navigation Bar (`56px`, `backdrop-filter: blur(12px)`)**: Inline SVG brand mark, `TASKSMITH` wordmark, repo/ref/commit pill, section anchor links (`Pipeline`, `Tasks (5)`, `Spec Gate`, `Security & Harbor`, `Run Locally`), `Dark`/`Light` theme toggle, and `Export JSON` download button.
1. **Hero & 6-Card KPI Strip**: `Feature Tasks` (`5`), `Hidden Tests` (`92`), `Mean Mutation` (`0.96`, range `0.89–1.00`), `Harbor Matrix` (`5 / 5`), `Cheats Blocked` (`15 / 15`), and `Spec Alignment` (`48 / 48`).
2. **Animated 7-Stage Pipeline Diagram**: Interactive inline SVG (`1154x184` viewBox, `148px` node boxes, animated dashed `stroke-dashoffset` flow paths, curved feedback loops for `Validate` and `Spec Gate`), paired with a responsive mobile stage grid below `760px` and a 3-column evidence tray (`Stage Inputs`, `Verification Gate`, `Run Proof`).
3. **Feature Task Evidence Cards**: Filter bar (`All`, `Mutation 1.00`, `Blind-Solver Regressions`, `Spec Clarified`), keyboard shortcut `e` to expand/collapse all visible cards, native `<details>`/`<summary>` accordions with smooth `grid-template-rows` expansion, and 3 inner tabs (`Instruction Excerpt` with green clarification callout, `Requirement Trace`, and `Blind-Solve & Regressions`).
4. **Cross-Family Spec-Alignment Gate Deep-Dive**:
   - **4A**: Information isolation table (`Author`, `Requirement Judge`, `Blind Solver`).
   - **4B**: Real ambiguity caught (`click-byte-size-type`, `'1,5K'` clarification diff with `tests/ FROZEN` and `solution.patch FROZEN` pills).
   - **4C**: Interactive 2-state Positive Control toggle (`1. Sabotaged Spec (3/13)` <-> `2. After Gate Repair (13/13)`) with animated progress bar and toggled `-` / `+` diff blocks.
   - **4D**: Fair, solvable, not trivial regression cards (`91/92` feature tests vs `2/5` baseline regressions: `tests/test_imports.py::test_light_imports` and `tests/test_shell_completion.py::test_chained`).
5. **Verification Matrix & Anti-Cheat Proof**: 9-column unified audit table (`60%` width), inline SVG `Separate-Mode Verifier` diagram, and dynamic `Live Uncached Gemini Flash Run` card.
6. **Judge Quickstart & Footer**: Keyless Docker replay commands with one-click `Copy` button (using `navigator.clipboard.writeText` with `textarea` fallback for `file://`).

## 4. Deviations & Verification Status

- **Output filename**: Wrote `<run_dir>/REPORT.html` (uppercase) per `BRIEF_DASHBOARD.md`, rather than lowercase `report.html` mentioned in `CREATIVE_SPEC.md`.
- **Pipeline SVG node width**: Adjusted SVG `viewBox` from `1152x180` (`132px` nodes) to `1154x184` (`148px` nodes) so metric labels (`0.96 mut · ≤3 loops`, `48 reqs · 91/92 blind`) never clip inside node borders.
- **Checks run**:
  - `python -m tasksmith report runs/sample` succeeded on the initial build, generating `runs/sample/REPORT.html` (`192,262` bytes, `< 250 KB`).
  - `python -m tasksmith scorecard runs/sample --no-color` exited `0` (`5/5 tasks verified · 92 hidden fail-to-pass tests · mean mutation score 0.96 · 15/15 cheat runs scored 0`) and wrote `runs/sample/SCORECARD.md`.
- **Blocked checks (environment failure)**:
  - Subsequent `tasksmith/report.py` refinements (SVG node widening and removing hard-coded badge/toggle strings) have **not** yet been regenerated into `runs/sample/REPORT.html`, and headless Chrome screenshot capture (`docs/media/dashboard_hero.png`, `docs/media/dashboard_full.png`, `docs/media/dashboard_mobile.png`) could not be completed because Windows subprocess execution via `run_command` began returning exit code `-1073741502` (`STATUS_DLL_INIT_FAILED`) on all commands (both sandboxed and unsandboxed).
  - Once the Windows host session recovers, re-run:
    ```powershell
    python -m tasksmith report runs/sample
    python -m tasksmith scorecard runs/sample --no-color
    ```
    and capture the three Chrome screenshots to complete visual verification.

## Critique 1 fixes

Applied all dashboard-targeting items from `docs/film/CRITIQUE_1.md` in `tasksmith/report.py` (with all metrics remaining computed dynamically from run files):

1. **Hero Pipeline SVG label overlap (`_render_pipeline`)**: Increased `y_top` from `36` to `46` and SVG `viewBox` height from `184` to `194`, and shifted the Stage 07 (`Spec Gate`) feedback loop `<text>` coordinate 12px higher (`y_top - 34` instead of `y_top - 22`) so `clarify only · freeze tests` sits cleanly above the orange dashed arc apex without clipping or overlap.
2. **Task Card 1 open by default (`_render_task_card`)**: Added `open` attribute when `idx == 0` so the first task card (`click-byte-size-type` in `runs/sample`) loads expanded by default while preserving the `E` expand/collapse-all shortcut.
3. **Positive Control default state (`_render_spec_gate`)**: Defaulted Section 4C (`#pos-control`) to the `2. After Gate Repair` (`pc['final_f2p']`) state—active segmented toggle button, green (`var(--pass)`) progress bar at `pct_final`%, green score label, Round 1 diff title, and visible `#pos-diff-add` block (`#pos-diff-del` hidden)—while keeping interactive toggle support to inspect `1. Sabotaged Spec`.
4. **Verification Matrix `0.0 ✓` pills (`_render_security_matrix`)**: Styled `nop == 0.0` and adversarial cheat `sc == 0.0` cells with emerald `pill-pass` and `0.0 ✓` labels (with `title` tooltips and table subtitle note `0.0 ✓ = blocked / empty baseline`) instead of red `pill-fail`, and styled non-zero cheat scores as `pill-fail`.
5. **Full-width Live Run card (`_render_security_matrix`, `_css`)**: Moved `{live_html}` out of the right column into a full-width card beneath `.matrix-layout`, widened `.matrix-layout` to `1.65fr 1fr` with `align-items: stretch` and slightly tighter table cell padding (`10px 7px`), and converted `.kv-list` into a responsive 3-column grid (2 columns `<=760px`, 1 column `<=540px`) so Section 5 has zero lopsided whitespace.

