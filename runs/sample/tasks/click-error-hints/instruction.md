# Actionable hints on Click errors

Error messages often need a second line telling the user what to do next ("Run 'tool login'
first."). Today authors have to squeeze that into the message, which also changes
`str(exc)` and `format_message()`. Add a separate, optional **hint** to Click's exceptions.

## API

* `click.ClickException(message, *, hint=None)`
* `click.UsageError(message, ctx=None, *, hint=None)`
* `click.BadParameter(message, ctx=None, param=None, param_hint=None, *, hint=None)`

`hint` is **keyword-only** (passing it positionally must raise `TypeError` as for any
unexpected positional argument) and has the type `str | None`, default `None`.
It is stored on the exception as the public, writable attribute `hint`. Every `ClickException`
instance has the attribute (`None` when not given), and it may be assigned after construction;
`show()` uses the value present at display time.

## Display rules

* `format_message()` and `str(exc)` are unchanged: the hint is never part of them.
* `show(file=None)` prints everything it printed before, then, if `hint` is a non-empty string,
  one more block to the same stream (stderr by default, or the given `file`), with the same
  color setting:
  ```
  Hint: <hint>
  ```
* A multi-line hint keeps its line breaks; every line after the first is indented with six
  spaces so it lines up under the text after `Hint: `:
  ```
  Hint: first line
        second line
  ```
* `None` or an empty string prints no hint line at all.
* For `UsageError` (and subclasses such as `BadParameter`), the usage line and the
  "Try '... --help' for help." line come first, then the `Error: ...` line, then the hint.
* Exit codes are unchanged (1 for `ClickException`, 2 for usage errors).

## Example

```python
@click.command()
def deploy():
    raise click.ClickException("Not logged in.", hint="Run 'tool login' first.")
```

```
$ deploy
Error: Not logged in.
Hint: Run 'tool login' first.
```
