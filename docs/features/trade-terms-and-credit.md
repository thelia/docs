---
title: Trade terms and credit account
sidebar_position: 32
---

# Trade terms and credit account

Added in Thelia 3.5.

Trade terms name what you agreed with a professional customer: a payment delay, a credit limit, a free delivery threshold, and the payment and delivery modules allowed. You assign a set to a customer group, a customer or a company. The set with the lowest priority applies.

## Payment on account

The customer orders now and pays later, by transfer or cheque. Install the `PayOnAccount` module, give the terms a credit limit, and the checkout offers it while the outstanding stays under the limit. The back office can block an account or allow a one-off overrun until a date.

## Follow-up

The back office shows, for each customer, the terms that apply, the outstanding, what is left to pay and the settlements. The due payments screen lists the orders by lateness and exports them.

## Rights

`admin.customer.credit`, granted to no profile by the update.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/trade-terms-credit.md) describes the rules.
