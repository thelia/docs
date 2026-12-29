---
title: Suppliers, purchase orders and margins
sidebar_position: 30
---

# Suppliers, purchase orders and margins

Added in Thelia 3.5.

Thelia records where the shop buys, what each article costs and what is on its way. A shop that creates no supplier sees no change.

## Suppliers

A supplier has a name, and optionally an order e-mail, contacts, a currency, a lead time in days, a minimum order amount, payment terms, closures and a sending mode, `manual` or `automatic`. A combination can have several suppliers, each with its own reference, price excluding tax, pack and minimum quantity. The first one linked is the main supplier.

## Purchase orders

A purchase order is prepared, sent by e-mail with a PDF, optionally confirmed, then received in one or several times. A reception raises the stock and can turn the purchase price into the weighted average of the stock and of what arrives. The last reception can be cancelled.

The stock screens show what is on order and what is in draft apart. A draft never covers a shortage.

## Ordering at each sale

The out of stock policy "order from supplier" sells a combination whatever its stock. Once the order is paid, what the stock does not cover is ordered from the supplier. Allow a negative stock with this mode, otherwise the shop loses the part sold below zero.

In the manual mode, successive sales create drafts that overlap. Three sales of one unit at zero stock leave drafts of 1, 2 and 3 units, so correct or cancel drafts before you send them.

## Margins

Each order line keeps the cost of its article when the order is placed. The margin report gives the margin by product, category or supplier, on paid orders. An order placed before 3.5 has an unknown cost, never zero.

A refund recorded in the payment journal for a settled return is deducted once. The journal does not store the reason of a refund, so a goodwill gesture on an order with a return refunded outside the journal can be hidden up to the amount of the return.

## Rights

`admin.supplier`, `admin.supplier-order` and `admin.purchase-price`. Only `admin.purchase-price` shows costs and margins. The 3.5 update gives the three rights to the profiles that manage the products, with the same access.

## Known limits

- When the supplier has dated every line of a purchase order, changing "Expected on" only changes the header. The next confirmation computes it again from the lines.
- If the e-mail of an automatic order fails after a second sale already counted its units, the second sale orders nothing for them. The first draft is flagged and must be sent again.
