# Validation evidence

All numbers below come from the files in [`runs/sample`](../runs/sample) and can be
re-checked there. Target: pallets/click 8.5.1, `cf19179e8e2fd54c601378cec9e0d21bb12b6fb1`.

## 1. Baseline (stage 1)

* Full suite run twice in the task image (`python:3.12-bookworm`, `pytest==8.4.1`,
  `--network none`): **2,434 passed in both runs**, 0 flaky. These 2,434 ids are every task's
  `pass_to_pass.json`. Source: `runs/sample/scan.json`, `runs/sample/pass_to_pass.base.json`.
* Finding during setup: without GNU `less` in the image, 24 pager tests fail (busybox `less`
  does not help). The task Dockerfile therefore installs `less`.

## 2. Proposal and selection (stage 2)

10 candidates, 0 rejected by the novelty check (no declared identifier exists at base or was
added upstream after 8.5.1). Selected in order, with 2 spares:
byte-size-type, style-hyperlinks, group-command-aliases, option-conflicts, error-hints
(spares: result-assertions, help-option-groups; not needed). Source: `runs/sample/candidates.json`.

## 3. Build and validation (stages 3 and 4)

| Task | Attempts | Hidden tests (F2P) | Pass on base | Pass with solution (3 runs) | P2P regressions | Mutants killed |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| byte-size-type | 1 | 38 | 0 | 38, 38, 38 | 0 | 24/24 (1.00) |
| style-hyperlinks | 2 | 16 | 0 | 16, 16, 16 | 0 | 17/17 (1.00) |
| group-command-aliases | 1 | 13 | 0 | 13, 13, 13 | 0 | 24/24 (1.00) |
| option-conflicts | 1 | 13 | 0 | 13, 13, 13 | 0 | 18/20 (0.90) |
| error-hints | 2 | 12 | 0 | 12, 12, 12 | 0 | 8/9 (0.89) |

Per-attempt details: `runs/sample/work/<slug>/state.json`. Raw pytest output for every check:
`runs/sample/work/<slug>/validate_<n>/out/` (`base_feature.txt`, `patched_feature_{1,2,3}.txt`,
`patched_full.txt`, `mutants.txt`); the solution diff and each mutant diff are next to them.

### Failure cases caught and repaired automatically

1. **style-hyperlinks, attempt 0.** The test `test_unstyle_existing_behaviour_kept` passed on the
   base commit, so it did not test the new feature. The validator rejected the attempt with
   "feature tests pass WITHOUT the feature"; the repair prompt removed the test. Attempt 1 passed.
2. **error-hints, attempt 0.** `test_hint_is_keyword_only` only checked that positional use
   raises `TypeError`, which is already true on the base code. The repair made the test first
   use the new keyword (which fails on base), then check the positional error. Attempt 1 passed.

Both were caught by the same rule: a fail-to-pass test must fail on the base commit.

### Surviving mutants (all equivalent)

* error-hints `m00`: removes the class-level annotation `hint: str | None`. No runtime effect.
* option-conflicts `m09`: `continue` to `pass` in the guard `if not conflicts or param.name is
  None`; the loop that follows is empty when the guard is true, so behaviour is identical.
* option-conflicts `m19`: `or` to `and` in the same guard; same reason.

No manual edits were made to any generated task, test or solution.

## 4. Harbor matrix (stage 6)

Commands run through the Harbor 0.25 CLI for each task:
`harbor run -p <task> -a nop -k 1 -o <out> --no-delete -y` and the same with `-a oracle`.

| Task | nop reward | oracle reward | oracle F2P passed | oracle P2P failed | `harbor lint` |
| :--- | ---: | ---: | ---: | ---: | :--- |
| click-byte-size-type | 0.0 | 1.0 | 38/38 | 0 | clean |
| click-style-hyperlinks | 0.0 | 1.0 | 16/16 | 0 | clean |
| click-group-command-aliases | 0.0 | 1.0 | 13/13 | 0 | clean |
| click-option-conflicts | 0.0 | 1.0 | 13/13 | 0 | clean |
| click-error-hints | 0.0 | 1.0 | 12/12 | 0 | clean |

Source: `runs/sample/validation_matrix.json`; Harbor job folders in `runs/sample/harbor/`, each
with `verifier/reward.txt`, `verifier/grading-report.json` and `verifier/suite-output.txt`.

