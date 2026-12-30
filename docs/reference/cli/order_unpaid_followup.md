---
title: order:unpaid-followup
---

## Description
Remind the customers of unpaid orders, then cancel the orders, as the schedule of the shop says. See [Unpaid Order Follow-up](../../features/unpaid-order-followup.md).

The command does nothing while the schedule is empty. Each step is applied once per order, and an order gets one step at most per run. A second run started while the first one is still going stops at once.

## Usage
```shell
  order:unpaid-followup [options]
```

## Options
 -    `--limit=LIMIT`  The most orders followed up in one run. Default: 100.
 -    `--dry-run`  Count the steps that are due and list the first ones, without sending or cancelling anything.

The schedule of the core runs it every hour, at twenty past. Change that with the `THELIA_SCHEDULE_ORDER_UNPAID_FOLLOWUP` environment variable, a cron expression.
