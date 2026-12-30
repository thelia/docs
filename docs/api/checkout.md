---
title: Checkout over the front API
sidebar_position: 9
---

# Checkout over the front API

The whole order tunnel is reachable from the front API, for an authenticated account and
without a session. Seven operations live under `/api/front/account/checkout/{cartId}`: the five
choices a buyer makes, the verdict on what is left to settle, and the placement itself.

They are deliberately not writes on the cart resource. The postage, the discount and the totals
are the shop's to compute, so the selection operations carry an identifier and nothing else, and
every amount comes back computed. An amount, a carrier or an address stated at the last moment
is exactly what must not be takeable.

The business rules are the ones the theme tunnel runs, with the same step providers, the same guards,
the same `ORDER_PAY` path, so the stock, the consents, the emails and the payment module call are
the same. See [Checkout](../features/checkout.md) for the feature itself.

:::caution Guest checkout is not part of these operations
They require a customer JWT. A visitor ordering without an account goes through the theme
tunnel.
:::

## Operations

| Operation | Method and path | Body | Answers |
| --- | --- | --- | --- |
| Delivery address | `POST …/delivery_address` | `{"addressId": 12}` | The cart, postage requoted |
| Invoice address | `POST …/invoice_address` | `{"addressId": 12}` | The cart |
| Carrier | `POST …/delivery_module` | `{"deliveryModuleId": 3}` | The cart, with the postage that carrier quoted |
| Delivery date | `POST …/delivery_date` | `{"deliveryDate": "2026-10-09", "deliverySlotId": 4}` | The cart with its date and slot |
| Payment method | `POST …/payment_module` | `{"paymentModuleId": 5}`, plus an optional `customerPaymentMethodId` | The cart |
| Verdict | `GET …/validation` | None | `{ready, violations}` |
| Placement | `POST …/place` | Optional, the consent answers | The order, and what is left for the front to do |

Every one of them is guarded twice. The firewall answers first, since `/api/front/account` is
`ROLE_CUSTOMER` and an anonymous caller never reaches the code. Then each operation states the
rule again rather than relying on a path prefix staying what it is. The second barrier is
ownership, and it lives in the processors: **a cart that is not the caller's is answered exactly
as a cart that does not exist**, status and body, word for word. Telling them apart would turn
the endpoints into a way of counting the carts of the shop.

## End to end

The walkthrough below starts from a cart that already holds its lines. See the
[endpoints reference](./endpoints/index.md) for the cart operations, and
[Authentication](./authentication.md) for the login.

```bash
BASE=https://shop.example.com

# 1. Sign in. The answer carries the JWT and an opaque refresh token.
TOKEN=$(curl -s -X POST "$BASE/api/front/login" \
  -H 'Content-Type: application/json' \
  -d '{"username": "customer@example.com", "password": "customer-password"}' \
  | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

AUTH="Authorization: Bearer $TOKEN"
JSON='Content-Type: application/json'
CART=886

# 2. The choices, each answered with the cart as the shop now prices it.
curl -s -X POST "$BASE/api/front/account/checkout/$CART/delivery_address" \
  -H "$AUTH" -H "$JSON" -d '{"addressId": 12}'

curl -s -X POST "$BASE/api/front/account/checkout/$CART/invoice_address" \
  -H "$AUTH" -H "$JSON" -d '{"addressId": 12}'

curl -s -X POST "$BASE/api/front/account/checkout/$CART/delivery_module" \
  -H "$AUTH" -H "$JSON" -d '{"deliveryModuleId": 3}'

curl -s -X POST "$BASE/api/front/account/checkout/$CART/payment_module" \
  -H "$AUTH" -H "$JSON" -d '{"paymentModuleId": 5}'

# 3. What is left to settle, all of it at once.
curl -s "$BASE/api/front/account/checkout/$CART/validation" -H "$AUTH"

# 4. Place the order, answering the consents the shop asks for.
curl -s -X POST "$BASE/api/front/account/checkout/$CART/place" \
  -H "$AUTH" -H "$JSON" \
  -d '{"consents": [{"code": "terms_and_conditions", "accepted": true}]}'

# 5. The order, read back at any time.
curl -s "$BASE/api/front/account/orders/42" -H "$AUTH"
```

