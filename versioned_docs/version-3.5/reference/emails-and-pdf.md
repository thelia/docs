---
title: Emails and PDF
sidebar_position: 4
---

# Emails and PDF

Thelia sends its transactional emails and generates its order documents (invoice, delivery slip) from Twig templates. Both are rendered through the same engine as the rest of the site: the `TwigParser` from the `TwigEngine` module, selected by the `ParserResolver`. The shipped email and PDF themes no longer use Smarty.

## Theme location

An email theme and a PDF theme are two Thelia template packages, installed under `templates/`:

```
templates/
├── email/
│   └── default/          # thelia/email-default-template
└── pdf/
    └── default/          # thelia/pdf-default-template
```

The active theme is chosen at install time (`--email_theme`, `--pdf_theme`) or switched later with `template:set`:

```bash
php Thelia template:set email default
php Thelia template:set pdf default
```

Each package carries a `template.xml` (title, supported languages, version), the templates themselves, an `assets/` folder for images, and its translation catalogs (see [Translations](#translations)).

## Email templates

An email message is a pair of Twig files that share a base name: a `.html.twig` for the HTML body and a `.txt.twig` for the plain-text body. The base name matches the message file name configured for the mail (for `order_confirmation`, the theme ships `order_confirmation.html.twig` and `order_confirmation.txt.twig`).

```
templates/email/default/
├── email-layout.html.twig          # shared HTML layout
├── default-html-layout.html.twig   # fallback layout for DB-stored bodies (HTML)
├── default-text-layout.txt.twig    # fallback layout for DB-stored bodies (text)
├── order_confirmation.html.twig
├── order_confirmation.txt.twig
├── password.html.twig
├── password.txt.twig
└── …
```

The HTML body extends the shared layout and fills its blocks:

```twig
{% extends "email-layout.html.twig" %}

{% block email_subject %}{{ 'Your order confirmation Nº %ref%'|trans({'%ref%': order_ref}, 'email', locale) }}{% endblock %}

{% block email_title %}{{ 'Thank you for your order!'|trans({}, 'email', locale) }}{% endblock %}

{% block email_content %}
    {% for order in loop('order.invoice', 'order', {id: order_id, customer: '*'}) %}
        <p>{{ 'Order Total:'|trans({}, 'email', locale) }} {{ format_money(order.TOTAL_TAXED_AMOUNT, order.CURRENCY) }}</p>
    {% endfor %}
{% endblock %}
```

The text body is a flat Twig file with no HTML. It is **not** auto-escaped, so translated strings print as they are:

```twig
{{ 'Hello,'|trans({}, 'email', locale) }}

{{ 'Your new password is %pass%'|trans({'%pass%': password|default('')}, 'email', locale) }}
```

:::note Why `.txt.twig` matters
`TwigParser` resolves a template name ending in `.txt` to a `.txt.twig` file, and everything else to a `.html.twig` file (`getFileExtensions()` returns `['html.twig', 'txt.twig']`). The mailer asks for both bodies, so the text template is rendered on its own instead of falling back to the HTML one.
:::

The `order_shipped` e-mail receives a `parcels` variable (3.5): the carrier, tracking number and link of each parcel. It is always passed, and empty when there are fewer than two parcels.

### Messages edited in the back office

A subject or a body typed in the back office is stored in the database, and its author is not always the developer of the store. Since TwigEngine 1.1.8, such a text uses an allow list of Twig tags, filters, functions and objects. The files of the e-mail theme are not concerned and keep everything.

A stored text can use the conditions and the loops of Twig, the usual filters, `loop`, `loopCount`, `config`, `format_money`, `format_date`, `format_address`, `path` and `url`. It cannot use `include`, `extends`, `hook`, the `app` variable, the `trans` tag, nor the functions and filters of a module. The `trans` filter still works. `config` refuses the settings marked as protected, except the name and the contact details of the store. `loop` refuses the loops that read module settings, the rights of the visitor, server files or the tools of the back office.

A message that uses something else is not sent, and the log says what to change. List these messages with [`mail:check-messages`](./cli/mail_check_messages.md), then move the text to a file of the e-mail theme, or allow what it needs with a service of the project:

```php
namespace App\Mail;

use TwigEngine\Template\Security\InlineTemplateAllowanceInterface;

final class MessageAllowance implements InlineTemplateAllowanceInterface
{
    public function getAllowedFunctions(): iterable
    {
        return ['my_function'];
    }

    public function getAllowedFilters(): iterable
    {
        return [];
    }

    public function getAllowedClasses(): iterable
    {
        return [];
    }
}
```

The preview and the test e-mail ask for the rights on the data the message shows. An e-mail that is really sent does not check the rights of its author.

### Parser selection by file extension

The mailer renders through the `ParserResolver`, which picks a parser by asking each one whether it supports the template path and name. `TwigParser` (priority 10) claims `.html.twig` / `.txt.twig`, and the legacy `SmartyParser` (priority 0) claimed `.html` / `.tpl`. Because the choice is made per file, a Twig theme and a Smarty theme can coexist during a migration without touching the core.

## PDF templates

The PDF theme ships one Twig file per document:

| File | Document |
|------|----------|
| `invoice.html.twig` | The invoice of an order |
| `delivery.html.twig` | The delivery note of an order, or of one of its parcels |
| `preparation.html.twig` | The picking slip of one or several orders |
| `quote.html.twig` | The document of a [negotiated quote](../features/negotiated-quotes.md) |
| `supplier_order.html.twig` | The purchase order sent to a [supplier](../features/suppliers-and-purchasing.md) |
| `order_return.html.twig` | The return slip of a [product return](../features/order-returns.md) |
| `credit-note.html.twig` | A credit note of the CreditNote module |

`legal_identifiers.html.twig` is the part the invoice, the quote, the purchase order and the credit note include to print the legal identifiers of the store.

The picking slip is printed from the order sheet, or with `pdf:render preparation`, which takes `--order` several times and puts each order on its own page. It is written in the default language of the shop, and a batch holds 50 orders at most unless `picking_slip_max_orders` says otherwise. `pdf_preparation_file` names another view of the theme, as `pdf_invoice_file` does for the invoice. A module adds content through the `preparation.*` [hooks](../back-office/hooks.md#pdf-hooks).

A PDF template is a normal HTML document rendered by Twig, then converted to PDF by dompdf (LGPL-2.1). It uses the same helpers as an email (`loop`, `format_money`, `format_date`, `config`, `hook`, and `|trans` with the `pdf` domain):

```twig
{% for order in loop('order.invoice', 'order', {id: order_id, customer: '*'}) %}
    <h2>{{ 'Invoice'|trans({}, 'pdf', locale) }} {{ order.INVOICE_REF }}</h2>
    <p>{{ format_date(order.INVOICE_DATE, 'date') }}</p>
{% endfor %}
```

### Page layout with CSS

dompdf lays out pages from CSS, so the html2pdf tags from Thelia 2 are ported to plain CSS:

| Thelia 2 (html2pdf) | Thelia 3 (dompdf / CSS) |
|---------------------|-------------------------|
| `<page backtop="…" backbottom="…">` | `@page { margin: … }` |
| `<page_header>` / `<page_footer>` | a `div` with `position: fixed` |
| `[[page_cu]]` (current page) | `content: counter(page)` in CSS |

```css
@page { margin: 10mm 10mm 22mm 10mm; }

.pdf-footer { position: fixed; bottom: 0; left: 0; right: 0; }
.pdf-footer .page-counter:after { content: counter(page); }
```

```twig
<div class="pdf-footer">
    {{ config('store_name') }}
    <span class="page-counter"></span>
</div>
```

:::caution The page total is not available
dompdf 3.1 resolves `counter(page)` (the current page) but leaves `counter(pages)` (the total number of pages) at `0`. The shipped footer prints the current page number without a total. dompdf can compute the total through inline PHP (`isPhpEnabled` + `{PAGE_COUNT}`), but that is left **disabled** on purpose: a merchant-controlled string such as a product title could inject `<script type="text/php">` and run arbitrary code.
:::

### Language of the invoice and the delivery note

Added in version 1.1.0 of the default PDF template, which requires Thelia 3.1.

The invoice and the delivery note are printed in the language the order was placed in, whatever
the language of the administrator who prints them. The customer is the one who keeps the
document.

The `locale` variable cannot carry that language: the Twig engine replaces whatever the caller
passed with the language of the current request. So each document reads it back from the order,
and the language stays readable even after the merchant deactivated it, hence `active` and
`visible` set to `'*'`:

```twig
{% set document_locale %}
    {%- for order in loop('document-language.order', 'order', {id: order_id, customer: '*'}) -%}
        {%- for language in loop('document-language.lang', 'lang', {id: order.LANG, active: '*', visible: '*'}) -%}
            {{- language.LOCALE -}}
        {%- endfor -%}
    {%- endfor -%}
{% endset %}
{% set document_locale = document_locale|trim ?: locale %}
```

Every translated label then passes `document_locale` to `|trans` instead of `locale`. An order
that can no longer be read falls back on the language of the request. A custom PDF theme that wants
the same behaviour does the same.

### Postage tax rate on the invoice

Changed in version 1.2.0 of the default PDF template, which requires Thelia 3.2.

The invoice prints the postage tax rate computed from the order, the postage tax divided by the
untaxed postage (`order.POSTAGE_TAX / order.POSTAGE_UNTAXED`). It prints the nearest half point when that
rate gives back the tax of the order, so 20 % and not 19.9 %, and two decimals otherwise. A free
postage prints 0 %. A postage
taxed at several rates prints one line per rate instead. Earlier versions printed a fixed rate, 20 % in most cases, whatever tax the
order actually carried on its postage.

## Available Twig functions

Emails and PDF have no HTTP request behind them (they can be rendered from a worker or the console), so they rely on the CLI-safe helpers exposed by the `TwigEngine` module rather than on request-bound functions:

| Function | Role | Smarty equivalent |
|----------|------|-------------------|
| `loop(name, type, params)` | Run a Thelia loop, returns rows keyed by uppercase output names | `{loop}` |
| `loopCount(type, params)` | Count the rows a loop would return | `{ifloop}` count |
| `format_money(amount, currencyId)` | Format an amount in a currency | `{format_money}` |
| `format_number(number, decimals)` | Format a number for the locale | `{format_number}` |
| `format_date(date, 'datetime')` | Format a date; second argument is `date`, `time` or `datetime` | `{format_date}` |
| `format_address(orderAddressId, locale)` | Format an order address | `{format_address}` |
| `config('store_name', 'fallback')` | Read a store configuration value | `{config}` |
| `thelia_url('/account', {…})` | Build an absolute URL from a raw path | `{url path=…}` |
| `media_url('logo')` | Absolute URL of a store image (logo, banner, favicon) | `{local_media}` |
| `hook('email-html.layout.css', {…})` | Render a hook, so modules can inject content | `{hook}` |
| `hook_block('invoice.information', {…})` | Iterate a block hook's fragments | `{hookblock}` / `{forhook}` |

Thelia 3.5 adds these functions for the PDF documents.

| Function | Returns |
|----------|---------|
| `order_tax_breakdown(order_id)` | The base and the tax of each rate of an order, highest rate first |
| `order_line_tax_rates(order_id)` | The tax rate of each line, by order line id |
| `order_split_postage_taxes(order_id)` | The shares of a postage taxed at several rates, empty when it has one rate |
| `order_customer_notes(order_id)` | The notes of the order marked visible to the customer, oldest first, as `comment` and `created_at`. The text is raw, so print it with `{{ note.comment\|nl2br }}` |
| `barcode_code128(value)` | The Code 128 barcode of a value as a `data:` URI for an `<img>`, or `null` for a value outside ASCII |
| `order_fixed_taxes_in_base(order_id)` | The taxes of a fixed amount, such as an eco-contribution, that the bases of `order_tax_breakdown` hold. Print it under the table by rate |
| `order_line_totals(order_id)` | The total without tax of each line, by order line id. They add up to the total of the items |
| `credit_note_amounts(credit_note_id)` | The lines, rates and totals of a credit note of the CreditNote module, or `null` |

`credit_note_amounts` returns `rates_before_discount: true` for a credit note issued before CreditNote 5.1.1 on a discounted order. Its amounts are the original ones and its rates come before the discount, so print them above the discount. A custom `credit-note.html.twig` that computes the taxes from the lines gives them before the discount.

:::note `format_*` are functions, not filters
`format_money`, `format_number`, `format_date` and `format_address` are registered as Twig **functions**. Symfony's `IntlExtension` already owns the `format_date` and `format_number` filter names with different (ICU) semantics, so registering filters would silently shadow them. The functions keep the Thelia semantics: the admin-configured language format, currency and decimals. See [Internationalization](./internationalization.md).
:::

## Translations

Each template package carries its own Symfony translation catalogs under `translations/`, one file per domain and locale:

```
templates/email/default/translations/
├── email.en_US.php
├── email.fr_FR.php
└── …

templates/pdf/default/translations/
├── pdf.en_US.php
├── pdf.fr_FR.php
└── …
```

A catalog is a plain PHP file returning an array keyed by the source (English) string:

```php
// templates/email/default/translations/email.fr_FR.php
return [
    'Thank you for your order!' => 'Merci pour votre commande !',
    'Your order confirmation Nº %ref%' => 'Confirmation de votre commande Nº %ref%',
];
```

`RegisterTemplateTranslationsPass`, a core compiler pass, globs `templates/{email,pdf}/*/translations/*.php` at container build and registers every file on the framework translator (`translator.default`) with its domain and locale. The catalogs travel with the template package, so a theme is self-contained: no catalog lives in the application skeleton, and adding or removing a file rebuilds the container.

In a template, translate with the native `|trans` filter, passing the domain (`email` or `pdf`) and the target locale explicitly:

```twig
{{ 'Thank you for your order!'|trans({}, 'email', locale) }}
{{ 'Your order confirmation Nº %ref%'|trans({'%ref%': order_ref}, 'email', locale) }}
```

Passing the domain and locale on every call keeps the rendering faithful whether the mail is sent inline during a request or generated later from a worker, where the ambient locale is not the customer's.

:::note Placeholders use `%name%`
The `|trans` filter substitutes `%name%` (wrapped in percent signs), so both the catalog key and the parameter key carry them: `'…%ref%'|trans({'%ref%': order_ref}, …)`. This differs from the legacy Thelia translator, which used a single leading `%` (`%ref`). See [Internationalization](./internationalization.md#placeholders).
:::

### Mails sent without a session

A mail built outside a web request (a console command, a scheduled task, a deferred message) has no session to read a language from. The mailer then hands the language of the message to the parser: `locale`, `lang_code` and `lang_id` hold the language the message was created for, and every `|trans({}, 'email', locale)` of the template speaks it. These values apply to that one mail and are cleared once it is rendered, so the next render without a session never inherits them. With a session, nothing changes.

This needs the TwigEngine module 1.1.1 or later. Only the translations that receive `locale` follow the message. What reads the current language on its own, `LangService::getLang()` or `lang_direction`, still uses the default language when there is no session.

## Previewing a rendering

Two console commands render an email or a PDF without the HTTP flow, so you can preview a template or work on it from the CLI.

Render an email to standard output, or to a pair of files with `--out`:

```bash
# to stdout (HTML body)
php Thelia mail:render order_confirmation --order=1 --locale=fr_FR

# to order_confirmation.html and order_confirmation.txt
php Thelia mail:render order_confirmation --order=1 --locale=fr_FR --out=order_confirmation
```

Render an order PDF to a file:

```bash
php Thelia pdf:render invoice --order=1 --locale=fr_FR --out=invoice.pdf
```

See [`mail:render`](./cli/mail_render.md) and [`pdf:render`](./cli/pdf_render.md) for the full options.

## Learn more

- [Internationalization](./internationalization.md): the `|trans` filter, domains, and the base and override translation model
- [`mail:render`](./cli/mail_render.md) / [`pdf:render`](./cli/pdf_render.md): preview commands
- [Templating engines](../architecture/dual-templating.md): how Twig, the `ParserResolver` and the themes fit together
- [Events](./events.md): `GENERATE_PDF` and the mailing events
