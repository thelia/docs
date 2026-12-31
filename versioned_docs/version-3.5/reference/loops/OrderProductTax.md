---
title: Order product tax
---

The order product tax loop displays the taxes of an order line.  
`{loop type="order_product_tax" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#order-arguments}

| Argument         | Description                 | Default | Example            |
|------------------|:----------------------------|:-------:|:-------------------|
| order_product *  | A single order product id.  | null    | order_product="2"  |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable      | Value                         |
|:--------------|:------------------------------|
| $AMOUNT       | Tax amount                    |
| $DESCRIPTION  | Tax description               |
| $ID           | Id of the tax of this order line |
| $PROMO_AMOUNT | Tax amount of the promo price |
| $TITLE        | Tax title                     |

Plus the [global outputs](./global_outputs)
