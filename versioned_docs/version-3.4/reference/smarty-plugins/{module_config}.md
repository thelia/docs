---
title: "{module_config}"
---

Provides access to a configuration variable of a module.  
`{module_config module="ModuleCode" key="variable_name"}`

## Parameters

| Parameter name | Description                                                                                |
|:---------------|:-------------------------------------------------------------------------------------------|
| `module`       | (mandatory) The module code                                                                |
| `key`          | (mandatory) The variable name                                                              |
| `locale`       | The locale of the value. By default, the locale of the current session                     |
| `default`      | The default value if the variable or the module doesn't exist. By default, an empty string |

## Example

```smarty
{if {module_config module="PayPal" key="method_paypal" locale="en_US"} == 1}
    Pay with PayPal
{/if}
```
