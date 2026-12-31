---
title: Creating a Theme
sidebar_position: 3
---

# Creating a theme from scratch

A Thelia 3 front-office theme is a Symfony bundle. The Flexy theme ships as `FlexyBundle`, a class extending `AbstractBundle` that auto-loads its own services, Twig/Live components, controllers and assets. Template files alone are not enough. A real theme needs its Bundle class so Symfony can wire everything together.

This guide walks through the pieces of a theme, using Flexy as the reference, and shows how to build your own.

## Prerequisites

- A working Thelia 3 installation (see [Installation](../../getting-started/installation.md)).
- Familiarity with [Twig basics in Thelia](../twig-basics.md) and [data access](../data-access.md).

A front-office theme served through AssetMapper needs no Node.js and no bundler. Flexy is one, and
the guide below follows it.

The shortest way is a theme that [inherits from Flexy](#inheriting-from-another-theme): a
`template.xml` is enough to start, and every file you add replaces one of Flexy. The guide also covers a
theme without a parent, which has a few more files to ship. In both cases, keep `FlexyBundle` enabled:
it provides the components and the Twig functions used below.

## A theme is a bundle

The Flexy theme registers itself as a Symfony bundle. Services and controllers are autowired from `src/`, components from `components/`, and these directories are declared as PSR-4 roots in the theme's `composer.json`:

```json
{
    "autoload": {
        "psr-4": {
            "FlexyBundle\\": "src/",
            "FlexyBundle\\Showcase\\": "showcase/",
            "FlexyBundle\\Components\\": "components/"
        }
    }
}
```

```php
// templates/frontOffice/flexy/src/FlexyBundle.php (simplified)
namespace FlexyBundle;

use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;

class FlexyBundle extends AbstractBundle
{
    public function loadExtension(array $config, ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        $container->import('../config/services.yaml');

        $container->services()
            ->defaults()
            ->autowire()
            ->autoconfigure();
    }

    public function prependExtension(ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        $builder->prependExtensionConfig('twig', [
            'paths' => [
                \dirname(__DIR__).'/components' => 'Flexy',
                \dirname(__DIR__).'/form' => 'FlexyForm',
            ],
            'globals' => [
                'flexy_form_themes' => ['@FlexyForm/flexy_form_theme.html.twig'],
            ],
        ]);

        $builder->prependExtensionConfig('twig_component', [
            'anonymous_template_directory' => '@Flexy',
            'defaults' => [
                'FlexyBundle\\Components\\' => [
                    'template_directory' => '@Flexy',
                    'name_prefix' => '',
                ],
            ],
        ]);

        // AssetMapper, UX Icons, Tailwind and Stimulus are configured the same way.
    }
}
```

What this does:

- `loadExtension()` imports `config/services.yaml`, which registers the PHP classes of the theme as autowired, autoconfigured services. `autoconfigure()` is what makes `#[Route]` controllers, `#[AsTwigComponent]` and `#[AsLiveComponent]` classes work without any XML.
- `prependExtension()` configures the framework for the theme: Twig namespaces and globals, the TwigComponent defaults, AssetMapper, UX Icons, Tailwind and the Stimulus controller paths. `name_prefix: ''` is what makes component names carry no prefix.
- Keys that must follow the *active* front-office template are written with the `%thelia_front_template%` parameter, so a theme that is installed but not active does not register its own paths.

The bundle is enabled in `config/bundles.php`:

```php
// config/bundles.php
return [
    // ...
    FlexyBundle\FlexyBundle::class => ['all' => true],
];
```

### The bundle of your theme

A theme that adds a controller or any other PHP class needs a bundle of its own. It is smaller than the
one of Flexy:

```php
// templates/frontOffice/my-theme/src/MyThemeBundle.php
namespace MyThemeBundle;

use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;

class MyThemeBundle extends AbstractBundle
{
    public function loadExtension(array $config, ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        $container->import('../config/services.yaml');
    }
}
```

```yaml
# templates/frontOffice/my-theme/config/services.yaml
services:
    _defaults:
        autowire: true
        autoconfigure: true

    MyThemeBundle\:
        resource: '../src/'
```

The [`template:set`](#activating-the-theme) command registers the class in `config/bundles.php` and its namespace in the `composer.json` of the project. Run it again when you add the bundle to a theme that is already active. A theme that ships templates and assets only needs no bundle.

If your theme has PHP components, it also needs the `Components\` namespace, a service entry for the `components/` directory and the `twig_component` defaults, as Flexy has above.

## Directory structure

The Flexy theme lives in `templates/frontOffice/flexy/`. A theme combines flat page templates at the root, a `components/` tree, a `src/` PHP tree (the bundle code) and an `assets/` pipeline:

```
templates/frontOffice/my-theme/
├── template.xml               # Theme descriptor (read by Thelia)
├── composer.json              # type: thelia-frontoffice-template
├── importmap.php              # AssetMapper entrypoints and JavaScript dependencies
├── config/
│   ├── views.yaml             # root templates that are not pages of their own
│   └── packages/              # framework configuration the theme ships
├── base.html.twig             # Base layout
├── index.html.twig            # Homepage
├── category.html.twig
├── product.html.twig
├── content.html.twig
├── folder.html.twig
├── search.html.twig
├── login.html.twig
├── register.html.twig
├── account.html.twig
├── account-orders.html.twig
├── account-order.html.twig
├── account-addresses.html.twig
├── address.html.twig
├── address-update.html.twig
├── checkout-cart.html.twig
├── checkout-delivery.html.twig
├── checkout-payment.html.twig
├── checkout-confirm.html.twig
├── checkout-gateway.html.twig
├── checkout-failed.html.twig
├── contact.html.twig
├── contact-success.html.twig
├── password-forgotten.html.twig
├── reset-password.html.twig
├── 404.html.twig
├── error.html.twig
├── maintenance.html.twig
├── components/                # Components, PHP-backed or anonymous (namespace @Flexy)
│   ├── Atoms/
│   ├── Fields/
│   ├── Forms/
│   ├── Layouts/
│   ├── Molecules/
│   └── Organisms/
├── form/                      # Form theme (namespace @FlexyForm)
├── src/                       # The bundle: Bundle class, Controllers, Services, DTOs
│   ├── MyThemeBundle.php
│   └── Controller/
└── assets/
    ├── app.js
    ├── controllers.json
    ├── controllers/
    ├── styles/
    ├── icons/
    └── images/
```

:::tip
The exact file list above mirrors the real Flexy theme root. Pages like `checkout-gateway`, `customer-activation`, `customer-informations`, `password-forgotten-confirm`, `reset-password-confirm`, `page`, `brand` and `sale` also exist in Flexy. Browse `templates/frontOffice/flexy/` to see the full set, then keep only the pages your shop needs.
:::

## Theme descriptor: template.xml

Every theme has a `template.xml` at its root. This is the only XML a theme needs. It is a descriptor read by Thelia, and it configures no service and no route. Here is a complete one:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!-- templates/frontOffice/my-theme/template.xml -->
<template xmlns="http://thelia.net/schema/dic/template"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://thelia.net/schema/dic/template http://thelia.net/schema/dic/template/template-1_0.xsd">
    <descriptive locale="en">
        <title>My front office template</title>
    </descriptive>
    <languages>
        <language>en_US</language>
        <language>fr_FR</language>
    </languages>
    <version>1.0.0</version>
    <authors>
        <author>
            <name>Your Name</name>
            <company>your-company</company>
            <email>contact@example.com</email>
            <website>example.com</website>
        </author>
    </authors>
    <thelia>3.0.0</thelia>
    <stability>prod</stability>
</template>
```

The tags, in order:

- `<descriptive locale="...">`: one block per locale, each with a `<title>`. Add as many as you need (Flexy ships `fr` and `en`).
- `<parent>`: optional, the theme this one inherits from (see [Inheriting from another theme](#inheriting-from-another-theme)).
- `<languages>`: the locales the theme supports.
- `<version>`: the theme version.
- `<authors>`: one or more `<author>` blocks with `<name>`, `<company>`, `<email>`, `<website>`.
- `<thelia>`: the minimum core version the theme requires.
- `<stability>`: `prod`, `beta`, `alpha`, etc.
- `<assets>`: optional, the directory holding compiled assets. It only drives the Webpack Encore
  manifest and its symlink. A theme served through AssetMapper, as Flexy is, declares no `<assets>`
  tag, which would point at a `dist` directory no build ever produces.

:::caution
The root of the file takes no `<name>`, flat `<author>`, `<description>` or `<required_version>` tag, and a descriptor that has one is refused.
:::

### Inheriting from another theme

Added in Thelia 3.2.

A front-office theme can inherit from another front-office theme, Flexy for instance, and ship
only the files it changes. It names its parent by directory name in a `<parent>` tag, placed
right after the `<descriptive>` blocks as the schema requires:

```xml
<!-- templates/frontOffice/my-theme/template.xml -->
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

The parent lives in `templates/frontOffice/` like any other theme, and it can declare a parent of
its own. Thelia reads the chain from the `template.xml` files on disk and searches it from the
nearest theme to the farthest, the active theme first, then its parent, then the parent's parent.
The nearest theme that ships a file wins.

| Part of the theme | What the chain does |
| --- | --- |
| Pages | A page the active theme does not ship is read from its parent. Each theme of the chain is also registered under a Twig namespace of its own, `@theme_` followed by its directory name (any character other than a letter, a digit or an underscore becomes an underscore), so a page can extend the one it replaces: `{% extends '@theme_flexy/base.html.twig' %}`. |
| Routes | The controllers in the `src/` directory of every theme of the chain declare routes. A route of the active theme replaces the inherited route of the same name when the bundle of the theme comes after `FlexyBundle` in `config/bundles.php`, see [Replacing a route of Flexy](#replacing-a-route-of-flexy). |
| Components | The `components/` directories of the chain are searched nearest first. Anonymous components follow the same rule once `twig_component.anonymous_template_directory` is `'@Flexy'`, see [Activate it](./customization.md#step-2-activate-it). |
| Assets | `assets/`, `assets/styles/` and `components/` of each theme are searched nearest first. `importmap.php` and its `assets/vendor/` directory come from the nearest theme that ships an `importmap.php`. |
| Tailwind entry | Tailwind compiles the nearest `assets/styles/app.css`. A theme that ships one replaces the entry stylesheet of its parent, so it imports it with `@import "../../../flexy/assets/styles/app.css";` and adds its own `@source` lines. |
| Stimulus controllers | The controllers of every theme of the chain are registered. `assets/controllers.json` comes from the nearest theme that ships one. |
| Icons | An icon in `assets/icons/` replaces the inherited icon of the same name. The other icons come from the parent. |
| Translations | The `translations/` catalogues of the chain are loaded parents first, so a key the active theme defines replaces the inherited one. |
| Internal views | The nearest `config/views.yaml` that declares an `internal` list applies as a whole. The lists of the chain are not merged. |

The core reads this chain for the pages and the routes, and `FlexyBundle` reads it for the rest when
the container is built. A theme that inherits from Flexy therefore needs no bundle class of its own as
long as it adds no PHP class and `FlexyBundle` stays enabled in `config/bundles.php`.
Two themes of the chain whose directory names give the same namespace, `my-shop` and `my_shop`
for instance, are rejected when the container is built.

## Assets of a theme without a parent

A theme that inherits from Flexy can skip this section, since it uses the assets of Flexy. A theme
without a parent ships the four files below and an `assets/controllers/` directory for its Stimulus
controllers. If the directory is empty, add a `.gitkeep` file so that git keeps it. Without the
stylesheet, the import map or a directory to read controllers from, every page answers with a 500 error.

```css
/* templates/frontOffice/my-theme/assets/styles/app.css */
@import "tailwindcss" source(none);
@source "../../";
```

```js
// templates/frontOffice/my-theme/assets/app.js
import { startStimulusApp } from '@symfony/stimulus-bundle';

startStimulusApp();
```

```php
// templates/frontOffice/my-theme/importmap.php
return [
    'app' => [
        'path' => './assets/app.js',
        'entrypoint' => true,
    ],
    '@hotwired/stimulus' => [
        'version' => '3.2.2',
    ],
    '@symfony/stimulus-bundle' => [
        'path' => '@symfony/stimulus-bundle/loader.js',
    ],
];
```

`assets/controllers.json` enables the controller of the LiveComponents, which the product and
category pages below need:

```json
{
    "controllers": {
        "@symfony/ux-live-component": {
            "live": {
                "enabled": true,
                "fetch": "eager",
                "autoimport": {
                    "@symfony/ux-live-component/dist/live.min.css": true
                }
            }
        }
    },
    "entrypoints": []
}
```

Once the theme is [active](#activating-the-theme), run `php Thelia importmap:install` and
`php Thelia tailwind:build`.

## Creating the base layout

```twig
{# templates/frontOffice/my-theme/base.html.twig #}
<!DOCTYPE html>
<html lang="{{ lang_code }}" dir="{{ lang_direction|default('ltr') }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>{% block title %}My Shop{% endblock %}</title>

    {% block stylesheets %}
        <link rel="stylesheet" href="{{ asset('styles/app.css') }}" blocking="render">
    {% endblock %}

    {% block javascripts %}
        {{ importmap('app') }}
    {% endblock %}
</head>

<body class="{% block body_class %}{% endblock %}">
    {% block header %}
        <twig:Layouts:Header:Base />
    {% endblock %}

    <main {% block main_attributes %}{% endblock %}>
        {% block body %}{% endblock %}
    </main>

    {% block footer %}
        <twig:Layouts:Footer:Base />
    {% endblock %}

    {% block body_js %}{% endblock %}
</body>
</html>
```

`asset()` resolves a path inside the theme's `assets/` directory, and `importmap()` renders the
`app` entrypoint declared in the theme's `importmap.php`. Both come from AssetMapper.

:::note
Flexy registers `@Flexy` for `components/` and `@FlexyForm` for `form/`, plus one `@theme_` namespace per theme of the chain, such as `@theme_flexy`. Components are usually rendered by name (`<twig:Layouts:Header:Base />`), and the namespace is used when one component template references another (`{% extends '@Flexy/Organisms/AddressCard/Base.html.twig' %}`).
:::

## Essential pages

### Homepage (index.html.twig)

The homepage is served at `/` by the route named `index`. Fetch data with `resources()` (see [Data access](../data-access.md)). Product and category URLs are rewritten, so link with the resource's `publicUrl` field. There is no `product_show` or `category` route to call.

:::note
When the TheliaCMS module is active and has a published home page, `/` shows that page and not
`index.html.twig`. The first activation of the module creates one on a shop that has no CMS page. Use
**Hide** on its line in the page list of the CMS to see the template of your theme.
:::

```twig
{# templates/frontOffice/my-theme/index.html.twig #}
{% extends 'base.html.twig' %}

{% block body %}
    <section class="featured-categories container">
        <h2>Shop by Category</h2>

        {% set categories = resources('/api/front/categories', {
            parent: 0,
            visible: 1,
            itemsPerPage: 6
        }) %}

        <div class="category-grid">
            {% for category in categories %}
                {# publicUrl is the rewritten, SEO-friendly category URL #}
                <a href="{{ category.publicUrl }}" class="category-card">
                    <h3>{{ category.i18ns.title }}</h3>
                </a>
            {% endfor %}
        </div>
    </section>

    <section class="featured-products container">
        <h2>Featured Products</h2>

        {% set products = resources('/api/front/products', {
            visible: 1,
            itemsPerPage: 8
        }) %}

        <div class="product-grid">
            {% for product in products %}
                <twig:Organisms:ProductCard:Base :product="product" />
            {% endfor %}
        </div>
    </section>
{% endblock %}
```

### Category page (category.html.twig)

The current category id is read from the request attributes with `attr()`. The title comes from the resource's `i18ns` collection.

```twig
{# templates/frontOffice/my-theme/category.html.twig #}
{% extends 'base.html.twig' %}

{% set categoryId = attr('category', 'id') %}
{% set category = resources('/api/front/categories/' ~ categoryId) %}

{% block title %}
    {{ category.i18ns.title }} - {{ parent() }}
{% endblock %}

{% block body %}
    <div class="category-page container">
        <header class="category-header">
            <h1>{{ category.i18ns.title }}</h1>
            {% if category.i18ns.chapo %}
                <p class="lead">{{ category.i18ns.chapo|raw }}</p>
            {% endif %}
        </header>

        {# Delegate product listing + filters + pagination to a LiveComponent #}
        <twig:Layouts:ProductListing:Base :categoryId="categoryId" />
    </div>
{% endblock %}
```

:::tip
Filtering, sorting and paginating a product grid is stateful work. Flexy delegates it to the `Layouts:ProductListing:Base` LiveComponent rather than rebuilding pagination by hand in the template. See [LiveComponents](../live-components.md).
:::

### Product page (product.html.twig)

```twig
{# templates/frontOffice/my-theme/product.html.twig #}
{% extends 'base.html.twig' %}

{% set productId = attr('product', 'id') %}
{% set product = resources('/api/front/products/' ~ productId) %}

{% block title %}
    {{ product.i18ns.title }} - {{ parent() }}
{% endblock %}

{% block body %}
    <div class="product-page container">
        <h1>{{ product.i18ns.title }}</h1>

        {# The add-to-cart UI (price, PSE selection, quantity) is a LiveComponent #}
        <twig:Layouts:ProductDetails:Base :product="product" />

        {% if product.i18ns.description %}
            <section class="product-description">
                <h2>Description</h2>
                <div class="wysiwyg">{{ product.i18ns.description|raw }}</div>
            </section>
        {% endif %}
    </div>
{% endblock %}
```

:::caution
Adding to the cart is handled by the `Layouts:ProductDetails:Base` LiveComponent, not by a plain HTML `<form>` posting to a `cart_add` route. No such route exists. If you build your own add-to-cart UI, model it on the Flexy Live component in `components/Layouts/ProductDetails/`.
:::

### Not found page (404.html.twig)

The core renders this template for every address that does not exist. A theme that inherits from Flexy
gets the one of Flexy. A theme without a parent ships its own, otherwise a missing page answers with a
500 error instead of a 404.

```twig
{# templates/frontOffice/my-theme/404.html.twig #}
{% extends 'base.html.twig' %}

{% block title %}Page not found - {{ parent() }}{% endblock %}

{% block body %}
    <div class="container">
        <h1>Page not found</h1>
        <a href="{{ path('index') }}">Back to the homepage</a>
    </div>
{% endblock %}
```

## Creating components

The whole UI of Flexy lives in `components/`, organized with Atomic Design (`Atoms/`, `Molecules/`, `Organisms/`, `Layouts/`, `Fields/`, `Forms/`). A component is a directory:

- an anonymous component is a `.html.twig` file on its own,
- a PHP-backed one adds a class next to its template, carrying a bare `#[AsTwigComponent]` or `#[AsLiveComponent]`.

Either way the component is named after its path: `components/Organisms/ProductCard/Base.php` is rendered as `<twig:Organisms:ProductCard:Base />`. Flexy's own product card is one of these, and it fetches its own price and image data.

For a custom theme you can either reuse `Organisms:ProductCard:Base` or build your own. The hand-built version below links to the product with `product.publicUrl` and takes the image from the helper Flexy provides. Once the file exists, call it with
`<twig:Molecules:ProductCard:Base :product="product" />` in place of `Organisms:ProductCard:Base` on the
homepage:

```twig
{# templates/frontOffice/my-theme/components/Molecules/ProductCard/Base.html.twig #}
{% props product %}

<article class="product-card">
    <a href="{{ product.publicUrl }}">
        <div class="product-card-image">
            {# Product images are a separate resource #}
            {% set images = resources('/api/front/product_images', {
                'product.id': product.id,
                'order[position]': 'asc',
                itemsPerPage: 1
            }) %}
            {% if images %}
                <img src="{{ media_image_url({img_id: images|first.id, source_type: 'product', filters: 'product_card'}) }}"
                     alt="{{ product.i18ns.title }}"
                     loading="lazy">
            {% endif %}
        </div>

        <div class="product-card-info">
            <h3 class="product-card-title">{{ product.i18ns.title }}</h3>
        </div>
    </a>
</article>
```

The header links to named routes. The core declares `index`, and the controllers of Flexy declare the others with `#[Route]` attributes. `images/logo.png` is the logo of Flexy, which a file of the same name in the `assets/images/` directory of your theme replaces:

```twig
{# templates/frontOffice/my-theme/components/Layouts/Header/Base.html.twig #}
<header class="site-header">
    <div class="container">
        {# Homepage route is named "index" #}
        <a href="{{ path('index') }}" class="logo">
            <img src="{{ asset('images/logo.png') }}" alt="My Shop">
        </a>

        <nav class="main-nav">
            {% set categories = resources('/api/front/categories', {parent: 0, visible: 1}) %}
            <ul>
                {% for category in categories %}
                    {# Rewritten URL, not a route #}
                    <li><a href="{{ category.publicUrl }}">{{ category.i18ns.title }}</a></li>
                {% endfor %}
            </ul>
        </nav>

        <div class="header-actions">
            {% if attr('customer', 'id') %}
                {# Account index route is "account_index" #}
                <a href="{{ path('account_index') }}">My Account</a>
            {% else %}
                <a href="{{ path('customer_login') }}">Login</a>
            {% endif %}

            {# Cart link. Flexy renders this with its Molecules:HeaderButton:Base
               TwigComponent, which takes `text` and usually `href` and `icon`. #}
            <a href="{{ path('checkout_cart') }}" class="cart-link">Cart</a>
        </div>
    </div>
</header>
```

:::caution Route names
The Flexy controllers prefix their routes. Use `path('index')` for the homepage, `path('customer_login')` to log in, `path('account_index')` for the account dashboard, `path('checkout_cart')` for the cart. Do not use `homepage`, `account`, `product_show` or `category`: those route names do not exist. Except for `index`, these routes come from the controllers of Flexy.

They also answer for a theme that does not inherit from Flexy, as long as `FlexyBundle` is enabled and `config/routes.yaml` imports `routing.controllers`, which is the case in a new project. Such a theme has to ship the templates these controllers render, such as `login.html.twig`, `account.html.twig` and `checkout-cart.html.twig`. Until it does, the page answers with a 500 error. If your project has no such import, declare your own controllers, otherwise `path()` fails on these names.
:::

## Serving the pages

A theme carries the routes of the front office. The one that makes a shop work is the catch-all:
it reads the last segment of a URL as the name of a view and hands it to the core. Flexy declares it,
so a theme needs its own only in a project where the controllers of Flexy are not read. The controller
below belongs to [the bundle of your theme](#the-bundle-of-your-theme), so create the bundle first.

```php
// templates/frontOffice/my-theme/src/Controller/ViewController.php
namespace MyThemeBundle\Controller;

use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Front\DefaultController;
use Thelia\Core\HttpFoundation\Request;

class ViewController extends DefaultController
{
    #[Route(
        '/{_view}',
        name: 'my_theme_view',
        requirements: ['_view' => '^(?!admin|api)[^/]+'],
        defaults: ['_view' => 'index'],
        priority: -1000,
    )]
    public function view(Request $request): void
    {
        $this->noAction($request);
    }
}
```

Category, product, content and folder pages all arrive here, either named directly or through the
rewriting router, which resolves a SEO URL and hands over the view it points at. Without this
route the shop serves none of them.

Two details are not optional. The negative `priority` puts the route last, because the pattern
swallows any single segment and would otherwise hide every route declared after it. The
requirement excludes `admin` and `api`, which are served by routers that only run once this one
has been tried.

The rendering itself stays in the core. `DefaultController::noAction()` does the work, and the
controller above only carries the route to it. A theme that expects the
`thelia/front-module` package to declare this route is a Thelia 2 theme.

### Replacing a route of Flexy

To replace a page of Flexy that a controller renders, declare a route with the same name and the same
path in a controller of [the bundle of your theme](#the-bundle-of-your-theme). The bundle listed last in
`config/bundles.php` wins, so the line of your theme must come after the one of Flexy:

```php
// config/bundles.php
return [
    // ...
    FlexyBundle\FlexyBundle::class => ['all' => true],
    AcmeBundle\AcmeBundle::class => ['all' => true],
];
```

`template:set` sorts this file by name when it registers a new bundle. A name such as `AcmeBundle`
therefore lands before `FlexyBundle`, and Flexy keeps the route. Move the line, then clear the cache.
The command does not move a line that is already there. `php Thelia debug:router customer_login` shows
the controller that answers for a route.

### Downloading a virtual product

A theme that sells virtual products needs a route to serve the file, and it must not read that file
itself. Flexy exposes `/account/order/download/{orderProductId}`, which checks that the order line
belongs to the logged-in customer and that the order is paid, dispatches an event, and returns
whatever a listener puts on it.

```php
#[Route('/order/download/{orderProductId}', name: 'order_download', requirements: ['orderProductId' => '\d+'], methods: ['GET'])]
public function downloadVirtualProduct(EventDispatcherInterface $eventDispatcher, int $orderProductId): Response
{
    // ... resolve $orderProduct for the current customer, 404 otherwise

    $event = new VirtualProductOrderDownloadResponseEvent($orderProduct);
    $eventDispatcher->dispatch($event, TheliaEvents::VIRTUAL_PRODUCT_ORDER_DOWNLOAD_RESPONSE);

    $response = $event->getResponse();

    if (!$response instanceof Response) {
        // No module answered, so there is no file to serve
        throw new NotFoundHttpException();
    }

    // The file belongs to one customer: no proxy may keep it
    $response->setPrivate();
    $response->headers->addCacheControlDirective('no-store');

    return $response;
}
```

Keep the two cache lines, so that no shared cache stores the file.

The module storing the file answers the event, VirtualProductDelivery being the usual one. A shop
with no such module gets a 404 here, not a 500. An unknown id, an order line belonging to someone
else and an unpaid order return that same 404, so none of them tells whether the file exists.

## Declaring internal views

Not every root template is a page. Layouts exist to be extended, error pages are rendered by the
error handler, and checkout or account templates render only with the context their controller
prepares. The catch-all above cannot tell them apart from a real page, so a theme says which is
which in `config/views.yaml`:

```yaml
# templates/frontOffice/my-theme/config/views.yaml
internal:
    - base
    - checkout-base
    - error
    # Quoted: unquoted, YAML reads it as an integer and the core rejects a non-string entry
    - '404'
    - account
    - checkout-cart
    - checkout-delivery
```

A request naming one of these views gets a 404. A controller rendering the same template is
unaffected, since only requests that name a view go through the check.

The file is optional. A theme that ships none keeps every root template reachable by its own name,
which was the behaviour of every theme until Thelia 3.0.0-beta3. The nearest declaration wins: an
inherited list only applies while the theme itself declares nothing.

An unreadable or malformed file is a packaging error and is reported as one, so a typo does not
pass silently.

## Asset pipeline

A theme served through AssetMapper ships its assets as they are. There is no bundler, no
`package.json` and no `dist/` directory.

- `importmap.php` at the theme root declares the JavaScript entrypoints and dependencies.
- `assets/` holds styles, icons, images and Stimulus controllers.
- `assets/styles/app.css` is the single input Tailwind compiles.

`FlexyBundle` points the framework at those directories for the active theme, with or without a
parent, so there is nothing to configure while it is enabled. A theme that runs without `FlexyBundle`
does it from its own bundle class:

```php
// templates/frontOffice/my-theme/src/MyThemeBundle.php
public function prependExtension(ContainerConfigurator $container, ContainerBuilder $builder): void
{
    $builder->prependExtensionConfig('framework', [
        'asset_mapper' => [
            // Listed first so AssetMapper searches the theme before the project
            'paths' => [
                \dirname(__DIR__).'/assets',
                \dirname(__DIR__).'/assets/styles',
                \dirname(__DIR__).'/components',
            ],
            'vendor_dir' => '%kernel.project_dir%/templates/frontOffice/%thelia_front_template%/assets/vendor',
            'importmap_path' => '%kernel.project_dir%/templates/frontOffice/%thelia_front_template%/importmap.php',
            'public_prefix' => '/assets/frontOffice/%thelia_front_template%/',
            'excluded_patterns' => ['*/*.html.twig'],
        ],
    ]);
}
```

Keys that must follow the active theme are written with the `%thelia_front_template%` parameter.
`paths` is the exception. Those entries designate this bundle's own directories, so they stay on
`dirname(__DIR__)`.

Build the assets:

```bash
php Thelia importmap:install
php Thelia tailwind:build
```

`bin/install` runs both at the end of an install, so a fresh project has nothing to do. Run them
again after you activate another theme, and after a `composer update`, which reinstalls the theme package.

## Using Flexy components

A custom theme that does not inherit from Flexy can still reuse Flexy's components. Render them by name:

```twig
{# In your custom theme #}
{% extends 'base.html.twig' %}

{% block body %}
    <twig:Layouts:ProductDetails:Base :product="product" />
    <twig:Layouts:ProductListing:Base :categoryId="categoryId" />
    <twig:Molecules:HeaderButton:Base href="{{ path('checkout_cart') }}" icon="cart" text="{{ 'Cart'|trans }}" />
{% endblock %}
```

This works because Flexy's bundle registers those components as services. As long as `FlexyBundle` is enabled in `config/bundles.php`, their names are available to any active theme, and so are the `resources()`, `attr()` and `media_image_url()` functions used in this guide. Their Stimulus controllers and the stylesheet follow the inheritance chain only, so a theme that does not inherit from Flexy does not get them.

## Activating the theme

Activate a theme from the command line with the `template:set` command (type then name):

```bash
php Thelia template:set frontOffice my-theme
```

The command installs the modules the theme requires, enables its bundle class when it has one, writes `ACTIVE_FRONT_TEMPLATE` in `.env.local` and clears the cache. Then build the stylesheet of the theme with `php Thelia tailwind:build`, and in production run `php Thelia asset-map:compile` again.

The back office cannot switch the theme of a project installed with Flexy. Its `.env` file sets `ACTIVE_FRONT_TEMPLATE`, which wins over the `active-front-template` variable, so the **Configuration parameters** screen shows that variable as read-only.

:::tip
`bin/install` accepts `--frontoffice_theme=my-theme` to set the active front-office template during installation. See [Installation](../../getting-started/installation.md).
:::

## Learn more

- [Customizing Flexy](./customization): override specific parts of the Flexy theme
- [LiveComponents](../live-components.md): build interactive, server-rendered components
- [TwigComponents](../live-components.md): reusable Twig component classes
- [Data access](../data-access.md): fetch data with `resources()` and `attr()`
- [Stimulus](../stimulus.md): add behavior to your assets
