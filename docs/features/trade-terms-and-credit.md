---
title: Trade terms and credit account
sidebar_position: 32
---

# Trade terms and credit account

Added in Thelia 3.5.

Trade terms name what you agreed with a professional customer: a payment delay, a credit limit, a
free delivery threshold, and the payment and delivery modules allowed or denied. The credit account
says how much that customer still owes, and a payment on account lets them order now and pay later,
by transfer or cheque.

## Setting up trade terms

Open **Configuration > Trade terms**. The screen needs the `admin.customer.credit` right, which the
update gives to no profile. A set holds:

| Field | Meaning |
| --- | --- |
| Code, title | The code is a unique machine name. |
| Payment delay (days), The delay starts at | Counted from the invoice date, or to the end of the month that the invoice date plus the delay falls in. |
| Credit limit | In the currency of the shop. Blank means no right to pay on account. |
| Free delivery from | The postage becomes 0 from this amount of goods, taxes included and net of discount. Blank waives nothing. |
| Early payment discount (%) | Shown for information, never applied. |
| Priority | The lowest number wins. |
| Active | A set turned off applies to nobody and keeps its assignments. |
| Payment modules, Delivery modules | **Deny** closes a module. Once a set allows one module of a kind, only the allowed modules of that kind stay open. |

Then assign the set to customer groups, customers or companies. One customer gets one set, never a
mix of several. Among the active sets assigned to them, their company or their group, the one with the
lowest priority number wins. At equal priority, the set assigned to the customer comes first, then the
one of the company, then the one of the group, then the oldest. A visitor and a guest have no terms.

## Payment on account

Install and activate the `PayOnAccount` module, then give the terms a credit limit. The checkout
offers it while the outstanding and the cart stay within the limit and the account is not blocked.

The outstanding is the total of the customer's orders paid on account, cancelled and refunded ones
left out, less what was settled, in the default currency. It counts orders that are not invoiced or
shipped yet unless the setting `credit_outstanding_includes_unshipped` is 0. The limit is judged
again when the order is written, so two carts paid at once cannot both pass it. It is counted per
customer, so two buyers of the same company each have the whole limit.

The due date of an order is set when it is invoiced, from the terms that apply at that moment.

## What the customer sees

The Flexy checkout shows the payment delay next to the payment on account. A customer with no right
to it sees nothing. When the account is blocked or the order would go over the limit, one message
asks to choose another payment method. No limit or outstanding is ever shown. The confirmation page
reminds the customer of the due date, or of the delay when there is no due date yet.

## Follow-up in the back office

The credit account of a customer, reached from their sheet, shows the terms that apply, the limit,
the outstanding, the orders to settle and the settlements. From there you block or unblock the
account, or allow a one-off overrun until a date.

A settlement records what a customer paid on an order, and an unpaid order whose balance reaches zero
moves to paid. A settlement is never deleted, only cancelled or replaced with a reason. A refunded
return does not lower the outstanding, so record a settlement of the credit note amount.

**Customers > Payment due dates** lists the orders still to settle by lateness and exports them. An
order created from the back office or by a subscription counts in the outstanding but is not checked
against the limit.

## For developers

| Need | Use |
| --- | --- |
| Make a payment module pay on account | Implement the empty interface `Thelia\Module\OnAccountPaymentModuleInterface`. The core flags the order, counts it and dates it, and the module writes nothing about credit. |
| Read the terms of a customer | `Thelia\Domain\TradeTerms\TradeTermsResolver::for()`. Call `forget()` after changing assignments in the same request. |
| Know whether an amount may be paid on account | `Thelia\Domain\Credit\Service\OnAccountEligibility::decide()` |
| Read the position of a customer, block, grant an overrun | `Thelia\Domain\Credit\Service\CreditAccountService` |
| Record or cancel a settlement | `Thelia\Domain\Credit\Service\SettlementService`, with an administrator as author |
| React to a decision | The `TheliaEvents::CREDIT_ACCOUNT_*` and `CREDIT_SETTLEMENT_*` events |

The checkout API refuses with `credit-limit-exceeded`, `credit-account-blocked` or
`credit-on-account-not-entitled`, and `GET /api/front/payment/modules` returns `onAccount` with the
status and the delay for a customer who may pay on account.

The PHP classes of the `Credit` domain are not covered by the
[backward compatibility promise](https://github.com/thelia/thelia/blob/3.5.0/BC-PROMISE.md) yet, so
their signatures can still change in 3.6. The tables, events, routes and API resources are covered.
The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/trade-terms-credit.md)
describes the model and the locking.
