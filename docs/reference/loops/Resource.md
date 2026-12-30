---
title: Resource
---

The resource loop lists the administration resources.  
`{loop type="resource" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#resource-arguments}

| Argument | Description                                                                     | Default | Example       |
|----------|:--------------------------------------------------------------------------------|:-------:|:--------------|
| code     | A single or a list of resource codes                                            |         | code="a_code" |
| order    | A list of values see [sorting possible values](#resource-order-possible-values) | id      | order="title" |
| profile  | The profile id                                                                  |         | profile="4"   |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                        |
|:---------------|:---------------------------------------------|
| $CHAPO         | the resource chapo                           |
| $CODE          | the resource code                            |
| $CREATABLE     | <strong>Only if profile is not null</strong> |
| $DELETABLE     | <strong>Only if profile is not null</strong> |
| $DESCRIPTION   | the resource description                     |
| $ID            | the resource id                              |
| $IS_TRANSLATED | check if the resource is translated          |
| $LOCALE        | the locale (e.g. fr_FR) of the returned data |
| $POSTSCRIPTUM  | the resource postscriptum                    |
| $TITLE         | the resource title                           |
| $UPDATABLE     | <strong>Only if profile is not null</strong> |
| $VIEWABLE      | <strong>Only if profile is not null</strong> |

Plus the [global outputs](./global_outputs)

## Order possible values {#resource-order-possible-values}

[Arguments](#resource-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| code            | code_reverse     | code          |
| id              | id_reverse       | id            |
| title           | title_reverse    | title         |
