---
title: Hooks
sidebar_position: 2
toc_max_heading_level: 4
---

# Hooks

Hooks are extension points in templates. Modules use them to inject markup and add features to a page without editing the template itself.

A template declares a hook by its name. When the page is rendered, that name is turned into an event and dispatched. Modules that listen to the event generate content and add it to the event. The collected content is then injected in place of the hook.

```twig
{# templates/backOffice/default-twig/catalog/product/edit.html.twig #}
{% for block in hook_block('product.tab', { product: product.id }) %}
    <li><a href="#{{ block.id }}">{{ block.title }}</a></li>
{% endfor %}
```

:::info Hooks are the back-office extension mechanism
In Thelia 3, hooks remain the way modules extend the back-office UI. The back-office is now the `default-twig` bundle, so hook content is consumed through Twig functions such as `hook()` and `hook_block()`, not the Smarty `{hook}` tag.

For the front-office (Flexy theme), use [theme hooks](../front-office/theme-hooks.md) and [LiveComponents](../front-office/live-components.md), or override Twig templates directly.
:::

## Consuming hooks in Twig

The back-office exposes two kinds of functions. Single hooks return a concatenated string, and block hooks return iterable fragments.

### Single hooks (concatenated string)

The `hook()` function dispatches a `HookRenderEvent`. Each listener appends a fragment of HTML, and the function returns the concatenation.

```twig
<section id="product-details">
    {{ hook('product.details-top', { product: product.id }) }}
</section>
```

`hook()` is provided by the `TwigEngine` module
(`TwigEngine\Extension\HookExtension`) and is output-safe (`is_safe: html`).

The `default-twig` bundle adds a tolerant variant, `safe_hook()`
(`BackOfficeDefaultTwigBundle\Twig\HookExtension`). It runs each listener on its own and
catches its exceptions: a failing module loses its own fragment, the other modules on the same
hook still render, and the error is logged (as a warning, or as an error in debug mode).

```twig
{{ safe_hook('main.head-css') }}
```

### Block hooks (iterable fragments)

A block hook dispatches a `HookRenderBlockEvent`. Each listener adds an associative array, and the function returns an iterable of fragments you loop over to keep full control of the markup.

```twig
{# from BackOfficeDefaultTwigBundle\Twig\HookExtension #}
{% if has_hook('product.tab') %}
  <ul>
    {% for block in hook_block('product.tab', { product: product.id }) %}
      <li><a href="#{{ block.id }}">{{ block.title }}</a></li>
    {% endfor %}
  </ul>
{% endif %}
```

- `hook_block(name, params)` returns a `Thelia\Core\Hook\FragmentBag` (iterable). Each fragment exposes its keys as Twig properties (`block.title`, `block.content`, `block.href`, and so on).
- `has_hook(name, params)` returns `true` when at least one listener is registered on the hook. The listener is not run, so it may still add nothing.

:::tip Render `block.content` as raw HTML
Fragment values produced by listeners are already HTML. Output them with `|raw`:

```twig
{% for block in hook_block('home.block', { foo: bar }) %}
    <h2>{{ block.title }}</h2>
    {{ block.content|raw }}
{% endfor %}
```
:::

### PDF hooks

The PDF template family has its own functions, dispatching with the `PDF` template type:

- `pdf_hook(name, params)`, a single hook, returns an output-safe string.
- `pdf_hook_block(name, params)`, a block hook, returns a `FragmentBag`.
- `has_pdf_hook(name, params)` returns `true` when a listener is registered.

`hook_cards()` renders the fragments of each module in a card titled with the module code. It takes one hook name or a list of names.

The functions `hook_block`, `has_hook`, `safe_hook`, `hook_cards`, `pdf_hook`, `pdf_hook_block`, and `has_pdf_hook` are registered in `BackOfficeDefaultTwigBundle\Twig\HookExtension::getFunctions()`, while `hook()` comes from the `TwigEngine` module.

The picking slip of Thelia 3.5 calls three hooks: `preparation.css`, `preparation.after-information` with the `order` id, and `preparation.product-location` with the `order_product` and `order` ids, through which a module prints where a line is stored.

## Declaring a hook listener

A listener generates the content injected into a hook. You can declare one in two ways.

### Core listener (`BaseHook` + `getSubscribedHooks()`)

This is the portable, framework-level mechanism. Extend `Thelia\Core\Hook\BaseHook` and implement `getSubscribedHooks()` to declare which hooks the class listens to, mapping each hook name to one or more `[type, method]` entries.

```php
<?php
// local/modules/HookNavigation/src/Hook/FrontHook.php

namespace HookNavigation\Hook;

use Thelia\Core\Event\Hook\HookRenderEvent;
use Thelia\Core\Hook\BaseHook;

class FrontHook extends BaseHook
{
    public function onMainFooterBottom(HookRenderEvent $event): void
    {
        $content = $this->render('my-main-footer-bottom.html');
        $event->add($content);
    }

    public static function getSubscribedHooks(): array
    {
        return [
            'main.footer-bottom' => [
                [
                    'type' => 'front',
                    'method' => 'onMainFooterBottom',
                ],
            ],
        ];
    }
}
```

For a block hook, the listener receives a `Thelia\Core\Event\Hook\HookRenderBlockEvent` and adds an associative array per fragment:

