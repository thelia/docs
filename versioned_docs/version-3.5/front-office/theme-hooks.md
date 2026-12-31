---
title: Theme Hooks
sidebar_position: 7
---

# Theme Hooks

Theme hooks are the extension points a Twig theme exposes so that modules can inject HTML at fixed places, without the theme knowing anything about the modules.

The theme declares a point with the `theme_hook()` Twig function. A module answers it by implementing `Thelia\Core\Hook\Theme\ThemeHookInterface`. Nothing else is wired. The interface is autoconfigured through the `thelia.theme_hook` tag, so implementing it in an autowired module is enough.

## How it works

```
Theme template                 Module
──────────────                 ──────
theme_hook('home.top')  ──►  ThemeHookInterface::supports('home.top') ? 
                             ThemeHookInterface::render('home.top', {})  ──►  HTML
```

At render time the `theme_hook()` function collects every service tagged `thelia.theme_hook`, keeps those whose `supports()` returns `true`, calls `render()` on each, and concatenates the results in tag-priority order.

## Difference with the legacy hook system

Thelia also ships an older hook system based on `BaseHook`, `HookRenderEvent` and the `hook()` Twig function. That system stores hook points and module positions in the database, and the ordering is managed from the back office.

Theme hooks are pure code, with no database rows and no administration screen. A module simply implements an interface, and ordering is controlled by the tag priority. The two systems are independent, so use them side by side as needed.

## Declaring a point in a theme

Call `theme_hook()` wherever a module should be able to inject content. Pass a name and, optionally, a map of parameters that modules receive in `render()`:

```twig
{# Static point #}
{{ theme_hook('home.top') }}

{# Point with parameters passed to the modules #}
{{ theme_hook('product.details.bottom', {product: product}) }}
```

The name follows a `page.zone.position` convention, kebab-case per segment (`layout.header.bottom`, `product.details.bottom`, ...).

## Answering a point in a module

Implement `ThemeHookInterface`. `supports()` selects the point, `render()` returns the HTML fragment. Dependencies come through the constructor.

```php
<?php

declare(strict_types=1);

namespace Acme\Hook\Theme;

use Thelia\Core\Hook\Theme\ThemeHookInterface;
use Twig\Environment;

final readonly class PromoBannerThemeHook implements ThemeHookInterface
{
    public function __construct(
        private Environment $twig,
    ) {
    }

    public function supports(string $hookName): bool
    {
        return 'home.top' === $hookName;
    }

    public function render(string $hookName, array $parameters): string
    {
        return $this->twig->render('@AcmeModule/theme-hook/promo_banner.html.twig');
    }
}
```

The `@AcmeModule` Twig namespace maps to the module's `templates/` directory, so the template above lives at `templates/theme-hook/promo_banner.html.twig`.

Return an empty string when the module has nothing to show. That keeps the point clean when the module is installed but not configured:

```php
public function render(string $hookName, array $parameters): string
{
    if ([] === $this->banners) {
        return '';
    }

    return $this->twig->render('@AcmeModule/theme-hook/promo_banner.html.twig');
}
```

### Controlling the order

When several modules answer the same point, use the tag priority. A higher priority renders first:

```php
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('thelia.theme_hook', ['priority' => 100])]
final readonly class PromoBannerThemeHook implements ThemeHookInterface
{
    // ...
}
```

### Reusing an existing component

The point does not have to build markup from scratch. If the module already exposes a Twig component, the theme-hook template can simply render it, which keeps the data and rendering logic in one place. The `HeaderHighlights` module does exactly this on `layout.header.bottom`:

```twig
{# templates/theme-hook/header_highlights.html.twig #}
{{ component('HeaderHighlights') }}
```

## Points declared by the Flexy theme

The default Flexy theme declares the following points. Names use the `page.zone.position` convention.

| Point | Location |
|-------|----------|
| `layout.head.top` | Start of `<head>`, after the charset, the viewport and the fonts |
| `layout.head.bottom` | End of `<head>` |
| `layout.body.top` | Start of `<body>` |
| `layout.header.bottom` | Below the header |
| `layout.footer.top` | Above the footer |
| `layout.body.bottom` | End of `<body>` |
| `home.top` | Top of the homepage |
| `home.bottom` | Bottom of the homepage |
| `product.top` | Top of the product page |
| `product.details.bottom` | Below the product details |
| `product.bottom` | Bottom of the product page |
| `category.top` | Top of the category page |
| `category.bottom` | Bottom of the category page |
| `cart.top` | Top of the cart page |
| `cart.bottom` | Bottom of the cart page |
| `checkout.top` | Top of the checkout page |
| `checkout.bottom` | Bottom of the checkout page |
| `account.top` | Top of the customer account page |
| `account.bottom` | Bottom of the customer account page |
| `account-order.top` | Top of an order in the account |
| `account-order.item.top` | Above an order line |
| `account-order.item.bottom` | Below an order line |
| `account-order.bottom` | Bottom of an order in the account |
| `order-placed.top` | Top of the order confirmation page |
| `order-placed.bottom` | Bottom of the order confirmation page |

