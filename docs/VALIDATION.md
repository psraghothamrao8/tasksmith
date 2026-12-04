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