## The choices

The carriers the shop would offer are at `GET /api/front/delivery_modules`, the payment methods
at `GET /api/front/payment/modules`. An address, a carrier or a payment method is named by its identifier:

```http
POST /api/front/account/checkout/886/delivery_module
Authorization: Bearer <customer JWT>
Content-Type: application/json

{
    "deliveryModuleId": 3
}
```

The answer is the cart, with the amounts the shop computed:

```json
{
    "id": 886,
    "postage": 7.5,
    "postageTax": 1.5,
    "discount": 0,
    "totalWithoutTax": 100.0,
    "taxes": 20.0,
    "total": 120.0,
    "amountToPay": 127.5,
    "virtual": false
}
```

`total` is the lines with their taxes, before the discount, and `amountToPay` is what the buyer pays, with the discount, the postage and the gift wrapping.

The postage travels with every answer from the moment it is known, so a front rendering a
checkout never has to ask for the cart again after a choice.

A carrier that offers delivery dates needs one more call. `GET /api/front/delivery_modules/{moduleId}/delivery_dates` lists the available days, and `POST …/delivery_date` records the day, with `deliverySlotId` when the carrier offers slots. A `null` day clears the choice, and changing carrier drops it. A refused day or slot answers `422` with the verdict body.

Two things are worth knowing when a client replays a whole checkout rather than posting the step
a buyer just filled in:

- **Posting a choice the cart already holds costs nothing.** The selection is short-circuited, so
  the carriers are not asked for a price again.
- **An address is compared by its content, not by its id.** The cart holds a frozen copy of the
  address, and an account that corrected its postcode gets the copy rewritten and the postage
  requoted, under the very same `addressId`.

## The verdict

`GET …/validation` reports every remaining refusal at once, in the order of the tunnel, so a
client submitting a whole checkout has a form to correct rather than one round trip per field.
Reading it changes nothing.

```json
{
    "ready": false,
    "violations": [
        {
            "stepCode": "delivery",
            "code": "delivery-invalid",
            "message": "Please select a delivery method.",
            "details": []
        }
    ]
}
```

`stepCode` is the `checkout_step` code of the step that refused, such as `cart`, `delivery`, `payment`
or one a module shipped, so a client can send the buyer back to the right screen. `message` is
written for the buyer and already translated. It gets reworded, and a shop may replace it
altogether. `code` is what a client branches on.

### Violation codes

The values are part of the published contract. They are kebab-case, they never change, and a new
family gets a new case rather than a new meaning for an old one.