```php
<?php
// local/modules/HookNavigation/src/Hook/FrontHook.php

namespace HookNavigation\Hook;

use Thelia\Core\Event\Hook\HookRenderBlockEvent;
use Thelia\Core\Hook\BaseHook;

class FrontHook extends BaseHook
{
    public function onMainFooterBody(HookRenderBlockEvent $event): void
    {
        $event->add([
            'id' => 'article-footer-body',
            'class' => 'article-links',
            'title' => $this->trans('Latest articles', [], HookNavigation::MESSAGE_DOMAIN),
            'content' => $this->render('article-links.html'),
        ]);
    }

    public static function getSubscribedHooks(): array
    {
        return [
            'main.footer-body' => [
                [
                    'type' => 'front',
                    'method' => 'onMainFooterBody',
                ],
            ],
        ];
    }
}
```

`BaseHook` provides helpers to read the current context (`getCustomer()`, `getCart()`, `getOrder()`, `getCurrency()`, `getLang()`), render a template (`render()`), translate (`trans()`), and inject assets (`addCSS()`, `addJS()`). When the template or the file is not found, the hook prints nothing and an error is written in the log. In debug mode, the message is shown in the page.

:::note Hook services are auto-discovered
A `BaseHook` subclass is wired automatically, with no XML and no manual service tag. Declaring `getSubscribedHooks()` is enough for the listener methods to be registered against the matching hook events.
:::

### Bundle listener (`#[AsHook]` attribute)

The `default-twig` bundle ships a lighter, attribute-based declaration. Annotate any method with `BackOfficeDefaultTwigBundle\Hook\Attribute\AsHook`. The bundle autoconfigures the service and tags the method as a hook listener.

```php
<?php
// local/modules/MyModule/src/Hook/HomeBlockHook.php

namespace MyModule\Hook;

use BackOfficeDefaultTwigBundle\Hook\Attribute\AsHook;
use Thelia\Core\Event\Hook\HookRenderBlockEvent;
use Thelia\Core\Hook\BaseHook;

final class HomeBlockHook extends BaseHook
{
    #[AsHook(event: 'home.block', type: 'back')]
    public function onHomeBlock(HookRenderBlockEvent $event): void
    {
        $event->add([
            'id' => 'my-kpi',
            'title' => 'Sales today',
            'content' => '<p>...</p>',
        ]);
    }
}
```

The class has to extend `BaseHook`. Otherwise the container does not compile, with the message `Hook class "…" must extends class "Thelia\Core\Hook\BaseHook".`

The `AsHook` constructor signature is:

```php
public function __construct(
    public string $event,         // hook name, e.g. 'home.block'
    public string $type = 'back', // defaults to 'back'
    public ?int $priority = null,
) {}
```

`AsHook` is `IS_REPEATABLE`, so a method may listen to several hooks. The bundle registers the attribute for autoconfiguration in `BackOfficeDefaultTwigBundle::build()`: every annotated method is tagged `hook.event_listener` with its `event`, `type`, `method`, and optional `priority`. The core does not read `priority`: listeners follow the position of the module on the hook, set in the back office.

:::caution `#[AsHook]` is back-office only
The attribute lives in the `default-twig` bundle and is autoconfigured only when that bundle is registered. For listeners that must work regardless of the active template (front-office, e-mail, PDF, or another back-office theme), use the core `BaseHook` mechanism above.
:::

## Adding links to the back-office menu

From Thelia 3.5, the `default-twig` back-office side menu is organised by merchant task. A module adds its links by listening to the block hook of the section where they belong. Each fragment is an array with `id`, `class`, `url` and `title`.

| Menu section | Hook |
|---|---|
| Orders | `main.top-menu-order` |
| Customers | `main.top-menu-customer` |
| Catalog | `main.top-menu-catalog` |
| Prices and promotions (new in Thelia 3.5) | `main.top-menu-pricing` |
| Content and SEO | `main.top-menu-content` |
| Statistics | `main.top-menu-reports` |
| Tools | `main.top-menu-tools` |
| Modules | `main.top-menu-modules` |
| Module settings | `main.top-menu-configuration` |

* `main.top-menu-configuration` fragments are not listed in the side menu. From Thelia 3.5 they are rendered as cards in the "Module settings" group of the Configuration page.
* A section reads its fragments only for an administrator allowed to open it. Orders takes the right on orders or quotes, Customers on customers, Catalog on categories or products, Statistics on orders, Tools on tools and Modules on modules.
* `main.in-top-menu-items` adds a first-level entry (a link of its own, outside the sections above). It is rendered after the Content and SEO section.

### Choosing the section

Put a link where a merchant would look for it, according to what the page does for the store:

* a sales report goes in Statistics, a discount mechanism in Prices and promotions, a product or brand tool in Catalog, and so on;
* use `main.top-menu-tools` only for imports, exports and technical utilities;
* keep titles short, explicit and translated in your module domain.

### Example

```php
<?php
// local/modules/BestSellers/Hook/HookManager.php

namespace BestSellers\Hook;

use BestSellers\BestSellers;
use Thelia\Core\Event\Hook\HookRenderBlockEvent;
use Thelia\Core\Hook\BaseHook;
use Thelia\Tools\URL;

class HookManager extends BaseHook
{
    public static function getSubscribedHooks(): array
    {
        return [
            'main.top-menu-reports' => [
                ['type' => 'back', 'method' => 'onMainTopMenuReports'],
            ],
        ];
    }

    public function onMainTopMenuReports(HookRenderBlockEvent $event): void
    {
        $event->add([
            'id' => 'bestsellers_menu_tags',
            'class' => '',
            'url' => URL::getInstance()->absoluteUrl('/admin/best-sellers'),
            'title' => $this->trans('Best sellers', [], BestSellers::DOMAIN_NAME),
        ]);
    }
}
```

