---
title: Archiver
---

Retrieves a list of archivers, sorts them and returns its information.  
`{loop type="archiver" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#pse-arguments}

| Argument  | Description                                                                                      | Default | Example               |
|-----------|:-------------------------------------------------------------------------------------------------|:-------:|:----------------------|
| archiver  | The ID of the archiver.                                                                          |         |                       |
| available | A boolean value to keep the available archivers, or the unavailable ones.                        |         | available="true"      |
| order     | The sort order of the archivers, by ID. <br/> [Expected values](#archiver-order-possible-values) | alpha   | order="alpha_reverse" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable   | Value                                                  |
|:-----------|:-------------------------------------------------------|
| $EXTENSION | the type of file extension associated with the archive |
| $ID        | ID of the archive                                      |
| $MIME_TYPE | the MIME type associated with the archive              |
| $NAME      | Name of the archive                                    |

## Order possible values {#archiver-order-possible-values}

[Arguments](#pse-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | id            |
