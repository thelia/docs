---
title: Order product
---

The order product loop displays the lines of an order.  
`{loop type="order_product" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#order-arguments}

| Argument | Description                                                                                                 | Default | Example            |
|----------|:------------------------------------------------------------------------------------------------------------|:-------:|:-------------------|
| id       | A single or a list of order product ids.                                                                    |         | id="2", id="1,4,7" |
| order *  | A single order id.                                                                                          | null    | order="2"          |
| shipment | A shipment id. Only returns the lines of this shipment, and the quantities and totals are the shipped ones. |         | shipment="3"       |
| virtual  | A boolean value.                                                                                            | *       | virtual="yes"      |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable                   | Value                                                                             |
|:---------------------------|:----------------------------------------------------------------------------------|
| $CART_ITEM_ID              | The related Cart Item ID of this order product                                    |
| $CHAPO                     | the order product short description                                               |
| $DESCRIPTION               | the order product description                                                     |
| $EAN_CODE                  | the product ean code                                                              |
| $ID                        | the order product id                                                              |
| $PRODUCT_ID                | the product id                                                                    |
| $LINE_TYPE                 | the line type: product, service, bundle or bundle_component                       |
| $MPN                       | the manufacturer part number                                                      |
| $PARENT                    | for a bundle component, the id of the bundle line                                 |
| $POSTSCRIPTUM              | the order product postscriptum                                                    |
| $IS_PREORDER               | 1 when the line was sold above the physical stock, 0 otherwise                    |
| $PRICE                     | the order product price (unit price)                                              |
| $PRICE_TAX                 | the order product taxes (unit price)                                              |
| $PRODUCT_SALE_ELEMENTS_ID  | the order product sale elements id                                                |
| $PRODUCT_SALE_ELEMENTS_REF | the order product sale elements reference                                         |
| $PROMO_PRICE               | the order product in promo price (unit price)                                     |
| $PROMO_PRICE_TAX           | the order product in promo price taxes (unit price)                               |
| $QUANTITY                  | the order product ordered quantity                                                |
| $QUANTITY_DECIMALS         | the decimals of the quantity sold, frozen on the line (0 on a line placed before) |
| $REF                       | the order product reference                                                       |
| $RESTOCK_DATE              | the restock date of the combination when the line was placed, for a preorder line |
| $TAXED_PRICE               | the order product price including taxes (unit price)                              |
| $TAXED_PROMO_PRICE         | the order product in promo price including taxes (unit price)                     |
| $TAX_RULE_DESCRIPTION      | the tax rule description for this item                                            |
| $TAX_RULE_TITLE            | the tax rule title for this item                                                  |
| $TITLE                     | the order product title                                                           |
| $TOTAL_PRICE               | the order product price (total price)                                             |
| $TOTAL_PROMO_PRICE         | the order product in promo price (total price)                                    |
| $TOTAL_TAXED_PRICE         | the order product price including taxes (total price)                             |
| $UNIT_CODE                 | the unit code frozen on the line (`kg`, `l`...), empty on a line placed before    |
| $TOTAL_TAXED_PROMO_PRICE   | the order product in promo price including taxes (total price)                    |
| $VIRTUAL                   | whether the order product is a virtual product                                    |
| $VIRTUAL_DOCUMENT          | the name of the file if the product is virtual.                                   |
| $WAS_IN_PROMO              | 1 if the sale element was in promo, 0 otherwise                                   |
| $WAS_NEW                   | 1 if the sale element was new, 0 otherwise                                        |
| $WEIGHT                    | the order product sale elements weight                                            |
| $REAL_PRICE                | the real price of the product                                                     |
| $REAL_TAXED_PRICE          | the real price of the product including taxes                                     |
| $REAL_PRICE_TAX            | the real tax amount of the product                                                |
| $REAL_TOTAL_PRICE          | the real total price of the product                                               |
| $REAL_TOTAL_TAXED_PRICE    | the real total price of the product including taxes                               |
| $REAL_TOTAL_PRICE_TAX      | the real total tax amount of the product                                          |

Plus the [global outputs](./global_outputs)
