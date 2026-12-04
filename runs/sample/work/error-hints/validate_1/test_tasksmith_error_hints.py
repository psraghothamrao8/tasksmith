import io

import pytest

import click
from click.testing import CliRunner


def test_hint_attribute():
    assert click.ClickException("boom").hint is None
    assert click.ClickException("boom", hint="try again").hint == "try again"
    assert click.UsageError("bad", hint="see docs").hint == "see docs"
    assert click.BadParameter("bad", hint="use 2").hint == "use 2"
    assert click.UsageError("bad").hint is None


def test_hint_is_keyword_only():
    assert click.BadParameter("bad", None, None, None, hint="use 2").hint == "use 2"
    with pytest.raises(TypeError):
        click.ClickException("boom", "try again")
    with pytest.raises(TypeError):
        click.UsageError("bad", None, "see docs")
    with pytest.raises(TypeError):
        click.BadParameter("bad", None, None, None, "use 2")


def test_message_and_str_unchanged():
    exc = click.ClickException("boom", hint="try again")
    assert exc.format_message() == "boom"
    assert str(exc) == "boom"
    usage = click.UsageError("bad", hint="see docs")
    assert usage.format_message() == "bad"
    assert str(usage) == "bad"


def test_show_writes_hint_to_given_file():
    buf = io.StringIO()
    click.ClickException("boom", hint="try again").show(file=buf)
    assert buf.getvalue() == "Error: boom\nHint: try again\n"


def test_click_exception_in_command():
    @click.command()
    def cli():
        raise click.ClickException("Not logged in.", hint="Run 'tool login' first.")

    result = CliRunner().invoke(cli, [])
    assert result.exit_code == 1
    assert result.output == "Error: Not logged in.\nHint: Run 'tool login' first.\n"


def test_hint_goes_to_stderr():
    @click.command()
    def cli():
        click.echo("working")
        raise click.ClickException("boom", hint="try again")

    result = CliRunner().invoke(cli, [])
    assert result.stdout == "working\n"
    assert result.stderr == "Error: boom\nHint: try again\n"


def test_usage_error_hint_after_error_line():
    @click.command()
    def cli():
        raise click.UsageError("Missing config.", hint="Create tool.toml first.")

    result = CliRunner().invoke(cli, [], prog_name="tool")
    assert result.exit_code == 2
    assert result.output == (
        "Usage: tool [OPTIONS]\n"
        "Try 'tool --help' for help.\n"
        "\n"
        "Error: Missing config.\n"
        "Hint: Create tool.toml first.\n"
    )


def test_bad_parameter_hint_from_callback():
    def check(ctx, param, value):
        if value % 2:
            raise click.BadParameter("must be even", hint="Use 2, 4 or 6.")
        return value

    @click.command()
    @click.option("--n", type=int, callback=check)
    def cli(n):
        click.echo(n)

    runner = CliRunner()
    result = runner.invoke(cli, ["--n", "4"])
    assert result.output == "4\n"
    result = runner.invoke(cli, ["--n", "3"])
    assert result.exit_code == 2
    assert result.output.endswith(
        "Error: Invalid value for '--n': must be even\nHint: Use 2, 4 or 6.\n"
    )


def test_multiline_hint_is_indented():
    buf = io.StringIO()
    click.UsageError("bad", hint="first line\nsecond line\nthird").show(file=buf)
    assert buf.getvalue() == (
        "Error: bad\nHint: first line\n      second line\n      third\n"
    )


def test_empty_hint_prints_nothing():
    buf = io.StringIO()
    exc = click.ClickException("boom", hint="")
    exc.show(file=buf)
    assert buf.getvalue() == "Error: boom\n"
    assert exc.hint == ""


def test_hint_assigned_after_construction():
    buf = io.StringIO()
    exc = click.UsageError("bad")
    exc.hint = "added later"
    exc.show(file=buf)
    assert buf.getvalue() == "Error: bad\nHint: added later\n"


def test_subclass_hint_attribute_is_shown():
    @click.command()
    @click.argument("name")
    def cli(name):
        pass

    with pytest.raises(click.MissingParameter) as info:
        cli.main([], standalone_mode=False)
    exc = info.value
    assert exc.hint is None
    exc.hint = "Pass a NAME."
    buf = io.StringIO()
    exc.show(file=buf)
    assert buf.getvalue().endswith(
        "Error: Missing argument 'NAME'.\nHint: Pass a NAME.\n"
    )
