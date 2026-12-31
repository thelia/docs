---
title: Global arguments
sidebar_position: 1
---

These arguments can be set on all loops.

| Argument        | Description                                                                                                                              | Default     | Example              |
|-----------------|:----------------------------------------------------------------------------------------------------------------------------------------:|------------:|---------------------:|
| backend_context | Whether the loop is used in a backend context.                                                                                           | no          | backend_context="on" |
| force_return    | Returns the results even when they have no translation in the requested language.                                                        | no          | force_return="on"    |
| lang            | For internationalizable loops only. Thelia automatically manages the language, but a language id or a locale can force a particular one. |             | lang="1"             |
| limit           | The maximum number of results to display.                                                                                                | PHP_INT_MAX | limit="10"           |
| name *          | The loop name. This name must be unique and is used to reference this loop.                                                              |             | name="my_name_loop"  |
| no-cache        | Disables the cache of the loop results.                                                                                                  | no          | no-cache="no"        |
| offset          | The offset of the first result to display. It is ignored if the `page` argument is set.                                                  | 0           | offset="10"          |
| page            | The page to display.                                                                                                                     |             | page="2"             |
| return_url      | A boolean value which enables the generation of URLs.                                                                                    | yes         | return_url="no"      |
| type *          | The type of the loop.                                                                                                                    |             | type="product"       |
