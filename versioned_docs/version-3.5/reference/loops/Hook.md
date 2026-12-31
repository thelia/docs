---
title: Hook
---

The hook loop reads the hook table. It only returns rows with `backend_context="true"`.  
`{loop type="hook" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#area-arguments}

| Argument  | Description                                                                     | Default | Example       |
|-----------|:--------------------------------------------------------------------------------|:-------:|:--------------|
| active    | If the hook is active or not                                                    | *       |               |
| code      | The hook code                                                                   |         |               |
| exclude   | A single or a list of hook ids to exclude                                       |         |               |
| id        | A single or a list of hook ids                                                  |         | id="1,2"      |
| hook_type | A single or a list of hook types: 1 front office, 2 back office, 3 PDF, 4 email |         | hook_type="1" |
| order     | See [Order possible values](#order-possible-values)                             | id      | order='code'  |

Plus the [global arguments](./global_arguments)

## Outputs {#area-outputs}

| Variable       | Value                                              |
|:---------------|:---------------------------------------------------|
| $ACTIVE        | If the hook is active or not                       |
| $BLOCK         | The [block] column value                           |
| $BY_MODULE     | 1 if the hook is a module hook, 0 otherwise        |
| $CHAPO         | Chapo                                              |
| $CODE          | The hook code                                      |
| $DESCRIPTION   | The hook description                               |
| $ID            | The hook ID                                        |
| $IS_TRANSLATED | Check if the hook is translated                    |
| $LOCALE        | The locale used for this loop                      |
| $NATIVE        | 1 if the hook is a native Thelia hook, 0 otherwise |
| $POSITION      | The hook position                                  |
| $TITLE         | Title                                              |
| $TYPE          | Type                                               |

Plus the [global outputs](./global_outputs)

## Order possible values

[Arguments](#area-arguments)

| Ascending value | Descending value | Sorted fields                |
|-----------------|------------------|:-----------------------------|
| alpha           | alpha_reverse    | order by column "i18n_TITLE" |
| code            | code_reverse     | Code                         |
| enabled         | enabled_reverse  | Enabled                      |
| id              | id_reverse       | ID                           |
| manual          | manual_reverse   | position                     |
| native          | native_reverse   | By native column             |
