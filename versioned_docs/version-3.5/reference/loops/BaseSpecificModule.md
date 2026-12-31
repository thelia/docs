---
title: Base Specific Module
---
This class is abstract, so there is no `base_specific_module` loop. The [delivery](./Delivery.md) and [payment](./Payment.md) loops inherit its arguments.

## Arguments {#bsm-arguments}

| Argument     | Description                                                                | Default | Example                    |
|--------------|:---------------------------------------------------------------------------|:-------:|:---------------------------|
| code         | A module code.                                                             |         | code='Atos'                |
| exclude      | A list of module IDs to exclude from the results.                          |         | exclude="12,21"            |
| exclude_code | A list of module codes to exclude from the results.                        |         | exclude_code="Cheque,Atos" |
| id           | A module id.                                                               |         | id="4"                     |
| order        | A single value. See [sorting possible values](#bsm-order-possible-values). | manual  | order="id_reverse"         |

Plus the [global arguments](./global_arguments)

## Order possible values {#bsm-order-possible-values}

[Arguments](#bsm-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| id              | id_reverse       | id            |
| manual          | manual_reverse   | position      |