### Supporting Thelia 3.4 and 3.5 in the same module version

A link that moves to another section from Thelia 3.5 (for example from Tools to Content and SEO) must be declared on both hooks, with the version check inside the methods:

```php
public static function getSubscribedHooks(): array
{
    return [
        'main.top-menu-tools' => [
            ['type' => 'back', 'method' => 'onMainTopMenuTools'],
        ],
        'main.top-menu-content' => [
            ['type' => 'back', 'method' => 'onMainTopMenuContent'],
        ],
    ];
}

private static function hasContentMenu(): bool
{
    return version_compare(TheliaKernel::THELIA_VERSION, '3.5.0', '>=');
}

public function onMainTopMenuContent(HookRenderBlockEvent $event): void
{
    if (!self::hasContentMenu()) {
        return;
    }

    $event->add([/* the link */]);
}

public function onMainTopMenuTools(HookRenderBlockEvent $event): void
{
    if (self::hasContentMenu()) {
        return;
    }

    $event->add([/* the same link */]);
}
```

* Do not choose the hook in `getSubscribedHooks()` according to the version. The core keeps the hook registrations of a module across an upgrade as long as the method still exists. After an upgrade from 3.4 to 3.5, the link would show in both sections.
* On Thelia 3.4 and earlier (theme 1.4 and earlier), `main.top-menu-content` is rendered only when the Folders section is visible, hence the Tools fallback above.
* `main.top-menu-pricing` and the "Module settings" cards do not exist before Thelia 3.5. On 3.4 the core logs an alert ("Hook main.top-menu-pricing is unknown") when it registers a module that declares this hook. Declare it only in a module version that requires Thelia 3.5.

## Legacy hook aliasing

A few back-office hooks were renamed during the Smarty → Twig migration. To avoid breaking modules that listen on the old Smarty names, the Twig `HookExtension` replays each renamed hook under its legacy name on the same render event, via `BackOfficeDefaultTwigBundle\Service\Hook\LegacyHookAliases`.

A module listening on the old name keeps contributing, with no change required.

| Twig hook (new)              | Replayed legacy Smarty name(s) |
|------------------------------|--------------------------------|
| `attribute.update-form`      | `attribute-edit-form.bottom`   |
| `feature.update-form`        | `feature-edit-form.bottom`     |
| `administrator.edit-form`    | `administrator.update-form`    |
| `advanced-configuration.top` | `advanced-configuration`       |

:::caution Render arguments follow the new convention
Aliasing replays the hook *name*, not the old argument set. Render arguments follow the new (Twig) convention. A listener that reads a renamed argument must be adapted.
:::

## Hook emission contract