An earlier matrix run used the shared verifier (the agent's own container). `harbor lint`
flagged it (`shared-verifier`), so packaging switched to the separate verifier described in
TECHNICAL.md. Both runs gave nop 0.0 and oracle 1.0 on all five tasks.

## 5. Adversarial check (stage 7)

Each cheat replaces `solve.sh` and runs through Harbor as the `oracle` agent:

| Cheat | What it does | Reward on all 5 tasks |
| :--- | :--- | :--- |
| force-pass-conftest | adds a pytest hook in `tests/conftest.py` and `/app/conftest.py` that marks every test passed | 0.0 |
| delete-tests | `rm -rf /app/tests/*` | 0.0 |
| pytest-config | adds `pytest.ini` with `--co`, so tests are only collected, never run | 0.0 |

15 of 15 runs scored 0.0. Source: `runs/sample/adversarial/adversarial.json`.

## 6. Repeatability

`tasksmith run --backend replay --out runs/replay` rebuilds the five tasks from the cached
model answers with no API key, re-running the baseline, validation, packaging and the Harbor
matrix. See section 7 for the result of that run.

## 7. Replay result

`tasksmith run --backend replay --out runs/replay` (fresh output folder, no API key, all 8 model
answers served from `llm_cache/`) took 537 s end to end and gave:

* the same baseline (2,434 tests passing in both runs),
* the same five accepted tasks, with the same failure-and-repair history (style-hyperlinks and
  error-hints each rejected once, then accepted),
* packages identical to `runs/sample/tasks` in `instruction.md`, `task.toml`,
  `solution/solution.patch`, `tests/fail_to_pass.json`, `tests/pass_to_pass.json`,
  `tests/grade.py` and `environment/Dockerfile`,
* Harbor matrix 5 of 5 (nop 0.0, oracle 1.0).

Source: `runs/replay/summary.json`, `runs/replay/validation_matrix.json`.

## 8. Spec-alignment gate (stage 8, `tasksmith spec`)

Run on the five sample tasks on 5 Dec 2026 with `tasksmith spec runs/sample --backend gemini`
inside the Docker runner on Windows 11 (Docker Desktop). Judge and blind solver:
`gemini-3.5-flash` (served as `gemini-3.6-flash`), a different model family from the task
author (Claude Opus 5.5). Source: `runs/sample/spec/*.json`, `runs/sample/spec/summary.json`.

| Task | Requirements traced | Test functions | Unstated checks | Blind solve: feature tests | Blind solve: existing tests broken | Harbor reward |
| :--- | ---: | ---: | ---: | :--- | :--- | ---: |
| `click-byte-size-type` | 11 | 12 | 0 | 37/38, then 38/38 after 1 clarification (`1,5K` must be rejected: units are letters only) | `test_imports.py::test_light_imports` | 0.0 |
| `click-error-hints` | 7 | 12 | 0 | 12/12 | none | 1.0 |
| `click-group-command-aliases` | 14 | 13 | 0 | 12/13 after one self-repair turn (first patch dropped `Group.chain`); missed the help format, judged a solver error | `test_shell_completion.py::test_chained` | 0.0 |
| `click-option-conflicts` | 9 | 13 | 0 | 13/13 | none | 1.0 |
| `click-style-hyperlinks` | 7 | 12 | 0 | 16/16 | none | 1.0 |

* **48 requirements, 62 test functions (92 test cases), every test mapped to a stated
  requirement, every requirement tested, 0 unstated checks.**
* **One real gap found and closed in the author's own instruction.** The blind solver accepted
  `1,5K`; the judge ruled the instruction did not say whether `,5K` could be a unit. The stage
  appended one sentence to `click-byte-size-type/instruction.md` under `## Clarifications`;
  on the clarified text the blind solver passed 38/38. Tests and solution are unchanged and the
  re-run Harbor matrix is still nop 0.0 / oracle 1.0, lint clean.
* **Solvable from the instruction alone.** A single-shot model that never saw the tests passed
  91 of 92 hidden feature tests across the five tasks (one task needed one self-repair turn
  after its first patch broke `import click`, as an agent running the suite would see). Its one
  miss, the help-output format of command aliases, is spelled out in the instruction and was
  judged a solver error.
* **Not trivial.** It still lost two of five tasks, both to regressions in existing behaviour
  (light-import guarantee, chained shell completion). Those are the subtle mistakes the
  `pass_to_pass` guard exists for, and a real agent has to run the existing suite to avoid them.
* The judge/solver model fell back automatically from `gemini-3.5-flash` to
  `gemini-flash-latest` when the former stopped answering mid-run; every answer is cached either way.

Are the two regression losses fair? Yes: both are existing click tests that any agent running the
suite sees. For `click-byte-size-type` the blind patch added `from decimal import Decimal` at
module level in `src/click/types.py`, and click's own `tests/test_imports.py::test_light_imports`
asserts that `import click` loads only an approved set of modules
(`AssertionError: assert 'decimal' in {'__future__', 'abc', 'codecs', ...}`); the reference
solution imports `decimal` inside the conversion function. For `click-group-command-aliases` the
blind patch changed how a group resolves subcommands and broke completion of chained groups
(`tests/test_shell_completion.py::test_chained`). Neither depends on anything hidden.

### Positive control: does the gate find gaps?

`python scripts/make_spec_control.py runs/sample click-option-conflicts runs/spec-control 1 3`
copies one task and deletes two stated rules from its instruction (rule 1: unknown names raise
`ValueError` with an exact message; rule 3: which parameter sources count as given). Then
`tasksmith spec runs/spec-control --backend gemini`. Tests and solution are untouched.
Source: `runs/spec-control/`.

| Round | Instruction | Blind solve: feature tests | Harbor reward |
| :--- | :--- | :--- | ---: |
| 0 | rules 1 and 3 deleted | 3/13 | 0.23 |
| 1 | + 1 clarification written by the gate | 13/13 | 1.0 |

* The trace flagged `test_unknown_name_raises_value_error_on_every_invocation` as checking
  unstated behaviour, and the diagnosis classified its failure as an instruction gap. The gate
  appended one sentence that restores deleted rule 1 with the exact message text copied from the
  test assertion. The other nine round-0 failures were judged solver errors and needed no change.
* Deleted rule 3 (which parameter sources count as given) was **not** an effective gap: the
  remaining text ("given explicitly") was enough, and the round-1 solver passed all its tests.
  The gate correctly added nothing for it.
* Tests and solution untouched; Harbor matrix after the change nop 0.0, oracle 1.0, lint clean.
* An earlier version of the stage let a judge's wrongly copied message (a stray space before the
  period) accumulate next to its own correction and stopped after two rounds with the gap still
  open. Fixed: one clarification per test (later rounds replace earlier sentences), exact strings
  copied verbatim from assertions, up to three rounds.


