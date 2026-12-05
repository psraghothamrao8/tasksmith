import click
import pytest
from click.testing import CliRunner

def test_delimited_list_basic():
    param_type = click.DelimitedList(item_type=int)
    assert param_type.convert("1, 2, 3", None, None) == [1, 2, 3]

def test_delimited_list_no_strip():
    # If strip is False, spaces around numbers will cause int() to fail or preserve spaces in strings
    param_type = click.DelimitedList(item_type=str, strip=False)
    assert param_type.convert("a, b ,c", None, None) == ["a", " b ", "c"]

def test_delimited_list_custom_delimiter():
    param_type = click.DelimitedList(item_type=str, delimiter=";")
    assert param_type.convert("a;b;c", None, None) == ["a", "b", "c"]

def test_delimited_list_empty_string():
    param_type = click.DelimitedList(item_type=int)
    assert param_type.convert("", None, None) == []

def test_delimited_list_min_items():
    param_type = click.DelimitedList(item_type=int, min_items=2)
    with pytest.raises(click.BadParameter) as excinfo:
        param_type.convert("1", None, None)
    assert "2 items are required, but 1 was given." in str(excinfo.value)

def test_delimited_list_max_items():
    param_type = click.DelimitedList(item_type=int, max_items=2)
    with pytest.raises(click.BadParameter) as excinfo:
        param_type.convert("1,2,3", None, None)
    assert "2 items are allowed, but 3 were given." in str(excinfo.value)

def test_delimited_list_item_error():
    param_type = click.DelimitedList(item_type=int)
    with pytest.raises(click.BadParameter) as excinfo:
        param_type.convert("1,foo,3", None, None)
    assert "'foo' is not a valid integer." in str(excinfo.value)

def test_delimited_list_metavar():
    param_type = click.DelimitedList(item_type=int)
    @click.command()
    @click.option("--vals", type=param_type)
    def cli(vals):
        pass
    
    runner = CliRunner()
    result = runner.invoke(cli, ["--help"])
    assert "INTEGER[,...]" in result.output

def test_delimited_list_already_list():
    param_type = click.DelimitedList(item_type=int)
    # Passed as a list (e.g. from default or programmatic call)
    assert param_type.convert(["1", 2, "3"], None, None) == [1, 2, 3]

def test_delimited_list_cli_integration():
    @click.command()
    @click.option("--tags", type=click.DelimitedList(item_type=str))
    def cli(tags):
        click.echo(f"tags={'|'.join(tags)}")

    runner = CliRunner()
    result = runner.invoke(cli, ["--tags", "  red, green , blue "])
    assert result.exit_code == 0
    assert result.output == "tags=red|green|blue\n"

def test_delimited_list_consecutive_delimiters():
    # Consecutive delimiters produce empty strings. 
    # click.STRING accepts empty strings, but click.INT does not.
    param_type = click.DelimitedList(item_type=str)
    assert param_type.convert("a,,b", None, None) == ["a", "", "b"]
    
    param_type_int = click.DelimitedList(item_type=int)
    with pytest.raises(click.BadParameter):
        param_type_int.convert("1,,2", None, None)

def test_delimited_list_min_items_empty_string():
    param_type = click.DelimitedList(item_type=int, min_items=1)
    with pytest.raises(click.BadParameter) as excinfo:
        param_type.convert("", None, None)
    assert "1 items are required, but 0 were given." in str(excinfo.value)
