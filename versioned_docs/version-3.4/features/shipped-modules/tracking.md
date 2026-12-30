---
title: Tracking
sidebar_position: 4
---

# Tracking

The GoogleTagManager module loads a Google Tag Manager container on the shop and sends the
e-commerce events of the visit to it. Analytics, advertising and other tags are then configured in
Google Tag Manager, not in the shop.

| Module | Default state | Needs |
| --- | --- | --- |
| GoogleTagManager | Inactive | A Google Tag Manager container ID |

## Set it up

1. Create a container in Google Tag Manager and note its ID (it starts with `GTM-`).
2. Activate the GoogleTagManager module.
3. Open `/admin/module/GoogleTagManager` and enter the container ID. Only letters, digits and dashes
   are accepted.

## What is sent

With an ID, every page loads the Google Tag Manager script in its `<head>`, and its `<noscript>`
fallback in the `<body>`. The module pushes these events to the `dataLayer`:

| Event | When |
| --- | --- |
| `thelia_page_view` | Every page, with the page type and the logged-in customer |
| `view_item_list` | A category, brand or search page is displayed |
| `select_item` | A product link of a listing is clicked |
| `view_item` | A product page is displayed |
| `add_to_cart`, `remove_from_cart` | A product is added to or removed from the cart |
| `view_cart` | The cart is displayed |
| `begin_checkout` | The delivery step is displayed |
| `add_shipping_info` | The invoicing step is displayed |
| `add_payment_info` | The payment step is displayed |
| `purchase` | The order confirmation page is displayed, once per order |
| `thelia_auth_success` | The page that follows a login or a registration |

When the ConsentManager module is active, the container script loads only once the visitor accepts
its category, `analytics` by default, and the `<noscript>` fallback is not rendered.

Collecting audience data may require the visitor's consent depending on your jurisdiction. Handle
consent in your Google Tag Manager configuration or with a consent management tool.

## Without an ID

Nothing is injected in the pages. The module can stay active.

## Content Security Policy

Thelia sets no `Content-Security-Policy` header by default (see
[Default Response Headers](../../security/http-headers.md)). If you add one, it must allow scripts
from `https://www.googletagmanager.com` and inline scripts, or the container will not load.

Module: [thelia-modules/GoogleTagManager](https://github.com/thelia-modules/GoogleTagManager)
