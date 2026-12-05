Add a `JsonComplete` shell completion class to `click.shell_completion` (and export it in `click` / `click.shell_completion`).

### Motivation
Tools such as IDE extensions, GUI command runners, and external language servers need to query Click applications for completion candidates programmatically. Standard shell completion handlers output shell-specific format lines (e.g. bash/zsh/fish formats). `JsonComplete` formats completion suggestions as a structured JSON array of objects.

### Public API & Registration
- `click.shell_completion.JsonComplete` is a subclass of `ShellComplete`.
- It is registered under the shell name `"json"` via `add_completion_class` (i.e. `JsonComplete.name = "json"`).
- `JsonComplete` is exposed in `click.shell_completion` and exported in top-level `click`.

### Behaviors & Serialization Rules
1. **Invocation**: When shell completion is invoked with environment variable `_<PROG>_COMPLETE=json_complete`, Click executes `complete()` on `JsonComplete` and outputs a JSON array string to stdout.
2. **Arguments**: `JsonComplete.get_completion_args()` reads `os.environ["COMP_WORDS"]` (parsed via `split_arg_string`) and `os.environ["COMP_CWORD"]` (an integer index into `COMP_WORDS`). `args` are `cwords[1:cword]` and `incomplete` is `cwords[cword]` (or `""` if out of bounds).
3. **Format item**: `JsonComplete.format_completion(item: CompletionItem[str]) -> dict[str, t.Any]` (or `dict[str, str | None]`) returns a dictionary formatted as:
   ```python
   {
       "value": item.value,
       "type": item.type,
       "help": item.help,
   }
   ```
4. **Output format (`complete()`)**:
   - `JsonComplete.complete()` returns a JSON array string representing the list of formatted dictionaries for all matching completion items.
   - `json.dumps(..., ensure_ascii=False)` or standard `json.dumps` should be used so that strings, special characters, and unicode in help strings or values are standard valid JSON.
   - When there are no matching completions, `complete()` returns `"[]"`.
5. **Script source (`source()`)**:
   - `JsonComplete.source()` returns an empty string `""`, as no shell wrapper script is needed for direct completion invocations.

### Example
Given a Click CLI with a `--count` option:
```python
import os
from click.testing import CliRunner
import click

@click.command()
@click.option("--count", help="Number of repetitions")
def cli(count):
    pass

runner = CliRunner()
result = runner.invoke(cli, env={"_CLI_COMPLETE": "json_complete", "COMP_WORDS": "cli --c", "COMP_CWORD": "1"})
print(result.output)
# Output:
# [{"value": "--count", "type": "plain", "help": "Number of repetitions"}]
```
