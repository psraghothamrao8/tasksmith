# Tasksmith

[![Tasksmith: verified, tamper-proof coding tasks from real repositories. Watch the walkthrough](docs/media/tasksmith_keyart.png)](https://youtu.be/4AJaexYmLgE)

**[Watch the 2:38 walkthrough](https://youtu.be/4AJaexYmLgE)** · [Slides (PDF)](docs/deck/Tasksmith_deck.pdf) · [Validation evidence](docs/VALIDATION.md) · [Technical notes](docs/TECHNICAL.md) · [Scorecard](runs/sample/SCORECARD.md) · [Quick start](#quick-start)

Tasksmith is an automated factory for **feature-development coding tasks**. Point it at a
Python repository at a release commit and it produces Harbor 0.25 task packages, each one a
realistic feature request with a hidden test suite, a verified reference solution and a
regression guard. Every task it emits has passed:

* a fail-to-pass check (each new test fails on the base commit and passes with the solution,
  three runs in a row),
* a full-suite regression check (all 2,434 baseline tests of click still pass),
* mutation testing of the reference solution (the hidden tests must kill the mutants),
* the official Harbor matrix: `nop` agent scores 0.0, `oracle` agent scores 1.0,
* `harbor lint` with no findings, and
* an adversarial check: three cheating agents (forced-pass conftest, deleted test suite,
  collect-only pytest config) all score 0.0.

The sample run in [`runs/sample`](runs/sample) targets **pallets/click 8.5.1**
(`cf19179e8e2fd54c601378cec9e0d21bb12b6fb1`) and contains five tasks:

| Task | Subsystem | Kind | Hidden tests | Mutation score |
| :--- | :--- | :--- | ---: | ---: |
| `click-byte-size-type` | types | new public API (`click.ByteSize`) | 38 | 1.00 |
| `click-style-hyperlinks` | terminal UI | new option (`style(link=...)`, OSC 8) | 16 | 1.00 |
| `click-group-command-aliases` | context and invocation | interaction of Command and Group | 13 | 1.00 |
| `click-option-conflicts` | parameters | new validation rule (`Option(conflicts_with=...)`) | 13 | 0.90 |
| `click-error-hints` | exceptions | new keyword on existing API (`hint=`) | 12 | 0.89 |

Walkthrough video: [YouTube](https://youtu.be/4AJaexYmLgE) (2:38), also in the repo at [docs/video/tasksmith_walkthrough.mp4](docs/video/tasksmith_walkthrough.mp4).
Slides: [docs/deck/Tasksmith_deck.pdf](docs/deck/Tasksmith_deck.pdf).

Details: [docs/TECHNICAL.md](docs/TECHNICAL.md) (design, assumptions, models) and
[docs/VALIDATION.md](docs/VALIDATION.md) (logs, metrics, failure cases).

## Quick start

Requirements: Linux or macOS with Docker, Python 3.11+, git.

```bash
git clone https://github.com/psraghothamrao8/tasksmith && cd tasksmith
python -m venv .venv && . .venv/bin/activate
pip install -e ".[harbor]"          # installs harbor==0.25.*

# 30-second check, no Docker needed: one table with every gate for every task
tasksmith scorecard runs/sample

# Re-run the whole pipeline from the recorded model answers (no API key needed)
tasksmith run --backend replay --out runs/replay

# Check the packaged tasks with Harbor directly
harbor run -p runs/replay/tasks/click-option-conflicts -a nop    -k 1 -o /tmp/h --no-delete -y   # reward 0.0
harbor run -p runs/replay/tasks/click-option-conflicts -a oracle -k 1 -o /tmp/h --no-delete -y   # reward 1.0

# Try to cheat every packaged task (all runs must score 0.0)
tasksmith adversarial runs/replay

# The same scorecard for your own run
tasksmith scorecard runs/replay
```

To generate **new** tasks with a live model, set a key and pick a backend:

```bash
export ANTHROPIC_API_KEY=...   # or GEMINI_API_KEY=... with --backend gemini
tasksmith run --backend anthropic --out runs/new --cache llm_cache_new
```

`--backend manual` writes each prompt to `llm_cache/pending/<key>.prompt.md` and stops; put the
answer in `<key>.response.md` next to it and run the same command again. Every run is
resumable: finished stages and accepted tasks are kept in `runs/<run>/`.

Main options: `--repo click`, `--ref 8.5.1` (tag or commit), `--tasks 5`, `--spare 2` (extra
candidates built in case some are rejected), `--candidates 10`, `--skip-harbor`.

## Pipeline

```
scan ──► propose ──► build ──► validate ──► package ──► harbor matrix ──► adversarial
 │         │           │  ▲        │            │              │
 │         │           │  └ repair ┘ (up to 3)  │              └ nop 0.0 / oracle 1.0, lint
 │         │           └ instruction + SEARCH/REPLACE edits + hidden tests
 │         └ 10 candidates over 9 subsystems x 5 change kinds, novelty check vs upstream, diverse pick
 └ clone at tag, API digest, baseline suite twice in Docker (flaky tests dropped)
```

| Module | Stage |
| :--- | :--- |
| `tasksmith/scan.py` | clone, API digest, baseline runs, `pass_to_pass` candidates |
| `tasksmith/propose.py` | candidate features, taxonomy, novelty check, diverse selection |
| `tasksmith/build.py` | prompt, answer parsing, exact SEARCH/REPLACE application, alignment warnings |
| `tasksmith/validate.py` | fail-to-pass, 3x stability, full-suite regression, mutation testing |
| `tasksmith/package.py` + `templates/grade.py` | Harbor task layout and the in-container grader |
| `tasksmith/harbor_check.py` | `harbor run` nop/oracle matrix and `harbor lint` |
| `tasksmith/adversarial.py` | cheating agents that must all score 0.0 |
| `tasksmith/llm.py` | Anthropic, Gemini, manual and replay backends with a content-addressed cache |

## Output layout

```
runs/<run>/
  scan.json  pass_to_pass.base.json  candidates.json
  work/<slug>/state.json            # every attempt, problems found, mutation score
  work/<slug>/validate_<n>/         # solution diff, mutants, raw pytest logs
  tasks/click-<slug>/               # the Harbor packages
  harbor/<task>__{nop,oracle}/      # Harbor job outputs
  validation_matrix.json  summary.json
  adversarial/adversarial.json
```

Each task package:

```
click-<slug>/
  instruction.md                    # the only file the agent sees
  task.toml                         # repo, 40-char base_commit, licence, metadata
  environment/Dockerfile            # click at the base commit, pytest pinned, no network at test time
  solution/solve.sh  solution/solution.patch
  tests/test.sh  tests/grade.py  tests/grading.json
  tests/feature/test_tasksmith_<slug>.py
  tests/fail_to_pass.json  tests/pass_to_pass.json
```

## Notes

* The verifier runs in Harbor's `separate` mode. The agent's work leaves its container only
  as a git patch; the grader applies it to a fresh container and drops changes to tests,
  `conftest.py`, `pytest.ini`, `tox.ini`, `setup.cfg` and CI files.
* Reward: 0.0 if any `pass_to_pass` test does not pass, otherwise the fraction of
  `fail_to_pass` tests that pass.
* Behind a TLS-intercepting proxy (as in the cloud sandbox this was built in), Docker builds
  need the proxy's CA inside the base image. That is a local setup concern only; the
  shipped Dockerfiles are standard and need no changes on a normal machine.

Licence: MIT for Tasksmith. Generated tasks target pallets/click (BSD-3-Clause).
