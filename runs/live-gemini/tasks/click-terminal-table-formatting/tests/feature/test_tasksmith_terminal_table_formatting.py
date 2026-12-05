import click
from click.testing import CliRunner


def test_format_table_basic():
    rows = [["Alice", "24"], ["Bob", "30"]]
    result = click.format_table(rows)
    expected = "Alice  24\nBob    30"
    assert result == expected


def test_format_table_headers():
    rows = [["Alice", "24"], ["Bob", "30"]]
    result = click.format_table(rows, headers=["Name", "Age"])
    expected = "Name   Age\n-----  ---\nAlice  24\nBob    30"
    assert result == expected


def test_format_table_col_spacing():
    rows = [["a", "b"], ["c", "d"]]
    result = click.format_table(rows, col_spacing=4)
    expected = "a    b\nc    d"
    assert result == expected


def test_format_table_justify_string():
    rows = [["Alice", "24"], ["Bob", "300"]]
    result = click.format_table(rows, justify="right")
    expected = "Alice   24\n  Bob  300"
    assert result == expected


def test_format_table_justify_per_column():
    rows = [["Alice", "24", "NYC"], ["Bob", "300", "LA"]]
    headers = ["Name", "Age", "City"]
    result = click.format_table(rows, headers=headers, justify=["left", "right", "center"])
    expected = "Name   Age  City\n-----  ---  ----\nAlice   24  NYC\nBob    300   LA"
    assert result == expected


def test_format_table_ansi_lengths():
    styled_cell = click.style("Admin", fg="green")
    rows = [["Alice", styled_cell]]
    result = click.format_table(rows, headers=["Name", "Role"])
    expected_header = "Name   Role\n-----  -----"
    assert result.startswith(expected_header)
    assert styled_cell in result
    lines = result.splitlines()
    assert click.unstyle(lines[2]) == "Alice  Admin"


def test_format_table_padding_short_rows():
    rows = [["Alice", "24", "Engineer"], ["Bob"]]
    result = click.format_table(rows)
    lines = result.splitlines()
    assert lines[1] == "Bob"


def test_format_table_none_values():
    rows = [["Alice", None], [None, "30"]]
    result = click.format_table(rows, headers=["Name", "Age"])
    assert [line.rstrip() for line in result.splitlines()] == ["Name   Age", "-----  ---", "Alice", "       30"]


def test_echo_table_basic(capsys):
    rows = [["Alice", "24"], ["Bob", "30"]]
    click.echo_table(rows, headers=["Name", "Age"])
    captured = capsys.readouterr()
    expected = "Name   Age\n-----  ---\nAlice  24\nBob    30\n"
    assert captured.out == expected


def test_echo_table_cli_runner():
    @click.command()
    def cli():
        rows = [["x", "y"]]
        click.echo_table(rows, headers=["A", "B"], col_spacing=3)

    runner = CliRunner()
    result = runner.invoke(cli)
    assert result.exit_code == 0
    assert result.output == "A   B\n-   -\nx   y\n"
