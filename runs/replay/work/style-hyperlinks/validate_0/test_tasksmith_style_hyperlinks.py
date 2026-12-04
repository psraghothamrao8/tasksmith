import pytest

import click
from click.testing import CliRunner

URL = "https://example.com"
OPEN = "\x1b]8;;https://example.com\x1b\\"
CLOSE = "\x1b]8;;\x1b\\"


def test_link_wraps_text_and_reset():
    assert click.style("docs", link=URL) == OPEN + "docs\x1b[0m" + CLOSE


def test_link_is_outermost_around_colours():
    assert click.style("docs", fg="red", link=URL) == OPEN + "\x1b[31mdocs\x1b[0m" + CLOSE


def test_link_with_several_styles():
    assert (
        click.style("x", fg="green", bold=True, underline=True, link=URL)
        == OPEN + "\x1b[32m\x1b[1m\x1b[4mx\x1b[0m" + CLOSE
    )


def test_link_without_reset():
    assert click.style("docs", link=URL, reset=False) == OPEN + "docs" + CLOSE


def test_no_link_is_unchanged():
    assert click.style("docs", fg="red") == "\x1b[31mdocs\x1b[0m"
    assert click.style("docs", fg="red", link=None) == "\x1b[31mdocs\x1b[0m"


def test_non_string_text_is_converted():
    assert click.style(42, link=URL) == OPEN + "42\x1b[0m" + CLOSE


@pytest.mark.parametrize("bad", ["", "https://a\nb", "https://a\x07", "https://a\x1b]", "x\x7f"])
def test_invalid_links_raise(bad):
    with pytest.raises(ValueError):
        click.style("docs", link=bad)


def test_unstyle_removes_hyperlink_and_colours():
    assert click.unstyle(click.style("docs", fg="red", bold=True, link=URL)) == "docs"


def test_unstyle_bel_terminated_and_params():
    assert click.unstyle("\x1b]8;;https://a\x07text\x1b]8;;\x07!") == "text!"
    assert click.unstyle("pre \x1b]8;id=1;https://a\x1b\\mid\x1b]8;;\x1b\\ post") == "pre mid post"


def test_unstyle_existing_behaviour_kept():
    assert click.unstyle("\x1b[1m\x1b[31mhi\x1b[0m plain") == "hi plain"


def test_echo_strips_links_when_no_colour():
    @click.command()
    def cli():
        click.echo("see " + click.style("docs", fg="blue", link=URL) + " now")

    result = CliRunner().invoke(cli)
    assert result.output == "see docs now\n"


def test_echo_keeps_links_with_colour():
    @click.command()
    def cli():
        click.echo(click.style("docs", link=URL))

    result = CliRunner().invoke(cli, color=True)
    assert result.output == OPEN + "docs\x1b[0m" + CLOSE + "\n"


def test_secho_forwards_link():
    @click.command()
    def cli():
        click.secho("docs", fg="red", link=URL)

    assert CliRunner().invoke(cli, color=True).output == OPEN + "\x1b[31mdocs\x1b[0m" + CLOSE + "\n"
    assert CliRunner().invoke(cli).output == "docs\n"
