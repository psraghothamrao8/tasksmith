import pytest
import click
from click.testing import CliRunner

def test_group_accepts_aliases_dict():
    @click.group(aliases={"co": "checkout"})
    def cli():
        pass

    @cli.command()
    def checkout():
        click.echo("checkout ran")

    runner = CliRunner()
    result = runner.invoke(cli, ["co"])
    assert result.exit_code == 0
    assert "checkout ran" in result.output

def test_command_decorator_accepts_aliases():
    @click.group()
    def cli():
        pass

    @cli.command(aliases=["st", "stat"])
    def status():
        click.echo("status ran")

    runner = CliRunner()
    res1 = runner.invoke(cli, ["st"])
    assert res1.exit_code == 0
    assert "status ran" in res1.output

    res2 = runner.invoke(cli, ["stat"])
    assert res2.exit_code == 0
    assert "status ran" in res2.output

def test_get_command_returns_canonical_command_for_alias():
    @click.group(aliases={"co": "checkout"})
    def cli():
        pass

    @cli.command()
    def checkout():
        pass

    ctx = click.Context(cli)
    cmd = cli.get_command(ctx, "co")
    assert cmd is cli.commands["checkout"]

def test_resolve_command_resolves_alias_to_canonical_name():
    @click.group(aliases={"co": "checkout"})
    def cli():
        pass

    @cli.command()
    def checkout():
        pass

    ctx = click.Context(cli)
    cmd_name, cmd, args = cli.resolve_command(ctx, ["co", "extra_arg"])
    assert cmd_name == "checkout"
    assert cmd is cli.commands["checkout"]
    assert args == ["extra_arg"]

def test_add_alias_dynamic_registration():
    @click.group()
    def cli():
        pass

    @cli.command()
    def checkout():
        click.echo("checkout ran")

    cli.add_alias("co", "checkout")

    runner = CliRunner()
    result = runner.invoke(cli, ["co"])
    assert result.exit_code == 0
    assert "checkout ran" in result.output

def test_add_alias_raises_value_error_if_command_not_registered():
    @click.group()
    def cli():
        pass

    with pytest.raises(ValueError, match="Target command 'nonexistent' is not registered."):
        cli.add_alias("ne", "nonexistent")

def test_command_takes_precedence_over_alias():
    @click.group(aliases={"status": "checkout"})
    def cli():
        pass

    @cli.command()
    def checkout():
        click.echo("checkout ran")

    @cli.command()
    def status():
        click.echo("status ran")

    runner = CliRunner()
    result = runner.invoke(cli, ["status"])
    assert result.exit_code == 0
    assert "status ran" in result.output

def test_invoking_alias_sets_invoked_subcommand_to_canonical():
    invoked = []

    @click.group(aliases={"co": "checkout"})
    @click.pass_context
    def cli(ctx):
        invoked.append(ctx.invoked_subcommand)

    @cli.command()
    def checkout():
        pass

    runner = CliRunner()
    runner.invoke(cli, ["co"])
    assert invoked == ["checkout"]

def test_shell_complete_includes_aliases():
    @click.group(aliases={"co": "checkout"})
    def cli():
        pass

    @cli.command()
    def checkout():
        """Checkout command."""
        pass

    ctx = click.Context(cli)
    completions = cli.shell_complete(ctx, "c")
    completion_names = [c.value for c in completions]
    assert "checkout" in completion_names
    assert "co" in completion_names

    co_item = next(c for c in completions if c.value == "co")
    assert co_item.help == "Alias for checkout"
