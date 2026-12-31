---
title: Import Export Category
---

This class is abstract. The [export category](./ExportCategory) and [import category](./ImportCategory) loops inherit its arguments, outputs and orders.  

## Arguments {#area-arguments}

| Argument | Description                                                           | Default | Example                      |
|----------|:----------------------------------------------------------------------|:-------:|:-----------------------------|
| id       | A single or a list of category ids                                    |         | id="2"                       |
| order    | A list of values, see [Order possible values](#order-possible-values) | manual  | order="id"                   |
| ref      | A single or a list of category references                             |         | ref="thelia.export.customer" |

Plus the [global arguments](./global_arguments)

## Outputs {#area-outputs}

| Variable  | Value                  |
|:----------|:-----------------------|
| $ID       | The category ID        |
| $REF      | The category reference |
| $TITLE    | The category title     |
| $POSITION | The category position  |

Plus the [global outputs](./global_outputs)

## Order possible values

[Arguments](#area-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| id              | id_reverse       | id            |
| manual          | manual_reverse   | position      |
| ref             | ref_reverse      | ref           |
