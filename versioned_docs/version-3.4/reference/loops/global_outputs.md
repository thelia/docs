---
title: Global outputs
sidebar_position: 3
---

These outputs are available in all loops.

| Variable        | Description                                                                                      |
|-----------------|:------------------------------------------------------------------------------------------------:|
| $LOOP_COUNT     | The current result index, starting from 1                                                        |
| $LOOP_TOTAL     | The total number of results returned by the loop                                                 |
| $CREATE_DATE    | The creation date of the item (only available for timestampable items)                           |
| $UPDATE_DATE    | The date of last update for the item (only available for timestampable items)                    |
| $VERSION        | The version number of the item (only for versioned items: product, category, content and folder) |
| $VERSION_DATE   | The date of this version (only for versioned items)                                              |
| $VERSION_AUTHOR | The author of this version (only for versioned items)                                            |
