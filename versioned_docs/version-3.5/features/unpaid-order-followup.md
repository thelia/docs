---
title: Unpaid Order Follow-up
sidebar_position: 18
---

# Unpaid Order Follow-up

Added in Thelia 3.5.

A customer who leaves the payment page leaves an unpaid order behind. The follow-up sends that customer one or more reminders by e-mail, then cancels the order if you ask for it. A cancelled order gives its stock and its coupons back.

The follow-up is off by default. Nothing is sent or cancelled until you set a schedule.

## Before you turn it on

1. Exclude the payment modules whose orders are normally paid days later, such as a bank transfer or a cheque.
2. Save the reminders and the cancellation, then read what the page announces for the next run.
3. To see which orders are due, count them and list the first ones, without sending or cancelling anything:

```shell
php Thelia order:unpaid-followup --dry-run
```

:::warning
The orders already unpaid count too. An order older than the last step is due that step at once. If the schedule ends with a cancellation, the first run cancels the old unpaid orders. Read the list before you let the command run.
:::

## Set the schedule

Open **Configuration > Follow-up of unpaid orders** in the back office. The page needs the right on the shop configuration.

1. **Remind the customer by e-mail.** Add as many reminders as you need. Each one has an e-mail and a delay in days or hours, counted from the moment the order was placed. `order_unpaid_reminder` is the e-mail shipped with Thelia.
2. **Cancel the order if it stays unpaid.** Tick the box and set the delay, or leave it unticked to never cancel.

For example, a reminder after 1 day, another after 3 days, and a cancellation after 7 days. The top of the page shows these steps in order and says whether the follow-up is running.

Once the settings are saved, the page tells how many customers the next run will remind and how many orders it will cancel. An order paid in the meantime is left alone.

The page refuses settings that cannot be applied, and saves nothing:

- a delay is a whole number, from 1 hour to 365 days,
- two reminders cannot have the same delay, and 1 day and 24 hours are the same delay,
- the cancellation comes after the last reminder,
- the e-mail must exist in the shop.

To take a reminder away, use its delete button. Clearing its delay alone is refused.

To turn the follow-up off, remove the reminders, untick the cancellation and save.

### Excluded payment modules

Tick the payment modules under **Never follow up these means of payment**. Their orders are never reminded nor cancelled.

### The configuration variables

The page writes two variables, which a script can set too. The delays are stored in hours:

| Variable | Value |
| --- | --- |
| `unpaid_order_followup_schedule` | A JSON list of steps. Empty turns the follow-up off. |
| `unpaid_order_followup_excluded_payment_modules` | Module codes separated by commas. |

```json
[
    {"delay_hours": 24, "type": "reminder", "message": "order_unpaid_reminder"},
    {"delay_hours": 168, "type": "cancel"}
]
```

A schedule that cannot be read turns the whole follow-up off and is written in the log. This also happens when a message used by a step is deleted later.

## Which orders are followed up

An order is followed up when its status is `not_paid`, or a custom status equivalent to it. An order whose payment is authorized and waits for its capture is left alone, and so are an order placed on account, an order partly settled and the order of a subscription installment. A customer who paid the same cart with another order gets no reminder, but the unpaid order is still cancelled when its time comes.

Each step is applied once per order and written in the order history. If a run was missed, the order gets the step it is due now, not every step it went past. A reminder that could not be sent is tried again on the next run. Fill in `url_site`, because no reminder is sent while Thelia does not know the address of the shop.

The reminder is about an order, not an offer, so it is sent whatever the marketing consent of the customer.

## The payment link

The reminder holds a link that opens the payment step of the order again. It is signed and valid for 30 days.

With Flexy, the link alone gives access to nothing. An order placed from an account asks the customer to sign in, and an order placed as a guest asks for its e-mail address. A page explains when the order is already paid, cancelled, or no longer available.

A front-office theme answers the link with a route named `checkout_resume_payment`. Without that route, `payment_url` is null in the message, and the shipped e-mail sends the customer to their account.

## Run the follow-up

The command [`order:unpaid-followup`](../reference/cli/order_unpaid_followup.md) applies the schedule. A run follows up 100 orders at most, a figure that its `--limit` option changes. Run it every hour, in one of two ways:

- **A worker consumes `scheduler_thelia`:** there is nothing to add. It runs at twenty past every hour. The variable `THELIA_SCHEDULE_ORDER_UNPAID_FOLLOWUP` changes the time, and an empty value turns the task off. See [Running the workers](../getting-started/background-workers.md).
- **A crontab:** add this line.

```
20 * * * * php /path/to/shop/Thelia order:unpaid-followup
```

Use one or the other, not both. If two runs still meet, the second one stops without doing anything. On several servers, this needs a lock store they share. See `LOCK_DSN` in [Background jobs](../reference/background-jobs.md).

## In the back office

The dashboard alert on unpaid orders and the warning sign of the order list follow the first step of the schedule. Without a schedule, they start at 48 hours. The orders of an excluded payment module always start at 48 hours, so a cheque that never arrives still shows.