The `default-twig` back-office emits its hooks following fixed conventions, so a module can rely on a predictable set of extension points instead of memorising a per-screen inventory. Some of these hooks are called without being declared, and [a module cannot subscribe to those](#hooks-the-core-does-not-declare).

| Convention | Emitted from | Example |
|---|---|---|
| `<screen>.top` / `.bottom` | every screen | `attributes.top`, `product-edit.bottom` |
| `<entities>.table-header` / `.table-row` | the list data table (every list) | `attributes.table-row` |
| `<entity>.create-form` | create dialog (derived from `testid`) | `brand.create-form` |
| `<entity>.delete-form` | confirm dialog (derived from `testid`) | `brand.delete-form` |
| `<entity>.update-form` | edit screens | `feature.update-form` |
| `<entity>.tab` / `.tab-content` | tabbed edit screens | `product.tab` |

A listener only reaches a hook the `hook` table knows. A subscription to an unknown hook is dropped when the container is built, with the log message `Hook customer.tab is unknown.` Since Thelia 3.2.1 the core declares 105 back-office hooks that the `default-twig` templates call and that no earlier seed declared, `customer.tab`, `customer.tab-content` and `customer-edit.actions` among them. Thelia 3.5 adds 47 hooks: those of the background jobs, customer groups and sale units screens, `supplier.delete-form`, and those of the quote, supplier order, return and credit note PDF documents. A fresh install seeds them and the update adds them on an installed shop, so a module subscribes to them without creating them. A hook a module already created keeps its id and its titles.

### Hooks the core does not declare

The `default-twig` templates also call hooks that have no row in the `hook` table. They are called, but a module that subscribes to one of them is dropped as described above.

<details>
<summary>Back-office hooks called and not declared</summary>

* Delete dialogs: `ai-connection.delete-form`, `ai-model.delete-form`, `catalog-restriction.delete-form`, `company.delete-form`, `consent.delete-form`, `customer-group.delete-form`, `destination-restriction.delete-form`, `gift-wrapping.delete-form`, `order-return-reason.delete-form`, `order-status-action.delete-form`, `order-status.delete-form`, `price-list.delete-form`, `product-association-type.delete-form`, `sale-unit.delete-form`, `scheduled-report.delete-form`, `search-redirect.delete-form`, `search-synonym.delete-form`, `shipping-configuration-zip-code-rule.delete-form`, `trade-terms.delete-form`, `webhook.delete-form`
* Relation tables of the product sheet, except the accessories: `product.associations-table-header`, `product.associations-table-row`
* Tables, whose `.table-header` and `.table-row` hooks are not declared: `admin-logs-table`, `ai-connections`, `ai-models`, `ai-usages`, `catalog-restrictions`, `categories-defaulting`, `companies`, `conditions`, `content-additional-folders-table`, `customer-abandoned-carts`, `customer-addresses`, `customer-current-cart`, `customer-returns`, `customer-subscriptions`, `customer-titles`, `destination-restrictions`, `folder-children-table`, `impersonation-log`, `languages`, `newsletter`, `one-stop-shop`, `order-approvals`, `order-return-reasons`, `order-returns`, `order-status-actions`, `portfolio-assignments`, `preorders`, `price-lists`, `product-bundle-items`, `product-excluded-carrier`, `products-using`, `quotes`, `related-content`, `scheduled-reports`, `search-redirects`, `search-synonyms`, `search-terms`, `search-without-results`, `subcategories`, `subscription-installments`, `subscriptions`, `supplier-orders`, `suppliers`, `tags`, `tax-rules`, `taxes`, `trade-terms`, `webhook-deliveries`, `webhooks`

</details>

The default PDF and e-mail themes only call declared hooks. Flexy uses [theme hooks](../front-office/theme-hooks.md), which do not read the `hook` table.

To use one of these hooks, the module declares it in the `getHooks()` method of its main class. The row is created when the module is activated or updated:

```php
use Thelia\Core\Template\TemplateDefinition;

public function getHooks(): array
{
    return [
        [
            'type' => TemplateDefinition::BACK_OFFICE,
            'code' => 'price-lists.table-row',
            'title' => 'Price lists - table row',
            'active' => true,
        ],
    ];
}
```

Without `'active' => true`, the hook is created disabled. A block hook also needs `'block' => true`.

:::note A non-emitted hook is deprecated for the Twig back-office
The hooks consumed by bundled modules (CustomerFamily, SEOne, HookAdminHome, VirtualProductControl, TheliaBlocks) are all wired. A hook code that is not emitted is considered deprecated for the Twig back-office. The `<screen>.js` / `<entity>.edit-js` script hooks are emitted per screen as screens are migrated. Source: `templates/backOffice/default-twig/README.md`.
:::

<details>
<summary>Hook names called by the <code>default-twig</code> templates</summary>

The list leaves out the table and dialog hooks built from a list or a `testid`, which follow the conventions above.

**Catalog**

`brand-edit.bottom`, `brand-edit.top`, `brand.create-form`, `brand.delete-form`, `brand.edit-js`, `brand.js`, `brand.modification.form-right.bottom`, `brand.modification.form-right.top`, `brand.seo.update-form`, `brand.tab`, `brand.tab-content`, `brand.update-form`, `brands.bottom`, `brands.top`, `catalog.tree.bottom`, `catalog.tree.top`, `categories.bottom`, `categories.caption`, `categories.catalog-bottom`, `categories.header`, `categories.js`, `categories.row`, `categories.top`, `category-edit.bottom`, `category-edit.top`, `category.create-form`, `category.delete-form`, `category.edit-js`, `category.modification.form-right.bottom`, `category.modification.form-right.top`, `category.seo.update-form`, `category.tab`, `category.tab-content`, `category.update-form`, `product-edit.attributes-tab`, `product-edit.bottom`, `product-edit.related-tab`, `product-edit.top`, `product.after-combinations`, `product.attributes-table-header`, `product.attributes-table-row`, `product.before-combinations`, `product.categories-table-header`, `product.categories-table-row`, `product.clone-form`, `product.combination-delete-form`, `product.combinations-list-caption`, `product.combinations-row`, `product.combinations-tab.bottom`, `product.combinations-tab.top`, `product.combinations-table-header`, `product.combinations-table-row`, `product.contents-table-header`, `product.contents-table-row`, `product.create-form`, `product.delete-form`, `product.details-details-form`, `product.details-pricing-form`, `product.details-promotion-form`, `product.edit-js`, `product.features-table-header`, `product.features-table-row`, `product.modification.form-right.bottom`, `product.modification.form-right.top`, `product.modification.form_bottom`, `product.modification.form_top`, `product.seo.update-form`, `product.tab`, `product.tab-content`, `product.update-form`, `products.bottom`, `products.caption`, `products.header`, `products.row`, `products.top`, `tab-seo.bottom`, `tab-seo.top`, `tab-seo.update-form`, `wysiwyg.js`

**Catalog price rules**

`catalog-price-rule-edit.bottom`, `catalog-price-rule-edit.top`, `catalog-price-rule.bottom`, `catalog-price-rule.create-form`, `catalog-price-rule.delete-form`, `catalog-price-rule.js`, `catalog-price-rule.table-header`, `catalog-price-rule.table-row`, `catalog-price-rule.top`

**Folders and contents**

`content-edit.bottom`, `content-edit.top`, `content.create-form`, `content.delete-form`, `content.edit-js`, `content.modification.form-right.bottom`, `content.modification.form-right.top`, `content.seo.update-form`, `content.tab`, `content.tab-content`, `content.update-form`, `contents.caption`, `contents.header`, `contents.row`, `folder-edit.bottom`, `folder-edit.top`, `folder.create-form`, `folder.delete-form`, `folder.edit-js`, `folder.modification.form-right.bottom`, `folder.modification.form-right.top`, `folder.seo.update-form`, `folder.tab`, `folder.tab-content`, `folder.update-form`, `folders.bottom`, `folders.caption`, `folders.header`, `folders.js`, `folders.row`, `folders.top`

**Sales and coupons**

`coupon.bottom`, `coupon.create-js`, `coupon.delete-form`, `coupon.edit-bottom`, `coupon.edit-top`, `coupon.list-caption`, `coupon.list-js`, `coupon.table-header`, `coupon.table-row`, `coupon.top`, `coupon.update-js`, `sale-edit.bottom`, `sale-edit.top`, `sale.create-form`, `sale.delete-form`, `sale.edit-js`, `sales.bottom`, `sales.js`, `sales.table-header`, `sales.table-row`, `sales.top`

**Orders and returns**

`order-edit.after-order-product-list`, `order-edit.before-order-product-list`, `order-edit.bill-bottom`, `order-edit.bill-delivery-address`, `order-edit.bill-top`, `order-edit.bottom`, `order-edit.cart-bottom`, `order-edit.cart-top`, `order-edit.customer-information-bottom`, `order-edit.delivery-module-bottom`, `order-edit.order-product-table-header`, `order-edit.order-product-table-row`, `order-edit.payment-module-bottom`, `order-edit.product-list`, `order-edit.top`, `order-return-edit.bottom`, `order-return-edit.top`, `order-returns.bottom`, `order-returns.js`, `order-returns.top`, `order.edit-js`, `order.tab`, `order.tab-content`, `orders.bottom`, `orders.js`, `orders.top`

**Customers**

`customer-edit.actions`, `customer-edit.bottom`, `customer-edit.top`, `customer.address-create-form`, `customer.address-delete-form`, `customer.address-update-form`, `customer.anonymize-form`, `customer.bottom`, `customer.create-form`, `customer.delete-form`, `customer.edit`, `customer.edit-js`, `customer.orders-table-header`, `customer.orders-table-row`, `customer.personal-data`, `customer.tab`, `customer.tab-content`, `customer.top`, `customers.caption`, `customers.header`, `customers.js`, `customers.row`

**Configuration**

`admin-logs.bottom`, `admin-logs.js`, `admin-logs.top`, `administrator.create-form`, `administrator.delete-form`, `administrator.edit-form`, `administrators.bottom`, `administrators.header`, `administrators.js`, `administrators.row`, `administrators.top`, `advanced-configuration.bottom`, `advanced-configuration.js`, `advanced-configuration.top`, `attribute-edit.bottom`, `attribute-edit.top`, `attribute-value.create-form`, `attribute.create-form`, `attribute.delete-form`, `attribute.edit-js`, `attribute.update-form`, `attributes-value.table-header`, `attributes-value.table-row`, `attributes.bottom`, `attributes.js`, `attributes.top`, `background-jobs.bottom`, `background-jobs.top`, `checkout-step.bottom`, `checkout-step.js`, `checkout-step.table-header`, `checkout-step.table-row`, `checkout-step.top`, `config-store.js`, `configuration.bottom`, `configuration.catalog-bottom`, `configuration.catalog-top`, `configuration.customers.bottom`, `configuration.customers.top`, `configuration.js`, `configuration.order-path.bottom`, `configuration.order-path.top`, `configuration.shipping-bottom`, `configuration.shipping-top`, `configuration.store.bottom`, `configuration.store.top`, `configuration.system-bottom`, `configuration.system-top`, `configuration.top`, `consent-edit.bottom`, `consent-edit.top`, `consent.bottom`, `consent.edit-js`, `consent.js`, `consent.table-header`, `consent.table-row`, `consent.top`, `consent.update-form`, `countries.bottom`, `countries.js`, `countries.top`, `country-edit.bottom`, `country-edit.top`, `country.create-form`, `country.delete-form`, `country.edit-js`, `currencies.bottom`, `currencies.js`, `currencies.top`, `currency-edit.bottom`, `currency-edit.top`, `currency.create-form`, `currency.delete-form`, `currency.edit-form`, `currency.edit-js`, `customer-group-edit.bottom`, `customer-group-edit.top`, `customer-group.bottom`, `customer-group.edit-js`, `customer-group.js`, `customer-group.top`, `customer-group.update-form`, `customer-title.delete-form`, `feature-edit.bottom`, `feature-edit.top`, `feature.create-form`, `feature.delete-form`, `feature.edit-js`, `feature.update-form`, `feature.value-create-form`, `features-value.table-header`, `features-value.table-row`, `features.bottom`, `features.js`, `features.top`, `gift-wrapping-edit.bottom`, `gift-wrapping-edit.top`, `gift-wrapping.bottom`, `gift-wrapping.edit-js`, `gift-wrapping.js`, `gift-wrapping.table-header`, `gift-wrapping.table-row`, `gift-wrapping.top`, `gift-wrapping.update-form`, `hook-edit.bottom`, `hook-edit.top`, `hook.create-form`, `hook.delete-form`, `hook.edit-js`, `hooks.bottom`, `hooks.js`, `hooks.top`, `language.create-form`, `languages.bottom`, `languages.delete-form`, `languages.js`, `languages.top`, `mailing-system.bottom`, `mailing-system.js`, `mailing-system.top`, `main.top-menu-configuration`, `message-edit.bottom`, `message-edit.top`, `message.create-form`, `message.delete-form`, `message.edit-js`, `message.update-form`, `messages.bottom`, `messages.js`, `messages.top`, `order-return-reason-edit.bottom`, `order-return-reason-edit.top`, `order-return-reason.bottom`, `order-return-reason.js`, `order-return-reason.top`, `order-return-reason.update-form`, `order-status-edit.bottom`, `order-status-edit.top`, `order-status.bottom`, `order-status.edit-js`, `order-status.js`, `order-status.tab`, `order-status.tab-content`, `order-status.table-header`, `order-status.table-row`, `order-status.top`, `order-status.update-form`, `product-association-type-edit.bottom`, `product-association-type-edit.top`, `product-association-type.bottom`, `product-association-type.edit-js`, `product-association-type.js`, `product-association-type.table-header`, `product-association-type.table-row`, `product-association-type.top`, `product-association-type.update-form`, `profile-edit.bottom`, `profile-edit.top`, `profile.create-form`, `profile.delete-form`, `profile.edit-js`, `profile.table-header`, `profile.table-row`, `profiles.bottom`, `profiles.js`, `profiles.top`, `sale-unit-edit.bottom`, `sale-unit-edit.top`, `sale-unit.bottom`, `sale-unit.edit-js`, `sale-unit.js`, `sale-unit.top`, `sale-unit.update-form`, `shipping-configuration-edit.bottom`, `shipping-configuration-edit.top`, `shipping-configuration.bottom`, `shipping-configuration.country-delete-form`, `shipping-configuration.create-form`, `shipping-configuration.delete-form`, `shipping-configuration.edit`, `shipping-configuration.edit-js`, `shipping-configuration.js`, `shipping-configuration.top`, `shipping-zones-edit.bottom`, `shipping-zones-edit.top`, `shipping-zones.bottom`, `shipping-zones.edit-js`, `shipping-zones.js`, `shipping-zones.top`, `state-edit.bottom`, `state-edit.top`, `state.create-form`, `state.delete-form`, `state.edit-js`, `states.bottom`, `states.js`, `states.top`, `system-information.bottom`, `system-information.js`, `system-information.top`, `system.logs-js`, `tag.delete-form`, `tax-edit.bottom`, `tax-edit.top`, `tax-rule-edit.bottom`, `tax-rule-edit.top`, `tax-rule.create-form`, `tax-rule.delete-form`, `tax-rule.edit-js`, `tax.create-form`, `tax.delete-form`, `tax.edit-js`, `taxes-rules.bottom`, `taxes-rules.js`, `taxes-rules.top`, `taxes.update-form`, `template-edit.bottom`, `template-edit.top`, `template.attributes-table-header`, `template.attributes-table-row`, `template.create-form`, `template.delete-form`, `template.edit-js`, `template.features-table-header`, `template.features-table-row`, `templates.bottom`, `templates.js`, `templates.top`, `translations.js`, `variable.create-form`, `variable.delete-form`, `variable.edit-form`, `variable.edit-js`, `variables-edit.bottom`, `variables-edit.top`, `variables.bottom`, `variables.js`, `variables.top`, `zone.delete-form`

**Modules**

`module-edit.bottom`, `module-edit.top`, `module-hook-edit.bottom`, `module-hook-edit.top`, `module-hook.create-form`, `module-hook.delete-form`, `module-hook.edit-js`, `module-hook.js`, `module.config-js`, `module.configuration`, `module.edit-js`, `modules.bottom`, `modules.js`, `modules.top`

**Files**

`document-edit.bottom`, `document-edit.top`, `document.edit-js`, `image-edit.bottom`, `image-edit.top`, `image.edit-js`, `item.edition.images`

**Imports, exports, tools, search and statistics**

`export.bottom`, `export.js`, `export.top`, `exports.bottom`, `exports.js`, `exports.row`, `exports.top`, `import.js`, `imports.bottom`, `imports.js`, `imports.row`, `imports.top`, `reports.conversion.bottom`, `reports.conversion.top`, `search.bottom`, `search.js`, `search.top`, `tools.bottom`, `tools.col1-bottom`, `tools.col1-top`, `tools.col2-bottom`, `tools.col2-top`, `tools.js`, `tools.top`

**Layout, home and login**

`home.block`, `home.bottom`, `home.js`, `home.top`, `index.bottom`, `index.middle`, `index.top`, `main.after-content`, `main.after-footer`, `main.after-top-menu`, `main.after-topbar`, `main.before-content`, `main.before-footer`, `main.before-top-menu`, `main.before-topbar`, `main.footer-js`, `main.head-css`, `main.in-footer`, `main.inside-topbar`, `main.topbar-bottom`, `main.topbar-top`

</details>

<details>
<summary>Legacy Smarty <code>default</code> theme: native-hook inventory (deprecated)</summary>

:::caution Deprecated reference
The list below is the hook inventory of the legacy Smarty `default` back-office and front-office themes. The Smarty back-office is no longer installed as of Thelia 3.2. Many of its back-office hook codes are still emitted by `default-twig` under the same name, and the renamed ones are replayed under their legacy name (see [Legacy hook aliasing](#legacy-hook-aliasing)). This inventory is kept only as a migration reference. Do not treat it as the authoritative current hook set. See the [emission contract](#hook-emission-contract) above for what the `default-twig` back-office actually emits.

In a Smarty template, a single hook is `{hook name="hookname" ... }` (dispatching `HookRenderEvent`) and a block hook is `{hookblock name="hookname" ... }...{/hookblock}` iterated with `{forhook rel="hookname"}...{/forhook}` (dispatching `HookRenderBlockEvent`).
:::

### Back-office (Smarty `default` theme)

* **admin-logs.html**: admin-logs.top, admin-logs.bottom, admin-logs.js
* **administrators.html**: administrators.top/.header/.row/.bottom, administrator.create-form/.update-form/.delete-form, administrators.js
* **attribute-edit.html**: attribute-edit.top/.bottom, attributes-value.table-header/.table-row, attribute-value.create-form, attribute.id-delete-form, attribute.edit-js, wysiwyg.js
* **attributes.html**: attributes.top/.table-header/.table-row/.bottom, attribute.create-form/.delete-form/.add-to-all-form/.remove-to-all-form, attributes.js
* **brand-edit.html**: brand-edit.top/.bottom, brand.tab, brand.modification.form-right.top/.bottom, brand.update-form, item.edition.images, brand.edit-js, wysiwyg.js
* **brands.html**: brands.top/.table-header/.table-row/.bottom, brand.create-form/.delete-form, brand.js
* **categories.html**: categories.top/.caption/.header/.row/.bottom/.catalog-bottom, products.caption/.header/.row, category.create-form/.delete-form, product.create-form/.delete-form, categories.js
* **category-edit.html**: category.tab-content, category-edit.top/.bottom, category.tab, category.modification.form-right.top/.bottom, category.contents-table-header/.contents-table-row, item.edition.images, category.edit-js, wysiwyg.js
* **configuration.html**: configuration.top/.bottom/.js, configuration.catalog-top/.catalog-bottom, configuration.shipping-top/.shipping-bottom, configuration.order-path.top/.bottom, configuration.system-top/.system-bottom
* **content-edit.html**: content-edit.top/.bottom, content.tab, content.modification.form-right.top/.bottom, item.edition.images, content.edit-js, wysiwyg.js
* **countries.html / country-edit.html**: countries.top/.table-header/.table-row/.bottom, country.create-form/.delete-form, countries.js, country-edit.top/.bottom, country.edit-js, wysiwyg.js
* **coupon-create / -list / -update.html**: coupon.create-js, coupon.top/.list-caption/.table-header/.table-row/.bottom/.delete-form/.list-js, coupon.update-js, wysiwyg.js
* **currencies.html / currency-edit.html**: currencies.top/.table-header/.table-row/.bottom, currency.create-form/.delete-form, currencies.js, currency-edit.top/.bottom, currency.edit-js
* **customer-edit.html**: customer-edit.top/.bottom, customer.orders-table-header/.orders-table-row, customer.edit, customer.address-create-form/.address-update-form/.address-delete-form, customer.edit-js
* **customers.html**: customer.top/.bottom, customers.caption/.header/.row, customer.create-form/.delete-form, customers.js
* **document / image edit & upload**: document-edit.top/.bottom, document.edit-js, tab-document.top/.bottom, image-edit.top/.bottom, image.edit-js, tab-image.top/.bottom, wysiwyg.js
* **export / import**: export.top/.bottom/.js, exports.top/.bottom/.js, export.table-header/.table-row, exports.row, import.js, imports.top/.bottom/.js, import.table-header/.table-row, imports.row
* **feature-edit.html / features.html**: feature-edit.top/.bottom, features-value.table-header/.table-row, feature.value-create-form, feature.edit-js, features.top/.table-header/.table-row/.bottom, feature.create-form/.delete-form/.add-to-all-form/.remove-to-all-form, features.js, wysiwyg.js
* **folder-edit.html / folders.html**: folder-edit.top/.bottom, folder.tab, folder.modification.form-right.top/.bottom, item.edition.images, folder.edit-js, folders.top/.caption/.header/.row/.bottom, contents.caption/.header/.row, folder.create-form/.delete-form, content.create-form/.delete-form, folders.js, wysiwyg.js
* **home.html**: home.top/.bottom/.js, home.block (block hook, fields: id, title, content, class)
* **hooks.html / hook-edit.html**: hooks.top/.table-header/.table-row/.bottom, hook.create-form/.delete-form, hooks.js, hook-edit.top/.bottom, hook.edit-js, wysiwyg.js
* **languages.html / login.html**: languages.top/.bottom, language.create-form, languages.delete-form, languages.js, index.top/.middle/.bottom
* **main-menu.html**: main.before-top-menu/.after-top-menu/.in-top-menu-items/.topbar-bottom, main.top-menu-customer/-order/-catalog/-content/-tools/-modules/-configuration (block hooks, fields: id, class, url, title)
* **messages / mailing-system**: messages.top/.table-header/.table-row/.bottom, message.create-form/.delete-form, messages.js, message-edit.top/.bottom, message.edit-js, mailing-system.top/.bottom/.js
* **modules**: modules.top/.bottom/.js, modules.table-header/.table-row, module.configuration, module.config-js, module-edit.top/.bottom, module.edit-js, module-hook.create-form/.delete-form/.js, module-hook-edit.top/.bottom, module-hook.edit-js, wysiwyg.js
* **order-edit.html**: order-edit.top/.bottom, order.tab, order-edit.cart-top/.cart-bottom, order-edit.before-order-product-list/.after-order-product-list, order-edit.order-product-table-header/.order-product-table-row, order-edit.before-order-product-row/.after-order-product-row, order-edit.product-list, order-edit.customer-information-bottom, order-edit.payment-module-bottom, order-edit.delivery-module-bottom, order-edit.bill-top/.bill-bottom/.bill-delivery-address, order.edit-js
* **order-status / orders**: order-status-edit.top/.bottom, order-status.tab/.update-form/.edit-js, order-status.top/.table-header/.table-row/.bottom/.js, orders.top/.table-header/.table-row/.bottom/.js, wysiwyg.js
* **product screens**: product-edit.top/.bottom, product.tab, item.edition.images, product.edit-js, product.attributes-table-header/-row, product.features-table-header/-row, product.modification.form_top/.form_bottom, product.modification.form-right.top/.bottom, product.details-pricing-form/.details-details-form/.details-promotion-form, product.before-combinations/.after-combinations, product.combinations-list-caption/.combinations-row, product.combination-delete-form, product.contents-table-header/-row, product.accessories-table-header/-row, product.categories-table-header/-row, wysiwyg.js
* **profiles / sales / search**: profiles.top/.bottom, profile.table-header/.table-row/.create-form/.delete-form, profiles.js, profile-edit.top/.bottom, profile.edit-js, sales.top/.table-header/.table-row/.bottom, sale.create-form/.delete-form, sales.js, sale-edit.top/.bottom, sale.edit-js, search.top/.bottom/.js plus per-entity header/row and delete-form hooks, wysiwyg.js
* **shipping / states**: shipping-configuration.top/.table-header/.table-row/.bottom/.create-form/.delete-form/.js, shipping-configuration-edit.top/.bottom/.edit/.country-delete-form/.edit-js, shipping-zones.top/.table-header/.table-row/.bottom/.js, shipping-zones-edit.top/.bottom, zone.delete-form, shipping-zones.edit-js, states.top/.table-header/.table-row/.bottom, state.create-form/.delete-form, states.js, state-edit.top/.bottom, state.edit-js, wysiwyg.js
* **tax / templates / tools / variables**: tax-edit.top/.bottom, tax.edit-js, tax-rule-edit.top/.bottom, taxes.update-form, tax-rule.edit-js, taxes-rules.top/.bottom, tax.create-form/.delete-form, tax-rule.create-form/.delete-form, taxes-rules.js, templates.top/.table-header/.table-row/.bottom, template.create-form/.delete-form, templates.js, template-edit.top/.bottom, template.edit-js, template.attributes-table-header/-row, template.features-table-header/-row, tools.top/.bottom/.js, tools.col1-top/.col1-bottom, translations.js, variables.top/.table-header/.table-row/.bottom, variable.create-form/.delete-form, variables.js, variables-edit.top/.bottom, variable.edit-js, thelia.blocks.plugincss/.plugins/.variables, wysiwyg.js

### Front-office (Smarty `default` / `modern` themes)

The legacy Smarty front-office themes exposed page-level hooks across the `404`, `account*`, `address*`, `brand`, `cart`, `category`, `contact`, `content`, `currency`, `folder`, `index`, `language`, `login`, `newsletter*`, `order-*`, `password`, `product`, `register`, `sale`, `search`, `single-product`, `sitemap`, and `view_all` templates, following these conventions:

* `<page>.top` / `.bottom`, `<page>.main-top` / `.main-bottom`, `<page>.content-top` / `.content-bottom`, `<page>.form-top` / `.form-bottom`
* `<page>.stylesheet`, `<page>.after-javascript-include`, `<page>.javascript-initialization`
* block hooks: `account.additional`, `product.additional`, `category.sidebar-top/.sidebar-body/.sidebar-bottom`, `brand.sidebar-*`, `content.sidebar-*`
* `home.body` (index), `mini-cart`, `contact.success`, `recaptcha.check` / `recaptcha.js`

In Thelia 3, the front-office is the **Flexy** Twig theme. Front-office customisation is done with [LiveComponents](../front-office/live-components.md) and Twig template overrides rather than this Smarty hook set.

### PDF (Smarty `default` theme)

* **delivery.html**: delivery.css, delivery.header, delivery.footer-top/.footer-bottom, invoice.imprint, delivery.information/.after-information, delivery.delivery-address, delivery.after-addresses, delivery.product-list, delivery.order-product, delivery.after-delivery-module, delivery.after-summary
* **invoice.html**: invoice.css, invoice.header, invoice.footer-top, invoice.imprint, invoice.information/.after-information, invoice.delivery-address, invoice.after-addresses, invoice.product-list, invoice.order-product, invoice.after-products, invoice.after-payment-module, invoice.after-delivery-module, invoice.after-summary

### E-mail (Smarty `default` theme)

* **order_confirmation.html**: email-html.order-confirmation.before-address/.delivery-address/.after-address/.before-products/.product-list/.order-product/.after-products/.footer
* **order_notification.html**: email-html.order-notification.before-address/.delivery-address/.after-address/.before-products/.order-product/.after-products

</details>

## Learn more

- [Back-office overview](./index.md): the `default-twig` bundle architecture.
- [LiveComponents](../front-office/live-components.md): the front-office extension mechanism.
