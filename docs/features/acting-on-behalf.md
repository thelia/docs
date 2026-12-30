---
title: Sales representatives and acting on behalf
sidebar_position: 35
---

# Sales representatives and acting on behalf

Added in Thelia 3.5.

## Portfolios

An administrator marked as a sales representative only reaches the customers of their portfolio, chosen one by one, by customer group or by company. The back office lists, the admin API, the reports and the exports follow it.

The portfolio does not bound companies for a profile that holds `admin.company`, nor the newsletter screen for a profile that holds `admin.newsletter`. Leave these rights out of a representative who should not see everything.

## Acting on behalf of a customer

With `admin.customer.impersonation`, an administrator can act for a customer of their portfolio on the storefront. A guest or an anonymized customer is refused. The link is valid two minutes and used once. Meanwhile, the password, the e-mail address and the identity of the account cannot be changed, and the personal data cannot be exported. The company and its buyers, the answer to an order approval and the subscriptions are also closed, as the back office handles them.

`impersonation_payment_mode` decides how the administrator may pay: `forbidden` (default), `deferred` or `allowed`. With `deferred`, only the modules that take no payment when the order is placed are offered, such as the payment on account. A payment module declares it by implementing `Thelia\Module\DeferredPaymentModuleInterface`. The customer receives an e-mail for an order placed for them, unless `impersonation_notify_customer` is 0. Each session is written in a log, which `admin.customer.impersonation.log` gives access to.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/sales-rep-impersonation.md) gives the details.
