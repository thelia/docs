---
title: Tax Rule Country
---

The tax rule country loop lists the taxes of a tax rule for a country or a state, or the countries and states this rule taxes in the same way.  
`{loop type="tax_rule_country" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#tax-arguments}

| Argument  | Description                                                        | Default | Example         |
|-----------|:-------------------------------------------------------------------|:-------:|:----------------|
| ask       | to choose the [function provided by the loop](#ask-expected-value) | taxes   | ask="countries" |
| country * | the country where the tax applies                                  | null    | country="14"    |
| state     | the state where the tax applies. Without it, the loop reads the taxes set for the whole country | null    | state="12"      |
| tax_rule* | the tax rule                                                       | null    | tax_rule="2"    |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable             | Value                                   |
|:---------------------|:----------------------------------------|
| $COUNTRY             | the country                             |
| $POSITION            | the tax rule position                   |
| $STATE               | the state                               |
| $TAX                 | the tax id                              |
| $TAX_DESCRIPTION     | the description of the tax              |
| $TAX_TITLE           | the title of the tax                    |
| $TAX_RULE            | the tax rule                            |

Plus the [global outputs](./global_outputs)

## Ask expected values {#ask-expected-value}

[Arguments](#tax-arguments)

| Value         | Description                                                                                        |
|:--------------|----------------------------------------------------------------------------------------------------|
| countries     | list the countries and states this rule taxes like the one asked, that one included. Only `$TAX_RULE`, `$COUNTRY` and `$STATE` are set |
| taxes         | list taxes for this tax rule and country/state                                                     |
