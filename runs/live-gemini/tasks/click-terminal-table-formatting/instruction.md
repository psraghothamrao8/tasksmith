Add `format_table` and `echo_table` utility functions to format tabular data into aligned ASCII table text for terminal output.

### Motivation

Displaying tabular data nicely in CLI applications is a common pattern. Adding utility functions `format_table` and `echo_table` allows formatting rows and columns with custom justification, headers, column spacing, and support for ANSI color codes (measuring visual string length ignoring ANSI escape codes).

### Public API

Add `format_table` and `echo_table` to `click` and `click.utils`:

```python
def format_table(
    rows: cabc.Iterable[cabc.Iterable[t.Any]],
    headers: cabc.Iterable[t.Any] | None = None,
    col_spacing: int = 2,
    justify: str | cabc.Sequence[str] = "left",
) -> str:
    ...

def echo_table(
    rows: cabc.Iterable[cabc.Iterable[t.Any]],
    headers: cabc.Iterable[t.Any] | None = None,
    file: t.IO[t.Any] | None = None,
    nl: bool = True,
    color: bool | None = None,
    **kwargs: t.Any,
) -> None:
    ...
```

### Detailed Requirements

1. **Table Structure & Padding**:
   - `rows` contains row elements. Each cell element is converted to string using `make_str`. `None` cell values render as empty strings (`""`).
   - If a row has fewer cells than the total number of columns, pad missing cells with empty strings (`""`).
   - Standard cell padding per row: spacing between adjacent columns is `col_spacing` spaces (default is `2`). Output lines should not contain trailing whitespace after the final column.

2. **Column Width & Alignment**:
   - Cell visual width must be measured ignoring ANSI escape sequences / styles (e.g. using `click._termui_impl.strip_ansi`).
   - Column width is determined by the maximum visual width among all cells in that column (including header cell if present).
   - Alignment can be specified via `justify`:
     - If `justify` is a string (e.g. `'left'`, `'right'`, `'center'`), that justification applies to all columns.
     - If `justify` is a sequence of strings (e.g. `['left', 'right']`), `justify[i]` applies to column `i`. If `justify` has fewer elements than columns, remaining columns default to `'left'`.
     - Invalid justification values default to `'left'`.
   - Padding spaces added for alignment should match the difference between column visual width and cell visual width.

3. **Headers & Separator**:
   - If `headers` is provided, it is rendered as the first row.
   - Below the header row, a separator row of dashes (`-`) matching each column width separated by `col_spacing` spaces is rendered. For example, a column of width 5 gets `-----`.
   - The separator row is not padded with trailing spaces.

4. **`echo_table`**:
   - Passes `rows`, `headers`, `col_spacing`, and `justify` (via `**kwargs`) to `format_table` to produce the formatted string.
   - Passes the formatted string along with `file`, `nl`, and `color` to `click.echo`.

### Examples

```python
import click

rows = [
    ["Alice", 24, click.style("Admin", fg="green")],
    ["Bob", 30, "User"],
]
output = click.format_table(rows, headers=["Name", "Age", "Role"], justify=["left", "right", "left"])
print(output)
```

Output:
```text
Name   Age  Role
-----  ---  -----
Alice   24  Admin
Bob     30  User
```
