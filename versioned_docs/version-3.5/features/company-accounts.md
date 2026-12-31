---
title: Company accounts
sidebar_position: 31
---

# Company accounts

Added in Thelia 3.5.

A company groups several customer accounts, its buyers. It has a name, a registration number, a VAT number, a billing address and an e-mail address that receives a copy of the order e-mails.

## Roles and limits

Three roles are shipped: company administrator, buyer and approver. The back office creates other roles, shared or specific to one company.

Each buyer can have a limit per order and a limit per week, month or year, taxes and postage included, in the default currency. An order over a limit goes to an approver, see [Order approval](./order-approval.md). The shipped administrator role does not hold the right to approve, so give a buyer the approver role or a role of your own that holds it. A suspended company refuses orders.

## In the checkout

The order records the company and the buyer who placed it, and keeps them when the buyer leaves the
company later.

- The billing address of the company replaces the one the buyer chose. A company without a billing address cannot order.
- Buyers can share addresses with their company.
- A company administrator invites a buyer by e-mail. The link is valid seven days and used once.

## Accounts and data

Anonymizing or deleting a buyer keeps the orders of the company. The addresses the buyer shared go to an administrator of the company. An account that was sent a quote cannot be deleted, anonymize it instead.

One case is not covered. A buyer detached from the company first and erased later leaves their name and phone numbers on the shared addresses handed over when they left, so clear those by hand.

## For developers

A module adds its own rights to the roles by implementing
`Thelia\Domain\Company\CompanyPermissionProviderInterface`, autoconfigured with the tag
`thelia.company.permission_provider`. `permissions()` returns the codes with the label shown where a
role is edited, and a code the core already defines is ignored.

```php
final class BudgetPermissions implements CompanyPermissionProviderInterface
{
    public function permissions(): array
    {
        return ['mymodule.budget.view' => 'See the budget of the company'];
    }
}
```

`Thelia\Domain\Company\Service\CompanyPermissionChecker::can($customer, 'mymodule.budget.view')`
then answers for a buyer. It is the one place that says what a buyer may do, and Symfony roles do not
change. `Thelia\Domain\Company\CompanyFacade` creates, updates, suspends and deletes companies, and
attaches and detaches buyers. The `TheliaEvents::COMPANY_*` events follow these changes.

## Rights

`admin.company`, granted to no profile by the update. A sales representative who holds it reads and edits every company of the shop.

The PHP classes of the `Company` domain are not covered by the
[backward compatibility promise](https://github.com/thelia/thelia/blob/3.5.0/BC-PROMISE.md) yet, so their
signatures can still change in 3.6. The tables, events, routes and API resources are covered.
