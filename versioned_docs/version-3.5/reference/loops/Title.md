---
title: Title
---

The title loop lists titles.  
`{loop type="title" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#title-arguments}

| Argument | Description                                                                | Default | Example             |
|----------|:---------------------------------------------------------------------------|:-------:|:--------------------|
| id       | A single or a list of title ids.                                           |         | id="2", id="1,4,7"  |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                        |
|:---------------|:---------------------------------------------|
| $DEFAULT       | 1 if this is the default title, 0 otherwise  |
| $ID            | the title id                                 |
| $IS_TRANSLATED | check if the title is translated             |
| $LOCALE        | the locale (e.g. fr_FR) of the returned data |
| $LONG          | the full title                               |
| $POSITION      | the title position                           |
| $SHORT         | the short title                              |

Plus the [global outputs](./global_outputs)
