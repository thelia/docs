---
title: Module
---

The module loop retrieves module information. A module whose class cannot be found is only returned with `backend_context="true"`.  
`{loop type="module" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#module-arguments}

| Argument        | Description                                                                                                                                    | Default | Example                                    |
|-----------------|:-----------------------------------------------------------------------------------------------------------------------------------------------|:-------:|:-------------------------------------------|
| active          | A boolean value.                                                                                                                               | *       | active="no"                                |
| area            | A single or a list of area ids. Only modules assigned to this area will be returned.                                                           |         | area="5", area="3,2,17"                    |
| code            | Module code                                                                                                                                    |         | code="Foo"                                 |
| exclude         | A single or a list of module ids to exclude.                                                                                                   |         | exclude="2", exclude="1,4,7"               |
| hidden          | A boolean value.                                                                                                                               | *       | hidden="yes"                               |
| id              | A single or a list of module ids.                                                                                                              |         | id="2", id="1,4,7"                         |
| mandatory       | A boolean value, or `*`.                                                                                                                       | *       | mandatory="yes"                            |
| module_category | A single or a list of categories: classic, delivery, payment, marketplace, price, accounting, seo, administration, statistic.                  |         | module_category="classic,delivery,payment" |
| module_type     | Module type (classic, payment or delivery) <br/> Expected values : <br/> 1 : classic module <br/> 2 : delivery module <br/> 3 : payment module |         | module_type="1"                            |
| order           | A list of values see [sorting possible values](#module-order-possible-values)                                                                  | manual  | order="title_reverse"                      |
| profile         | A single profile id. Adds the `$VIEWABLE`, `$CREATABLE`, `$UPDATABLE` and `$DELETABLE` outputs for this profile.                               |         | profile="2"                                |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                                           |
|:---------------|:----------------------------------------------------------------|
| $ACTIVE        | check if the module is activated or not                         |
| $CATEGORY      | the module category                                             |
| $CHAPO         | the module chapo                                                |
| $CLASS         | The full namespace for the module class                         |
| $CODE          | The module code                                                 |
| $CONFIGURABLE  | true if the module is active and has a configuration page       |
| $CREATABLE     | 1 if the profile may create in this module. Only with `profile` |
| $DELETABLE     | 1 if the profile may delete in this module. Only with `profile` |
| $DESCRIPTION   | the module description                                          |
| $EXISTS        | return true if the module exists                                |
| $HIDDEN        | check if the module is hidden                                   |
| $HOOKABLE      | 1 if the module is attached to at least one hook, 0 otherwise   |
| $ID            | the module ID                                                   |
| $IS_TRANSLATED | return true if the module is translated                         |
| $LOCALE        | The locale used for this research                               |
| $MANDATORY     | check if the module is mandatory                                |
| $POSITION      | the position of this module                                     |
| $POSTSCRIPTUM  | the module postscriptum                                         |
| $TITLE         | the module title                                                |
| $TYPE          | The module type                                                 |
| $UPDATABLE     | 1 if the profile may update in this module. Only with `profile` |
| $VERSION       | The module version                                              |
| $VIEWABLE      | 1 if the profile may view this module. Only with `profile`      |

Plus the [global outputs](./global_outputs)

## Order possible values {#module-order-possible-values}

[Arguments](#module-arguments)

| Ascending value | Descending value | Sorted fields  |
|-----------------|------------------|:---------------|
| code            | code_reverse     | code           |
| enabled         | enabled_reverse  | enabled status |
| id              | id_reverse       | id             |
| manual          | manual_reverse   | position       |
| title           | title_reverse    | title          |
| type            | type_reverse     | type           |
