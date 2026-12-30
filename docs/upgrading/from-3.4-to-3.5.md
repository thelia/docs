---
title: Updating from 3.4 to 3.5
sidebar_position: 2.5
---

# Updating from 3.4 to 3.5

This page lists what is specific to the move from 3.4 to 3.5. The procedure itself (backup, Composer, database script, cache, assets, modules) is on [Update](./update.md). If you start from 3.3, apply [Updating from 3.3 to 3.4](./from-3.3-to-3.4.md) first.

## Before the update

- Generate an encryption key with `openssl rand -base64 32` and declare it as `THELIA_ENCRYPTION_KEY`. After the update, run `php Thelia thelia:secrets:encrypt` once.
- Update the four themes with the core, in the same `composer update`. The back-office theme moves to 2.0: the product sheet of the 1.4 theme fails on a 3.5 core.
- A project created before 3.5 sets `templating: false` under `liip_imagine` in `config/packages/liip_imagine.yaml`.
- Empty `var/propel` and the cache if the shop already ran a development version of 3.5, after running `setup/update/sql/3.5.0.sql` again. An instance whose `trade_terms` table lacks the `restricts_payment_modules` column is reinstalled.

## After the update script

Run `php Thelia module:refresh`. Without it, a screen of a module that gained a column can answer 500.

## What to check in your shop

- **Rounding.** An updated shop keeps its rounding mode and the update warns you: with the historical mode, a product shown at 9.99 in the cart can be ordered at 10.00. `php Thelia thelia:order:rounding-mode rounding-of-sums` rounds like a new shop.
- **Several currencies.** The amount of a coupon, the price of a gift wrapping and a fixed tax are now converted at the rate of the currency of the cart.
- **Taxes by state.** Orders, postage and listings are taxed at the rate of the state of the address.
- **Articles on sale at 0.** The update fixes the articles that are not on sale. Those on sale with a promo price of 0 are left as they are, because a sale at 100% off looks the same. `UPGRADE-3.5.md` gives the query that lists them.
- **Credit notes issued before the update.** On a discounted order, a credit note issued before CreditNote 5.1.1 keeps its amounts when printed again, and its VAT differs from the one of the sales journal. Check with your accountant.
- **Sales journal.** A new export of a period can differ from the one you already sent to your accountant, on credit notes with untaxed fees or a fixed tax.
- **Passwords.** A new customer password needs 12 characters, a lowercase letter, an uppercase letter, a digit and a special character. Existing passwords still sign in.
- **Search log.** The searches of the shop are kept for 90 days, without the customer. Set `search_log_enabled` to 0 to turn the log off.
- **Return requests.** 3.5 can expire the requests nobody answered. An updated shop keeps them open, and you set a delay in the return settings screen if you want them to expire.
- **E-mails.** With `MAILER_DSN=null://null`, the test sends of the back office are now refused.

## New rights

The update copies the right on the products to `admin.supplier`, `admin.supplier-order` and `admin.purchase-price`, so profiles that manage the catalog see purchase prices and margins. `admin.search.log` is given in read-only. The other new rights are granted to no profile: `admin.company`, `admin.quote`, `admin.customer.credit`, `admin.order.payment-refund`, `admin.customer.impersonation`, `admin.customer.impersonation.log`, `admin.newsletter` and `admin.configuration.state`.

The right on the return reasons also opens the return settings screen.

## Scheduled tasks

A worker on `scheduler_thelia` needs nothing. A crontab adds:

```text
20 * * * * php /path/to/shop/Thelia order:unpaid-followup
45 3 * * * php /path/to/shop/Thelia order-return:expire-unanswered
10 * * * * php /path/to/shop/Thelia order-approval:process
50 3 * * * php /path/to/shop/Thelia quote:expire
```

The first two do nothing until you save a schedule or a delay in their settings. Run them with `--dry-run` right after, because old unpaid orders and unanswered returns are due at once.

## Payment modules

Update Cheque, WireTransfer, StripePayment, PayPal and PayzenEmbedded with the core. With Stripe Checkout, add the webhook events `checkout.session.async_payment_succeeded` and `checkout.session.async_payment_failed`, without which a bank debit order stays unpaid.

## For module and theme developers

See [Breaking changes](./breaking-changes.md).
