---
title: Tax rule
---

The tax rule loop lists tax rules.  
`{loop type="tax_rule" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#tax-arguments}

| Argument | Description                                                                | Default | Example                    |
|----------|:---------------------------------------------------------------------------|:-------:|:---------------------------|
| exclude  | A single or list of tax rule ids to exclude                                |         | exclude="2", exclude="1,4" |
| id       | A single or list of tax rule ids.                                          |         | id="2", id="1,4"           |
| order    | A list of values see [sorting possible values](#tax-order-possible-values) | alpha   | order="id"                 |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                          |
|:---------------|:-----------------------------------------------|
| $DESCRIPTION   | Tax rule description                           |
| $ID            | the tax rule id                                |
| $IS_DEFAULT    | 1 if this is the default tax rule, 0 otherwise |
| $IS_TRANSLATED | check if the tax rule is translated            |
| $LOCALE        | The locale used for this research              |
| $TITLE         | Tax rule title                                 |

Plus the [global outputs](./global_outputs)

## Order possible values {#tax-order-possible-values}

[Arguments](#tax-arguments)

| Ascending value | Descending value | Sorted fields       |
|-----------------|------------------|:--------------------|
| alpha           | alpha_reverse    | title               |
| id              | id_reverse       | id                  |
