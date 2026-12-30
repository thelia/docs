---
title: Category tree
---

The category tree loop returns the tree of categories under a given category, down to a given depth.  
`{loop type="category_tree" name="the-loop-name" [argument="value"], [...]}`

## Arguments

| Argument         | Description                                                                   | Default  | Example                 |
|------------------|:------------------------------------------------------------------------------|:--------:|:------------------------|
| category *       | A single category id.                                                         |          | category="2"            |
| depth            | The max depth                                                                 |          | depth="5"               |
| exclude          | A single or a list of category ids to exclude for result.                     |          | exclude="5,72"          |
| need_count_child | A boolean value. If true, `$CHILD_COUNT` is available.                        | false    | need_count_child="true" |
| order            | A list of values <br/> [Expected values](#categorytree-order-possible-values) | position | order="alpha"           |
| visible          | A boolean value, or `*`. With `true`, only visible categories are returned.   | true     |                         |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable     | Value                                                                                                                 |
|:-------------|:----------------------------------------------------------------------------------------------------------------------|
| $CHILD_COUNT | The number of direct children of a category in the tree.<br/> **Only available if "need_count_child" is set to true** |
| $ID          | the category id                                                                                                       |
| $LEVEL       | The depth of the category in the tree                                                                                 |
| $PARENT      | the parent category                                                                                                   |
| $PREV_LEVEL  | The depth of the parent category in the tree. It is 0 on the first level.                                             |
| $TITLE       | the category title                                                                                                    |
| $URL         | the category URL                                                                                                      |
| $VISIBLE     | 1 if the category is visible, 0 otherwise                                                                             |

Plus the [global outputs](./global_outputs)

## Examples

I want to display a select list with all visible categories.

```smarty
<select name="category">
    {loop name="categories-tree" type="category-tree" category="0" need_count_child="true"}
        <option value="{$ID}">{"-"|str_repeat:$LEVEL} {$TITLE} {if $CHILD_COUNT != 0}({$CHILD_COUNT}){/if}</option>
    {/loop}
</select>
```

## Order possible values {#categorytree-order-possible-values}

[Arguments](#arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| alpha           | alpha_reverse    | title         |
| id              | id_reverse       | id            |
| position        | position_reverse | position      |
