import click
from click.testing import CliRunner


def test_categorized_sections_basic():
    @click.group(
        command_sections={
            "Admin Commands": ["user-add", "user-del"],
            "System": ["status"],
        }
    )
    def cli():
        pass

    @cli.command()
    def user_add():
        """Add a user."""
        pass

    @cli.command()
    def user_del():
        """Delete a user."""
        pass

    @cli.command()
    def status():
        """Check status."""
        pass

    @cli.command()
    def help_extra():
        """Extra command."""
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    output = result.output

    assert "Admin Commands:" in output
    assert "System:" in output
    assert "Other Commands:" in output
    assert "Commands:" not in output

    # Check order of sections
    admin_idx = output.index("Admin Commands:")
    sys_idx = output.index("System:")
    other_idx = output.index("Other Commands:")
    assert admin_idx < sys_idx < other_idx


def test_categorized_sections_omits_other_commands_when_all_assigned():
    @click.group(
        command_sections={
            "Section A": ["cmd1"],
            "Section B": ["cmd2"],
        }
    )
    def cli():
        pass

    @cli.command()
    def cmd1():
        """Command 1."""
        pass

    @cli.command()
    def cmd2():
        """Command 2."""
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "Other Commands:" not in result.output
    assert "Section A:" in result.output
    assert "Section B:" in result.output


def test_categorized_sections_ignores_nonexistent_command():
    @click.group(
        command_sections={
            "Section A": ["cmd1", "nonexistent"],
        }
    )
    def cli():
        pass

    @cli.command()
    def cmd1():
        """Command 1."""
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "Section A:" in result.output
    assert "cmd1" in result.output
    assert "nonexistent" not in result.output


def test_categorized_sections_omits_hidden_commands():
    @click.group(
        command_sections={
            "Section A": ["cmd1", "secret"],
            "Section B": ["secret"],
        }
    )
    def cli():
        pass

    @cli.command()
    def cmd1():
        """Command 1."""
        pass

    @cli.command(hidden=True)
    def secret():
        """Secret command."""
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "secret" not in result.output
    assert "Section B:" not in result.output


def test_categorized_sections_fallback_when_none_or_empty():
    @click.group(command_sections=None)
    def cli1():
        pass

    @cli1.command()
    def foo():
        """Foo."""
        pass

    @click.group(command_sections={})
    def cli2():
        pass

    @cli2.command()
    def bar():
        """Bar."""
        pass

    runner = CliRunner()
    res1 = runner.invoke(cli1, ["--help"])
    assert "Commands:" in res1.output
    assert "Other Commands:" not in res1.output

    res2 = runner.invoke(cli2, ["--help"])
    assert "Commands:" in res2.output
    assert "Other Commands:" not in res2.output


def test_categorized_sections_empty_section_is_omitted():
    @click.group(
        command_sections={
            "Empty Section": ["ghost"],
            "Valid Section": ["cmd1"],
        }
    )
    def cli():
        pass

    @cli.command()
    def cmd1():
        """Cmd 1."""
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert result.exit_code == 0
    assert "Empty Section:" not in result.output
    assert "Valid Section:" in result.output


def test_categorized_sections_direct_group_instantiation():
    grp = click.Group(
        name="cli",
        command_sections={
            "Group A": ["sub1"],
        },
    )

    @grp.command()
    def sub1():
        """Sub 1."""
        pass

    @grp.command()
    def sub2():
        """Sub 2."""
        pass

    runner = CliRunner()
    res = runner.invoke(grp, ["--help"])
    assert res.exit_code == 0
    assert "Group A:" in res.output
    assert "Other Commands:" in res.output
    assert "sub1" in res.output
    assert "sub2" in res.output


def test_categorized_sections_subgroup_decorating():
    @click.group(
        command_sections={
            "Subgroups": ["sub"],
        }
    )
    def main():
        pass

    @main.group()
    def sub():
        """A subgroup."""
        pass

    @sub.command()
    def sub_cmd():
        """Subcommand."""
        pass

    runner = CliRunner()
    res = runner.invoke(main, ["--help"])
    assert res.exit_code == 0
    assert "Subgroups:" in res.output
    assert "sub" in res.output
