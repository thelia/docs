---
title: Order address
---

The order address loop displays the information of an order address.  
`{loop type="order_address" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#order-arguments}

| Argument | Description                | Default | Example |
|----------|:---------------------------|:-------:|:--------|
| id *     | A single order address id  |  null   | id="2"  |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable      | Value                                                                        |
|:--------------|:-----------------------------------------------------------------------------|
| $ADDRESS1     | the first order address line                                                 |
| $ADDRESS2     | the second order address line                                                |
| $ADDRESS3     | the third order address line                                                 |
| $CELLPHONE    | the order address cellphone                                                  |
| $CITY         | the order address city                                                       |
| $COMPANY      | the order address company                                                    |
| $COUNTRY      | the order address country id, which can be used in [country loop](./Country) |
| $FIRSTNAME    | the order address firstname                                                  |
| $ID           | the order address id                                                         |
| $LASTNAME     | the order address lastname                                                   |
| $PHONE        | the order address phone                                                      |
| $SIRET        | the SIRET number of the company                                              |
| $STATE        | the order address state                                                      |
| $VAT_EXEMPTED | true if the address is exempt from VAT                                       |
| $VAT_NUMBER   | the VAT number of the company                                                |
| $TITLE        | the order address title id, which can be used in [title loop](./Title)       |
| $ZIPCODE      | the order address zipcode                                                    |

Plus the [global outputs](./global_outputs)
