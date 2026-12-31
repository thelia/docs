---
title: Profile
---
 
The profile loop lists administration profiles.  
`{loop type="profile" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#profile-arguments}

| Argument | Description                        | Default | Example            |
|----------|:-----------------------------------|:-------:|:-------------------|
| id       | A single or a list of profile ids. |         | id="2", id="1,4,7" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable       | Value                                        |
|:---------------|:---------------------------------------------|
| $CHAPO         | the chapo                                    |
| $CODE          | the profile code                             |
| $DESCRIPTION   | the profile description                      |
| $ID            | the profile id                               |
| $IS_TRANSLATED | check if the profile is translated           |
| $LOCALE        | the locale (e.g. fr_FR) of the returned data |
| $POSTSCRIPTUM  | the postscriptum                             |
| $TITLE         | the title                                    |

Plus the [global outputs](./global_outputs)
