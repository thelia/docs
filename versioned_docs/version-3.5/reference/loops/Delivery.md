---
title: Delivery
---

The delivery loop lists the delivery modules which can deliver the current cart. It returns nothing without a cart.  
`{loop type="delivery" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#delivery-arguments}

| Argument                                                   | Description                                                                     | Default | Example                    |
|------------------------------------------------------------|:--------------------------------------------------------------------------------|:-------:|:---------------------------|
| all [base specific module](./BaseSpecificModule) arguments |                                                                                 |         |                            |
| address                                                    | An address id. It defaults to the delivery address chosen for the order.        |         | address="21"               |
| code                                                       | A module code.                                                                  |         | code='Atos'                |
| country                                                    | A country id.                                                                   |         | country="2"                |
| exclude                                                    | A list of module IDs to exclude from the results                                |         | exclude="12,21"            |
| exclude_code                                               | A list of module codes to exclude from the results                              |         | exclude_code="Cheque,Atos" |
| id                                                         | A module id.                                                                    |         | id="4"                     |
| order                                                      | A single value, see [sorting possible values](#delivery-order-possible-values) | manual  | order="id_reverse"         |
| state                                                      | A state id.                                                                     |         | state="12"                 |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable                | Value                                                               |
|:------------------------|:--------------------------------------------------------------------|
| $CHAPO                  | the delivery module short description                               |
| $CODE                   | the module code                                                     |
| $DELIVERY_DATE          | the expected delivery date. This output could be empty.             |
| $DESCRIPTION            | the delivery module description                                     |
| $ID                     | the delivery module id                                              |
| $POSTAGE                | the delivery price with taxes, expressed in the current currency    |
| $POSTAGE_TAX            | The delivery price tax amount, expressed in the current currency    |
| $POSTAGE_TAX_RULE_TITLE | The tax rule title used to get delivery price tax                   |
| $POSTAGE_UNTAXED        | the delivery price without taxes, expressed in the current currency |
| $POSTSCRIPTUM           | the delivery module postscriptum                                    |
| $TITLE                  | the delivery module title                                           |

A delivery module can add its own output variables.

A carrier closed to the customer by the [trade terms](../../features/trade-terms-and-credit.md) of their company is not listed.

Plus the [global outputs](./global_outputs)

## Order possible values {#delivery-order-possible-values}

[Arguments](#delivery-arguments)

| Ascending value | Descending value | Sorted fields                      |
|-----------------|------------------|:-----------------------------------|
| alpha           | alpha_reverse    | title                              |
| id              | id_reverse       | id                                 |
| manual          | manual_reverse   | position as defined in back-office |
