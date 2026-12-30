---
title: Order payment part
---

The order payment part loop lists the parts an order is paid with, such as a gift card and the payment module which charges the balance. An order paid with a single payment module has no part. See [Split payments](../../modules/payment-modules.md#split-payments).  
`{loop type="order_payment_part" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#order-payment-part-arguments}

| Argument | Description                                                                                  | Default         | Example         |
|:---------|:---------------------------------------------------------------------------------------------|:----------------|:----------------|
| order *  | A single order id.                                                                           | null            | order="2"       |
| state    | A single or a list of states. The possible values are pending, settled, failed and released. | pending,settled | state="settled" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable                      | Value                                                                            |
|:------------------------------|:---------------------------------------------------------------------------------|
| $AMOUNT                       | the amount paid with this part                                                   |
| $ID                           | the part id                                                                      |
| $IS_PRIMARY                   | true if the part carries the payment module of the order, false otherwise        |
| $ORDER_ID                     | the order id                                                                     |
| $PAYMENT_MODULE_CODE          | the code of the payment module, empty if the module has been deleted             |
| $PAYMENT_MODULE_DELETED_TITLE | the name the payment module had when it was deleted, empty while it is installed |
| $PAYMENT_MODULE_ID            | the id of the payment module, which can be used in a [module loop](./Module)     |
| $POSITION                     | the position of the part                                                         |
| $STATE                        | the state of the part                                                            |

Plus the [global outputs](./global_outputs)

The parts are sorted by position.

## Example

I want to display the settled parts of an order.

```twig
{% for part in loop('payment_parts', 'order_payment_part', {order: order_id, state: 'settled'}) %}
    <p>{{ part.PAYMENT_MODULE_CODE ?? part.PAYMENT_MODULE_DELETED_TITLE }}: {{ part.AMOUNT }}</p>
{% endfor %}
```
