---
title: Negotiated quotes
sidebar_position: 34
---

# Negotiated quotes

Added in Thelia 3.5.

A customer asks for a quote from their cart. The shop answers with prices, lines, a discount, a postage, a carrier and a validity date. The customer accepts, refuses or makes a counter-offer. An accepted quote is paid through the usual checkout, at the accepted prices and in the currency of the quote. A counter-offer asks for other quantities or
unit prices on the lines, without adding or removing one. In the cart of an accepted quote, the lines, the
carrier and the delivery address are fixed, and no coupon or promotion applies.

## Turning it on

| Setting | Default | Meaning |
| --- | --- | --- |
| `quote_mode` | `disabled` | `alongside` offers quotes beside the checkout, `only` makes every cart go through a quote |
| `quote_validity_days` | 30 | validity of a quote sent without a date |
| `quote_ref_format` | `QUO%08d` | reference of a quote |

The Thelia scheduler expires quotes every day. A shop on a crontab adds `php Thelia quote:expire`. When the shop extends an expired quote, the buyer receives the e-mail of the quote again. Extending a quote that is still valid sends nothing. The right in the back office is `admin.quote`, granted to no profile by the update.

A buyer of a company needs the `quote.request` permission, which the company administrator and buyer
roles have, and `order.place` to accept a quote. A buyer of a suspended company can neither ask for,
counter nor accept one.

## Stock

A first acceptance is refused when the stock cannot serve the quantities, while the quote can still be negotiated.

When stock is reserved, taking a quote releases what the other carts of the buyer hold of the same articles. Those carts keep their lines, and the stock is checked again when they are paid. For a buyer whose orders are approved, see [Order approval](./order-approval.md#quotes-and-reserved-stock).

One limit remains. A quote accepted earlier whose stock runs out before the order is refused at the order, and the back office does not warn you when you send a quote beyond the stock.

## Addresses and VAT

The quote keeps the carrier and the delivery address it was sent with. A buyer exempted from VAT sees the quote with taxes and a reverse charge mention, and pays without VAT. If the exemption changes after the acceptance, the payment is refused and the buyer accepts the quote again.

## For developers

`Thelia\Domain\Quote\QuoteFacade` runs every step: `requestFromCart()`, `counterOffer()`,
`accept()`, `reject()`, `createForCustomer()`, `duplicate()`, `saveDraft()`, `send()`, `extend()`,
`remind()` and `delete()`. Every change of state goes through `QuoteTransitions`, and the
`TheliaEvents::QUOTE_*` events are sent after the commit. `Thelia\Domain\Quote\Pdf\QuotePdfService`
renders the PDF of a sent revision with the `quote.html.twig` template of the PDF theme.

The admin API lives under `/api/admin/quotes` and the buyer's under `/api/front/account/quotes`. An
account is limited to 10 quote requests and 30 counter-offers an hour, set with
`THELIA_API_RATE_LIMIT_QUOTE_REQUEST` and `THELIA_API_RATE_LIMIT_QUOTE_COUNTER_OFFER`.

The PHP classes of the `Quote` domain are not covered by the
[backward compatibility promise](https://github.com/thelia/thelia/blob/3.5.0/BC-PROMISE.md) yet, so
their signatures can still change in 3.6. The tables, events, routes and API resources are covered.
