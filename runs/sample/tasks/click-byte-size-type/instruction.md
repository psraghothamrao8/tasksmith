# Add a `ByteSize` parameter type for human-readable sizes

Many command line tools accept sizes such as `--max-upload 10MB` or `--cache 1.5GiB`, and every
project ends up writing its own parser. Add a new parameter type, `click.ByteSize`, that converts a
human-readable size into an integer number of bytes.

## API

```python
click.ByteSize(min: int | None = None, max: int | None = None)
```

* Exported from the top-level package as `click.ByteSize` (it lives in `click.types`).
* `name` is `"size"`, and the type's metavar in help output is `SIZE` (for example
  `--limit SIZE`).
* `repr(click.ByteSize())` is `"ByteSize"`.

## Conversion rules

The value is a number optionally followed by a unit. Whitespace around the value and between the
number and the unit is ignored.

* No unit, or the unit `B`, means bytes: `"512"` -> `512`, `"512B"` -> `512`.
* Decimal units are powers of 1000: `K`/`KB` (1000), `M`/`MB` (1000**2), `G`/`GB` (1000**3),
  `T`/`TB` (1000**4).
* Binary units are powers of 1024: `Ki`/`KiB` (1024), `Mi`/`MiB` (1024**2), `Gi`/`GiB` (1024**3),
  `Ti`/`TiB` (1024**4).
* Units are case-insensitive (`"10kb"`, `"10KB"` and `"10k"` are all `10000`).
* The number may have a decimal fraction. The result is computed exactly (no floating-point
  rounding) and rounded **down** to a whole number of bytes: `"1.5KiB"` -> `1536`,
  `"0.5K"` -> `500`, `"1.0001K"` -> `1000`.
* A value that is already an `int` is accepted as a number of bytes (it is still range checked).
  Booleans are not sizes.

## Errors

All errors are reported through the normal parameter failure path (`BadParameter`, exit code 2
on the command line), with these messages (`{value!r}` is the original input):

* Anything that is not a non-negative number followed by an optional unit, including negative
  numbers and strings such as `"1.5.2MB"`, `"MB"` or `""`: `{value!r} is not a valid size.`
* A well-formed number with an unknown unit, for example `"10XB"`:
  `{value!r} has an unknown size unit {unit!r}.` where `unit` is the unit exactly as typed
  (`'XB'`).
* Bounds are inclusive and are checked on the converted number of bytes:
  * below `min`: `{size} bytes is less than the minimum of {min} bytes.`
  * above `max`: `{size} bytes is greater than the maximum of {max} bytes.`

## Example

```python
@click.command()
@click.option("--limit", type=click.ByteSize(max=1024**3), default="10MB")
def upload(limit):
    click.echo(limit)
```

`upload --limit 1.5MiB` prints `1572864`; `upload --limit 2GiB` fails with
`Error: Invalid value for '--limit': 2147483648 bytes is greater than the maximum of 1073741824 bytes.`

## Clarifications

* Units, including unknown units, consist only of letters (for example, '1,5K' is not a number followed by a unit and fails with "'1,5K' is not a valid size.").
