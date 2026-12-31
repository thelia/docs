The order substitution returns data about the order being placed in the current session.    
`{order attr="one_of_the_following"}`

## Attributes

| Attribute name        | Data returned                                  |
|:----------------------|:-----------------------------------------------|
| `untaxed_postage`     | The postage without taxes                      |
| `postage`             | The postage                                    |
| `postage_tax`         | The tax amount of the postage                  |
| `discount`            | The discount                                   |
| `delivery_address`    | The id of the chosen delivery address          |
| `invoice_address`     | The id of the chosen invoice address           |
| `delivery_module`     | The id of the delivery module                  |
| `payment_module`      | The id of the payment module                   |
| `has_virtual_product` | `true` if the order contains a virtual product |
