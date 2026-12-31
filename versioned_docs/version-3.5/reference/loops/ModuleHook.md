---
title: Module Hook
---

The module hook loop lists the links between modules and hooks. It only returns rows with `backend_context="true"`.
`{loop type="module_hook" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#area-arguments}

| Argument      | Description                                                                 | Default | Example           |
|---------------|:----------------------------------------------------------------------------|:-------:|:------------------|
| active        | A boolean value, or `*`. Keeps the active or inactive links.                | *       | active="1"        |
| exclude       | A single or a list of module hook ids to exclude                            |         | exclude="1,2,3"   |
| hook          | A hook id                                                                   |         | hook="12"         |
| hook_active   | A boolean value, or `*`. Keeps the links whose hook is active or not.       | *       | hook_active="1"   |
| id            | A single or a list of module hook ids                                       |         | id="2"            |
| module        | A module id                                                                 |         | module="5"        |
| module_active | A boolean value, or `*`. Keeps the links whose module is active or not.     | *       | module_active="1" |
| order         | a list of values see [sorting possible values](#area-order-possible-values) | manual  | order="id"        |

Plus the [global arguments](./global_arguments)

## Outputs {#area-outputs}

| Variable       | Value                                                  |
|:---------------|:-------------------------------------------------------|
| $ACTIVE        | The status of the link between the module and the hook |
| $CLASSNAME     | The hook class name                                    |
| $HOOK_ACTIVE   | The hook status                                        |
| $HOOK_ID       | The hook ID                                            |
| $ID            | The module hook id                                     |
| $METHOD        | The hook method                                        |
| $MODULE_ACTIVE | The module status                                      |
| $MODULE_CODE   | The module code                                        |
| $MODULE_ID     | The module ID                                          |
| $MODULE_TITLE  | The module title                                       |
| $POSITION      | The hook position                                      |
| $TEMPLATES     | The hook templates                                     |

Plus the [global outputs](./global_outputs)

## Order possible values {#area-order-possible-values}

[Arguments](#area-arguments)

| Ascending value | Descending value | Sorted fields |
|-----------------|------------------|:--------------|
| enabled         | enabled_reverse  | active        |
| hook            | hook_reverse     | hook          |
| id              | id_reverse       | id            |
| manual          | manual_reverse   | position      |
