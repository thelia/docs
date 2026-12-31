---
title: Customer
---

The customer loop displays customer information.  
`{loop type="customer" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#customer-arguments}

| Argument            | Description                                                                                                                                           | Default  | Example                               |
|---------------------|:------------------------------------------------------------------------------------------------------------------------------------------------------|:--------:|:--------------------------------------|
| current             | A boolean value. If true, only the logged-in customer is returned. Set it to false to list other customers, for example with the `sponsor` parameter. The loop returns nothing when it is true and nobody is signed in. | true     | current="false"                       |
| newsletter          | A boolean value, or `*`. Keeps the customers subscribed to the newsletter, or the others.                                                             | *        | newsletter="true"                     |
| id                  | A single or a list of customer ids.                                                                                                                   |          | id="2", id="1,4,7"                    |
| customer_group      | A single or a list of customer group ids.                                                                                                             |          | customer_group="1,2"                  |
| order               | A list of values see [sorting possible values](#customer-order-possible-values)                                                                       | lastname | order="firstname,lastname"            |
| ref                 | A single or a list of customer references.                                                                                                            |          | ref="1231231241", ref="123123,789789" |
| reseller            | A boolean value.                                                                                                                                      |          | reseller="yes"                        |
| sponsor             | The ID of a sponsor, to list the customers they sponsored                                                                                             |          | sponsor="1"                           |
| with_prev_next_info | A boolean. If set to true, $HAS_PREVIOUS, $HAS_NEXT, $PREVIOUS, and $NEXT output variables are available.                                             | false    | with_prev_next_info="yes"             |

Plus the [global arguments](./global_arguments) and [search arguments](./searchArguments.md)

## Outputs

| Variable              | Value                                                                                                                                                                           |
|:----------------------|:--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| $CONFIRMATION_TOKEN   | the customer registration confirmation token, used when email confirmation of registration is enabled (see <strong>customer_email_confirmation</strong> configuration variable) |
| $CUSTOMER_GROUP_CODE  | the code of the customer group                                                                                                                                                  |
| $CUSTOMER_GROUP_ID    | the id of the customer group                                                                                                                                                    |
| $CUSTOMER_GROUP_TITLE | the title of the customer group                                                                                                                                                 |
| $DISCOUNT             | the customer discount                                                                                                                                                           |
| $EMAIL                | the customer email                                                                                                                                                              |
| $FIRSTNAME            | the customer firstname                                                                                                                                                          |
| $HAS_NEXT             | 1 if a customer with a higher ID exists. Only available if <strong>with_prev_next_info</strong> parameter is set to true                                                        |
| $HAS_PREVIOUS         | 1 if a customer with a lower ID exists. Only available if <strong>with_prev_next_info</strong> parameter is set to true                                                         |
| $ID                   | the customer id                                                                                                                                                                 |
| $LASTNAME             | the customer lastname                                                                                                                                                           |
| $NEWSLETTER           | 1 if the customer is subscribed to the newsletter, 0 otherwise                                                                                                                  |
| $NEXT                 | ID of the next customer, or -1 if none exists. Only available if <strong>with_prev_next_info</strong> parameter is set to true                                                  |
| $PREVIOUS             | ID of the previous customer, or -1 if none exists. Only available if <strong>with_prev_next_info</strong> parameter is set to true                                              |
| $REF                  | the customer reference                                                                                                                                                          |
| $RESELLER             | 1 if the customer is a reseller, 0 otherwise                                                                                                                                    |
| $SPONSOR              | the id of the customer's sponsor, which can be used in another   [customer loop](./Customer)                                                                                    |
| $TITLE                | the title id of the customer, which can be used in [title loop](./Title)                                                                                                        |

Plus the [global outputs](./global_outputs)

## Order possible values {#customer-order-possible-values}

[Arguments](#customer-arguments)

| Ascending value            | Descending value           | Sorted fields     |
|----------------------------|----------------------------|:------------------|
| firstname                  | firstname_reverse          | firstname         |
| id                         | id_reverse                 | ID                |
| lastname                   | lastname_reverse           | lastname          |
| registration_date          | registration_date_reverse  | registration date |
| reference | reference_reverse | reference |
