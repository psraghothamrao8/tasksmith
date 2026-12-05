Add a `DelimitedList` parameter type to `click.types`. This type allows CLI authors to accept a single string that contains multiple values separated by a delimiter (like a comma), and automatically converts them into a list of items.

### Public API
The class `DelimitedList` should be available in `click` and `click.types`.

```python
class DelimitedList(ParamType[list[_ValueT_co], _InputT_contra]):
    def __init__(
        self,
        item_type: type | ParamType[t.Any] | None = None,
        delimiter: str = ",",
        strip: bool = True,
        min_items: int | None = None,
        max_items: int | None = None,
    ) -> None: ...
```

### Behaviors
1.  **Splitting and Stripping**: It splits the input string by the `delimiter`. If `strip` is `True` (default), it strips whitespace from each resulting item.
2.  **Item Conversion**: Each item is converted using `item_type`. If `item_type` is `None`, it defaults to `click.STRING`. Types passed as Python types (e.g. `int`, `str`) should be converted via `click.types.convert_type`.
3.  **Input Types**:
    - If the input is a string, it is split and converted.
    - If the input is already a list or tuple, each item is converted through `item_type`.
    - An empty string returns an empty list `[]`.
4.  **Constraints**:
    - If `min_items` is set and the resulting list has fewer items, it raises `BadParameter`.
    - If `max_items` is set and the resulting list has more items, it raises `BadParameter`.
5.  **Error Messages**:
    - Minimum items: Uses `ngettext` with message formatting:
      - Singular (1 count needed): `"{min_items} items are required, but {len_result} was given."`
      - Plural (other counts): `"{min_items} items are required, but {len_result} were given."`
    - Maximum items: Uses `ngettext` with message formatting:
      - Singular (1 count actual): `"{max_items} items are allowed, but {len_result} was given."`
      - Plural (other counts): `"{max_items} items are allowed, but {len_result} were given."`
    - Item conversion failure: If an item fails conversion, the error from the underlying type is propagated.
6.  **Metavar**: `get_metavar(self, param: Parameter, **kwargs: t.Any)` returns `{item_metavar}[{delimiter}...]`. `item_metavar` is `self.item_type.get_metavar(...)` or `self.item_type.name.upper()` if `get_metavar` returns `None`. For example, for `int` and comma, it returns `INTEGER[,...]`.

### Example
```python
@click.command()
@click.option("--tags", type=click.DelimitedList(item_type=str))
def my_cmd(tags):
    click.echo(f"Tags: {tags}")

# Usage: my_cmd --tags "python, cli , tools"
# Output: Tags: ['python', 'cli', 'tools']
```
