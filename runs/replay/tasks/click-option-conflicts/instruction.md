# Options that cannot be used together

Many CLIs have options that make no sense together, such as `--json` and `--csv` output
formats. Today every author writes a callback to check this by hand. Add a declarative way to
say that an option conflicts with other parameters.

## API

* `click.Option` (and therefore `@click.option`) accepts a new keyword argument
  `conflicts_with: Sequence[str] | str | None = None`.
* The value lists the **Python names** of other parameters of the same command (the name the
  function receives, for example `"as_csv"` for `@click.option("--csv", "as_csv")`).
* It is stored as the attribute `Option.conflicts_with`, a `tuple[str, ...]` in the given order.
  A single string is treated as one name (`conflicts_with="as_csv"` gives `("as_csv",)`).
  The default is `()`.

## Rules (checked every time the command parses its arguments)

1. **Unknown names.** If a name in `conflicts_with` is not the name of any parameter of the
   command, parsing raises `ValueError` (a programming error, not a usage error) with the
   exact message
   `Option '<name>' declares a conflict with unknown parameter '<other>'.`
   where `<name>` is the declaring option's Python name. This happens on every invocation,
   whether or not the options were used.
2. **Conflict.** If the declaring option **and** one of the listed parameters were both given
   explicitly, the command fails with a usage error (exit code 2) whose message is exactly
   `Option <hint> cannot be used together with <other_hint>.`
   * `<hint>` / `<other_hint>` are the parameters' usual error hints, the same text Click uses in
     other error messages (`Parameter.get_error_hint`): `'--json'`, `'-j' / '--json'` for an
     option with two names, `'[SRC]'` for an optional argument `src`.
   * The output therefore contains, for example:
     `Error: Option '--json' cannot be used together with '--csv'.`
3. **What counts as given.** Only values whose parameter source is
   `ParameterSource.COMMANDLINE` or `ParameterSource.ENVIRONMENT` count. Defaults and
   `default_map` values never conflict. A boolean flag passed in its off form (`--no-csv`) was
   still given on the command line and does count.
4. **One side is enough.** The rule only needs to be declared on one option. The message is
   always written from the declaring option's point of view, whatever order the user typed the
   options in. Parameters are checked in the command's parameter order, and for each one the
   names are checked in `conflicts_with` order; the first conflict found is reported.
5. The declared conflicts can name arguments as well as options.
6. Eager parameters such as `--help` still win: `cli --json --csv --help` prints the help page
   and exits with code 0. Help output is unchanged by `conflicts_with`.
7. Behaviour of commands that do not use `conflicts_with` is unchanged. The check applies to
   groups' own options too.

## Example

```python
@click.command()
@click.option("--json", "as_json", is_flag=True, conflicts_with=["as_csv"])
@click.option("--csv", "as_csv", is_flag=True)
def report(as_json, as_csv):
    ...
```

```
$ report --csv --json
Usage: report [OPTIONS]
Try 'report --help' for help.

Error: Option '--json' cannot be used together with '--csv'.
```
