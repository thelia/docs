---
title: "{stats}"
---

Returns the turnover or the number of paid orders over a period.

## Parameters

| Parameter name    | Description                                                                  |
|:------------------|:-----------------------------------------------------------------------------|
| `key`             | (mandatory) `sales` for the turnover, `orders` for the number of orders      |
| `startDate`       | (mandatory) The first day of the period                                      |
| `endDate`         | (mandatory) The last day of the period                                       |
| `includeShipping` | `false` to leave the postage out of the turnover. By default, it is included |
| `withTaxes`       | `false` to get the turnover without taxes. By default, taxes are included    |

A date is one of `today`, `yesterday`, `this_month`, `last_month`, `this_year` and `last_year`, or any [date PHP can read](https://www.php.net/manual/en/datetime.formats.php), such as `2026-01-31`. For a month or a year, `startDate` is its first day and `endDate` its last day. The turnover is counted at the invoice date of the orders, and the number of orders at their creation date.

## Example

```smarty
Turnover of the month: {stats key="sales" startDate="this_month" endDate="this_month"}
Orders of the day: {stats key="orders" startDate="today" endDate="today"}
```
