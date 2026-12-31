---
title: Accounting Exports
sidebar_position: 11
---

# Accounting Exports

Added in Thelia 3.4.

Two exports give the accountant the sales of a period in a file their software loads, instead
of an order export to rework. The **sales journal** has one row per accounting entry, and the
**tax summary** one row per month and per tax rate. They sit in the Orders category of the
export screen and run from the command line like any export.

## The chart of accounts

Set it in the back office, under Configuration > Accounting, before the first export:

| Setting | Example | Meaning |
| --- | --- | --- |
| Journal code and label | `VE`, `Ventes` | the sales journal, `VE` and `Ventes` when left empty |
| Customer account | `411000` | debited with every invoice |
| Shipping account | `708500` | credited of the shipping, excluding tax |
| One row per tax rate | `20` → `706200`, `445720` | the account of the sales at that rate, and of the tax collected, which a rate of 0 does not need |
| Account of commercial credit notes | `709000` | optional account debited with the commercial credit notes. The sales account of their rate is used when it is left empty |

They are the `accounting_*` configuration variables, which `thelia:config` reads and writes.
The rates are one variable, `accounting_rate_accounts`, as `20:706200:445720,5.5:706055:445705,0:706000`.
The sales journal refuses to run until the chart is complete, and says what is missing, because no
account is ever made up.

## The sales journal