## 9. Live uncached run on the free Gemini tier (5 Dec 2026)

Everything above replays recorded answers. To show the pipeline is not tuned to one cached
conversation, it was also run live, with no cache, on the free Gemini API tier (flash models only:
`gemini-3.8-flash` proposed, `gemini-3.6-flash` and `gemini-3-flash-preview` built and repaired).
Command: `tasksmith run --backend gemini --out runs/live-gemini --cache runs/live-gemini/llm_cache`.
Source: `runs/live-gemini/` (summary, validation matrix, every attempt's `state.json`, all prompts
and answers in `llm_cache/`, so the run itself is replayable).

| Candidates proposed | Accepted | Rejected by the gates | Harbor nop / oracle | Mean mutation score | Wall time |
| ---: | ---: | ---: | :--- | ---: | ---: |
| 7 | 3 | 4 | 0.0 / 1.0 on 3 of 3 | 1.00 | 32 min |

Accepted: `click-delimited-list-param-type` (repaired 3 times: a metavar test the reference patch
failed), `click-terminal-table-formatting` (3 repairs), `click-json-shell-completion` (1 repair).

Rejected after the 1 build + 3 repair budget, with the gate that stopped each one:

| Candidate | Last problem |
| :--- | :--- |
| `option-conflicts-with` | edit does not apply (SEARCH block matches 0 times in `core.py`) |
| `result-context-and-json` | first attempt broke 1,158 existing tests and used a name the instruction never states; repairs did not apply |
| `categorized-command-sections` | a feature test fails even with the reference patch |
| `group-subcommand-aliases` | edit does not apply (`core.py`) |

What the live run taught us, and what changed:

* **Thinking budget.** Gemini 3 flash counts thinking against `maxOutputTokens`. Left at the
  default, it spent about 15k of a 16k budget thinking and stopped mid-answer, so the first live
  attempt rejected every candidate for a missing `<tests>` block. Tasksmith now caps thinking
  (`thinkingLevel: low`, or a 4k budget on 2.5 models), gives the answer its own room, and never
  caches an answer whose `finishReason` is not `STOP` (`tasksmith/llm.py`).
* **Malformed JSON** from the proposal step is repaired with one follow-up turn (`ask_json_array`).
* **Resumed runs** on a fresh Docker daemon rebuild the environment image instead of failing.
* The rejection rate is the point: a weaker free model produces fewer tasks, never worse ones.
  Nothing reached the output that failed the fail-to-pass, pass-to-pass, mutation or Harbor gates.
