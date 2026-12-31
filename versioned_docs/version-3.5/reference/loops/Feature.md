---
title: Feature
---

The feature loop lists features.  
`{loop type="feature" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#feature-arguments}

| Argument         | Description                                                                                         | Default | Example                                        |
|------------------|:----------------------------------------------------------------------------------------------------|:-------:|:-----------------------------------------------|
| exclude          | A single or a list of feature ids to exclude.                                                       |         | exclude="456,123"                              |
| exclude_template | A single or a list of template ids. Only features NOT attached to these templates will be returned. |         | exclude_template="2", exclude_template="1,4,7" |
| id               | A single or a list of feature ids.                                                                  |         | id="2", id="1,4,7"                             |
| lang             | A lang id                                                                                           |         | lang="1"                                       |
| order            | A list of values see [sorting possible values](#feature-order-possible-values)                      | manual  | order="alpha-reverse"                          |
| product          | A single or a list of product ids. Only the features of their templates are returned, so a product without template gives none. |         | product="2", product="1,4,7"                   |
| template         | A single or a list of template ids. Only features attached to these templates will be returned.     |         | template="2", template="1,4,7"                 |
| title            | The exact title of a feature                                                                        |         | title="foo"                                    |
| visible          | A boolean value.                                                                                    | yes     | visible="no"                                   |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                                                                                                                                                                            |
|:---------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| $CHAPO         | the feature chapo                                                                                                                                                                                |
| $DESCRIPTION   | the feature description                                                                                                                                                                          |
| $ID            | the feature id                                                                                                                                                                                   |
| $IS_TRANSLATED | check if the feature is translated                                                                                                                                                               |
| $LOCALE        | The locale used for this research                                                                                                                                                                |
| $POSITION      | The position of the feature in the product template when the `product` or `template` argument is set and the order is `manual` or `manual_reverse`. Otherwise, the position of the feature.      |
| $POSTSCRIPTUM  | the feature postscriptum                                                                                                                                                                         |
| $TITLE         | the feature title                                                                                                                                                                                |

Plus the [global outputs](./global_outputs)

## Order possible values {#feature-order-possible-values}

[Arguments](#feature-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha-reverse    | title         |
| id              | id_reverse       | id            |
| manual          | manual_reverse   | position      |
