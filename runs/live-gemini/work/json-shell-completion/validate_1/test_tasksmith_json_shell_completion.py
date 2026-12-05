import json
import click
from click.shell_completion import JsonComplete, CompletionItem, get_completion_class
from click.testing import CliRunner


def test_json_complete_registered():
    assert get_completion_class("json") is JsonComplete
    assert hasattr(click, "JsonComplete")
    assert click.JsonComplete is JsonComplete


def test_json_complete_format_completion():
    comp = JsonComplete(click.Command("test"), {}, "test", "_TEST_COMPLETE")
    item = CompletionItem("foo", type="plain", help="some help")
    formatted = comp.format_completion(item)
    assert formatted == {"value": "foo", "type": "plain", "help": "some help"}

    item_no_help = CompletionItem("bar", type="file", help=None)
    formatted_no_help = comp.format_completion(item_no_help)
    assert formatted_no_help == {"value": "bar", "type": "file", "help": None}


def test_json_complete_source():
    comp = JsonComplete(click.Command("test"), {}, "test", "_TEST_COMPLETE")
    assert comp.source() == ""


def test_json_complete_cli_invocation():
    @click.command()
    @click.option("--name", help="User name")
    @click.option("--count", help="Number of items")
    def cli(name, count):
        pass

    runner = CliRunner()
    res = runner.invoke(
        cli,
        env={
            "_CLI_COMPLETE": "json_complete",
            "COMP_WORDS": "cli --n",
            "COMP_CWORD": "1",
        },
    )
    assert res.exit_code == 0
    data = json.loads(res.output)
    assert data == [{"value": "--name", "type": "plain", "help": "User name"}]


def test_json_complete_no_matches():
    @click.command()
    @click.option("--name", help="User name")
    def cli(name):
        pass

    runner = CliRunner()
    res = runner.invoke(
        cli,
        env={
            "_CLI_COMPLETE": "json_complete",
            "COMP_WORDS": "cli --nonexistent",
            "COMP_CWORD": "1",
        },
    )
    assert res.exit_code == 0
    assert res.output.strip() == "[]"
    assert json.loads(res.output) == []


def test_json_complete_special_chars_and_newlines():
    @click.command()
    @click.option("--test", help='Help with "quotes", \\backslash and unicode 🚀')
    def cli(test):
        pass

    runner = CliRunner()
    res = runner.invoke(
        cli,
        env={
            "_CLI_COMPLETE": "json_complete",
            "COMP_WORDS": "cli --t",
            "COMP_CWORD": "1",
        },
    )
    assert res.exit_code == 0
    data = json.loads(res.output)
    assert len(data) == 1
    assert data[0]["value"] == "--test"
    assert data[0]["help"] == 'Help with "quotes", \\backslash and unicode 🚀'


def test_json_complete_subcommands():
    @click.group()
    def cli():
        pass

    @cli.command(help="Subcommand one")
    def cmd1():
        pass

    @cli.command(help="Subcommand two")
    def cmd2():
        pass

    runner = CliRunner()
    res = runner.invoke(
        cli,
        env={
            "_CLI_COMPLETE": "json_complete",
            "COMP_WORDS": "cli cmd",
            "COMP_CWORD": "1",
        },
    )
    assert res.exit_code == 0
    data = json.loads(res.output)
    values = {item["value"]: item["help"] for item in data}
    assert values == {"cmd1": "Subcommand one", "cmd2": "Subcommand two"}


def test_json_complete_custom_completion_type():
    @click.command()
    @click.argument("path", type=click.Path())
    def cli(path):
        pass

    runner = CliRunner()
    res = runner.invoke(
        cli,
        env={
            "_CLI_COMPLETE": "json_complete",
            "COMP_WORDS": "cli ",
            "COMP_CWORD": "1",
        },
    )
    assert res.exit_code == 0
    data = json.loads(res.output)
    assert isinstance(data, list)
    for item in data:
        assert item["type"] in ("file", "dir")
