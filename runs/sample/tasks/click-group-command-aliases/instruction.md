# Command aliases for groups

Users of large CLIs want short names for frequent commands (`tool ls` for `tool list`). Add
first-class command aliases to Click.

## Declaring aliases

* `click.Command` (and therefore every command class) accepts a new keyword argument
  `aliases: Sequence[str] | None = None`. It is stored as the attribute `aliases`, a `list[str]`.
* The stored list keeps the given order, drops duplicates, and drops an alias equal to the
  command's own `name`. Without aliases the attribute is `[]`.
* Because the decorators forward extra keyword arguments to the command class,
  `@group.command(aliases=["ls"])` and `@click.command(aliases=[...])` work too.

## Resolving aliases in a `click.Group`

* When a command is registered on a group (`Group.add_command`, the `@group.command()` /
  `@group.group()` decorators, or the `commands=` argument of `Group(...)`), its aliases are
  registered under the name the command is registered with.
* `Group.get_command(ctx, name)` returns the command for its registered name **or** for any of its
  aliases (the same command object).
* Invoking `cli ls` runs the `list` command. The sub-context's `info_name` is the name that was
  typed (`"ls"`).
* `Group.list_commands(ctx)` still returns only registered command names, never aliases.
* `click.CommandCollection` resolves aliases of commands in its sources as well.
* Unknown names still fail with the usual `No such command 'name'.` usage error (exit code 2).

## Conflicts

Registration raises `ValueError` (and registers nothing) when:

* an alias equals the name of another registered command:
  `Alias 'ls' of command 'list' conflicts with existing command 'ls'.`
* an alias is already an alias of another command:
  `Alias 'l' of command 'load' is already an alias of command 'list'.`
* the name being registered is already an alias of another command:
  `Command name 'ls' is already an alias of command 'list'.`

Registering a command again under the same name replaces it, and the aliases of the old command
for that name are dropped and replaced by the aliases of the new one.

## Help output

In the group's `Commands:` section each command that has aliases is listed once as
`name (alias1, alias2)` followed by its short help, for example:

```
Commands:
  list (ls, l)  List things.
  remove        Remove things.
```

Aliases never get their own rows.
