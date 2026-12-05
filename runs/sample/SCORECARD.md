# Tasksmith scorecard: `runs/sample`

**5/5 tasks verified** · 92 hidden fail-to-pass tests · mean mutation score 0.96 · 15/15 cheat runs scored 0

**spec alignment: 48 requirements traced over 62 hidden test functions · 0 unstated checks · 1 gaps found by an independent blind solver (gemini-3.5-flash) · 1 clarifications · 0 open · blind solver full reward on 3/5 tasks**

| Task | Feature | F2P | P2P | Mutation | nop | oracle | lint | Cheats | Spec alignment | Verdict |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- | :--- |
| `click-byte-size-type` | Add a ByteSize parameter type for human-readable sizes | 38 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | R11 +1 blind 38/38 +regr | verified |
| `click-error-hints` | Actionable hints on ClickException | 12 | 2434 | 0.89 | 0.0 | 1.0 | clean | 3/3 at 0 | R7 +0 blind 12/12 | verified |
| `click-group-command-aliases` | Command aliases for groups | 13 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | R14 +0 blind 12/13 +regr | verified |
| `click-option-conflicts` | Declare options that cannot be used together | 13 | 2434 | 0.90 | 0.0 | 1.0 | clean | 3/3 at 0 | R9 +0 blind 13/13 | verified |
| `click-style-hyperlinks` | Terminal hyperlinks in click.style | 16 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | R7 +0 blind 16/16 | verified |

F2P: hidden tests that fail on the base commit and pass with the reference solution (3 runs). P2P: baseline tests that must keep passing. nop/oracle: Harbor rewards for an empty agent and the reference solution. Cheats: forced-pass conftest, deleted tests, collect-only pytest config. Spec alignment (`tasksmith spec`): R = requirements traced in instruction.md, + = clarification sentences added after an independent model's blind solve exposed a gap, blind = hidden feature tests that model's single-shot solution passed, +regr = it also broke an existing test (Harbor reward 0). A difficulty signal, not expected to be perfect.
