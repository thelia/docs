---
title: Order approval
sidebar_position: 33
---

# Order approval

Added in Thelia 3.5.

When an order of a [company](./company-accounts.md) buyer goes over one of the rules, the cart is frozen in an approval request. An approver of the company accepts or rejects it, and the buyer pays only once it is accepted, at the frozen prices. A refusal needs a reason. The
buyer is e-mailed a link, valid 72 hours, that brings the approved cart back. An administrator with
the rights on the orders can also decide, extend or close a request.

## When an order waits

- over the limit per order or per period of the buyer;
- over the approval threshold of the company;
- always, for a buyer marked so.

A module can add a rule, see [For developers](#for-developers).

## Settings

| Setting | Default | Meaning |
| --- | --- | --- |
| `order_approval_expiry_days` | 7 | days a request waits |
| `order_approval_reminder_hours` | 24 | hours before expiry when approvers are reminded, 0 for none |
| `order_approval_self_approval` | 0 | 1 lets an approver accept their own request |

The Thelia scheduler expires and reminds requests every hour. A shop on a crontab adds `php Thelia order-approval:process`.

## Quotes and reserved stock

A quote is sent to the approvers once. A buyer who pays it again while their request waits, or is accepted and still matches the cart, is answered with that request. Two colleagues who pay the same quote open one request each, and the open requests are closed once the quote is ordered.

When stock is reserved, following the link of an accepted request releases what the other carts of the buyer hold of the same articles. Those carts keep their lines. At a new sign-in the buyer does not get the approved cart back, the link of the e-mail gives it again.

## For developers

A rule is a service implementing `Thelia\Domain\OrderApproval\Rule\OrderApprovalRuleInterface`.
Autoconfiguration tags it `thelia.order_approval.rule`. It is asked once per attempt to pay, never
when the cart is shown, and returns an `OrderApprovalTrigger` when the order has to wait.

```php
use Thelia\Domain\OrderApproval\Rule\OrderApprovalContext;
use Thelia\Domain\OrderApproval\Rule\OrderApprovalRuleInterface;
use Thelia\Domain\OrderApproval\Rule\OrderApprovalTrigger;

final class LargeCartRule implements OrderApprovalRuleInterface
{
    public function code(): string
    {
        return 'mymodule.large_cart';
    }

    public function evaluate(OrderApprovalContext $context): ?OrderApprovalTrigger
    {
        if ($context->cart->countCartItems() <= 20) {
            return null;
        }

        return new OrderApprovalTrigger($this->code(), 'This cart holds more than 20 lines.');
    }
}
```

The context gives the cart, the membership of the buyer, the total in the default currency and, on
demand, what the buyer already spent over the period. The `TheliaEvents::ORDER_APPROVAL_CREATE`,
`ORDER_APPROVAL_DECIDE` and `ORDER_APPROVAL_CLOSE` events follow a request.

The PHP classes of the `OrderApproval` domain are not covered by the
[backward compatibility promise](https://github.com/thelia/thelia/blob/3.5.0/BC-PROMISE.md) yet, so
their signatures can still change in 3.6. The tables, events, routes and API resources are covered.

## Known limits

- A request closed while the buyer is on the payment page, on a cart that triggers no rule any more, gives an order without the frozen discount and without a message.
- An approved cart of a [sale unit](./sale-units.md) without a domain, opened in another session without the link of the e-mail, goes back to the national shop.
- A theme other than Flexy that resumes such a cart calls `Session::setSaleUnitId()`.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/order-approval.md) describes the model and the events.
