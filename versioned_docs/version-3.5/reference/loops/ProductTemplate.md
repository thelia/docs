---
title: Product template
---

The product template loop lists product templates.  
`{loop type="product_template" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#product-template-arguments}

| Argument | Description                                                     | Default | Example                      |
|----------|:----------------------------------------------------------------|:-------:|:-----------------------------|
| exclude  | A single or a list of template ids to exclude from the results. |         | exclude="2", exclude="1,4,7" |
| id       | A single or a list of template ids.                             |         | id="2", id="1,4,7"           |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                        |
|:---------------|:---------------------------------------------|
| $ID            | the template id                              |
| $IS_TRANSLATED | check if the template is translated          |
| $LOCALE        | the locale (e.g. fr_FR) of the returned data |
| $NAME          | the template name                            |

Plus the [global outputs](./global_outputs)
