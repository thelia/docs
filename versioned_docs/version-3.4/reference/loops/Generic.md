---
title: Generic
---

The generic loop returns the rows of any database table configured with Propel. It is mostly useful for the tables of your own modules, as most Thelia tables already have a dedicated loop.  
`{loop type="generic" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#area-arguments}

| Argument    | Description                                                                                                                     | Default            | Example                              |
|-------------|:--------------------------------------------------------------------------------------------------------------------------------|:------------------:|:-------------------------------------|
| table_name* | The name of the table to query                                                                                                  |                    |                                      |
| filters     | A single or a list of filters to apply on columns in this format <code>column_name:value1,value2&#124;other_column:value</code> |                    | filters="id:1,3&#124;visible:1"      |
| orders      | A single or a list of orders to apply on columns  in this format <code>column_name:DESC&#124;other_column:ASC</code>            |                    | orders="id:DESC&#124;created_at:ASC" |
| locale      | The locale for translated columns                                                                                               | the session locale |                                      |
| limit       | The number of rows to return                                                                                                    | 100                | limit="10"                           |

Plus the [global arguments](./global_arguments)

## Outputs

This loop will output every column of the selected table plus the columns of the associated i18n table if the table is translatable. Field names are in uppercase.

Plus the [global outputs](./global_outputs)

## Examples

I want to display all visible, non virtual products sorted by creation date. This is only an example, and a product loop is better here.

```smarty
<ul>
    {loop type="generic" name="my_product_loop" table_name="product" filters="visible:1|virtual:0" orders="created_at:DESC"}
        <li>{$ID} {$TITLE} ({$REF})</li>
    {/loop}
</ul>
```
