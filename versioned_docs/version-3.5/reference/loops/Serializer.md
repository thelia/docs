---
title: Serializer
---

The serializer loop lists serializers.  
`{loop type="serializer" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#serializer-arguments}

| Argument   | Description                                                                       | Default | Example               |
|------------|:----------------------------------------------------------------------------------|:-------:|:----------------------|
| order      | A single value, see [sorting possible values](#serializer-order-possible-values) | alpha   | order="alpha_reverse" |
| serializer | A serializer id                                                                   |         | serializer="example"  |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable   | Value                    |
|:-----------|:-------------------------|
| $EXTENSION | the serializer extension |
| $ID        | the serializer id        |
| $MIME_TYPE | the serializer mime type |
| $NAME      | the serializer name      |

Plus the [global outputs](./global_outputs)

## Order possible values {#serializer-order-possible-values}

[Arguments](#serializer-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | serializer id |
