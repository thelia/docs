---
title: "{count}"
---

Returns the number of results of a [loop](../loops/index.md) without displaying them.

`{count type="product" category="3"}`

## Parameters

| Parameter name | Description                                                                                                                                                                                            |
|:---------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `type`         | (mandatory) The loop type, written with hyphens, for example `order-product`. Unlike `{loop}`, this function does not accept underscores in place of the hyphens, and returns `0` for an unknown type. |

The other parameters are the arguments of the loop. `limit`, `offset` and `page` do not change the result.

## Example

```smarty
{$subcategories = {count type="category" parent=$ID}}
{if $subcategories > 0}
    {$subcategories} subcategories
{/if}
```
