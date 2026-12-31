---
title: Address
---

The address loop lists customer addresses.  
`{loop type="address" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#pse-arguments}

| Argument | Description                                                                                              | Default | Example                           |
|----------|:---------------------------------------------------------------------------------------------------------|:-------:|:----------------------------------|
| customer | A customer id, or the keyword `current` for the addresses of the logged-in customer. With `current`, the loop returns nothing when nobody is signed in. | current | customer="current", customer="11" |
| default  | A boolean value, or `*`. `true` returns the default address of the customer, `false` returns the others. |         | default="true"                    |
| exclude  | A single or a list of address ids to exclude, or `none`.                                                 |         | exclude="456,123"                 |
| id       | A single or a list of address ids. `*` or `any` keeps all of them.                                       |         | id="2", id="1,4,7"                |

Plus the [global arguments](./global_arguments)

With `customer="current"`, the loop also lists the addresses shared with the company of the customer. `$DEFAULT` is 0 for an address owned by a colleague.

## Outputs

| Variable   | Value                                                                                           |
|:-----------|:------------------------------------------------------------------------------------------------|
| $ADDRESS1  | the first address line                                                                          |
| $ADDRESS2  | the second address line                                                                         |
| $ADDRESS3  | the third address line                                                                          |
| $CELLPHONE | the address cellphone                                                                           |
| $CITY      | the address city                                                                                |
| $COMPANY   | the address company                                                                             |
| $COUNTRY   | the country id of the address, which can be used in [country loop](./Country)                   |
| $CUSTOMER  | the id of the customer the address belongs to, which can be used in [customer loop](./Customer) |
| $DEFAULT   | 1 if this is the default address of the customer, 0 otherwise                                   |
| $FIRSTNAME | the address firstname                                                                           |
| $ID        | the address id                                                                                  |
| $LABEL     | the address label                                                                               |
| $LASTNAME  | the address lastname                                                                            |
| $PHONE     | the address phone                                                                               |
| $STATE     | the ID of the associated state                                                                  |
| $TITLE     | the title id of the address, which can be used in [title loop](./Title)                         |
| $ZIPCODE   | the address zipcode                                                                             |

Plus the [global outputs](./global_outputs)
