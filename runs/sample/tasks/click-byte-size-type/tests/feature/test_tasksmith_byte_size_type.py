import pytest

import click
from click.testing import CliRunner


def convert(value, **kwargs):
    return click.ByteSize(**kwargs).convert(value, None, None)


def make_cli(**kwargs):
    @click.command()
    @click.option("--limit", type=click.ByteSize(**kwargs))
    def cli(limit):
        click.echo(repr(limit))

    return cli


def test_exported_and_named():
    size = click.ByteSize()
    assert click.types.ByteSize is click.ByteSize
    assert size.name == "size"
    assert repr(size) == "ByteSize"


@pytest.mark.parametrize(
    ("value", "expected"),
    [("512", 512), ("512B", 512), ("0", 0), ("  42  ", 42), ("7b", 7)],
)
def test_plain_bytes(value, expected):
    assert convert(value) == expected


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("10K", 10_000),
        ("10KB", 10_000),
        ("10kb", 10_000),
        ("3M", 3_000_000),
        ("2GB", 2_000_000_000),
        ("1TB", 1_000_000_000_000),
        ("10 MB", 10_000_000),
    ],
)
def test_decimal_units(value, expected):
    assert convert(value) == expected


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("1KiB", 1024),
        ("1ki", 1024),
        ("2MiB", 2 * 1024**2),
        ("1gib", 1024**3),
        ("3Ti", 3 * 1024**4),
        ("4 KiB", 4096),
    ],
)
def test_binary_units(value, expected):
    assert convert(value) == expected


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("1.5KiB", 1536),
        ("0.5K", 500),
        ("1.0001K", 1000),
        ("2.75MiB", 2883584),
        ("0.1B", 0),
        ("1.999", 1),
    ],
)
def test_fractions_round_down_exactly(value, expected):
    assert convert(value) == expected


def test_int_passthrough_is_range_checked():
    assert convert(4096) == 4096
    with pytest.raises(click.BadParameter, match="greater than the maximum"):
        convert(4096, max=100)


@pytest.mark.parametrize("value", ["1.5.2MB", "MB", "", "-5", "-1KB", "ten", "1,5K"])
def test_malformed_values(value):
    with pytest.raises(click.BadParameter) as exc:
        convert(value)
    assert exc.value.message == f"{value!r} is not a valid size."


def test_unknown_unit_message_keeps_typed_unit():
    with pytest.raises(click.BadParameter) as exc:
        convert("10XB")
    assert exc.value.message == "'10XB' has an unknown size unit 'XB'."


def test_bounds_are_inclusive():
    assert convert("1KB", min=1000, max=1000) == 1000
    with pytest.raises(click.BadParameter) as exc:
        convert("999", min=1000)
    assert exc.value.message == "999 bytes is less than the minimum of 1000 bytes."
    with pytest.raises(click.BadParameter) as exc:
        convert("1001", max=1000)
    assert exc.value.message == "1001 bytes is greater than the maximum of 1000 bytes."


def test_command_line_success_and_default():
    @click.command()
    @click.option("--limit", type=click.ByteSize(), default="10MB")
    def cli(limit):
        click.echo(repr(limit))

    runner = CliRunner()
    assert runner.invoke(cli, []).output == "10000000\n"
    assert runner.invoke(cli, ["--limit", "1.5MiB"]).output == "1572864\n"


def test_command_line_error_exit_code_and_message():
    result = CliRunner().invoke(make_cli(max=1024**3), ["--limit", "2GiB"])
    assert result.exit_code == 2
    assert (
        "Invalid value for '--limit': 2147483648 bytes is greater than the maximum"
        " of 1073741824 bytes." in result.output
    )


def test_metavar_in_help():
    result = CliRunner().invoke(make_cli(), ["--help"])
    assert "--limit SIZE" in result.output
