---
title: Migrating from Thelia 2
sidebar_position: 1
---

# Migrating from Thelia 2

In Thelia 2, a module declares its routes with `@Route` annotations and its services in `config.xml`, and serves Smarty templates. In Thelia 3, it declares its routes with `#[Route]` PHP attributes and its services in a static `configureServices()` method, and serves Twig. Most of the `config.xml` is gone. This guide goes through the changes in the code of a module or a theme so you can plan a migration. The database of the shop has its own page, [Moving the data of a Thelia 2 shop](./migrate-data.md).

## What changed at the platform level

Thelia 3 keeps Propel, the events and the modules, and changes the framework they run on:

| Layer | Thelia 2 | Thelia 3 |
|-------|----------|----------|
| PHP | `>= 8.2` | `>= 8.3` |
| Symfony | 6.4 | 7.4 LTS |
| API Platform | 3.4 (`api-platform/core` metapackage) | 4.4 standalone (`api-platform/symfony`) |
| Front-office templates | Smarty | Twig (FlexyBundle) |
| Back-office templates | Smarty (`default`) | Twig (`default-twig` bundle) |
| Routing | `@Route` annotations + `routing.xml` | `#[Route]` PHP 8 attributes |
| Module DI | `config.xml` (services, hooks, loops, forms) | `configureServices()` + autoconfiguration |
| ORM | Propel | Propel (unchanged) |
| Install | `php Thelia thelia:install` | `php bin/install` (standalone) + `thelia:install` |

:::note
These versions come from `composer.json`. The root package and `thelia/core` both require PHP 8.3 or later.
:::

Two changes surprise people coming from Thelia 2:

- **The back-office is now Twig, not Smarty.** Thelia 2's `default` Smarty back-office is not installed or maintained in Thelia 3, where `default-twig` is the only back-office.
- **The API is still API Platform.** Thelia 2 already shipped version 3.4 with the Propel bridge, and Thelia 3 moves it to 4.4 standalone. You upgrade your existing resources and do not rewrite them.

## Front-office: Smarty → Twig (FlexyBundle)

The front-office is served by the **FlexyBundle** (`templates/frontOffice/flexy/`, class `FlexyBundle`). Templates are `.html.twig`, data comes from the API through the `DataAccessService`, and interactivity is built with Symfony UX (Stimulus, TwigComponent, LiveComponent) instead of jQuery.

| Thelia 2 | Thelia 3 |
|----------|----------|
| Smarty `.html` templates | Twig `.html.twig` templates in FlexyBundle |
| `{loop type="product"}...{/loop}` | `resources('/api/front/products', {...})` via `DataAccessService` |
| `{intl l="..."}` | `{{ '...'\|trans }}` |
| `{$VAR}` | `{{ var }}` |
| Custom jQuery scripts | Stimulus controllers |
| Full page reloads | LiveComponents for reactive UI |
| No component system | A set of pre-built Twig/Live components in FlexyBundle |

Data access in a Twig template uses the `resources()` function, which calls the API internally:

```twig
{# templates/frontOffice/flexy/category.html.twig #}
{% for product in resources('/api/front/products', { 'productCategories.category.id': category.id }) %}
    <article>{{ product.title }}</article>
{% endfor %}
```

:::caution Legacy loops are deprecated
`DataAccessService::loop()` and `DataAccessService::loopCount()` are marked `@deprecated`. They exist only to ease the transition, so migrate front-office templates to `resources()`. The Twig `loop()` and `loopCount()` functions that the TwigEngine module registers are not deprecated, and the default e-mail and PDF themes still call them.
:::

## Back-office: the `default-twig` bundle

The back-office reference in Thelia 3 is the **`default-twig` bundle** (`templates/backOffice/default-twig/`, class `BackOfficeDefaultTwigBundle`). Its README opens with: *"A Bootstrap 5 / Twig / Stimulus port of the legacy Smarty back-office."*

