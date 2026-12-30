---
title: Order shipment
---

The order shipment loop lists the shipments of an order, which are the parcels it left in. See [Delivery Dates and Tracking](../../features/delivery-dates-and-tracking.md).  
`{loop type="order_shipment" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#order-shipment-arguments}

| Argument | Description                                                                                              | Default | Example                                  |
|:---------|:---------------------------------------------------------------------------------------------------------|:--------|:-----------------------------------------|
| id       | A single or a list of shipment ids.                                                                      |         | id="2", id="1,4,7"                       |
| order    | A single order id.                                                                                       |         | order="2"                                |
| status   | A single or a list of shipment statuses. <br/> [Expected values](#order-shipment-status-expected-values) |         | status="shipped", status="draft,shipped" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable               | Value                                                                                               |
|:-----------------------|:----------------------------------------------------------------------------------------------------|
| $CREATED_AT            | the creation date of the shipment                                                                   |
| $DELIVERY_MODULE_ID    | the id of the delivery module the parcel left with, empty if the module has been deleted            |
| $DELIVERY_MODULE_TITLE | the name of the carrier, kept when the module is deleted                                            |
| $DELIVERY_REF          | the tracking number of the parcel                                                                   |
| $ID                    | the shipment id                                                                                     |
| $ITEM_COUNT            | the number of order lines in the shipment                                                           |
| $ORDER_ID              | the order id                                                                                        |
| $REF                   | the shipment number, which is the order reference followed by the rank of the shipment in the order |
| $SHIPPED_AT            | the date the parcel was handed to the carrier, empty for a draft                                    |
| $STATUS                | the shipment status                                                                                 |

Plus the [global outputs](./global_outputs)

The shipments are sorted by id.

## Example

I want to display the shipped parcels of an order, with their tracking number and their lines.

```twig
{% for shipment in loop('shipments', 'order_shipment', {order: order_id, status: 'shipped'}) %}
    <h3>{{ shipment.REF }} {{ shipment.DELIVERY_REF }}</h3>
    <ul>
        {% for line in loop('shipment_lines', 'order_product', {order: order_id, shipment: shipment.ID}) %}
            <li>{{ line.QUANTITY }} x {{ line.TITLE }}</li>
        {% endfor %}
    </ul>
{% endfor %}
```

## Status expected values {#order-shipment-status-expected-values}

[Arguments](#order-shipment-arguments)

| Value     | Description             |
|:----------|:------------------------|
| cancelled | given up before it left |
| draft     | being prepared          |
| shipped   | handed to the carrier   |
