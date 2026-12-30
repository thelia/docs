---
title: Delivery dates and parcel tracking
sidebar_position: 19
---

# Delivery dates and parcel tracking

Added in Thelia 3.3.

A buyer can pick the day, or the time slot, of their delivery. Once the order has left, they get a link that follows the parcel. An order can be shipped in several parcels, and a shipping zone can be narrowed down to some postal codes.

:::tip Merchant guide
The back-office steps are explained for shop owners in the Academy: [delivery dates](https://academy.thelia.net/en/payment-delivery/delivery-dates/), [tracking link](https://academy.thelia.net/en/payment-delivery/tracking-url/) and [postal code rules](https://academy.thelia.net/en/payment-delivery/zip-code-rules/).
:::

## Delivery dates chosen by the buyer

No carrier offers a date until two things are true. Its module accepts dates, and the merchant wrote a rule for it under **Configuration > Delivery dates**, with the `admin.configuration.delivery-date` right.

A module opts in by implementing `DeliveryDateAwareInterface`.

```php
use Thelia\Domain\Shipping\DeliveryDate\Enum\DeliveryDateChoiceMode;
use Thelia\Module\AbstractDeliveryModule;
use Thelia\Module\DeliveryDateAwareInterface;

final class MyCarrier extends AbstractDeliveryModule implements DeliveryDateAwareInterface
{
    public function getAcceptedDeliveryDateChoiceModes(): array
    {
        return [DeliveryDateChoiceMode::Date, DeliveryDateChoiceMode::Slot];
    }

    // isValidDelivery(), getPostage() and the rest of the module
}
```

The merchant then chooses a day or a time slot for this carrier, and sets the minimum delay, how far ahead the buyer can book, the closed days and the slots with their capacity. A module that prices by the day reads it from `DeliveryPostageEvent::getDeliveryDate()`, which is `null` until the buyer picked one.

A slot with a capacity is booked in the same transaction as the order, so two buyers cannot take the last place. A cancelled or refunded order gives its place back.

### In the front API

| Operation | What it does |
| --- | --- |
| `GET /api/front/delivery_modules` | Each carrier has `deliveryDateChoice`, `none`, `date` or `slot` |
| `GET /api/front/delivery_modules/{moduleId}/delivery_dates` | The days on offer, with their slots and whether each can still be taken |
| `POST /api/front/account/checkout/{cartId}/delivery_date` | Records `deliveryDate` and `deliverySlotId`. A `null` date clears the choice. |

A day is a plain `Y-m-d` date in the time zone of the shop. Do not convert it to an instant in the time zone of the browser. Changing carrier drops the choice. The [checkout API](../api/checkout.md) lists the refusal codes.

The order keeps the date and the hours of the slot, even if the slot is edited or deleted later. They are shown in the back office, on the delivery note and in the confirmation e-mail.

## Parcel tracking

The tracking number of an order is `delivery_ref`, typed by the merchant or set by a carrier module. To turn it into a link, the merchant enters the address of the carrier's tracking page in the **Parcel tracking** card of a shipping zone, with `%ID%` where the number goes.

```
https://www.example.com/tracking?number=%ID%
```

Only `http` and `https` addresses are accepted, and `%ID%` has to come after the domain name. When the carrier needs more than a template, such as a signature, the module builds the link itself.

```php
use Thelia\Model\Order;
use Thelia\Module\AbstractDeliveryModule;
use Thelia\Module\DeliveryTrackingUrlProviderInterface;

final class MyCarrier extends AbstractDeliveryModule implements DeliveryTrackingUrlProviderInterface
{
    public function getTrackingUrl(Order $order): ?string
    {
        if ('' === (string) $order->getDeliveryRef()) {
            return null;
        }

        return 'https://track.example.com/'.rawurlencode((string) $order->getDeliveryRef());
    }

    // isValidDelivery(), getPostage() and the rest of the module
}
```

The template is then ignored. The link is shown in the back office and in the customer account of Flexy. The API exposes it as `deliveryTrackingUrl` on a single order, and `OrderTrackingUrlResolver::resolve()` returns it in PHP.

## The shipping e-mail

The `order_shipped` e-mail leaves when an order enters the `sent` status, or a status declared equivalent to it. It is sent for a change made in the back office, by a payment notification, through the API or by a script that dispatches `ORDER_UPDATE_STATUS`. Correcting a tracking number sends nothing. An order moved out of `sent` and shipped again is mailed again.

An import or a synchronisation that moves old orders to `sent` mails their customers too. Before a bulk catch-up, turn the e-mail off under **Configuration > Store info**, which sets `order_shipped_email_enabled` to `0`.

The templates belong to the [e-mail theme](../reference/emails-and-pdf.md). Since Thelia 3.5, the message receives a `parcels` variable with the carrier, number and link of each parcel. It is empty when the order left in a single parcel.

## Partial shipments

A shipment holds some lines of an order, with quantities, and its own carrier and tracking number. It starts as a draft, then it is shipped or cancelled. A shipment that has left cannot be cancelled. The merchant prepares shipments on the order page and can print a delivery note for each one.

When nothing is left to ship, the order moves to `sent`. Before that, it moves to `partially_shipped`.

| API | What it does |
| --- | --- |
| `POST /api/admin/order_shipments` | Creates a shipment with its lines, and ships it at once with `ship: true` |
| `POST /api/admin/order_shipments/{id}/transition` | `{"action": "ship", "deliveryRef": "..."}` or `{"action": "cancel"}` |
| `GET /api/front/account/order_shipments` | The parcels of the signed-in customer, with `trackingUrl` |

In PHP, `OrderShipmentManager` does the same work. A module can listen to `ORDER_SHIPMENT_CREATE`, `ORDER_SHIPMENT_SHIP` and `ORDER_SHIPMENT_CANCEL`, which are dispatched after the change is saved.

The order keeps the tracking number of its first parcel. A module that builds its own link reads the order, so it is only asked about that parcel and the other parcels of the same carrier have no link.

## Delivery zones by postal code

A shipping zone takes every postal code of its countries until it has rules, added on the page of the zone. A rule includes or excludes a pattern.

| Pattern | Matches |
| --- | --- |
| `75001` | This code |
| `20*` | Every code starting with 20 |
| `75001...75020` | The numeric range, bounds included |

An exclusion wins over an inclusion. When a zone has inclusions, a code has to match one of them. A carrier is offered, priced and accepted only if one of its zones takes the code of the delivery address. An address with no postal code yet is accepted by every zone.

The rules decide who delivers, not at which price. A carrier that charges more for some postal codes has to read the address itself. In `DeliveryPostageEvent`, take the copy held by the cart, `getCart()->getCartAddressRelatedByAddressDeliveryId()`, which may differ from `getAddress()`.
