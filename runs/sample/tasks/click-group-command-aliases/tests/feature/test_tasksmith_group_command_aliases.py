import pytest

import click
from click.testing import CliRunner


def make_cli():
    @click.group()
    def cli():
        pass

    @cli.command(aliases=["ls", "l"])
    @click.pass_context
    def list(ctx):
        """List things."""
        click.echo(f"list via {ctx.info_name}")

    @cli.command()
    def remove():
        """Remove things."""
        click.echo("remove")

    return cli


def test_aliases_attribute_is_normalised():
    cmd = click.Command("list", aliases=["ls", "l", "ls", "list"])
    assert cmd.aliases == ["ls", "l"]
    assert click.Command("x").aliases == []


def test_invoke_by_alias_and_info_name():
    runner = CliRunner()
    result = runner.invoke(make_cli(), ["ls"])
    assert result.exit_code == 0
    assert result.output == "list via ls\n"
    assert runner.invoke(make_cli(), ["l"]).output == "list via l\n"


def test_canonical_name_still_works():
    assert CliRunner().invoke(make_cli(), ["list"]).output == "list via list\n"


def test_get_command_returns_same_object_for_alias():
    cli = make_cli()
    ctx = click.Context(cli)
    assert cli.get_command(ctx, "ls") is cli.get_command(ctx, "list")
    assert cli.get_command(ctx, "nope") is None


def test_list_commands_has_no_aliases():
    cli = make_cli()
    assert cli.list_commands(click.Context(cli)) == ["list", "remove"]


def test_help_lists_aliases_once():
    result = CliRunner().invoke(make_cli(), ["--help"])
    lines = result.output.splitlines()
    assert "  list (ls, l)  List things." in lines
    assert "  remove        Remove things." in lines
    assert not any(line.strip().startswith(("ls ", "l ")) for line in lines)


def test_alias_conflicting_with_existing_command():
    cli = click.Group("cli")
    cli.add_command(click.Command("ls"))
    with pytest.raises(ValueError) as exc:
        cli.add_command(click.Command("list", aliases=["ls"]))
    assert str(exc.value) == "Alias 'ls' of command 'list' conflicts with existing command 'ls'."
    assert "list" not in cli.commands


def test_alias_already_used_by_other_command():
    cli = click.Group("cli")
    cli.add_command(click.Command("list", aliases=["l"]))
    with pytest.raises(ValueError) as exc:
        cli.add_command(click.Command("load", aliases=["l"]))
    assert str(exc.value) == "Alias 'l' of command 'load' is already an alias of command 'list'."
    assert cli.get_command(click.Context(cli), "l").name == "list"


def test_name_already_used_as_alias():
    cli = click.Group("cli")
    cli.add_command(click.Command("list", aliases=["ls"]))
    with pytest.raises(ValueError) as exc:
        cli.add_command(click.Command("ls"))
    assert str(exc.value) == "Command name 'ls' is already an alias of command 'list'."


def test_reregistering_replaces_aliases():
    cli = click.Group("cli")
    cli.add_command(click.Command("list", aliases=["ls"]))
    new = click.Command("list", aliases=["l"])
    cli.add_command(new)
    ctx = click.Context(cli)
    assert cli.get_command(ctx, "ls") is None
    assert cli.get_command(ctx, "l") is new


def test_unknown_name_error():
    result = CliRunner().invoke(make_cli(), ["zzz"])
    assert result.exit_code == 2
    assert "No such command 'zzz'." in result.output


def test_group_constructor_registers_aliases():
    sub = click.Command("status", aliases=["st"], callback=lambda: click.echo("ok"))
    cli = click.Group("cli", commands=[sub])
    assert CliRunner().invoke(cli, ["st"]).output == "ok\n"


def test_command_collection_resolves_source_aliases():
    collection = click.CommandCollection("all", sources=[make_cli()])
    result = CliRunner().invoke(collection, ["ls"])
    assert result.output == "list via ls\n"
