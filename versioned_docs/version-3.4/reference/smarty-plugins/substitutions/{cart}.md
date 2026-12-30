The cart substitution returns data about the cart of the current session.    
`{cart attr="one_of_the_following"}`

## Attributes

| Attribute name                                           | Data returned                                                                            |
|:---------------------------------------------------------|:-----------------------------------------------------------------------------------------|
| `contains_virtual_product` OR `is_virtual`               | `true` if the cart only holds virtual products, `false` otherwise                        |
| `item_count` OR `count_item`                             | The number of items in the cart. A cart with 2 x product X and 3 x product Y has 5 items |
| `product_count` OR `count_product`                       | The number of lines in the cart                                                          |
| `total_tax_amount` OR `total_vat`                        | The tax amount of the cart, including discount                                           |
| `total_tax_amount_without_discount`                      | The tax amount of the cart, excluding discount                                           |
| `discount_tax_amount`                                    | The tax amount of the discount                                                           |
| `total_price_with_discount` OR `total_price`             | Total cart amount in the current currency, without taxes, including discount             |
| `total_price_without_discount`                           | Total cart amount in the current currency, without taxes, excluding discount             |
| `total_taxed_price_with_discount` OR `total_taxed_price` | Total cart amount in the current currency with taxes, and including the discount         |
| `total_taxed_price_without_discount`                     | Total cart amount in the current currency with taxes, excluding discount                 |
| ` weight `                                               | The cart total weight, in kg                                                             |
