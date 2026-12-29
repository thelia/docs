---
title: Company accounts
sidebar_position: 31
---

# Company accounts

Added in Thelia 3.5.

A company groups several customer accounts, its buyers. It has a name, a registration number, a VAT number, a billing address and an e-mail address that receives a copy of the order e-mails.

## Roles and limits

Three roles are shipped: company administrator, buyer and approver. The back office creates other roles, shared or specific to one company.

A buyer can have a limit per order and a limit per week, month or year, taxes and postage included, in the default currency. An order over a limit goes to an approver, see [Order approval](./order-approval.md). A suspended company refuses orders.

## In the checkout

- The billing address of the company replaces the one the buyer chose. A company without a billing address cannot order.
- Buyers can share addresses with their company.
- A company administrator invites a buyer by e-mail. The link is valid seven days and used once.

## Accounts and data

Anonymizing or deleting a buyer keeps the orders of the company. The addresses the buyer shared go to an administrator of the company. An account that was sent a quote cannot be deleted, anonymize it instead.

One case is not covered. A buyer detached from the company first and erased later leaves their name and phone numbers on the shared addresses handed over when they left, so clear those by hand.

## Rights

`admin.company`, granted to no profile by the update. A sales representative who holds it reads and edits every company of the shop.
