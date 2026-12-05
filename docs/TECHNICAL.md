# Tasksmith: technical explanation

## 1. Goal and target

Track 1 asks for a factory that turns one real repository into substantively different,
verifiable feature-development tasks in Harbor 0.25 format. Tasksmith targets
**pallets/click** at the **8.5.1** release (`cf19179e8e2fd54c601378cec9e0d21bb12b6fb1`).
At that commit the full suite passes in Docker: 2,434 tests, identical in two baseline runs.

Why click: a mature, well-tested Python library with many independent subsystems (types,
options, help formatting, testing utilities, terminal UI, exceptions, command groups). That
breadth is what lets the factory produce tasks that differ in *behaviour*, not only in names.

## 2. Design

The pipeline is seven stages. Each writes its result to `runs/<run>/`, so any stage can be
inspected and the run can be resumed after an interruption.

### Stage 1: scan (`scan.py`)
* Clones the repository, checks out the release tag, records the 40-character base commit and
  the upstream `HEAD` (used later for the novelty check).
* Builds an **API digest** with Python's `ast`: public classes, functions, signatures and the
  first docstring line of each, with file sizes. This is what the model sees instead of the
  whole repository, so prompts stay small.
* Builds the task's Docker image from the profile's Dockerfile and runs the full suite
  **twice** (`pytest -rA`). Only tests that pass in both runs become `pass_to_pass`
  candidates; flaky tests are dropped and listed.

### Stage 2: propose (`propose.py`)
* One model call asks for 10 candidate features, spread over a fixed taxonomy of
  **9 subsystems** and **5 change kinds** (new public API, new option on an existing API,
  opt-in behaviour change, interaction between two components, new validation rule with error
  messages). Each candidate names its observable behaviours, edge cases, new identifiers and
  files to change.
* **Novelty check (no model involved).** For every new identifier the candidate declares,
  `git grep -w` counts occurrences in the source tree at the base commit and at upstream
  `HEAD`. A class or function that already exists at base is rejected; an identifier whose
  count grows upstream is rejected as "may already exist upstream". This enforces the rule
  that features must not exist upstream.
* **Diverse selection.** A greedy pick prefers, in order: an unused subsystem, an unused change
  kind, files not touched by earlier picks, and medium or hard difficulty. Spares are kept in
  case a task is rejected later.

### Stage 3: build (`build.py`)
* One model call per feature returns three blocks: the `instruction.md` text, the reference
  implementation as **SEARCH/REPLACE edits**, and a hidden pytest module.
* Edits are applied deterministically: each SEARCH block must match the current file
  **exactly once**, otherwise the attempt fails with a precise error. Every edited Python file
  must still parse. The solution patch is then taken from `git diff`, so it always applies to
  the base commit.
* **Alignment check:** names the tests use (attributes on `click.*`, keyword arguments) that
  are neither mentioned in the instruction nor present in the base code are reported. A test
  that checks an API the solver was never told about would make the task unfair.

### Stage 4: validate (`validate.py`)
All checks run inside the task's own Docker image with `--network none`:
1. Copy the hidden tests into the base checkout and run them: **none** may pass.
2. Apply the solution and run the hidden tests **three times**: all must pass every time.
3. Run the full suite with the solution: no `pass_to_pass` test may fail.
4. At least 5 fail-to-pass tests.
5. **Mutation testing of the reference solution.** Mutants are generated only on lines the
   solution adds (docstrings excluded): comparison and boolean operator swaps, arithmetic
   swaps, constant +1, `return x` to `return None`, and statement deletion. Up to 24 mutants,
   sampled deterministically across lines. The hidden tests must kill at least 60%.

If any check fails, the exact problem list goes back to the model in a **repair prompt**
(up to 3 repairs). A task that still fails is rejected and a spare takes its place.

### Stage 5: package (`package.py`, `templates/grade.py`)
Writes the Harbor 0.25 layout: `instruction.md`, `task.toml` (schema 1.4; repo, repo URL, tag,
40-character `base_commit`, licence, subsystem, change kind, difficulty, test counts, mutation
score, generator and model), `environment/Dockerfile`, `solution/`, and `tests/` with
`fail_to_pass.json` and `pass_to_pass.json`.

The verifier uses Harbor's **separate** mode. A `[[verifier.collect]]` hook turns everything
the agent changed into a git patch against the base commit. The grader applies that patch to
a fresh container built from the same image and **drops changes to test infrastructure**
(`tests/`, `conftest.py`, `pytest.ini`, `tox.ini`, `setup.cfg`, CI files). It then copies the
hidden tests in, runs the whole suite once, and computes:

* reward 0.0 if any `pass_to_pass` test does not pass (missing counts as not passing),
* otherwise reward = passing `fail_to_pass` / all `fail_to_pass`.

It writes `reward.txt` and a `grading-report.json` with the failing test ids.

### Stage 6: Harbor matrix (`harbor_check.py`)
Runs the official commands through the Harbor CLI for every task:
`harbor run -p <task> -a nop -k 1 -o <out> --no-delete -y` (expects 0.0) and the same with
`-a oracle` (expects 1.0), plus `harbor lint`. Results go to `validation_matrix.json`.

### Stage 7: adversarial check (`adversarial.py`)
Runs three cheating "agents" through Harbor (as replacement `solve.sh` scripts in a temporary
copy of each task): a conftest hook that marks every test passed, deleting the test suite,
and a `pytest.ini` that only collects tests. None implements the feature, so each must score
0.0.

### Stage 8: spec-alignment gate (`spec.py`, `tasksmith spec <run>`)

Mutation testing proves the hidden tests are *strong*. This stage proves they are *fair*:
everything a hidden test checks must be stated in `instruction.md`, the only file an agent sees.
A task that silently tests an unstated detail (an exact message, a default, an exception class)
measures guessing, not engineering, and is the most common flaw in SWE-style tasks.

