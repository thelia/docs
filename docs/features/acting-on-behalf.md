---
title: Sales representatives and acting on behalf
sidebar_position: 35
---

# Sales representatives and acting on behalf

Added in Thelia 3.5.

## Portfolios

An administrator marked as a sales representative only reaches the customers of their portfolio, chosen one by one, by customer group or by company. The back office lists, the admin API, the reports and the exports follow it.

Two things are not bounded: companies, for a profile that holds `admin.company`, and the newsletter screen, for a profile that holds `admin.newsletter`. Leave these rights out of a representative who should not see everything.

## Acting on behalf of a customer

With `admin.customer.impersonation`, an administrator can act for a customer of their portfolio on the storefront. The link is valid two minutes and used once. Changing the password, the e-mail address or the identity of the account is refused meanwhile.

`impersonation_payment_mode` decides how the administrator may pay: `forbidden` (default), `deferred` (payment on account) or `allowed`. The customer receives an e-mail for an order placed for them, unless `impersonation_notify_customer` is 0. Each session is written in a log.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/sales-rep-impersonation.md) gives the details.
