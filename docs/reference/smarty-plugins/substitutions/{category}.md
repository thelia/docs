The category substitution returns data about the current category, identified by the `category_id` parameter, sent with GET or POST. Without it, the default category of the current product is used.    
`{category attr="one_of_the_following"}`

## Attributes

| Attribute name   | Data returned                                                                                     |
|:-----------------|:--------------------------------------------------------------------------------------------------|
| `id`             |                                                                                                   |
| `title`          |                                                                                                   |
| `chapo`          |                                                                                                   |
| ` description `  |                                                                                                   |
| ` postscriptum ` |                                                                                                   |
| ` visible `      | `1` if the category is visible, `0` otherwise                                                     |
| ` parent `       | The id of parent category                                                                         |
| ` position `     | The position number in parent category                                                            |
| ` createdAt `    | The date of creation formatted by  [Date time parameter](#date-time-optional-parameters)          |
| ` updatedAt `    | The date of last modification formatted by  [Date time parameter](#date-time-optional-parameters) |

### Date Time optional parameters
| Parameter | Description                                                                                                                                             |
|:----------|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `output`  | Take `date`, `datetime` or `time` as value to select the return type                                                                                    |
| `format`  | Take a [PHP date format](https://www.php.net/manual/en/datetime.format.php),  the format for the current locale will be used if this parameter is empty |