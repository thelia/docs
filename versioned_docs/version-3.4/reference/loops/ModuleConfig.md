---
title: Module Config
---

The module config loop retrieves a configuration variable of a module.
`{loop type="module_config" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#area-arguments}

| Argument      | Description       | Default | Example                     |
|---------------|:------------------|:-------:|:----------------------------|
| default_value | The default value | null    |                             |
| locale        | The locale        | null    | locale="en_US"              |
| module*       | The module code   | null    | module="bestseller"         |
| variable*     | The variable name | null    | variable="rewriting_enable" |

Plus the [global arguments](./global_arguments)

## Outputs {#area-outputs}

| Variable        | Value                     |
|:----------------|:--------------------------|
| $VALUE          | The value of the variable |
| $VARIABLE       | The variable name         |

Plus the [global outputs](./global_outputs)
