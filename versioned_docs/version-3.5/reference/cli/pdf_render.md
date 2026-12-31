---
title: pdf:render
---

## Description
Render an order PDF (invoice, delivery note or picking slip) to a file without the HTTP flow, to preview it or work on its template.

## Usage
```shell
  pdf:render <document> [options]
```

## Arguments
 -    `document`  Document to render: `invoice`, `delivery` or `preparation`, the picking slip of one or several orders.

## Options
 -    `--order[=ORDER]`    Order id to render the document for. Required in practice. Repeat it to put several orders on one picking slip.
 -    `--shipment[=SHIPMENT]`  Shipment id of the order, to render the delivery note of that parcel only.
 -    `--locale[=LOCALE]`  Locale to render in, e.g. `fr_FR` (default: the store's default language).
 -    `--out[=OUT]`        Output file path, e.g. `invoice.pdf` (default: `<document>-<order_ref>.pdf`, `delivery-<shipment_ref>.pdf` for a shipment, `preparation-<date>.pdf` for several orders).

The command renders the document through the active PDF template and dispatches the `GENERATE_PDF` event, which produces the PDF with dompdf. It pushes a request with a session so the parser and the formatting helpers have a locale and a currency, so it works outside any HTTP request.

The order id is required to render a real document, and the command fails if the order is not found. The `document` argument must be `invoice`, `delivery` or `preparation`.

## Examples
Render an invoice for order 1, in French:
```shell
php Thelia pdf:render invoice --order=1 --locale=fr_FR --out=invoice.pdf
```

Render a delivery slip with the default file name, `delivery-<order_ref>.pdf`:
```shell
php Thelia pdf:render delivery --order=1
```

:::tip
Use this to iterate on a PDF template without going through the order back-office. See [Emails and PDF](../emails-and-pdf.md#pdf-templates) for the CSS constraints of the dompdf engine.
:::
