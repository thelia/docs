---
title: Suppliers, purchase orders and margins
sidebar_position: 30
---

# Suppliers, purchase orders and margins

Added in Thelia 3.5.

Thelia records where the shop buys, what each article costs and what is on its way. A shop that creates no supplier sees no change.

## Suppliers

A supplier has a name, and optionally an order e-mail, contacts, a currency, a lead time in days, a minimum order amount, payment terms, closures and a sending mode, `manual` or `automatic`. When neither the supplier nor the link to the article gives a lead time, the shop counts `replenishment_default_lead_time_days`, 7 by default. A combination can have several suppliers, each with its own reference, price excluding tax, pack and minimum quantity. The first one linked is the main supplier. The export `thelia.export.supplier_links` and the import `thelia.import.supplier_links` exchange these references and prices as a file.

## Purchase orders

A purchase order is prepared, sent by e-mail with a PDF, optionally confirmed, then received in one or several times. A reception raises the stock and can turn the purchase price into the weighted average of the stock and of what arrives. The last reception can be cancelled. Purchase orders are numbered in the format of `supplier_order_ref_format`, `PO%08d` by default.

The stock screens show what is on order and what is in draft apart. A draft never covers a shortage.

## Ordering at each sale

The out of stock policy "order from supplier" sells a combination whatever its stock. Once the order is paid, what the stock does not cover is ordered from the supplier. Turn on `allow_negative_stock` with this policy, otherwise the shop loses the part sold below zero. A supplier in the automatic sending mode, which needs an order e-mail, receives the order as soon as the customer has paid. When the customer order is cancelled or refunded, its drafts are cancelled and the purchase orders already sent are flagged, so that you tell the supplier.

In the manual mode, successive sales create drafts that overlap. Three sales of one unit at zero stock leave drafts of 1, 2 and 3 units, so correct or cancel drafts before you send them.

## Margins

Each order line keeps the cost of its article when the order is placed. The margin report gives the margin by product, category or supplier, on paid orders. An order placed before 3.5 has an unknown cost, never zero.

A refund recorded in the payment journal for a settled return is deducted once. The journal does not store the reason of a refund, so a goodwill gesture on an order with a return refunded outside the journal can be hidden up to the amount of the return.

## Stock reports

**Reports > Stock** says what the stock is worth, how fast it sells and what doesn't sell, one row per combination, virtual products left out. The same figures are the exports `thelia.export.stock_valuation`, `thelia.export.stock_rotation` and `thelia.export.dormant_stock`.

The value at cost uses the current purchase price, or else the price of the main supplier, and stays empty without a cost. The rotation counts the paid, processing and sent orders of the period, over an average stock that is an estimate. The dormant stock lists the combinations with no sale for the last 180 days, a number you can change on the screen.

The overstock tab, and the export `thelia.export.overstock`, list the articles whose stock and expected quantities cover more days of forecast sales than `overstock_coverage_days`, 180 by default.

## Rights

`admin.supplier`, `admin.supplier-order` and `admin.purchase-price`. Only `admin.purchase-price` shows costs and margins. The 3.5 update gives the three rights to the profiles that manage the products, with the same access.

## Known limits

- When the supplier has dated every line of a purchase order, changing "Expected on" only changes the header. The next confirmation computes it again from the lines.
- If the e-mail of an automatic order fails after a second sale already counted its units, the second sale orders nothing for them. The first draft is flagged and must be sent again.
