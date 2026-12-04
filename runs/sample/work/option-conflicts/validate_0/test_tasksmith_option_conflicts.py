import click
from click.testing import CliRunner


def make_cli():
    @click.command()
    @click.option("--json", "as_json", is_flag=True, conflicts_with=["as_csv"])
    @click.option("--csv", "as_csv", is_flag=True)
    def cli(as_json, as_csv):
        click.echo(f"json={as_json} csv={as_csv}")

    return cli


def test_attribute_normalised():
    assert click.Option(["--a"], conflicts_with=["b", "c"]).conflicts_with == (
        "b",
        "c",
    )
    assert click.Option(["--a"], conflicts_with="b").conflicts_with == ("b",)
    assert click.Option(["--a"]).conflicts_with == ()


def test_each_option_alone_works():
    runner = CliRunner()
    cli = make_cli()
    result = runner.invoke(cli, ["--json"])
    assert result.exit_code == 0, result.output
    assert result.output == "json=True csv=False\n"
    result = runner.invoke(cli, ["--csv"])
    assert result.exit_code == 0, result.output
    assert result.output == "json=False csv=True\n"


def test_conflict_is_usage_error():
    result = CliRunner().invoke(make_cli(), ["--json", "--csv"])
    assert result.exit_code == 2
    assert "Error: Option '--json' cannot be used together with '--csv'." in (
        result.output
    )
    assert "json=" not in result.output


def test_message_from_declaring_side_regardless_of_order():
    result = CliRunner().invoke(make_cli(), ["--csv", "--json"])
    assert result.exit_code == 2
    assert "Error: Option '--json' cannot be used together with '--csv'." in (
        result.output
    )


def test_hint_lists_all_option_names():
    @click.command()
    @click.option("-j", "--json", "as_json", is_flag=True, conflicts_with="as_csv")
    @click.option("-c", "--csv", "as_csv", is_flag=True)
    def cli(as_json, as_csv):
        pass

    result = CliRunner().invoke(cli, ["-c", "-j"])
    assert result.exit_code == 2
    assert (
        "Error: Option '-j' / '--json' cannot be used together with '-c' / '--csv'."
        in result.output
    )


def test_defaults_and_default_map_do_not_conflict():
    @click.command()
    @click.option("--json", "as_json", is_flag=True, conflicts_with=["fmt"])
    @click.option("--format", "fmt", default="text")
    def cli(as_json, fmt):
        click.echo(f"{as_json} {fmt}")

    runner = CliRunner()
    result = runner.invoke(cli, ["--json"])
    assert result.exit_code == 0, result.output
    assert result.output == "True text\n"
    result = runner.invoke(cli, ["--json"], default_map={"fmt": "yaml"})
    assert result.exit_code == 0, result.output
    assert result.output == "True yaml\n"
    result = runner.invoke(cli, ["--json", "--format", "csv"])
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--format'." in (
        result.output
    )


def test_environment_counts_as_given():
    @click.command()
    @click.option(
        "--json", "as_json", is_flag=True, envvar="APP_JSON", conflicts_with="as_csv"
    )
    @click.option("--csv", "as_csv", is_flag=True, envvar="APP_CSV")
    def cli(as_json, as_csv):
        click.echo("ran")

    runner = CliRunner()
    result = runner.invoke(cli, ["--csv"], env={"APP_JSON": "1"})
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--csv'." in result.output
    result = runner.invoke(cli, ["--json"], env={"APP_CSV": "1"})
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--csv'." in result.output


def test_flag_given_as_false_still_counts():
    @click.command()
    @click.option("--json", "as_json", is_flag=True, conflicts_with=["csv"])
    @click.option("--csv/--no-csv", default=False)
    def cli(as_json, csv):
        click.echo("ran")

    result = CliRunner().invoke(cli, ["--json", "--no-csv"])
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--csv'." in result.output


def test_conflict_with_argument():
    @click.command()
    @click.option("--stdin", "use_stdin", is_flag=True, conflicts_with=["src"])
    @click.argument("src", required=False)
    def cli(use_stdin, src):
        click.echo(f"{use_stdin} {src}")

    runner = CliRunner()
    result = runner.invoke(cli, ["--stdin"])
    assert result.exit_code == 0, result.output
    assert result.output == "True None\n"
    result = runner.invoke(cli, ["a.txt"])
    assert result.exit_code == 0, result.output
    assert result.output == "False a.txt\n"
    result = runner.invoke(cli, ["--stdin", "a.txt"])
    assert result.exit_code == 2
    assert "Option '--stdin' cannot be used together with '[SRC]'." in result.output


def test_first_conflict_in_declared_order_is_reported():
    @click.command()
    @click.option(
        "--json", "as_json", is_flag=True, conflicts_with=["as_yaml", "as_csv"]
    )
    @click.option("--csv", "as_csv", is_flag=True)
    @click.option("--yaml", "as_yaml", is_flag=True)
    def cli(as_json, as_csv, as_yaml):
        pass

    runner = CliRunner()
    result = runner.invoke(cli, ["--json", "--csv"])
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--csv'." in result.output
    result = runner.invoke(cli, ["--csv", "--json", "--yaml"])
    assert result.exit_code == 2
    assert "Option '--json' cannot be used together with '--yaml'." in result.output


def test_unknown_name_raises_value_error_on_every_invocation():
    @click.command()
    @click.option("--json", "as_json", is_flag=True, conflicts_with=["as_xml"])
    def cli(as_json):
        click.echo("ran")

    for args in ([], ["--json"]):
        result = CliRunner().invoke(cli, args)
        assert isinstance(result.exception, ValueError)
        assert str(result.exception) == (
            "Option 'as_json' declares a conflict with unknown parameter 'as_xml'."
        )
        assert "ran" not in result.output


def test_help_is_eager_and_unchanged():
    @click.command()
    @click.option("--json", "as_json", is_flag=True, help="JSON output.")
    @click.option("--csv", "as_csv", is_flag=True, help="CSV output.")
    def plain(as_json, as_csv):
        pass

    @click.command()
    @click.option(
        "--json", "as_json", is_flag=True, help="JSON output.", conflicts_with="as_csv"
    )
    @click.option("--csv", "as_csv", is_flag=True, help="CSV output.")
    def plain_conflicting(as_json, as_csv):
        pass

    runner = CliRunner()
    expected = runner.invoke(plain, ["--help"], prog_name="tool").output
    result = runner.invoke(
        plain_conflicting, ["--json", "--csv", "--help"], prog_name="tool"
    )
    assert result.exit_code == 0
    assert result.output == expected


def test_group_options_are_checked():
    @click.group()
    @click.option("--quiet", is_flag=True, conflicts_with=["verbose"])
    @click.option("--verbose", is_flag=True)
    def cli(quiet, verbose):
        pass

    @cli.command()
    def run():
        click.echo("ran")

    runner = CliRunner()
    result = runner.invoke(cli, ["--quiet", "run"])
    assert result.exit_code == 0, result.output
    assert result.output == "ran\n"
    result = runner.invoke(cli, ["--verbose", "--quiet", "run"])
    assert result.exit_code == 2
    assert "Option '--quiet' cannot be used together with '--verbose'." in (
        result.output
    )
    assert "ran" not in result.output
