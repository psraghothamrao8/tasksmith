# Planted gaps in `click-option-conflicts`

Removed from instruction.md before running `tasksmith spec`:

```
1. **Unknown names.** If a name in `conflicts_with` is not the name of any parameter of the
   command, parsing raises `ValueError` (a programming error, not a usage error) with the
   exact message
   `Option '<name>' declares a conflict with unknown parameter '<other>'.`
   where `<name>` is the declaring option's Python name. This happens on every invocation,
   whether or not the options were used.
```

```
3. **What counts as given.** Only values whose parameter source is
   `ParameterSource.COMMANDLINE` or `ParameterSource.ENVIRONMENT` count. Defaults and
   `default_map` values never conflict. A boolean flag passed in its off form (`--no-csv`) was
   still given on the command line and does count.
```
