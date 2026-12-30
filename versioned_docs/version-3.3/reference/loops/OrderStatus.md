---
title: Order status
---

The order status loop displays order status information.  
`{loop type="order_status" name="the-loop-name" [argument="value"], [...]}`

:::note Transitions are not loop data
Since Thelia 3.1 a merchant can declare which statuses an order may move to, and what runs when
it does. The loop still lists the statuses themselves; the graph and the actions live in the
`order_status_transition` and `order_status_action` tables and are enforced by the core when an
order changes status. See
[Order Status Transitions](../../features/order-status-transitions.md).
:::

## Arguments {#order-arguments}

| Argument | Description                                                    | Default | Example            |
|----------|:---------------------------------------------------------------|:-------:|:-------------------|
| code     | A status code                                                  |         | code="paid"        |
| id       | A single or a list of order status ids                         |         | id="2", id="1,4,7" |
| order    | A list of values see [Expected values](#order-possible-values) | manual  | order="alpha"      |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable          | Value                                   |
|:------------------|:----------------------------------------|
| $CHAPO            | the order status short description      |
| $CODE             | the order status code                   |
| $COLOR            | the order status hexadecimal color code |
| $DESCRIPTION      | the order status description            |
| $ID               | the order status id                     |
| $IS_TRANSLATED    | whether the order status is translated  |
| $LOCALE           | the order status locale                 |
| $POSITION         | the order status position               |
| $POSTSCRIPTUM     | the order status postscriptum           |
| $PROTECTED_STATUS | 1 if the order status is protected      |
| $TITLE            | the order status title                  |

Plus the [global outputs](./global_outputs)

## Order possible values {#order-possible-values}

[Arguments](#order-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| manual          | manual_reverse   | position      |
