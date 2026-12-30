---
title: Search arguments
sidebar_position: 2
---

These arguments can be set on all loops that are searchable

| Argument    | Description                                                                                                                                                      | Default         | Example                       |
|-------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------:|----------------:|------------------------------:|
| search_in   | A comma separated list of fields in which the search is performed. The possible values depend on the loop, for example `title` or `ref`. Without it, `search_term` is ignored. |                 | search_in="title"             |
| search_mode | The search mode : `any_word` (the field equals one of the words of the term), `sentence` (the term, anywhere in the field) or `strict_sentence` (the field equals the term). | strict_sentence | search_mode="strict_sentence" |
| search_term | The term to search.                                                                                                                                              |                 | search_term="my product"      |
