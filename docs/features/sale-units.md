---
title: Points of sale
sidebar_position: 17
---

# Points of sale

Added in Thelia 3.3.

One shop and one database can sell from several places, such as a storefront on its own domain, a pick-up store or an outlet that an API client names. Thelia calls each of them a sale unit. The catalog is shared, so products, categories, attributes and brands are the same everywhere. A sale unit can then have its own prices, stock, promotions and settings, and every order remembers the unit it was placed on.

The feature stays off as long as no sale unit is active. A shop with a single point of sale behaves as before.

Units are managed in the back office under **Configuration > Sale units**, with the `admin.sale-unit` right, or through `/api/admin/sale_units`. The front API lists the active ones on `/api/front/sale_units`, which is enough to build a store picker.

## What falls back to the national shop

What a sale unit owns is an override, with the national value underneath.

| What the unit leaves empty | What applies |
| --- | --- |
| Price of a combination | The national price and the national price rules |
| Stock of a combination | The national stock |
| Code of a promotion | The national promotion of that code |
| Store or module setting | The national setting |

An order placed on no unit is a national order.

## Which unit the shop applies

On each front request, resolvers run by descending priority and the first answer wins.

| Priority | Resolver | What it reads |
| --- | --- | --- |
| 128 | Domain | The request host, compared with the URL of the unit, a bare host such as `lyon.example.com` |
| 64 | Session | The unit kept from a previous request |
| 32 | API header | The `X-Sale-Unit` header, which holds the code of the unit |

The domain comes before the session, so a visitor who moves to another domain is not served the previous shop. An inactive unit is never served. The back office is not affected, whatever domain it is reached on.

The domain resolver trusts the host the client sends. A shop with several domains has to declare them in `framework.trusted_hosts` and list only its own proxies in `framework.trusted_proxies`, otherwise a visitor can pick a unit, and its prices, by forging the header.

## Prices and stock

A unit price replaces the national price of a combination, and neither a catalog price rule nor a reserved sale applies on top of it. The discounts of the customer and of their group still do. The unit can also have a promotional price, which applies only while the combination is on promotion in the catalog. See [How the price is decided](./customer-groups.md#how-the-price-is-decided) for its place among the other prices.

A unit that keeps its own stock of a combination sells from it. The checkout decrements that stock, and cancellations and returns give it back to the same unit. Since Thelia 3.5, it also has its own [low stock threshold](./stock.md). A physical store should have a stock line for everything it sells, because a combination without one is sold from the national stock.

Both are entered on the product page, in the **Sale units** tab next to the other prices of the combinations. The admin API has `/api/admin/sale_unit_product_prices` and `/api/admin/sale_unit_product_sale_elements`.

## Cart, promotions and orders

A cart remembers the unit it was priced for. When the visitor changes unit, the cart is checked again before anything reads it. Lines the unit cannot sell are removed, quantities are reduced to its stock and prices are recalculated. The lines that come from a quote are left as agreed.

The core leaves a summary in the session flash bag under `thelia.cart.sale_unit_switch`. Flexy shows it on the next page since Thelia 3.5. Another theme has to read it, as below.

```twig
{% for switch in app.session.flashBag.get('thelia.cart.sale_unit_switch') %}
    {% for line in switch.removed %}{{ line.ref }} is no longer available here.{% endfor %}
    {% for line in switch.reduced %}{{ line.ref }}: {{ line.quantity }} left.{% endfor %}
    {% for line in switch.repriced %}{{ line.ref }} now costs {{ line.price }} excluding tax.{% endfor %}
    {% for code in switch.removed_coupons %}The code {{ code }} is not valid here.{% endfor %}
{% endfor %}
```

Since Thelia 3.5, a promotion can belong to a unit, and two units can use the same code for two different promotions. The back office cannot set the unit of a promotion yet, so set it in code with `CouponCreateOrUpdateEvent::setSaleUnitId()`. See [Promotions](./promotions.md#amounts-sale-units-and-quotes).

The server writes the unit on the order at checkout and ignores whatever the client sends.

## Settings of a unit

A unit can have its own store name, e-mails, address and legal identity, the values listed in `ConfigQuery::SALE_UNIT_SCOPED_NAMES`. The country and the VAT exemption of the store stay national, because taxes and prices depend on them. E-mails and PDF documents about an order use the settings of its unit, even when they are sent from a command.

Module settings work the same way, and `getConfigValue()` already answers for the current unit. A payment module that handles a notification from its provider has no visitor to resolve, so it reads the keys of the order's unit.

```php
$secretKey = MyPayment::getConfigValueForSaleUnit($order->getSaleUnitId(), 'secret_key');
```

There is no back-office screen for these values. Write them through `/api/admin/sale_unit_configs` and `/api/admin/sale_unit_module_configs`, or with `SaleUnitConfigService`.

## Administrators

An administrator can be restricted to some units, with checkboxes on the administrator form. A restricted administrator sees the orders, carts and unit prices of those units, and not the national orders. Superadministrators are never restricted.

The restriction also narrows the [exports](../modules/exports-and-imports.md) that support it. Imports are refused to a restricted administrator, because a file can write national prices and stock.

In your own screens or API code, use `Thelia\Domain\SaleUnit\Access\AdminSaleUnitScope`.

```php
// null when the administrator is not restricted
$saleUnitIds = $adminSaleUnitScope->allowedSaleUnitIds();

$adminSaleUnitScope->restrictQuery($orderQuery, OrderTableMap::COL_SALE_UNIT_ID);
```

## Plug in a module

`Thelia\Domain\SaleUnit\SaleUnitContext` holds the unit of the request. Use `getSaleUnit()` when a national answer is acceptable and `requireSaleUnit()` when you must not guess.

A store picker only has to call `setSaleUnitId()` on the Thelia session. To choose the unit another way, add a resolver. It is registered by autoconfiguration.

```php
<?php

declare(strict_types=1);

namespace MyShop\SaleUnit;

use Symfony\Component\DependencyInjection\Attribute\AsTaggedItem;
use Symfony\Component\HttpFoundation\Request;
use Thelia\Domain\SaleUnit\Resolver\SaleUnitResolverInterface;
use Thelia\Model\SaleUnit;
use Thelia\Model\SaleUnitQuery;

#[AsTaggedItem(priority: 96)]
final readonly class CookieSaleUnitResolver implements SaleUnitResolverInterface
{
    public function resolve(Request $request): ?SaleUnit
    {
        $code = $request->cookies->get('store');

        if (!\is_string($code) || '' === $code) {
            return null;
        }

        return SaleUnitQuery::create()->filterByActive(true)->filterByCode($code)->findOne();
    }
}
```

A resolver must only return active units.

| Event in `TheliaEvents` | When |
| --- | --- |
| `CART_SALE_UNIT_SWITCHED` | A cart was checked against a new unit. The event lists what changed. |
| `SALE_UNIT_STOCK_CHANGED` | The stock of a unit changed. Added in Thelia 3.5. |
| `ADMINISTRATOR_UPDATE_SALE_UNITS` | Dispatch it to replace the units of an administrator. |

`PRODUCT_SALE_ELEMENTS_LOW_STOCK_REACHED` is also dispatched for the stock of a unit, with `getSaleUnitId()` set. A listener that restocks the national stock has to skip those.

## Current limits

- Products are visible in every unit.
- The `product` loop and the `quantity` ordering of the `product_sale_elements` loop read the national stock.
- A [bundle](./product-bundles.md) priced by its components takes their national price.
