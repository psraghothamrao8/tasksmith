# Tasksmith scorecard: `runs/sample`

**5/5 tasks verified** · 92 hidden fail-to-pass tests · mean mutation score 0.96 · 15/15 cheat runs scored 0

| Task | Feature | F2P | P2P | Mutation | nop | oracle | lint | Cheats | Verdict |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |
| `click-byte-size-type` | Add a ByteSize parameter type for human-readable sizes | 38 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | verified |
| `click-error-hints` | Actionable hints on ClickException | 12 | 2434 | 0.89 | 0.0 | 1.0 | clean | 3/3 at 0 | verified |
| `click-group-command-aliases` | Command aliases for groups | 13 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | verified |
| `click-option-conflicts` | Declare options that cannot be used together | 13 | 2434 | 0.90 | 0.0 | 1.0 | clean | 3/3 at 0 | verified |
| `click-style-hyperlinks` | Terminal hyperlinks in click.style | 16 | 2434 | 1.00 | 0.0 | 1.0 | clean | 3/3 at 0 | verified |

F2P: hidden tests that fail on the base commit and pass with the reference solution (3 runs). P2P: baseline tests that must keep passing. nop/oracle: Harbor rewards for an empty agent and the reference solution. Cheats: forced-pass conftest, deleted tests, collect-only pytest config.
