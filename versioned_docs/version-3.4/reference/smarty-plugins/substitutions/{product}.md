The product substitution returns data about the current product, identified by the `product_id` parameter, sent with GET or POST.    
`{product attr="one_of_the_following"}`

## Attributes

| Attribute name   | Data returned                                                                                     |
|:-----------------|:--------------------------------------------------------------------------------------------------|
| `id`             |                                                                                                   |
| `ref`            |                                                                                                   |
| `title`          |                                                                                                   |
| `chapo`          |                                                                                                   |
| ` description `  |                                                                                                   |
| ` postscriptum ` |                                                                                                   |
| ` tax_rule_id `  |                                                                                                   |
| ` brand_id `     |                                                                                                   |
| ` visible `      | `1` if the product is visible, `0` otherwise                                                      |
| ` position `     | The position of the product                                                                       |
| ` createdAt `    | The date of creation formatted by  [Date time parameter](#date-time-optional-parameters)          |
| ` updatedAt `    | The date of last modification formatted by  [Date time parameter](#date-time-optional-parameters) |

### Date Time optional parameters
| Parameter | Description                                                                                                                                             |
|:----------|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `output`  | Take `date`, `datetime` or `time` as value to select the return type                                                                                    |
| `format`  | Take a [PHP date format](https://www.php.net/manual/en/datetime.format.php),  the format for the current locale will be used if this parameter is empty |