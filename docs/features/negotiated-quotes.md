---
title: Negotiated quotes
sidebar_position: 34
---

# Negotiated quotes

Added in Thelia 3.5.

A customer asks for a quote from their cart. The shop answers with prices, lines, a discount, a postage, a carrier and a validity date. The customer accepts, refuses or makes a counter-offer. An accepted quote is paid through the usual checkout, at the accepted prices and in the currency of the quote.

## Turning it on

| Setting | Default | Meaning |
| --- | --- | --- |
| `quote_mode` | `disabled` | `alongside` offers quotes beside the checkout, `only` makes every cart go through a quote |
| `quote_validity_days` | 30 | validity of a quote sent without a date |

The Thelia scheduler expires quotes every day. A shop on a crontab adds `php Thelia quote:expire`. The right in the back office is `admin.quote`, granted to no profile by the update.

## Stock

A first acceptance is refused when the stock cannot serve the quantities, while the quote can still be negotiated.

Two limits remain. A quote accepted earlier whose stock runs out before the order is refused at the order, and the back office does not warn when you send a quote beyond the stock. With stock reservation on, units held by the customer's own cart can make their acceptance refused until the reservation ends.

## Addresses and VAT

The quote keeps the carrier and the delivery address it was sent with. A buyer exempted from VAT sees the quote with taxes and a reverse charge mention, and pays without VAT. If the exemption changes after the acceptance, the payment is refused and the buyer accepts the quote again.