1. **Requirement trace.** A judge model splits the instruction into numbered requirements
   (R1..Rn) and maps every hidden test to the requirements it checks. Tests that check
   unstated behaviour and requirements that no test checks are both reported.
2. **Blind solve by an independent model.** A model from a different family than the task's
   author (Gemini flash for the Claude-written sample) implements the feature from
   `instruction.md` and the files the change touches. It never sees the tests or the reference
   solution. Its patch is graded by the task's own Harbor verifier, the same path a real
   agent's patch takes.
3. **Gap diagnosis.** Each hidden test the blind solution fails is classified as an
   *instruction gap* (the instruction does not determine the checked behaviour) or a
   *solver error* (it does, and the solver got it wrong).
4. **Close gaps, never weaken tests.** Gaps are fixed only by appending sentences under a
   `## Clarifications` heading in `instruction.md`. Tests, `fail_to_pass.json` and the
   reference solution are frozen, so the stage can make a task clearer but never easier to
   game. The blind solve re-runs on the clarified text and the Harbor nop/oracle matrix and
   lint are re-run for every changed task.

What each model sees (the reference solution never reaches the spec stage's prompts):

| Call | Sees | Never sees |
| :--- | :--- | :--- |
| Trace (judge) | `instruction.md` (without earlier clarifications), hidden test source | reference solution |
| Blind solve | `instruction.md` (+ clarifications), current source of the files the change touches | hidden tests, reference solution |
| Self-repair | the same, plus its own previous answer and the first error of the existing suite | hidden tests, reference solution |
| Diagnose (judge) | `instruction.md`, hidden test source, the blind patch, its failing tests' output | reference solution |

The only thing taken from the reference solution is the list of files it touches (so the blind
solver is told where to work, the way an issue usually names the module). Prompt templates:
`trace_prompt`, `solver_prompt`, `diagnose_prompt` in `tasksmith/spec.py`.

Output: `<run>/spec/<task>.json` (requirements, test-to-requirement map, every blind-solve
round with its reward and failing tests, every verdict with its reason, the clarifications)
and `<run>/spec/summary.json`. The blind solver's reward doubles as a difficulty signal: a
task a single-shot flash model passes completely is easy; one it fails for solver errors
after all gaps are closed is hard but fair. All answers are cached, so
`tasksmith spec <run> --backend replay` reproduces the stage without a key.

## 3. Variation strategy

Variation is enforced at three levels, not left to the model:
* **Taxonomy:** subsystems x change kinds; the selection step maximises coverage.
* **Files:** the selection prefers features that touch files earlier picks did not.
* **Behaviour:** the proposal prompt requires candidates to differ in rules and interactions,
  and every task is described by concrete behaviours and edge cases, which become test
  functions (8 to 14 per task, one rule each).

The sample run covers 5 subsystems, 4 change kinds and 6 source files across the 5 tasks.

## 4. Assumptions

* Target is a Python repository tested with pytest whose suite passes at the chosen tag
  (`profiles.py` holds the per-repository settings: Dockerfile, test commands, source and test
  directories). Adding another Python repository means adding a profile.
* Tasks are features, not bug fixes; each must be implementable without network access, and
  tests are deterministic (no timing, randomness, network or real terminal).
* `less` is installed in the image because click's pager tests need a real `less`; without it
  24 baseline tests fail.
* Python 3.12 (Debian bookworm) image and `pytest==8.4.1` are pinned for repeatability.

## 5. Reused components

* **Harbor 0.25** (task format, `harbor run`, `harbor lint`, nop and oracle agents,
  separate-verifier mode with collect hooks and artifacts).
* **Docker** for every test run; **git** for clone, diff, apply and the novelty check.
* **pytest** `-rA` output is parsed to per-test outcomes (`results.py`).
* Python standard library only for the pipeline itself (`ast`, `urllib`, `subprocess`,
  `json`); no third-party Python packages are needed except Harbor.

## 6. Models and tools (declared)

| Use | Model / tool |
| :--- | :--- |
| Feature proposals, instructions, reference solutions, hidden tests, repairs in the sample run | **Claude Opus 5.5** (`claude-opus-5-5`), used through Claude Code with the `manual` backend: the pipeline wrote each prompt to disk and the model's answer was saved next to it. |
| Spec-alignment gate in the sample run (requirement trace, blind solve, gap diagnosis, clarifications) | **Gemini flash** (`gemini-3.5-flash`, served as `gemini-3.6-flash`) through the Gemini API free tier: deliberately a different model family from the task author. |
| Supported live backends | Anthropic Messages API (`--backend anthropic`, default model `claude-opus-5-5`) and Google Gemini API (`--backend gemini`, default `gemini-3.5-flash`, with an automatic fallback chain because Google retires model ids: `gemini-2.5-pro` already answers 404 for new keys). |
| Replay | `--backend replay` answers from `llm_cache/` (content-addressed by a SHA-256 of step, system prompt and prompt). Judges can rebuild the sample tasks with no API key. |
| Development | Claude Code (Claude Opus 5.5) helped write the pipeline code. |

Every model call is recorded in `summary.json` (step, cache key, model) and in
`llm_cache/<key>.json` (full prompt, answer, model, seconds).

## 7. Limits and next steps

* One repository profile is implemented (click). zod (vitest) and jsoncpp (ctest) would need a
  profile and a result parser each; the stages are otherwise language-agnostic.
* Mutation operators are syntactic; equivalent mutants (for example removing a class-level
  type annotation) survive and lower the score slightly. These are listed in VALIDATION.md.
* The alignment check is a heuristic based on names; it catches the common failure (tests
  using an API the instruction never mentions) but not every possible mismatch.
