---
title: Cart
---

The cart loop displays the lines of the current cart.  
`{loop type="cart" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#cart-arguments}

| Argument      | Description                                                                                     | Default         | Example       |
| ------------- |:------------------------------------------------------------------------------------------------| :-------------: | :-------------|
| order         | A list of values <br/> Expected values : <br/> - reverse : reverse chronological item add order | normal          | order="reverse"|

Plus the [global arguments](./global_arguments)

## Outputs

| Variable                   | Value                                                                                                                                                                                      |
|:---------------------------|:-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| $IS_PROMO                  | if the product sale elements is in promo or not                                                                                                                                            |
| $ITEM_ID                   | the cart item id                                                                                                                                                                           |
| $PRICE                     | the product sale elements price (unit price)                                                                                                                                               |
| $PRODUCT_ID                | the product id                                                                                                                                                                             |
| $PRODUCT_SALE_ELEMENTS_ID  | the product sale elements id                                                                                                                                                               |
| $PRODUCT_SALE_ELEMENTS_REF | the sales item reference                                                                                                                                                                   |
| $PRODUCT_URL               | the product url                                                                                                                                                                            |
| $PROMO_PRICE               | the product sale elements in promo price (unit price)                                                                                                                                      |
| $PROMO_TAXED_PRICE         | the product sale elements in promo price including taxes (unit price)                                                                                                                      |
| $QUANTITY                  | the cart item quantity                                                                                                                                                                     |
| $REAL_PRICE                | the actual price of item in cart                                                                                                                                                           |
| $REAL_TAXED_PRICE          | the actual price of item in cart, after taxes are applied                                                                                                                                  |
| $REAL_TOTAL_PRICE          | the actual total price of the cart line                                                                                                                                                    |
| $REAL_TOTAL_TAXED_PRICE    | the actual total price of the cart line, after taxes are applied                                                                                                                           |
| $REF                       | the product ref                                                                                                                                                                            |
| $STOCK                     | the quantity the cart line can still be raised to. When the stock is not checked or the product is virtual, it is the value of the `default-available-stock` configuration variable (100). |
| $TAXED_PRICE               | the product sale elements price including taxes (unit price)                                                                                                                               |
| $TITLE                     | the product title                                                                                                                                                                          |
| $TOTAL_PRICE               | the product sale elements price (total price)                                                                                                                                              |
| $TOTAL_PROMO_PRICE         | the product sale elements in promo price (total price)                                                                                                                                     |
| $TOTAL_PROMO_TAXED_PRICE   | the product sale elements in promo price including taxes (total price)                                                                                                                     |
| $TOTAL_TAXED_PRICE         | the product sale elements price including taxes (total price)                                                                                                                              |

Plus the [global outputs](./global_outputs)

## Order possible values {#cart-order-possible-values}

[Arguments](#cart-arguments)

| Ascending value | Descending value  | Sorted fields                 |
|-----------------|-------------------|:------------------------------|
| normal          | reverse           |                               |