It is a Symfony bundle of its own, separate from the core:

- `src/Controller/`: `#[Route]` controllers, grouped by domain (`Catalog/`, `Customer/`, `Order/`, …)
- `src/Repository/` and `src/Service/`: Propel queries and presenters, kept out of the controllers
- `src/Twig/` and `src/UiComponents/`: Twig extensions plus `AsTwigComponent` / `AsLiveComponent` components
- `src/Form/`: Symfony form types
- `src/Hook/`: back-office hooks, declared with the bundle's `#[AsHook]` attribute (auto-tagged at bundle build)
- `form/bo_form_theme.html.twig`: a Bootstrap 5 form theme
- `assets/`: SCSS, Stimulus controllers, images, served through AssetMapper (the stylesheet is compiled by `sass:build`)

:::caution The Smarty back-office is retired
The legacy Smarty back-office (`thelia/backoffice-default-template`) is no longer required, installed or maintained in Thelia 3. A module that renders Smarty admin templates or extends the classes that came with that theme has to be rebuilt on the `default-twig` bundle. See [Breaking changes](./breaking-changes.md#thelia-32).
:::

Activate it at install time with `--backoffice_theme=default-twig`:

```bash
php bin/install \
  --frontoffice_theme=flexy --backoffice_theme=default-twig \
  --pdf_theme=default --email_theme=default \
  --with-demo --with-admin
```

## Emails and PDF: Smarty → Twig

The email and PDF themes moved from Smarty to Twig, and the PDF engine changed. This table applies to a custom email or PDF theme, and to a module that hooks into one:

| Thelia 2 | Thelia 3 |
|----------|----------|
| Smarty `.html` / `.txt` email templates | Twig `.html.twig` (HTML body) + `.txt.twig` (text body) |
| Smarty `.html` PDF templates | Twig `.html.twig` (`invoice.html.twig`, `delivery.html.twig`) |
| PDF engine `spipu/html2pdf` | `dompdf` |
| `{loop}`, `{hook}`, `{config}` | `loop(...)`, `hook(...)`, `config(...)` Twig functions |
| `{intl l="..."}` | `{{ '...'\|trans({}, 'email', locale) }}` (domain `email` or `pdf`) |
| `{format_money}`, `{format_date}`, `{format_address}` | `format_money(...)`, `format_date(...)`, `format_address(...)` functions |
| i18n placeholders `%ref` (single `%`) | `%ref%` (wrapped) for the `email` / `pdf` domains |
| html2pdf `<page>` / `<page_header>` / `<page_footer>` / `[[page_cu]]` | `@page` / `div { position: fixed }` / `counter(page)` in CSS |
| catalogs in `I18n/{locale}.php` (Thelia translator) | catalogs in `translations/{domain}.{locale}.php` (Symfony translator) |

The layouts change too. Smarty `{extends}` becomes Twig `{% extends %}` with `{% block %}`. See [Emails and PDF](../reference/emails-and-pdf.md) for the full theme reference.

Fresh installs seed the message subjects in the database in Twig syntax too (`{{ order_ref }}` instead of `{$order_ref}`). The subject goes through the same engine as the message body, so a Smarty email theme cannot render the default subjects. Port the theme to Twig, or rewrite the subjects in Smarty syntax from the back office.

:::note dompdf, not mPDF
dompdf is LGPL-2.1, compatible with Thelia's GPL-3.0. It lays out from CSS 2.1, so a template ported from html2pdf must produce valid table and CSS markup. dompdf 3.1 does not resolve `counter(pages)`, the page total, so the footer shows the current page without a total.
:::

## API Platform 3.4 → 4.4 standalone

Thelia 2 ships API Platform 3.4 with the Propel bridge, so `PropelResourceInterface` and `ResourceAddonInterface` already exist there. What you migrate is the version, to API Platform 4.4. It comes with the `api-platform/symfony` package (`^4.4.13`) instead of the `api-platform/core` metapackage.

If your module exposes or extends API resources, these breaking changes apply:

| Change | Before (AP 3.4) | After (AP 4.4) |
|--------|-----------------|----------------|
| IRI / resource-class / URL interfaces | `ApiPlatform\Api\IriConverterInterface` (and `ResourceClassResolverInterface`, `UrlGeneratorInterface`) | `ApiPlatform\Metadata\IriConverterInterface` (and `…\ResourceClassResolverInterface`, `…\UrlGeneratorInterface`) |
| Exceptions | `ApiPlatform\Exception\InvalidArgumentException` / `RuntimeException` | `ApiPlatform\Metadata\Exception\…` |
| OpenAPI on an operation | `openapiContext: [...]` | `openapi: new Operation(...)` (`ApiPlatform\OpenApi\Model\Operation`) |
| Extending `ObjectNormalizer` | `extends ObjectNormalizer` | `ObjectNormalizer` is now `final`, so use `NormalizerAwareInterface` + `NormalizerAwareTrait` and delegate |
| Declaring property types | `ApiProperty::withBuiltinTypes([...])` | `ApiProperty::withNativeType(Type $type)` |

```php
// Before (API Platform 3.4)
new GetCollection(
    openapiContext: ['parameters' => [['name' => 'foo', 'in' => 'query']]]
)

// After (API Platform 4.4)
use ApiPlatform\OpenApi\Model\Operation;
use ApiPlatform\OpenApi\Model\Parameter;

new GetCollection(
    openapi: new Operation(parameters: [
        new Parameter(name: 'foo', in: 'query', schema: ['type' => 'string']),
    ])
)
```

:::note
`openapiContext` is still supported on `#[ApiProperty]`, because only the *operation* form changed. The `ApiPlatform\Metadata\*`, `ApiPlatform\State\*` and `ApiPlatform\OpenApi\*` namespaces are unchanged.
:::

## Routing: `@Route` annotations → `#[Route]` attributes

Symfony 7 removed `AnnotatedRouteControllerLoader`, so Doctrine `@Route` annotations no longer work. Thelia's old `ModuleAnnotationLoader` was deleted and replaced by `ModuleAttributeLoader` (`Thelia\Core\Routing\ModuleAttributeLoader`), which auto-scans each active module's `Controller/` directory for `#[Route]` attributes and prefixes the routes with the module's `getRoutePrefix()`.

```php
// Before - Thelia 2 (Symfony 6.4)
use Symfony\Component\Routing\Annotation\Route;

/**
 * @Route("/my-path", name="my_route", methods="GET", requirements={"id"="\d+"})
 */
public function myAction(): Response { ... }

// After - Thelia 3 (Symfony 7.4)
use Symfony\Component\Routing\Attribute\Route;

#[Route('/my-path', name: 'my_route', methods: ['GET'], requirements: ['id' => '\d+'])]
public function myAction(): Response { ... }
```

The syntax of the arguments changes too. The string `methods="GET"` becomes the array `methods: ['GET']`, and `requirements={"id"="\d+"}` becomes the PHP array `requirements: ['id' => '\d+']`.

`Config/routing.xml` files are deprecated as well. Thelia 3 still loads them and logs a deprecation for each one, but support will go away in a later release. Move the routes to `#[Route]` attributes on the controllers, keep the same route names and paths, and delete the file. The modules shipped with Thelia already made the switch.

:::caution
`BaseModule::getAnnotationRoutePrefix()` is `@deprecated`. Override `BaseModule::getRoutePrefix()` instead, which has the same signature and the same behavior. `ModuleAttributeLoader` calls `getRoutePrefix()`.
:::

## Modules: `config.xml` → `configureServices()` + autoconfiguration

This is the largest change for module authors. In Thelia 3, **`config.xml` is optional**. Services, hooks, loops, forms and commands are registered by autoconfiguration instead of XML.

| Thelia 2 (`config.xml`) | Thelia 3 |
|-------------------------|----------|
| `<services>` business services | static `configureServices()` with `load()->autowire()->autoconfigure()` |
| `<hooks>` | `extends BaseHook` + `getSubscribedHooks()`, **auto-discovered, no XML** |
| `<loops>` | `extends BaseLoop`, **auto-tagged** with a snake_case name, no XML (loops still work, but prefer API resources for new code) |
| `<forms>` | `extends BaseForm` + static `getName()`, **auto-tagged, no XML** |
| `<commands>` | autoconfigured |

Services move out of XML into a static method on your module class:

```php
// Before - Config/config.xml
// <services>
//   <service id="MyModule\Service\Mailer" class="MyModule\Service\Mailer">
//     <argument type="service" id="mailer.mailer"/>
//   </service>
// </services>

// After - local/modules/MyModule/MyModule.php
use Symfony\Component\DependencyInjection\Loader\Configurator\ServicesConfigurator;

public static function configureServices(ServicesConfigurator $servicesConfigurator): void
{
    $servicesConfigurator
        ->load('MyModule\\', __DIR__)
        ->autowire()
        ->autoconfigure();
}
```

Hooks, loops and forms are recognized by their base class, because `TheliaKernel` registers `BaseHookInterface`, `LoopInterface` and `FormInterface` for autoconfiguration:

```php
// local/modules/MyModule/Hook/FrontHook.php
use Thelia\Core\Hook\BaseHook;

class FrontHook extends BaseHook
{
    public static function getSubscribedHooks(): array
    {
        return [
            'main.head-bottom' => [
                ['type' => 'front', 'method' => 'onMainHeadBottom'],
            ],
        ];
    }

    public function onMainHeadBottom(/* HookRenderEvent $event */): void { ... }
}
```

:::caution Remove the `<hooks>`, `<loops>` and `<forms>` blocks
The base class is enough. If you also keep the declaration in `config.xml`, the service is registered twice.
:::

`config.xml` is still used for these only:

- `<exports>` / `<imports>`: import/export profiles
- `<parameters>`: module parameters
- a `<loop>` alias when you want a loop name **different** from the auto-generated snake_case one

Symfony 7.1 deprecated the `#[TaggedIterator]` and `#[TaggedLocator]` attributes. Replace them with `#[AutowireIterator]` and `#[AutowireLocator]`:

```php
// Before
use Symfony\Component\DependencyInjection\Attribute\TaggedIterator;
public function __construct(#[TaggedIterator('my.tag')] iterable $handlers) {}

// After
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;
public function __construct(#[AutowireIterator('my.tag')] iterable $handlers) {}
```

`module.xml` (validated against `module-2_2.xsd`) remains **required**, and so does `schema.xml` (Propel) for a module that has tables of its own.

## Installation: `bin/install`

Thelia 2 installs with `php Thelia thelia:install`, which boots the kernel. Thelia 3 adds **`bin/install`**, a standalone script. The database and module phases run on PDO and the filesystem without the kernel, and the script then boots `App\Kernel` only for `template:set`, the demo import, `module:post-activate-all` and admin creation. It reads its settings from CLI options and environment variables, and asks no question.

```bash
# Recommended in Thelia 3
php bin/install \
  --frontoffice_theme=flexy --backoffice_theme=default-twig \
  --pdf_theme=default --email_theme=default \
  --with-demo --with-admin
```

`thelia:install` still exists in Thelia 3, but `bin/install` is the recommended path.

## Testing

Thelia 3 ships a test framework in `Thelia\Test\` (`core/lib/Thelia/Test/`):

- Extend `IntegrationTestCase` for functional tests. It boots the kernel and rolls back the transaction of each test.
- Extend `ApiTestCase` for API tests. It adds the JWT login and the JSON-LD assertions.
- Use `FixtureFactory` to build entities, carts and orders.

```php
// tests/MyModuleTest.php
use Thelia\Test\IntegrationTestCase;

final class MyModuleTest extends IntegrationTestCase
{
    public function testSomething(): void
    {
        $factory = $this->createFixtureFactory();
        $product = $factory->product($factory->category(), $factory->taxRule(), $factory->currency());

        self::assertNotNull($product->getId());
    }
}
```

Prepare the test database, separate from the one of the shop, with `bin/test-prepare`. It creates the database, applies the schema, runs `module:post-activate-all`, and generates the JWT keypair (`lexik:jwt:generate-keypair --skip-if-exists --env=test`).

## Data that comes from Thelia 2

A database migrated from Thelia 2 keeps traces of the Thelia 2 install: column definitions, class names and message wording. The Thelia 3 update scripts and the core align them, so a migrated shop behaves like a fresh install on the points below, except the last one. The scripts can be replayed.

| What Thelia 2 left | What Thelia 3 does |
|--------------------|--------------------|
| `order.invoice_date` and `order_version.invoice_date` stored as `DATE` | `3.2.0.sql` turns them into `DATETIME`, so the invoice date keeps its time from then on. Dates written before the update stay at 00:00:00. |
| Filter rows (`choice_filter`) without a display type | `3.2.0.sql` gives them `checkbox`, the type a filter with no type is already shown with. |
| `admin.password_renew_token` declared `NOT NULL` without a default | `3.2.0.sql` makes it nullable, as on a fresh install, so `admin:create`, a password change and the creation of an administrator from the back office work. |
| Other columns declared `NOT NULL` without a default | `3.2.0.sql` gives them their fresh install definition: `folder.parent` (`DEFAULT 0`), `coupon.expiration_date`, `currency.format`, `state.isocode`, `order_status.color` and `order_status.position`, and the same columns of `folder_version` and `coupon_version`. |
| Tax types stored under their Thelia 2 class (`Thelia\TaxEngine\TaxType\...`) | The update moves the percentage, fixed amount and feature amount (eco-tax) types to `Thelia\Domain\Taxation\TaxEngine\TaxType\...`: `3.0.0-alpha1.sql` while migrating, `3.2.1.sql` or `3.3.0.sql` on a shop migrated earlier. |
| Tables in `utf8` (`utf8mb3`) | Nothing automatic: the conversion locks each table, so you run it once. See [Converting a database migrated from Thelia 2 to utf8mb4](./from-3.1-to-3.2.md#converting-a-database-migrated-from-thelia-2-to-utf8mb4). |

### Messages seeded by Thelia 2 modules

A module written for Thelia 2 often seeds its email messages with Smarty placeholders, such as `Payment of order {$order_ref}`. Thelia 3 renders the subject and the body of a message with Twig, and rewrites each plain Smarty variable `{$name}` into `{{ name }}` and each `{config key="store_name"}` into `{{ config('store_name') }}` before rendering, so the customer reads the order reference and the name of the shop.

Nothing else is rewritten. A Smarty modifier (`{$ref|upper}`), a property access (`{$order.ref}`) or another Smarty tag is left as it is, so rewrite these in Twig from the back office. A message that already contains `{{` is not touched. The rewrite applies to the subject and to the text stored in the database. It does not apply to a message rendered from a template file of the email theme.

## What stayed the same

You do not rewrite these:

- **Propel ORM**: same query API, same models. There is no `EntityManager` and no `flush()`, because every `->save()` writes at once. The setters are now strictly typed, so pass a `string` for a `DECIMAL`, and `1` or `0` instead of `true` or `false` for a `tinyint`.
- **Event-driven flow**: `Controller → dispatch(Event) → Action listener → Model::save()`. A controller never persists.
- **`TheliaEvents` constants**: event names are unchanged.
- **Module lifecycle methods**: `install()`, `update()`, `preActivation()`, `postActivation()`, etc. on `BaseModule`.
- **`module.xml` + `schema.xml`**: same format. `schema.xml` is only needed by a module that has tables.

## Migration checklist

### Front-office templates

- [ ] Convert `.html` Smarty templates to `.html.twig`
- [ ] Replace `{loop}` calls with the `resources()` Twig function (not the deprecated `loop()`)
- [ ] Replace `{intl l="..."}` with `{{ '...'|trans }}`
- [ ] Replace `{$VAR}` with `{{ var }}`
- [ ] Convert jQuery to Stimulus controllers, reactive UI to LiveComponents

### Back-office

- [ ] Rebuild back-office screens on the `default-twig` bundle (the Smarty `default` theme is retired)
- [ ] Move controllers to `#[Route]` attributes, queries to `Repository/`, presenters to `Service/`
- [ ] Declare hooks with the bundle's `#[AsHook]` attribute

### Emails and PDF

- [ ] Convert email templates to a `.html.twig` + `.txt.twig` pair, PDF templates to `.html.twig`
- [ ] Replace `{intl}` with `{{ '...'|trans({}, 'email', locale) }}` (domain `email` / `pdf`), and rewrite placeholders from `%ref` to `%ref%`
- [ ] Move i18n catalogs from `I18n/{locale}.php` to `translations/{domain}.{locale}.php`
- [ ] Port html2pdf `<page>` / `<page_header>` / `<page_footer>` / `[[page_cu]]` to CSS (`@page`, `position: fixed`, `counter(page)`)
- [ ] Rewrite Smarty `{extends}` layouts as Twig `{% extends %}` / `{% block %}`

### Modules

- [ ] Add static `configureServices()` to your module class; remove the `<services>` XML
- [ ] Replace `routing.xml` / `@Route` with `#[Route]` attributes in `Controller/`
- [ ] Remove `<hooks>`, `<loops>`, `<forms>` from `config.xml`; the base classes auto-register them
- [ ] Keep in `config.xml` **only** `<exports>`, `<imports>`, `<parameters>`, and any `<loop>` alias
- [ ] Replace `#[TaggedIterator]` / `#[TaggedLocator]` with `#[AutowireIterator]` / `#[AutowireLocator]`
- [ ] Replace `getAnnotationRoutePrefix()` with `getRoutePrefix()`
- [ ] Audit Propel setter calls for strict types (`setVisible(1)`, not `setVisible(true)`)

### API resources

- [ ] Move `ApiPlatform\Api\*` imports to `ApiPlatform\Metadata\*`
- [ ] Move `ApiPlatform\Exception\*` imports to `ApiPlatform\Metadata\Exception\*`
- [ ] Replace operation `openapiContext` with `openapi: new Operation(...)`
- [ ] If you extend `ObjectNormalizer`, switch to `NormalizerAwareInterface` (it is now `final`)
- [ ] Replace `ApiProperty::withBuiltinTypes()` with `withNativeType()`

### Testing

- [ ] Bootstrap the test DB with `php bin/test-prepare`
- [ ] Extend `IntegrationTestCase` / `ApiTestCase`
- [ ] Use `FixtureFactory` for test data

## Namespace stability

| Class / method | Status in Thelia 3 |
|----------------|--------------------|
| `Thelia\Module\BaseModule` | Stable |
| `Thelia\Controller\Front\BaseFrontController` | Stable |
| `Thelia\Controller\Admin\BaseAdminController` | Stable |
| `Thelia\Core\Event\TheliaEvents` | Stable |
| `Thelia\Core\Hook\BaseHook` | Stable |
| `Thelia\Form\BaseForm` | Stable |
| `Thelia\Core\Template\Element\BaseLoop` | Stable; still supported, but prefer API resources for new code |
| `BaseModule::getAnnotationRoutePrefix()` | **Deprecated**; use `getRoutePrefix()` |

## See also

- [Architecture](../architecture/index.md): how Thelia 3 is built
- [Front-Office](../front-office/index.md): Twig and Symfony UX
- [Modules](../modules/index.md): writing a module for Thelia 3
- [Testing](../testing/index.md): the test framework
