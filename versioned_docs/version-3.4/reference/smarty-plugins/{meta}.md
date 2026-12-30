---
title: "{meta}"
---

Reads the metadata attached to an element, such as a product or a category. The metadata are stored in the `meta_data` table.

## Parameters

| Parameter name | Description                                                                                            |
|:---------------|:-------------------------------------------------------------------------------------------------------|
| `key`          | (mandatory) The type of the element, for example `product`                                             |
| `id`           | (mandatory) The id of the element                                                                      |
| `meta`         | The name of the metadata to read. Without it, all the metadata of the element are returned in an array |
| `out`          | The name of a variable which receives the value. It is mandatory when the value is an array            |

With `meta` and `out`, the function returns `true` if the metadata exists and `false` otherwise, so it can be used in a condition.

## Example

```smarty
{if {meta key="product" id=$ID meta="warranty" out="warranty"}}
    Warranty: {$warranty}
{/if}
```
