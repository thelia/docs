---
title: Updating from 3.4 to 3.5
sidebar_position: 2.5
---

# Updating from 3.4 to 3.5

This page lists what is specific to the move from 3.4 to 3.5, in the order you do it. The procedure itself (backup, Composer, database script, cache, assets, modules) is on [Update](./update.md). If you start from 3.3, apply [Updating from 3.3 to 3.4](./from-3.3-to-3.4.md) first. If your shop runs a release older than 3.4.9, also do the steps of the [patch releases of 3.4](./from-3.3-to-3.4.md#patch-releases-of-34) you skipped.

## Before the update

- **PHP.** 3.5 runs on PHP 8.3, 8.4 and 8.5, and 8.5 is recommended. With DDEV 1.25.0 or later, run `ddev config --php-version=8.5`, then `ddev restart`. On a server with PHP-FPM, install the extensions for 8.5 and change the socket path in the web server configuration, for instance `php8.5-fpm.sock`. Cron jobs and workers must run the same PHP. 3.5 is the last minor version that supports PHP 8.3 and the next one needs PHP 8.4, so plan the move of your server.
- **Encryption key.** Generate a key with `openssl rand -base64 32` and declare it as `THELIA_ENCRYPTION_KEY`, in the environment of the server or in `.env.local`. Without it the shop runs, but saving a secret such as the SMTP password fails and no customer can store a payment method. See [The encryption key](../security/data-at-rest.md#the-encryption-key).
- **Themes.** Update the four themes with the core, in the same `composer update`. The back-office theme moves to 2.0, because the product sheet of the 1.4 theme fails on a 3.5 core.
- **Packages your project requires itself.** The skeleton of 3.5 takes new major versions of three packages. If your own `composer.json` names one of them, raise it to `^2.0` for `thelia/backoffice-default-twig-template`, `^3.0` for `thelia/wire-transfer-module` and `^7.0` for `thelia/paypal-module`, or remove the line if you do not need the package. With an older constraint the shop stays on 3.4 without any error, so [check the version you got](./update.md#check-the-version-you-got).
- **TntSearch.** The update brings TntSearch 5.0 by default. 5.0 removes `TntSearch\Index\Product` and the other catalogue indexes, so a shop whose own code uses these classes no longer boots with it. Such a project requires `thelia/tnt-search-module` `^4.3.4` in its `composer.json` before the update, and moves to the [search contract of the core](../features/shipped-modules/catalogue-search.md#plug-in-another-search-engine) later. A project that does not install the skeleton and wants 5.0 requires `thelia/tnt-search-module` `^5.0` itself.
- **Your own files in the document cache.** On a shop older than 3.4.9, the update removes from `public/cache/documents/<type>/` every file that serves no visible document. Move your own files out of it before the update, then empty your CDN if it keeps `/cache/documents/`.
- **Payment modules.** Update Cheque, WireTransfer, StripePayment, PayPal and PayzenEmbedded with the core. With Stripe Checkout, add the webhook events `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed` in the Stripe dashboard. Without the first one, a bank debit order stays unpaid.
- **API Platform.** The core requires `api-platform/symfony` `^4.4.13`. A project that pins an older version raises it.
- **LiipImagineBundle.** A project created before 3.5 sets `templating: false` under `liip_imagine` in `config/packages/liip_imagine.yaml`, or runs `composer recipes:update liip/imagine-bundle`.
- **Copies of core classes.** A project that replaces a class of the core with its own copy makes the copy again from the 3.5 sources. The core calls methods an older copy does not have, and the back office answers 500.
- **Custom modules and child themes.** Adapt them first, with the list in [Breaking changes](./breaking-changes.md#thelia-35). A module that sends the CSRF token in the URL, for instance, answers 403 or 400 in the back office.

If the shop already ran a development version of 3.5, run `setup/update/sql/3.5.0.sql` again, then empty `var/propel` and the cache. An instance whose `trade_terms` table lacks the `restricts_payment_modules` column is reinstalled.

## After the update script

1. Run `php Thelia module:refresh`. Without it, a screen of a module that gained a column can answer 500.
2. Run `php Thelia thelia:secrets:encrypt` once. It encrypts the secrets the shop stored in clear until now.
3. Run `php Thelia mail:check-messages`, unless you already did with 3.4.8. A message it lists is no longer sent, so correct it.
4. Redirect HTTP to HTTPS if the shop answers over both. The session cookie now carries `Secure` over HTTPS, so the two no longer share a session. Behind a proxy that ends TLS, declare the proxy in `framework.trusted_proxies`.
5. Set a mail server if the shop still has `MAILER_DSN=null://null`, because the back office now refuses to send a test e-mail with that value.
6. With TntSearch 5.0, run `php Thelia thelia:search:reindex`, because 5.0 answers in a language only once its index is rebuilt.

Administrators who used "remember me" sign in once more, while customers keep their cookie.

## Rights

The update copies the right on the products to `admin.supplier`, `admin.supplier-order` and `admin.purchase-price`. Profiles that manage the catalog therefore see purchase prices and margins, so remove `admin.purchase-price` from the profiles that must not. `admin.search.log` is given in read-only to the profiles that could read the products.

The other new rights are granted to no profile: `admin.company`, `admin.quote`, `admin.customer.credit`, `admin.order.payment-refund`, `admin.customer.impersonation`, `admin.customer.impersonation.log`, `admin.newsletter` and `admin.configuration.state`. Only super administrators reach these screens until you give them.

Two existing rights change:

- **Exports.** A profile that holds only `admin.export` loses the exports drawn from orders, returns and customers, scheduled reports included. Give it the view right on `admin.order` for the exports and reports of orders, `admin.order-return` for the returns, and `admin.customer` for the customers, the newsletter subscribers and the customer reports.
- **Return settings.** The right on the return reasons, `admin.configuration.order-return-reason`, also opens the return settings screen. Remove it from the profiles that must not switch returns on or off.

Before you restrict a sales representative to a portfolio, which 3.5 introduces, update AdminOrderCreation (3.1.6), CreditNote (5.1.2), EasyCustomerManager (3.0.2), EasyOrderManager (3.1.1), PayzenEmbedded (3.9.2) and ProductQuestion (1.3.1). An older version of one of them still shows every customer.

## Scheduled tasks

A worker on `scheduler_thelia` needs nothing. A crontab adds these lines, and a shop never uses both ways at once:

```text
20 * * * * php /path/to/shop/Thelia order:unpaid-followup
45 3 * * * php /path/to/shop/Thelia order-return:expire-unanswered
10 * * * * php /path/to/shop/Thelia order-approval:process
50 3 * * * php /path/to/shop/Thelia quote:expire
```

The first two do nothing until you save a schedule or a delay in their settings. Run the command with `--dry-run` as soon as you have saved it, before its next run, because old unpaid orders and unanswered returns are due at once. Exclude the payment modules paid days later, such as bank transfer, before you set the schedule: see [Unpaid order follow-up](../features/unpaid-order-followup.md).

## What to check in your shop

### Prices and taxes

- **Rounding.** An updated shop keeps its rounding mode. With the historical mode, a product shown at 9.99 in the cart can be ordered at 10.00. To round like a new shop, run `php Thelia thelia:order:rounding-mode rounding-of-sums`. The orders already placed keep their total.
- **Several currencies.** The amount of a coupon, the price of a gift wrapping and a fixed tax are now converted at the rate of the currency of the cart. Check that you typed them in the default currency. If you choose another default currency later, correct them by hand, because only the product prices that followed the rate are rewritten.
- **Taxes by state.** Orders, postage and listings are now taxed at the rate of the state of the address, as the cart already was. If you have tax rules by state, check their rates.
- **Postage without VAT.** The postage of a delivery module stays untaxed until a tax rule applies to it. **Configuration > Taxes** names the modules concerned, so select a rule there if your postage is taxed.
- **Articles on sale at 0.** The update leaves an article on sale with a promo price of 0 as it is, because a sale at 100% off looks the same. List them with the query of [`UPGRADE-3.5.md`](https://github.com/thelia/thelia/blob/3.5.0/UPGRADE-3.5.md) and correct the ones you did not mean.

### Accounting

- **Payment journal.** The update writes the capture of each order paid before the journal existed, and a refund for each return already settled. An order shipped on account and still unpaid gets a capture too, so check that the money came in before you refund it.
- **Credit notes issued before the update.** On a discounted order, a credit note issued before CreditNote 5.1.1 keeps its amounts when printed again, and its VAT differs from the one of the sales journal. Check with your accountant.
- **Sales journal.** Give each tax rate of the shop its account, because the journal now refuses a line whose rate has none. A new export of a period can also differ from the one you already sent to your accountant, on credit notes with untaxed fees or a fixed tax.

### Storefront

- **Passwords.** A new customer password needs 12 characters, a lowercase letter, an uppercase letter, a digit and a special character. Existing passwords still sign in. A shop that already set `password.length` keeps its minimum length. Correct the help text of a child theme that states the old rule.
- **Product page.** Flexy no longer promises free delivery, shipping within 24 hours or 30-day returns. It shows the delivery and payment methods of the shop and its return delay. A child theme that overrides the page keeps its own text, so check what it promises.
- **Loops of the current customer.** The `customer`, `address` and `order` loops return no row when nobody is signed in and the template does not say whose rows it wants. Check your own e-mail, PDF and back-office templates, which have no signed-in customer. The [breaking changes](./breaking-changes.md#behaviors-a-module-may-rely-on) give the arguments to pass.
- **Search log.** The searches of the shop are kept for 90 days, without the customer. Set `search_log_enabled` to 0 to turn the log off.

## API clients

What a client has to send or hold:

- `/api/admin/news_letters` asks for `admin.newsletter` instead of `admin.customer`.
- `purchasePrice` needs the right `admin.purchase-price`, otherwise the request answers 403.
- A client that creates customers sends passwords that meet the new rule.
- A client that took the discount off a partial credit note itself stops doing so, because CreditNote 5.1.1 does it.
- A quantity with decimals is refused for an article sold by the piece.
- A refresh token issued before 3.4.7 is refused, so the client that holds one signs in once more.

What answers another status:

- An image or a document set as not visible answers 404 on `/api/front`, and the lists leave it out. If your application shows one, make it visible or read it through the admin API from your server. The copies of hidden documents leave the public cache, so a page or an e-mail that links to one stops working. See [Hidden images and documents](../front-office/product-media.md#hidden-images-and-documents).
- An offline product, category or brand answers 404 on `/api/front`, and the lists leave it out. If your application lists the products of an offline category, put this category online or read it through the admin API from your server. If it shows past orders, take the title and the price from the order line.
- Another customer's order or address answers 404 instead of 403 on `/api/front/account/orders/{id}` and `/api/front/account/addresses/{id}`. Deleting the default address answers 409.
- A status change refused for lack of stock answers 409 instead of 500 on `PATCH /api/admin/orders/{id}`.
- `POST /api/admin/order_statutes` ignores `protectedStatus`. It answers 422 to an unknown `equivalentCode`, and to an empty or used code.
- `/api/admin/price_list_items` answers 422 to a price or a discount that is not a number.

## Import and export files

The product price imports refuse an unknown currency, and a `promo` value other than `0`, `1`, `true` or `false`. The price exports have a new last column, `exchange_rate`. Check the tools that read these files by column position.
