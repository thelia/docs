---
title: Customizing Flexy
sidebar_position: 2
---

# Customizing Flexy

This guide covers how to customize the Flexy theme for your project. The usual way is a child theme, which ships only the files it changes and reads everything else from Flexy.

## Creating your custom theme

A child theme is a directory of `templates/frontOffice/` whose `template.xml` names Flexy as its parent. It needs no `composer.json` and no bundle class as long as it adds no PHP, and a Flexy update keeps applying to every file you did not replace.

### Step 1: Create the theme directory

```xml
<!-- templates/frontOffice/myCustomTheme/template.xml -->
<template xmlns="http://thelia.net/schema/dic/template"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://thelia.net/schema/dic/template http://thelia.net/schema/dic/template/template-1_0.xsd">
    <descriptive locale="en">
        <title>My front office template</title>
    </descriptive>
    <parent>flexy</parent>
    <languages>
        <language>en_US</language>
    </languages>
    <version>1.0.0</version>
    <stability>prod</stability>
</template>
```

[Inheriting from another theme](./creating-theme.md#inheriting-from-another-theme) lists what the chain does with pages, components, assets, icons and translations.

### Step 2: Activate it

Check `config/packages/twig_component.yaml` first. In many projects, the file written at creation sets `anonymous_template_directory` to the `components/` directory of the active theme alone. A child theme then loses the anonymous components of Flexy, form fields included, and its pages answer with a 500 error. If the key is there, set it to `'@Flexy'`. If it is not, Flexy sets it and there is nothing to change:

```yaml
# config/packages/twig_component.yaml
twig_component:
    anonymous_template_directory: '@Flexy'
    # keep the other keys of the file
```

Then activate the theme and build its stylesheet:

```bash
php Thelia template:set frontOffice myCustomTheme
php Thelia tailwind:build
```

`template:set` writes `ACTIVE_FRONT_TEMPLATE=myCustomTheme` in `.env.local` and clears the cache. In production, run `php Thelia asset-map:compile` afterwards, because the public path of the assets carries the name of the theme.

Keep `FlexyBundle` enabled in `config/bundles.php`, since it is what reads the chain.

### Changing Flexy itself

To change the PHP classes of Flexy for every page, fork `thelia-templates/flexy` and point a Composer repository of your project at your fork. The theme keeps its names (`thelia/flexy`, `FlexyBundle`) and Composer still installs it in `templates/frontOffice/flexy`, so you merge the upstream changes with git.

## Customization strategies

| Strategy | Use case |
|----------|----------|
| CSS/Tailwind overrides | Colors, fonts, spacing |
| Template overrides | Layout changes, new sections |
| Component overrides | Modified markup or JavaScript of a component |
| Fork of Flexy | Changes to the PHP classes of the theme |

## CSS customization

### Tailwind configuration

Tailwind v4 is CSS-first and has no `tailwind.config.js`. `assets/styles/app.css` is the configuration, and it lists with `@source` the directories Tailwind scans. A child theme that ships its own `app.css` replaces Flexy's entry point, so it imports it and adds its own sources. Without this file, a class that only your templates use is never compiled:

```css
/* templates/frontOffice/myCustomTheme/assets/styles/app.css */
@import "../../../flexy/assets/styles/app.css";

@source "../../components";
@source "../../*.html.twig";

/* A token declared here replaces the one of Flexy */
@theme {
    --color-dark: #0369a1;
    --color-base: #0ea5e9;
    --color-light: #e0f2fe;
}

.ProductCard {
    @apply rounded-xl shadow-lg hover:shadow-xl transition-shadow;
}
```

The color tokens of Flexy are declared in `assets/styles/variables.css`. Overriding them is the simplest way to change the colors of the shop.

### Rebuild assets

Flexy is served through Symfony AssetMapper. There is no bundler and no Node build, so a change to a
Twig template, a Stimulus controller, an image or an icon is live on the next request. Only the
Tailwind stylesheet is compiled, by `symfonycasts/tailwind-bundle`:

```bash
php Thelia tailwind:build            # once
php Thelia tailwind:build --watch    # while you work on the CSS
```

The bundle downloads a standalone Tailwind binary on first use, so nothing has to be installed
beforehand.

Two other commands matter after a `composer update`, which reinstalls the theme package and wipes
what it had compiled:

```bash
php Thelia importmap:install    # restore the JavaScript dependencies in assets/vendor
php Thelia tailwind:build
```

`bin/install` runs both at the end of a fresh install, so a new project needs neither.

:::note Referencing an asset
Files under the theme's `assets/` are addressed by their path inside that directory:
`asset('styles/app.css')`, `asset('favicons/favicon.svg')`. There is no `dist/` prefix and no
`dist/` directory, and `template.xml` declares no `<assets>` tag.
:::

## Template customization

A file of your theme replaces the file of the same path in Flexy. These are the paths you are most likely to override:

```
templates/frontOffice/myCustomTheme/
├── base.html.twig            # Base layout
├── index.html.twig           # Homepage
├── product.html.twig         # Product page
├── category.html.twig        # Category page
└── components/               # Templates of the components, PHP-backed or anonymous (namespace @Flexy)
    ├── Layouts/
    │   ├── Header/
    │   │   └── Base.html.twig
    │   └── Footer/
    │       └── Base.html.twig
    └── Organisms/
        └── ProductCard/
            └── Base.html.twig
```

In Flexy, a component is a directory holding its PHP class, its Twig template, its CSS and, when it
needs one, its Stimulus controller. A child theme replaces the template and the controller by shipping
a file of the same name. It does not replace the PHP class, which is autoloaded from Flexy, nor the
`Base.css`, which the `app.css` of Flexy imports from its own directory. Write your rules in your own
`app.css` instead, as shown above.

### Fonts and favicons

The base layout of Flexy puts them in two blocks, `fonts` and `favicons`. Extend the layout of the
parent through its `@theme_flexy` namespace and replace the block. Declare the font itself with
`@font-face` in your `app.css`:

```twig
{# templates/frontOffice/myCustomTheme/base.html.twig #}
{% extends '@theme_flexy/base.html.twig' %}

{% block fonts %}
    <link rel="preload" href="{{ asset('fonts/my-font.woff2') }}" as="font" type="font/woff2" crossorigin>
{% endblock %}
```

### Modify page templates

```twig
{# templates/frontOffice/myCustomTheme/product.html.twig #}
{% extends 'base.html.twig' %}

{% set productId = attr('product', 'id') %}
{% set product = resources('/api/front/products/' ~ productId) %}

{% block body %}
    <div class="custom-product-layout">
        <div class="product-gallery">
            {# Custom gallery #}
        </div>

        <div class="product-info">
            <twig:Layouts:ProductDetails:Base :product="product" />
        </div>

        {# Custom sections #}
        <div class="product-reviews">
            {{ component('MyModule:ProductReviews', {productId: product.id}) }}
        </div>
    </div>
{% endblock %}
```

:::tip
`attr('product', 'id')` reads an attribute set by the controller (it takes the type and the attribute name), and `resources('/api/front/...')` calls the API resource through the `DataAccessService`. See [Data Access](../data-access.md) for the full reference.
:::

### Modify the header

Categories and products are linked through their rewritten URLs, not through route-name-with-id helpers. The API resource exposes a `publicUrl` field (`Category::getPublicUrl()`, `Product::getPublicUrl()`, serialized in the `front:*:read` group). The homepage route is named `index`.

```twig
{# templates/frontOffice/myCustomTheme/components/Layouts/Header/Base.html.twig #}
<header class="site-header">
    <div class="container">
        {# Logo points to the homepage #}
        <a href="{{ path('index') }}" class="logo">
            <img src="{{ asset('images/my-logo.svg') }}" alt="My Store">
        </a>

        {# Top-level categories #}
        <nav class="main-nav">
            {% set categories = resources('/api/front/categories', {
                parent: 0,
                visible: true
            }) %}
            <ul>
                {% for category in categories %}
                    <li>
                        <a href="{{ category.publicUrl }}">
                            {{ category.i18ns.title }}
                        </a>
                    </li>
                {% endfor %}
            </ul>
        </nav>

        {# Cart / account actions #}
        <twig:Organisms:HeaderNav:Base />
    </div>
</header>
```

:::caution Do not build catalog links from route + id
There is no `product_show` or `category` route taking an `{id}`. Catalog pages are served from SEO-friendly rewritten URLs. Always render a category or product link from its `publicUrl` field. For a ready-made card, pass that URL to the `CategoryCard` organism:

```twig
<twig:Organisms:CategoryCard:Base
    id="{{ category.id }}"
    title="{{ category.i18ns.title }}"
    href="{{ category.publicUrl }}"
/>
```
:::

## Component customization

Flexy ships two kinds of server-rendered components under `components/`:

- Twig components (`#[AsTwigComponent]`) are stateless and rendered once. Example: `Organisms:ProductCard:Base`, `Layouts:CrossSelling:Base`.
- Live components (`#[AsLiveComponent]`) are reactive and can re-render on user interaction. Example: `Layouts:ProductDetails:Base`, `Layouts:ProductListing:Base`.

### Modify an existing component

`Organisms:ProductCard:Base` is a Twig component. It accepts either a `productId`, and it then fetches the product itself, or a `product`, which is a `ProductDTO` or a raw array. Its class, in Flexy, looks like this:

```php
// templates/frontOffice/flexy/components/Organisms/ProductCard/Base.php (excerpt)
#[AsTwigComponent]
class Base extends AbstractProductCard
{
    public ?int $productId = null;

    public function mount(ProductDTO|array|null $product = null): void
    {
        // Resolves the product from $product (DTO or array) or from $productId.
    }
}
```

To change its markup, create `components/Organisms/ProductCard/Base.html.twig` in your theme. To change the logic of the class, you need the fork described above, or a component of your own.

:::caution
Its data is a typed `ProductDTO` resolved in `mount()`, not a public `array $product` LiveProp. If you need a property writable from the browser that triggers a re-render, create a Live component instead.
:::

### Add a new Live component

A component with a PHP class needs autoloading, so it belongs to a fork of Flexy or to a theme that ships its own bundle. In Flexy, reactive components live under `components/`. The attribute stays bare, because Flexy sets `name_prefix: ''`
and `template_directory: '@Flexy'`, so both the component name and its template are derived from the
class path.

```php
<?php
// templates/frontOffice/flexy/components/Organisms/Newsletter/Base.php

declare(strict_types=1);

namespace FlexyBundle\Components\Organisms\Newsletter;

use Symfony\UX\LiveComponent\Attribute\AsLiveComponent;
use Symfony\UX\LiveComponent\Attribute\LiveAction;
use Symfony\UX\LiveComponent\Attribute\LiveProp;
use Symfony\UX\LiveComponent\DefaultActionTrait;

#[AsLiveComponent]
class Base
{
    use DefaultActionTrait;

    #[LiveProp(writable: true)]
    public string $email = '';

    #[LiveProp]
    public bool $submitted = false;

    #[LiveAction]
    public function subscribe(): void
    {
        // Subscribe logic.
        $this->submitted = true;
    }
}
```

Its template is `components/Organisms/Newsletter/Base.html.twig`, and it renders as
`<twig:Organisms:Newsletter:Base />`.

See [Live Components](../live-components.md) for the full reference.

## JavaScript customization

### Add Stimulus controllers

The `assets/controllers/` and `components/` directories of every theme of the chain are Stimulus controller paths. Drop a
controller in either and it is picked up, with no build step. Add controllers under
`templates/frontOffice/myCustomTheme/assets/controllers/`:

```javascript
// templates/frontOffice/myCustomTheme/assets/controllers/quick_view_controller.js
import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = ['modal', 'content'];

    async open(event) {
        const productId = event.currentTarget.dataset.productId;
        const response = await fetch(`/quick-view/${productId}`);
        this.contentTarget.innerHTML = await response.text();
        this.modalTarget.classList.remove('hidden');
    }

    close() {
        this.modalTarget.classList.add('hidden');
    }
}
```

### Use in templates

```twig
<div data-controller="quick-view">
    <button data-action="quick-view#open"
            data-product-id="{{ product.id }}">
        Quick View
    </button>

    <div data-quick-view-target="modal" class="hidden modal">
        <div data-quick-view-target="content"></div>
        <button data-action="quick-view#close">Close</button>
    </div>
</div>
```

A controller that only some pages use should carry the `/* stimulusFetch: 'lazy' */` comment, so that the browser loads it on demand. See [Stimulus](../stimulus.md#3-load-it-on-demand).

See [Stimulus](../stimulus.md) for more.

## Adding product sections

### Related products

Use the `Organisms:ProductCard:Base` Twig component to render a grid of products. To exclude the current product, use the `not_in` filter exposed by the API resource.

```twig
{# product.html.twig #}
{% block body %}
    <twig:Layouts:ProductDetails:Base :product="product" />

    {# Related products in the same category #}
    <section class="related-products">
        <h2>You might also like</h2>
        {% set related = resources('/api/front/products', {
            'productCategories.category.id': product.productCategories[0].category.id,
            'not_in[id]': [product.id],
            'itemsPerPage': 4
        }) %}
        <div class="product-grid">
            {% for p in related %}
                <twig:Organisms:ProductCard:Base :product="p" />
            {% endfor %}
        </div>
    </section>
{% endblock %}
```

:::caution NotInFilter syntax
The Thelia `NotInFilter` is keyed `not_in[<property>]` and expects an array of values, for example `'not_in[id]': [product.id]`. The reverse form `id[not_in]` is not supported and will be ignored.
:::

`Organisms:ProductCard:Base` accepts a `product` (a `ProductDTO` or a raw array), both handled by its `mount()` method, or a `productId` if you only have the id.

### Typed relation blocks

Since Thelia 3.1 a relation between two products carries a type: `accessory`, `cross_selling`, `up_selling`, or any the merchant added. A theme reads the types the shop declares, then the relations of the product, and renders one block per type that has something under it:

```twig
{# product.html.twig #}
{% set relationTypes = resources('/api/front/product_association_types', {
    'visible': true,
    'order[position]': 'asc',
}) %}

{% for type in relationTypes %}
    {% set relations = resources('/api/front/product_associations', {
        'product.id': product.id,
        'type.code': type.code,
        'order[position]': 'asc',
    }) %}

    {% if relations|length %}
        <section class="product-relations">
            <h2>{{ type.i18ns.title }}</h2>
            <div class="product-grid">
                {% for relation in relations %}
                    <twig:Organisms:ProductCard:Base :productId="relation.associatedProduct.id" />
                {% endfor %}
            </div>
        </section>
    {% endif %}
{% endfor %}
```

The titles come from the types themselves, translated, so adding a type in the back office adds a block on the page without touching the template. See [Product Relation Types](../../features/product-relation-types.md).

## Adding a sort to product listings

Added in Thelia 3.2, with Flexy 1.2. The sort selector of the Flexy product listings offers the theme's own sorts, which read native product columns, plus the ones modules declare. A module adds one by implementing `Thelia\Domain\Catalog\Product\ProductSortProviderInterface`:

```php
interface ProductSortProviderInterface
{
    public function value(): string;

    public function title(): string;

    public function position(): int;

    /** @return array<string, string> */
    public function parameters(): array;
}
```

| Method | Returns |
|--------|---------|
| `value()` | The name of the sort in the query string of the listing. It ends up in shared and indexed URLs, so it must not be renamed later. Prefix it with the module code to avoid clashing with another sort. |
| `title()` | The label of the entry, already translated, because the front-office translator only knows the catalogs of the active theme. |
| `position()` | The rank in the selector. Flexy places its own sorts at 10 (price ascending), 20 (price descending), 40 (newest), 50 (oldest), 60 (name A to Z) and 70 (name Z to A). |
| `parameters()` | The query parameters sent to `/api/front/products`, such as `['order[ref]' => 'asc']`. |

The interface is autoconfigured with the `thelia.catalog.product_sort` tag, so a service of an autowired module is enough. Only the services of an active module are in the container, so a deactivated module offers no sort.

```php
namespace MyModule\Catalog;

use Symfony\Contracts\Translation\TranslatorInterface;
use Thelia\Domain\Catalog\Product\ProductSortProviderInterface;

final readonly class ReferenceSort implements ProductSortProviderInterface
{
    public function __construct(private TranslatorInterface $translator)
    {
    }

    public function value(): string
    {
        return 'mymodule_reference';
    }

    public function title(): string
    {
        return $this->translator->trans('Reference', [], 'mymodule');
    }

    public function position(): int
    {
        return 65;
    }

    public function parameters(): array
    {
        return ['order[ref]' => 'asc'];
    }
}
```

Flexy adds `order[ref]=asc` to the parameters of every sort that does not set `order[ref]` itself, as a tiebreaker, so pagination stays stable when products share a value. A sort that reads data the module stores needs a filter on the product collection that answers its parameters, registered by the same module (see [Filters](../../api/filters.md)). Without it the listing comes back in the default order under a heading that claims otherwise.

A provider that returns the `value()` of a sort already offered replaces it, which lets a project swap one of the theme's sorts for its own. A URL carrying a sort the shop does not know, a removed module's for instance, falls back on the default order of the listing.

## Brand pages

A brand carries a rewritten URL, and the core resolves it to the `brand` view with the brand id published as a URL parameter, the way a category or a product URL resolves. A theme serves it with a `brand.html.twig` at its root, read through `attr()` and `resources()` like any other page:

```twig
{# brand.html.twig #}
{% extends 'base.html.twig' %}

{% set brandId = attr('brand', 'id') %}
{% set brand = resources('/api/front/brands/' ~ brandId) %}

{% block body %}
    <h1>{{ brand.i18ns.title }}</h1>
    {{ brand.i18ns.description|raw }}

    {% set products = resources('/api/front/products', {
        'brand.id': brandId,
        'visible': true,
        'itemsPerPage': 30,
    }) %}

    <div class="product-grid">
        {% for product in products %}
            <twig:Organisms:ProductCard:Base :product="product" />
        {% endfor %}
    </div>
{% endblock %}
```

A brand that is not visible never reaches the template, because the core turns the request down before the view is rendered.

Flexy renders the listing of a brand page with the `ProductListing` live component, which offers the filters of the categories where the brand's products are filed. See [Catalog Filters and Sorts](../../features/catalog-filters.md#filters-on-a-brand-page).

## Form customization

Flexy ships a form theme at `form/flexy_form_theme.html.twig`, reached as `@FlexyForm/flexy_form_theme.html.twig`. Each of its blocks delegates the markup to an anonymous component under `components/Fields/`, so restyling an input usually means replacing that component rather than the theme. A form theme of your own replaces the file of Flexy as a whole, so start from a copy of it and change the blocks you need. Here are two of them:

```twig
{# templates/frontOffice/myCustomTheme/form/flexy_form_theme.html.twig #}
{% use 'form_div_layout.html.twig' %}

{# The widget components render their own label and error, so the row adds no wrapper #}
{%- block form_row -%}
    {{- form_widget(form) -}}
{%- endblock form_row -%}

{%- block form_widget_simple -%}
    {{ component('Fields:Input:Base', {
        label: label,
        name: full_name,
        id: id,
        type: type|default('text'),
        value: value,
        error: errors|first.message|default(false),
        required: required,
    }) }}
{%- endblock form_widget_simple -%}
```

Templates apply the theme explicitly, one form at a time:

```twig
{% form_theme form with flexy_form_themes only %}
```

See [Forms](../forms.md) for the front-office form workflow.

## Best practices

1. Version control your theme.
2. Override the color tokens rather than rewriting the Tailwind palette.
3. Link catalog pages via `publicUrl`, never via a route + id.
4. Keep component changes minimal and override only what you need.
5. Run `tailwind:build --watch` while you edit the CSS. Nothing else needs a build.
6. Test after Thelia updates, above all the files that replace one of Flexy.

## Learn more

- [Creating a Theme](./creating-theme): build a theme from scratch
- [Live Components](../live-components.md): reactive component reference
- [Data Access](../data-access.md): fetching data with `resources()` and `attr()`
- [Stimulus](../stimulus.md): front-office JavaScript controllers
- [Modules](../../modules/index.md): packaging additional customizations