The invoices of the period, by **invoice date**: an order placed in January and invoiced in
February is in February. An order without invoice reference, or without invoice date, has no
entry, and the report counts them (see [The report](#the-report)).

Each invoice is a piece, balanced to the cent:

- The customer is debited with the total of the invoice.
- The products are credited excluding tax, one line per tax rate of the chart. A line is
  filed under the percentage the order kept when it was placed. A tax of a fixed amount, such as an
  eco-contribution, is not VAT, so it is booked with the products. A line taxed twice is filed under
  the sum of its rates, which the chart needs a row for.
- A line of an order placed before Thelia 3.5 kept no percentage, so it is filed under the rate of the
  chart that gives its tax within a cent. For example, a tax of 0.20 on 0.99 makes 20.20% and is filed at 20%.
- An order discount is spread over the rates in proportion of their amount excluding tax.
- The shipping is credited excluding tax on the shipping account, at the rate or rates of its
  tax. Untaxed shipping needs no rate row.
- The tax collected is credited by rate, the shipping's included.

The amounts are those of the invoice handed to the customer, under the rounding rule the
order was priced with, older orders included, and nothing is recomputed. An order priced before
the rounding rules did not take its discount off the tax on its invoice, and is booked so. An order in another
currency is booked in the shop currency at the rate of the order, with its own amount and
currency beside it. An order that cannot be booked, for instance taxed at a rate the chart
has no account for, is left out and named in the report.

### A discount on an order with several rates

Since Thelia 3.5, the tax is taken out of an order discount in proportion of what each rate weighs in
the order. On an order placed before the update, it was taken out at the plain average of the rates of
the lines. When such an order mixes rates, its invoice collects a little more tax at one rate and a
little less at another than its amounts excluding tax say. The
journal books the invoice as it was issued, and the report names each such order with the tax
collected and the tax the rate gives, so check them before the tax return.

## Credit notes

When the CreditNote module is active, its credit notes are in the sales journal. A credit note
is booked once it has a credit note number and an invoiced status (accepted or used), at its
date, between the invoices of the same period. Each one is the reverse of an invoice. The
customer is credited, and the products, the shipping and the tax it gives back are debited by rate.
A credit note in another currency is booked at its own exchange rate, or at the rate of its
order when it has none. The CreditNote module records no rate on its credit notes, so the rate of the
order is the one used, and the credit note reverses its invoice to the cent. A credit note with neither a rate nor an order is left out and named in the report.

A commercial credit note, such as a rebate, a discount or a refund of a difference, is a reduction granted
after the invoice. It is debited to the account of commercial credit notes when it is set
(account 709 in the French chart), to the sales account of its rate otherwise. A discount granted on the
invoice itself stays on the sales account, net.

A credit note used to pay an order is a settlement, not a sale given back, so it is not in the
sales journal. The tax summary takes the credit notes off their month.

The journal reads the tables of CreditNote 5.1.0. When the module is active but its tables
cannot be read, or when no credit note module is installed, the report says that the credit
notes are not in the journal, and refunds made without a credit note never are.

## Formats

The columns of the sales journal are the 18 fields of the French accounting entries file
(fichier des écritures comptables), in their order:

| Field | Value |
| --- | --- |
| `JournalCode`, `JournalLib` | the sales journal |
| `EcritureNum`, `PieceRef` | the invoice reference |
| `EcritureDate`, `PieceDate`, `ValidDate` | the invoice date |
| `CompteNum`, `CompteLib` | the account and its label |
| `CompAuxNum`, `CompAuxLib` | the customer reference and name, on the customer line only |
| `EcritureLib` | `Facture <reference> <customer>`, `Avoir <reference> <customer>` for a credit note (in the language of the export) |
| `Debit`, `Credit` | the amount, in the shop currency |
| `EcritureLet`, `DateLet` | empty |
| `Montantdevise`, `Idevise` | the amount and currency of an order in another currency |

Choose the **FEC** format to get the file itself, which is tab separated, with the field names on the first
line (even for a period without invoice), dates as YYYYMMDD, amounts with a decimal comma,
UTF-8. Rename it `<SIREN>FEC<YYYYMMDD>.txt`, where the date is the closing date of the accounting year, before
handing it to the tax administration. Choose
**CSV** to read it in a spreadsheet. The labels follow the language chosen for the export.
The FEC format is offered to the sales journal only. The other exports, the tax summary
included, are refused in that format, and the imports do not read it.

The FEC file is written as the format asks, without the guard the other exports put in front of
a value a spreadsheet would read as a formula (a customer name starting with `=`, for
instance). Open it in accounting software, not in a spreadsheet.

## The tax summary

The tax summary has one row per month of invoice and per tax rate, the highest rate first. Each row gives
the amount taxed, products and shipping together, the tax, and the number of pieces, invoices and credit
notes together.
It is read from the same pieces as the sales journal, so its taxes add up to the tax lines of
the journal, to the cent. These are the figures to check the tax return against.

## The report

Once the export is done, the page of its job shows the number of pieces, how many of them are credit notes,
and the totals of debit and credit. It also names the orders and credit notes left out, with the reason, and the
orders whose discount moved tax between rates. Last, it counts the orders that have no entry:

- the orders of the period with an invoice date but no invoice reference,
- the orders placed in the period with an invoice reference but no invoice date, which belong to no period
  and have to be booked by hand,
- the orders placed in the period that are not invoiced.

The report names the first 100 warnings and counts the others in a last line, so that a long
period never keeps the job from ending.

On the command line, the report follows the path of the file:

```shell
php Thelia export thelia.export.sales_journal thelia.fec --start=2026-02-01 --end=2026-02-28 --locale=fr_FR
php Thelia export thelia.export.tax_summary thelia.csv --start=2026-01-01 --end=2026-03-31
```

Both exports can be sent as scheduled report mails. The mail opens with their totals. For the
sales journal, these are the number of pieces, how many of them are credit notes, and the debit and credit. For the
tax summary, they are the amount taxed, the tax collected and the number of pieces.

## Keeping the files, and anonymized customers

The sales journal of a closed period is a document to keep, so export it at the closing and keep
the file for as long as the law asks you to keep your accounting records. The shop does not keep
it for you. The file of an export is deleted once it is a day old, by the next export or by
`maintenance:purge`, and the export job and its report a week after it is done (see [Personal data](../security/personal-data.md#background-jobs)). The
report names orders and credit notes by their reference only.

Anonymizing a customer keeps their orders, amounts, invoice numbers and dates, and the customer
reference. A journal exported again after it has the same pieces and the same amounts, but the
name of the customer (`CompAuxLib`) reads `anonymous anonymous`. The credit notes keep the
address the CreditNote module copied, which the anonymization of the core does not reach.

## For module authors

An export of your own can report what it produced and what it left out. Implement `Thelia\Domain\DataTransfer\Export\ReportingExportInterface`: `report()` returns an `ExportReport`, read once the export has run. Add lines with `addLine()` and warnings with `addWarning()`. The `export` command prints the lines, then the warnings.

The export job keeps the report in the `export_job.report` column, added by the `3.4.0` update script. `ExportJob::getExportReport()` reads it. A replayed job starts with an empty report. A report holds at most 100 warnings (`ExportReport::MAX_WARNINGS`) and is cut to the size of the column, so a journal with many faulty orders still ends as done, with its file. A job whose row cannot be saved is marked failed instead of staying running.

A serializer made for some exports only implements `Thelia\Core\Serializer\ExportOnlySerializerInterface` and its `supportsExport()`. The FEC serializer (`thelia.fec`) does so. Such a serializer is refused for any other export and is never offered to an import. `SerializerManager::getExportSerializers()` returns the serializers an export can be written with.

## Not covered

- Matching (`EcritureLet`), the payments received and the bank reconciliation.
