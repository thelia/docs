The folder substitution returns data about the current folder, identified by the `folder_id` parameter, sent with GET or POST. Without it, the default folder of the current content is used.    
`{folder attr="one_of_the_following"}`

## Attributes

| Attribute name   | Data returned                                                                                     |
|:-----------------|:--------------------------------------------------------------------------------------------------|
| `id`             |                                                                                                   |
| `title`          |                                                                                                   |
| `chapo`          |                                                                                                   |
| ` description `  |                                                                                                   |
| ` postscriptum ` |                                                                                                   |
| ` visible `      | `1` if the folder is visible, `0` otherwise                                                       |
| ` parent `       | The id of parent folder                                                                           |
| ` position `     | The position number in parent folder                                                              |
| ` createdAt `    | The date of creation formatted by  [Date time parameter](#date-time-optional-parameters)          |
| ` updatedAt `    | The date of last modification formatted by  [Date time parameter](#date-time-optional-parameters) |

### Date Time optional parameters
| Parameter | Description                                                                                                                                             |
|:----------|:--------------------------------------------------------------------------------------------------------------------------------------------------------|
| `output`  | Take `date`, `datetime` or `time` as value to select the return type                                                                                    |
| `format`  | Take a [PHP date format](https://www.php.net/manual/en/datetime.format.php),  the format for the current locale will be used if this parameter is empty |