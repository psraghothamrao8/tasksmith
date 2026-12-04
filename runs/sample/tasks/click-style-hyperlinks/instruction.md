# Terminal hyperlinks in `click.style`

Modern terminals support clickable hyperlinks through the OSC 8 escape sequence. Add a `link`
parameter to `click.style` (and therefore to `click.secho`, which forwards its style keywords) so
CLIs can print clickable text, and make sure Click's ANSI stripping removes these sequences.

## API

```python
click.style(text, fg=None, ..., reset=True, link=None)
```

`link` is a keyword argument added after `reset`. When it is `None` (the default) the output is
exactly the same as today.

## Output format

With `ESC` = `"\x1b"`, `OPEN(url)` = `ESC + "]8;;" + url + ESC + "\\"` and
`CLOSE` = `ESC + "]8;;" + ESC + "\\"`, a linked result is

```
OPEN(url) + <the normally styled text> + CLOSE
```

The hyperlink is the outermost layer: colour/style codes and the trailing reset code (when
`reset=True`) are inside it. Examples with `url = "https://example.com"`:

* `style("docs", link=url)` ->
  `"\x1b]8;;https://example.com\x1b\\docs\x1b[0m\x1b]8;;\x1b\\"`
* `style("docs", fg="red", link=url)` ->
  `"\x1b]8;;https://example.com\x1b\\\x1b[31mdocs\x1b[0m\x1b]8;;\x1b\\"`
* `style("docs", link=url, reset=False)` ->
  `"\x1b]8;;https://example.com\x1b\\docs\x1b]8;;\x1b\\"`

## Validation

* `link=""` raises `ValueError`.
* A `link` containing any control character (code points below 32, or 127, for example `"\n"`,
  `"\x07"` or `"\x1b"`) raises `ValueError`.

## Stripping

`click.unstyle`, and every place where Click strips styles (for example `click.echo` when colour
is disabled, which is the default in `CliRunner`), must remove OSC 8 hyperlink sequences and keep
the visible text. This must work for:

* the form produced by `style` (terminated by `ESC \`),
* the BEL-terminated form (`"\x1b]8;;url\x07"` ... `"\x1b]8;;\x07"`),
* sequences that carry parameters before the URL (`"\x1b]8;id=1;url\x1b\\"`).

So `click.unstyle(click.style("docs", fg="red", link=url)) == "docs"`. Existing ANSI stripping
behaviour is unchanged. When colour output is kept (for example `CliRunner(color=True)`), the
hyperlink sequence is printed unchanged.
