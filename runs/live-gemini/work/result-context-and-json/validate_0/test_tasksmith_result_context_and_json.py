import pytest
import click
from click.testing import CliRunner


def test_result_context_captured():
    @click.command()
    @click.pass_context
    def cli(ctx):
        ctx.obj = {"foo": "bar"}

    runner = CliRunner()
    result = runner.invoke(cli, [])
    assert result.context is not None
    assert result.context.obj == {"foo": "bar"}
    assert result.context.command is cli


def test_result_context_none_on_failure_before_creation():
    class BadCommand(click.Command):
        def make_context(self, prog_name, args, **extra):
            raise RuntimeError("Context creation failed")

    cmd = BadCommand(name="bad", callback=lambda: None)
    runner = CliRunner()
    result = runner.invoke(cmd, [])
    assert result.context is None
    assert isinstance(result.exception, RuntimeError)


def test_result_json_valid():
    @click.command()
    def cli():
        click.echo('{"a": 1, "b": [2, 3]}')

    runner = CliRunner()
    result = runner.invoke(cli, [])
    assert result.json() == {"a": 1, "b": [2, 3]}


def test_result_json_forward_kwargs():
    @click.command()
    def cli():
        click.echo('{"a": 1, "b": 2.5}')

    from decimal import Decimal

    runner = CliRunner()
    result = runner.invoke(cli, [])
    res = result.json(parse_float=Decimal)
    assert isinstance(res["b"], Decimal)
    assert res["b"] == Decimal("2.5")


def test_result_json_empty_stdout_raises_valueerror():
    @click.command()
    def cli():
        pass

    runner = CliRunner()
    result = runner.invoke(cli, [])
    with pytest.raises(ValueError) as exc_info:
        result.json()
    assert "Could not parse JSON from stdout ''" in str(exc_info.value)


def test_result_json_invalid_json_raises_valueerror():
    @click.command()
    def cli():
        click.echo("not valid json")

    runner = CliRunner()
    result = runner.invoke(cli, [])
    with pytest.raises(ValueError) as exc_info:
        result.json()
    assert "Could not parse JSON from stdout 'not valid json\\n'" in str(exc_info.value)


def test_result_json_surrounding_text_raises_valueerror():
    @click.command()
    def cli():
        click.echo("Log message\n{\"status\": \"ok\"}\nDone")

    runner = CliRunner()
    result = runner.invoke(cli, [])
    with pytest.raises(ValueError) as exc_info:
        result.json()
    assert "Could not parse JSON from stdout" in str(exc_info.value)
    assert "'Log message\\n{\"status\": \"ok\"}\\nDone\\n'" in str(exc_info.value)


def test_result_context_retained_on_standalone_false_abort():
    @click.command()
    @click.pass_context
    def cli(ctx):
        ctx.obj = "initial"
        raise click.Abort()

    runner = CliRunner()
    result = runner.invoke(cli, [], standalone_mode=False)
    assert result.context is not None
    assert result.context.obj == "initial"
    assert isinstance(result.exception, click.Abort)


def test_result_context_retained_on_command_exception():
    @click.command()
    @click.option("--count", type=int, required=True)
    @click.pass_context
    def cli(ctx, count):
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--count", "invalid"])
    assert result.context is not None
    assert result.exit_code != 0


def test_result_init_context_default_none():
    from click.testing import Result
    runner = CliRunner()
    res = Result(runner, b"", b"", b"", None, 0, None)
    assert res.context is None
