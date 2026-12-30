---
title: Attribute
---

The attribute loop lists attributes.  
`{loop type="attribute" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#attribute-arguments}

| Argument         | Description                                                                                           | Default | Example                                        |
|------------------|:------------------------------------------------------------------------------------------------------|:-------:|:-----------------------------------------------|
| exclude          | A single or a list of attribute ids to exclude.                                                       |         | exclude="456,123"                              |
| exclude_template | A single or a list of template ids. Only attributes NOT attached to these templates will be returned. |         | exclude_template="2", exclude_template="1,4,7" |
| id               | A single or a list of attribute ids.                                                                  |         | id="2", id="1,4,7"                             |
| order            | A list of values <br/> [Expected values](#attribute-order-possible-values)                            | manual  | order="alpha_reverse"                          |
| product          | A single or a list of product ids. Only the attributes of their templates are returned, so a product without template gives none. |         | product="2", product="1,4,7"                   |
| template         | A single or a list of template ids. Only attributes attached to these templates will be returned.     |         | template="2", template="1,4,7"                 |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                                                                                                                                                                                |
|:---------------|:-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| $CHAPO         | the attribute chapo                                                                                                                                                                                  |
| $DESCRIPTION   | the attribute description                                                                                                                                                                            |
| $ID            | the attribute id                                                                                                                                                                                     |
| $IS_TRANSLATED | 1 if the attribute is translated in the loop locale, 0 otherwise                                                                                                                                     |
| $LOCALE        | the locale used for this loop                                                                                                                                                                        |
| $POSITION      | The position of the attribute in the product template when the `product` or `template` argument is set. Otherwise, the position of the attribute.                                                    |
| $POSTSCRIPTUM  | the attribute postscriptum                                                                                                                                                                           |
| $TITLE         | the attribute title                                                                                                                                                                                  |

Plus the [global outputs](./global_outputs)

## Order possible values {#attribute-order-possible-values}

[Arguments](#attribute-arguments)

| Ascending value | Descending value  | Sorted fields |
|-----------------|-------------------|:--------------|
| alpha           | alpha_reverse     | title         |
| id              | id_reverse        | id            |
| manual          | manual_reverse    | position      |
