---
title: Lang
---

The lang loop lists the languages of the shop.  
`{loop type="lang" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#lang-arguments}

| Argument        | Description                                                                 | Default  | Example                              |
|-----------------|:----------------------------------------------------------------------------|:--------:|:-------------------------------------|
| active          | A boolean value, or `*`. Keeps the active or the inactive languages.        | true     | active="*"                           |
| code            | A single or list of lang codes.                                             |          | code="fr", code="fr,en"              |
| default_only    | returns only the default language                                           | false    | default_only="true"                  |
| exclude         | A single or list of lang ids.                                               |          | exclude="2", exclude="1,3"           |
| exclude_default | Exclude the default language from results                                   | false    | exclude_default="true"               |
| id              | A single or list of lang ids.                                               |          | id="2"                               |
| locale          | A single or list of lang locales.                                           |          | locale="fr_FR", locale="fr_FR,fr_CA" |
| order           | A list of values see [sorting possible values](#lang-order-possible-values) | position | order="alpha_reverse"                |
| visible         | A boolean value, or `*`. Keeps the visible or the hidden languages.         | true     | visible="false"                      |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable             | Value                                                         |
|:---------------------|:--------------------------------------------------------------|
| $ACTIVE              | check if the lang is active or not                            |
| $CODE                | lang code, for example fr                                     |
| $DATE_FORMAT         | the lang date format                                          |
| $DECIMAL_COUNT       | the number of digits after the decimal separator              |
| $DECIMAL_SEPARATOR   | the lang decimal separator, such as , or .                    |
| $ID                  | the language id                                               |
| $IS_DEFAULT          | check if the current result is the default one                |
| $LOCALE              | lang locale, for example fr_FR                                |
| $POSITION            | lang position                                                 |
| $THOUSANDS_SEPARATOR | the lang thousands separator                                  |
| $TIME_FORMAT         | the lang time format                                          |
| $TITLE               | lang title                                                    |
| $URL                 | the lang URL, only if a specific URL is defined for each lang |
| $VISIBLE             | check if the lang is visible or not                           |

Plus the [global outputs](./global_outputs)

## Order possible values {#lang-order-possible-values}

[Arguments](#lang-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| id              | id_reverse       | id            |
| position        | position_reverse | position      |
