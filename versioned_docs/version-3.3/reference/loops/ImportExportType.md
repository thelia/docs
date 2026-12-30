---
title: Import Export Type
---

This class is abstract. The [export](./Export) and [import](./Import) loops inherit its arguments, outputs and orders.  

## Arguments {#area-arguments}

| Argument | Description                                                           | Default | Example                      |
|----------|:----------------------------------------------------------------------|:-------:|:-----------------------------|
| category | A single or a list of category ids                                    |         | category="1,4"               |
| id       | A single or a list of type ids                                        |         | id="2"                       |
| order    | A list of values, see [Order possible values](#order-possible-values) | manual  | order="id"                   |
| ref      | A single or a list of type references                                 |         | ref="thelia.export.customer" |

Plus the [global arguments](./global_arguments)

## Outputs {#area-outputs}

| Variable      | Value                |
|:--------------|:---------------------|
| $CATEGORY_ID  | The category ID      |
| $DESCRIPTION  | The type description |
| $HANDLE_CLASS | The handle class     |
| $ID           | The type ID          |
| $POSITION     | The type position    |
| $REF          | The type reference   |
| $TITLE        | The type title       |
| $URL          | The type URL         |

Plus the [global outputs](./global_outputs)

## Order possible values

[Arguments](#area-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| id              | id_reverse       | id            |
| manual          | manual_reverse   | position      |
| ref             | ref_reverse      | ref           |