| `code` | Usual `stepCode` | Meaning |
| --- | --- | --- |
| `cart-empty` | `cart` | Nothing to order. |
| `address-missing` | `delivery`, `payment` | No delivery or invoice address on the cart, or the one it names is gone. |
| `delivery-invalid` | `delivery` | No carrier chosen, or the one chosen does not serve this address or will not take this cart. |
| `delivery-excluded-by-product` | `delivery` | A product of the cart cannot travel with the chosen carrier, or with any carrier. |
| `delivery-destination-restricted` | `delivery` | A product of the cart cannot be shipped to this address. |
| `delivery-address-moved` | `delivery` | The delivery address changed country, state, postcode or city after the carrier was chosen. Choose the address again. |
| `delivery-date-missing` | `delivery` | The carrier offers delivery dates and no day, or no slot, was picked. |
| `delivery-date-unavailable` | `delivery` | The carrier does not offer the day or the slot picked. |
| `delivery-slot-full` | `delivery` | The slot picked has no place left that day. |
| `cart-prices-changed` | `cart` | The price of a line moved since it was added. The lines were priced again, so the same request goes through. |
| `cart-line-unavailable` | `cart` | The buyer may no longer see a product of the cart. Remove the line. |
| `cart-quantities-adjusted` | `cart` | Lines no longer met the quantity rules and were lowered or removed. Show the cart again. |
| `bundle-line-not-orderable` | `cart` | The composition of a pack of the cart no longer exists in the catalogue. Remove the line and add it again. |
| `gift-wrapping-unknown` | None | The shop does not offer the gift wrapping asked for. |
| `gift-message-too-long` | None | The note for the recipient is longer than the shop accepts. |
| `invoice-address-incomplete` | `payment` | The billing address names a company whose SIRET or VAT number the core refuses, see [Business addresses](../features/checkout.md#business-addresses). |
| `payment-invalid` | `payment` | No payment method chosen, or the one chosen will not take this cart. |
| `consent-missing` | `payment` | A mandatory consent is unanswered. `details.consentCode` and `details.consentTitle` name it. |
| `consent-unknown` | `payment` | The placement answered a consent the shop is not asking for. `details.consentCode` names it. |
| `guest-checkout-not-allowed` | None | The shop no longer allows this cart to be ordered without an account. Over this API it is answered as a `403`, never as an entry of the list. |
| `cart-postage-changed` | `cart` | The delivery a coupon offered is no longer free. The postage was quoted again. |
| `quote-required` | `payment` | The shop only sells through quotes and this cart is not an accepted quote. |
| `quote-already-ordered` | `payment` | The quote of this cart already gave its order. |
| `quote-no-longer-orderable` | `payment` | The quote can no longer be ordered as it was accepted. |
| `quote-delivery-imposed` | `delivery` | The carrier or the address is not the one of the quote. `details.field` says which. |
| `company-suspended`, `company-without-billing-address`, `company-order-not-permitted`, `company-order-limit-exceeded`, `company-period-limit-exceeded` | `company.spending_limit` | The [company account](../features/company-accounts.md) of the buyer turns the order away. |
| `credit-limit-exceeded`, `credit-account-blocked`, `credit-on-account-not-entitled` | `credit.on_account` | The buyer cannot pay this order [on account](../features/trade-terms-and-credit.md). |
| `checkout-refused` | any | A refusal that names no family of its own, from a step shipped by a module or from a core refusal a later version has not given a code to yet. |

A module raising its own refusal answers its own string, so prefix it with the module code.
`checkout-refused` is what a refusal that says nothing more comes back as.

:::note The verdict never sees the consents
`GET …/validation` takes no body, so a shop asking for a mandatory consent, which is how a shop
is installed, is reported as `consent-missing` right up to the placement that carries the
answer. Treat it as the list of boxes to show, not as a refusal to correct before posting.
:::

A cart with nothing to ship is reported as still missing its delivery and is placed all the same,
because the placement settles the carrier such an order cannot be written without. The verdict writes
nothing, so it does not.

## Placing the order

Everything the order is built from was settled by the operations above, except the consents.
There is nowhere to leave an answer between two requests. The shop keeps no record of what a
cart abandoned at the payment step agreed to, and the API firewall is stateless, so the request
that writes the order is the one that carries them.

```http
POST /api/front/account/checkout/886/place
Authorization: Bearer <customer JWT>
Content-Type: application/json

{
    "consents": [
        {"code": "terms_and_conditions", "accepted": true},
        {"code": "newsletter", "accepted": false}
    ]
}
```

The body is optional. Leave it out entirely on a shop that asks for no consent.

```json
{
    "orderId": 42,
    "orderReference": "ORD123456",
    "orderStatusCode": "not_paid",
    "paid": false,
    "alreadyPlaced": false,
    "paymentAction": {"type": "none", "url": null, "html": null}
}
```

`orderStatusCode` is one of `not_paid`, `paid`, `processing`, `sent`, `canceled` or `refunded`,
read back off the order row after the payment module was called.

### Consents

Each answer carries a non-empty `code` and a boolean `accepted`. A mandatory consent left out of
the body, or answered `false`, refuses the placement with `consent-missing` naming it. A code the
shop is not asking for is refused with `consent-unknown`. An optional one is recorded exactly as
given, refusal included. What is recorded is frozen onto the order as a theme freezes it, with the
wording the answer was given under, the moment it was given and the address it came from.

A body that does not say what a consent answer says is refused with the standard error payload
rather than a violation list, for instance for a missing `code`, an `accepted` that is not a boolean, the same
consent answered twice, or `consents` that is not a list.

### Idempotence

**A cart that already has an order gets that order back with `alreadyPlaced: true`**, so a
retried request, after a double click or a lost answer, never writes a second order and
never charges the buyer twice.

On such an answer the payment is not raised again and `paymentAction` is always
`{"type": "none", "url": null, "html": null}`, whatever the first call answered. Calling a payment
module a second time is how a buyer ends up with two authorisations, and the shop has no way to
replay the redirection the first call produced. What the order is waiting for is in `paid` and
`orderStatusCode`, and the rest is at `GET /api/front/account/orders/{id}`.

A front that lost the answer to a placement therefore reads the order rather than expecting the
payment step again, and a buyer who never reached the gateway has to be sent back through it by
the shop, not by this endpoint.

### `paymentAction`

The three fields always travel, `null` included, so a client reading `url` on a redirection never
has to tell a missing key from a key that is not there yet.

| `type` | What the front does |
| --- | --- |
| `none` | Nothing. The payment was settled on the spot, or it happens off the web, such as a posted cheque or a bank transfer. |
| `redirect` | Send the buyer to `url`. |
| `form` | Render `html`, typically the self-posting form a gateway requires. |

:::caution `html` is third-party markup
`paymentAction.html` is raw HTML written by the payment module, passed on exactly as the module
wrote it, unescaped and unrewritten. Render it only when `type` is `form`, and only on the page
that hands the buyer over to the gateway. Injected into any other screen it is a script the shop
asked a third party to run.
:::

### Orders sent to an approver

A buyer of a [company account](../features/company-accounts.md) whose order needs approval gets `202 Accepted` from `POST …/place`. No order is written and nothing is charged. The cart is frozen in an approval request and emptied.

```json
{
    "approvalRequestId": 12,
    "status": "pending",
    "expiresAt": "2026-12-08T10:00:00+01:00",
    "message": "Your order has been sent to an approver of your company. You will receive an e-mail once it is decided."
}
```

Once an approver accepts it, the buyer is mailed a signed link that rebuilds the cart at the frozen prices. See [Order approval](../features/order-approval.md).

## Express payment buttons

Added in Thelia 3.4.

`GET /api/front/payment/express-buttons?zone=checkout` lists the express payment buttons of the
payment modules for the cart in hand. Each button carries the routes of the shop and the signed
token the module's script needs to ask the amount and confirm the payment. The list is empty
unless the merchant turned the zone on with the `express_payment_zones` setting.

A module that only offers its wallet is refused by the ordinary `POST …/place`, and the order is
placed by the wallet's own confirmation. See [Express payment](../features/express-payment.md).

## Errors

| Status | When |
| --- | --- |
| `401` | No token, or a token the firewall will not take. |
| `403` | The shop no longer allows this cart to be ordered without an account. |
| `404` | No such cart or address, and the same answer, word for word, for a cart or an address of another account. |
| `409` | Another request is placing this very cart, the shop no longer holds what the cart asks for, the price of a line moved since it was added (a customer group, a price list, a rule or a sale), or the delivery a coupon offered is no longer free. The shortage names the product reference. In the last two cases, the body is the one the verdict answers with, with `cart-prices-changed` or `cart-postage-changed`. The shop has priced the cart again, so the same request, posted again, is placed. All of them are worth retrying. |
| `422` | On a selection, the identifier names nothing the checkout can take, because no activated module matches or none is given, or the cart cannot take the choice, and the body is then the one the verdict answers with. On a placement, the cart still has something to settle, a mandatory consent included, and the body is the one the verdict answers with. |
| `429` | The stock of the cart was held too many times in an hour, on a shop that reserves stock, or the customer paid too many orders with a stored payment method in an hour. |
| `400` | The body is not JSON, or is a JSON array where an object is expected. |

A placement also answers `409` when the means of payment chosen cannot make up the amount, or when an
instant one, such as store credit, is refused. In both cases the buyer pays another way.

A failure this table does not name, such as a module that answered nothing or a third-party module
raising its own error, is a defect of the shop. It stays a 500 with no message, rather than telling a
client to retry something that will never work.

A refused placement answers in the very shape the verdict answers in, so a client has one payload
to read and one list of codes to branch on, whether it asked before placing or found out while
placing.

## See also

- [Checkout](../features/checkout.md) covers the tunnel itself, its steps and its consents
- [Authentication](./authentication.md) covers the JWT and its refresh
- [Rate Limiting](./rate-limiting.md) lists the ceilings the API applies
