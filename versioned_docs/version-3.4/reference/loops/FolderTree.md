---
title: Folder tree
---

The folder tree loop returns the tree of folders under a given folder, down to a given depth.  
`{loop type="folder_tree" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#folder-arguments}

| Argument | Description                                                              | Default | Example         |
|----------|:-------------------------------------------------------------------------|:-------:|:----------------|
| depth    | The max depth                                                            |         | depth="5"       |
| exclude  | A single or a list of folder ids to exclude from the results.            |         | exclude="5,72"  |
| folder * | A single folder id.                                                      |         | folder="2"      |
| visible  | A boolean value, or `*`. With `true`, only visible folders are returned. | true    | visible="false" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable     | Value                                   |
|:-------------|:----------------------------------------|
| $CHILD_COUNT | the number of child folders             |
| $ID          | the folder id                           |
| $LEVEL       | the folder level                        |
| $PARENT      | the parent folder                       |
| $TITLE       | the folder title                        |
| $URL         | the folder URL                          |
| $VISIBLE     | 1 if the folder is visible, 0 otherwise |

Plus the [global outputs](./global_outputs)