Flexy 1.2 adds these points:

| Point | Location | Parameters |
|-------|----------|------------|
| `layout.head.<view>` | End of `<head>`, on one view only, such as `layout.head.index`, `layout.head.product` or `layout.head.checkout-cart` | `breadcrumb` |
| `login.form.top` | Above the login form, below its heading (a social login button, for instance) | none |
| `login.form.bottom` | Below the login form | none |
| `product.pse.alerts` | Below the add-to-cart form of the product page, for an alert a shopper leaves on the selected variant (back in stock, price drop) | `pseId`, `outOfStock`, `taxedPrice` |
| `sitemap.urls` | Inside the `<urlset>` of each sitemap section. The answer is `<url>` entries | `context` (`categories`, `products` or `content`), `lang` (empty) |

`layout.head.<view>` is named after the `_view` attribute of the request: the view the core routes to, or the template name for the pages Flexy renders itself. Use it for an asset that only one page needs. `product.pse.alerts` is not rendered when the product has no available variant.

Flexy 1.3 adds this point:

| Point | Location | Parameters |
|-------|----------|------------|
| `order-placed.additional-payment-info` | On the order confirmation page, for what the buyer still has to do to pay (the payee and address of a cheque, the bank account of a transfer) | `order` (the placed `Thelia\Model\Order`) |

The theme also declares these points:

| Point | Location | Parameters |
|-------|----------|------------|
| `layout.header.actions` | In the header navigation | none |
| `layout.footer.links` | End of the footer link list, of the shop and of the checkout. The answer is `<li>` items | none |
| `product.content` | In the body of the product page | `product` |
| `product-card.bottom` | At the bottom of a product card | `productId` |
| `brand.top`, `brand.bottom` | Top and bottom of a brand page | `brand` |
| `register.form.top`, `register.form.bottom` | Above and below the registration form | none |
| `cart.item.bottom` | Under a cart line | `cartItem` |
| `checkout-identify.form.bottom` | Below the identification form of the checkout | `next_step_url` |
| `checkout.express-payment` | Express payment buttons, on the payment step and the one-page checkout | none |
| `checkout.payment.extra` | Under the chosen payment method | `module`, `code`, `optionChoices` |
| `checkout.payment.parts` | On the payment step, in the line of each means that pays a part of the order (gift card, credit note) | `module`, `amount` |
| `checkout.summary.bottom` | Bottom of the checkout summary | `summary` |
| `account-order.shipment.top`, `account-order.shipment.bottom` | Around a shipment of an order | `order`, `shipment` |
| `account-order-return.top`, `account-order-return.bottom` | Return request page of an order | `order` |
| `account-returns.top`, `account-returns.bottom` | List of returns in the account | `orderReturns` |
| `account-return.top`, `account-return.bottom` | A return in the account | `orderReturn` |
| `account-quotes.top`, `account-quotes.bottom` | List of quotes in the account | `quotes` |
| `account-quote.top`, `account-quote.bottom` | A quote in the account | `quote` |
| `account-quote.actions` | Actions of a quote | `quote`, `revision` |
| `account-quote-request.top`, `account-quote-request.bottom` | Quote request page | none |

`checkout.payment.extra` is rendered inside a LiveComponent, where a `<script>` does not run again on a re-render. Load the script from `layout.head.<view>` instead.

Most page-level points pass what the page shows, such as `product`, `category`, `customer` or `order`, available in `render()` through the `$parameters` argument.

## SEO and analytics

The layout points are designed with tracking and SEO modules in mind:

- `layout.head.top`: the `<title>`, the meta description, the canonical link, hreflang tags and JSON-LD structured data
- `layout.head.bottom`: analytics loader scripts (Google Tag Manager, Matomo, ...)
- `layout.body.top`: the `noscript` counterpart a tag manager requires right after the opening `body` tag
- `layout.body.bottom`: deferred scripts

A single handler can answer several points:

```php
final readonly class TagManagerThemeHook implements ThemeHookInterface
{
    public function supports(string $hookName): bool
    {
        return \in_array($hookName, ['layout.head.bottom', 'layout.body.top'], true);
    }

    public function render(string $hookName, array $parameters): string
    {
        return match ($hookName) {
            'layout.head.bottom' => $this->twig->render('@AcmeTagManagerModule/theme-hook/script.html.twig'),
            'layout.body.top' => $this->twig->render('@AcmeTagManagerModule/theme-hook/noscript.html.twig'),
        };
    }
}
```

Flexy renders its SEO tags through the head points and emits none of them itself. It passes
`breadcrumb`, and the `title`, `description`, `og_type`, `og_title` and `og_description` blocks the current page defined, so a
handler can honour a page-level value and compute the rest. The SEOne module does exactly that. The
remaining layout points pass no parameters. A handler that needs to know which page is being
rendered injects Symfony's `RequestStack` and reads the current request itself.
