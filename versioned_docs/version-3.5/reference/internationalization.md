---
title: Internationalization
sidebar_position: 3
---

# Internationalization

The front-office, the back-office, the emails and the PDF of Thelia are all translated, and a store can define as many languages as it needs under **Configuration > Languages and URLs**. This page covers how to translate strings in Twig templates and in PHP, and how translations are stored so that a merchant's edits survive a code update.

## In Twig templates

Templates translate with Symfony's native `|trans` filter. The first argument is the source string (the English text doubles as the key), the second is the map of placeholder values, the third is the domain, and the fourth is the target locale:

```twig
{{ 'Welcome!'|trans }}

{# with a placeholder #}
{{ 'Hello, %name%!'|trans({'%name%': customer.firstname}) }}

{# with an explicit domain #}
{{ 'Thank you for your order!'|trans({}, 'email') }}

{# with an explicit domain and locale #}
{{ 'Thank you for your order!'|trans({}, 'email', locale) }}
```

When many strings in a template share the same domain, declare it once at the top with `trans_default_domain` and drop the domain argument on each call:

```twig
{% trans_default_domain 'messages' %}

{{ 'Save'|trans }}
{{ 'Cancel'|trans }}
```

:::note Emails and PDF pass the domain and locale explicitly
The shipped email and PDF templates do not use `trans_default_domain`. They pass the domain (`email` / `pdf`) and the target `locale` on every call: `{{ '…'|trans({}, 'email', locale) }}`. A mail is often rendered outside the customer's request, so pinning the locale on each string keeps the rendering correct. See [Emails and PDF](./emails-and-pdf.md#translations).
:::

### Placeholders

`|trans` substitutes placeholders wrapped in percent signs, `%name%`. The same token appears in the catalog key and in the parameter map:

```twig
{{ 'Your order confirmation Nº %ref%'|trans({'%ref%': order_ref}, 'email', locale) }}
```

```php
// email.fr_FR.php
return [
    'Your order confirmation Nº %ref%' => 'Confirmation de votre commande Nº %ref%',
];
```

:::caution `%name%` (Symfony) vs `%name` (legacy Thelia)
The Symfony `|trans` filter expects `%name%`. The legacy Thelia translator (used by the old Smarty `{intl}` plugin, and still by the core and modules, see [below](#in-php)) uses a single leading `%`, as in `%ref`. When you migrate a Smarty template to Twig, rewrite the placeholders accordingly.
:::

### Formatting dates, numbers, money and addresses

Locale-aware formatting is done with the Twig **functions** the `TwigEngine` module provides. They mirror the Smarty `{format_*}` plugins and keep the Thelia semantics: the language format configured in the admin, the store currency, the address format for a country:

```twig
{{ format_date(order.CREATE_DATE, 'datetime') }}   {# date, time or datetime #}
{{ format_number(1246.12, 2) }}
{{ format_money(order.TOTAL_TAXED_AMOUNT, order.CURRENCY) }}
{{ format_address(order.DELIVERY_ADDRESS, locale)|raw }}
```

:::note Functions, not filters
`format_date`, `format_number`, `format_money` and `format_address` are Twig **functions** (called as `format_date(...)`), not filters. Symfony's `IntlExtension` already registers `format_date` and `format_number` as filters with ICU semantics, and Thelia filters under the same names would silently shadow them. Using functions keeps both available and preserves the Thelia formatting rules. The logic lives in the engine-agnostic core `FormatService`, so the values are identical whatever the template engine.
:::

## In PHP

Core code and modules translate through the Thelia `Translator`, a singleton wrapping the Symfony translator:

```php
use Thelia\Core\Translation\Translator;

Translator::getInstance()->trans('A string that needs translation');
```

Pass dynamic values as placeholders (single leading `%`, the legacy Thelia convention):

```php
Translator::getInstance()->trans(
    'A string with %variable',
    ['%variable' => $myVariable],
);
```

The third argument is the domain. In a module, use the module's own domain, stored as a constant on the module base class:

```php
Translator::getInstance()->trans(
    'A string with %variable',
    ['%variable' => $myVariable],
    MyModule::DOMAIN_NAME,
);
```

## Domains

A domain is a named set of messages. Splitting translations by domain keeps a module's strings from colliding with the core's. Thelia defines:

| Domain | Contents |
|--------|----------|
| `core` | Thelia core strings |
| `messages` | Default Symfony domain, used by the Twig front-office |
| `backoffice` | The `default-twig` back-office theme, from 3.5 |
| `email` | The active email template's strings |
| `pdf` | The active PDF template's strings |
| `<module_code>` (e.g. `paypal`) | A module's core strings |
| `<module_code>.bo.<template>` | A module's back-office template strings |
| `<module_code>.fo.<template>` | A module's front-office template strings |
| `global` | The local override layer (see [below](#the-base-and-override-model)) |

Two translators coexist in Thelia 3. The Twig front-office and back-office, and the email and PDF templates, use the **Symfony translator** (`|trans`, domains `messages` / `backoffice` / `email` / `pdf`). The core and the modules still use the **Thelia translator** (`Translator::getInstance()`, domains `core` / `<module_code>`, and the `global` override layer). Converging on a single translator is planned for a future release.

The back-office theme has its catalogues in `translations/backoffice.<locale>.php`. Its templates call `|trans` without a domain, and on `/admin` those calls read `backoffice`. A project that overrides a back-office text in `translations/messages.<locale>.*` moves it to `translations/backoffice.<locale>.*`, and code that translates such a text outside `/admin` names the domain.

## The base and override model

Translations come from two layers, and a merchant's edits must never be lost when the code is updated. Thelia separates them:

- **Base layer: versioned, shipped with the code.** The core strings live in `core/lib/Thelia/Config/I18n/{locale}.php`, and a template's or a module's strings in its own `I18n/{locale}.php`. The back-office, email and PDF catalogs live in `translations/{domain}.{locale}.php`, and Flexy's in `translations/messages.{locale}.yaml`. These files are part of the package and are overwritten by an update.
- **Override layer: local, not versioned.** For the strings of the Thelia translator, merchant edits made in the back-office are written to `local/I18n/{locale}.php`, loaded as the `global` domain. This directory is `.gitignore`d, so a `git push` or a package update never touches it.

The override layer **wins** at resolution: `Translator::trans()` checks the `global` domain first and returns the override if it finds one, before falling back to the base domain. A translation edited in the back-office therefore takes precedence over the shipped string, and survives the next code update.

### The overlay of the Symfony translator

From Thelia 3.5, the edits made to a Twig theme are written to `local/I18n/symfony/<domain>.<locale>.yaml`, one file per domain and locale. The framework translator reads these files after every catalogue, so a key defined there replaces the wording of the theme without touching it. Do not version the directory, keep it across deployments, and share or copy it between web servers. The next page shows the new wording, without a cache clear.

```yaml
# local/I18n/symfony/messages.fr_FR.yaml
Search: Trouver
Cart: Panier
```

A module can write these files with `Thelia\Core\Translation\Overlay\TranslationOverlayWriter` and list the messages of a theme, layer by layer, with `Thelia\Core\Translation\Layer\TranslationLayerReader`. [Shop translations](../features/shop-translations.md) covers the screen.

### Editing translations in the back-office

Translations are edited under **Configuration > Translations**. The strings are collected automatically from the selected source (the core, a template, a module), and you enter a translation for any language defined in your store. Saving writes to the local override layer (`local/I18n`, or `local/I18n/symfony` for a Twig theme), not to the versioned files.

### Developer mode

A "developer mode" writes the **versioned** base files instead of the override layer. It is meant for a contributor working on the shipped translations, not for a merchant, so it is available only when the application runs in debug mode (`APP_ENV=dev`). On a production instance the toggle is hidden and every save goes to the override layer, which is what keeps merchant edits and code updates from ever conflicting.

The back-office controller reads `kernel.debug` and sets it on the translation event (`TranslationEvent::setDeveloperMode()`), and the core write listener is a no-op for the versioned files unless developer mode is explicitly on.

For a Twig theme, developer mode writes `<domain>.<locale>.yaml` into the theme only when Composer did not install it and the translator reads YAML there. In every other case it writes to `local/I18n/symfony/`, and the screen says which file it writes.

### Contributing translations upstream

There is no command to promote a local override into the versioned base files. The maintainers coordinate the translations of Thelia before each release, so a translation you want to contribute back is proposed on the [Crowdin project of Thelia](https://crowdin.com/project/thelia), which the back-office translation screen links to, on [Discord](https://discord.gg/YgwpYEE3y3) or on [GitHub](https://github.com/thelia/thelia). It then ships in a release as a base file.

### Pruning orphaned overrides

When a base string is removed from the code, an override that still references it becomes orphaned. It does no harm, but it is dead weight. The `i18n:prune-overrides` command reports these orphans (dry-run by default) and removes them with `--force`:

```bash
# list orphaned overrides across every local locale file
php Thelia i18n:prune-overrides

# restrict to one locale
php Thelia i18n:prune-overrides --locale=fr_FR

# actually remove them
php Thelia i18n:prune-overrides --locale=fr_FR --force
```

An override is reported when its source string is absent from the base catalogs loaded for that locale. Review the list before forcing, especially on a partially translated locale. The command never touches the versioned base files. See [`i18n:prune-overrides`](./cli/i18n_prune_overrides.md).

## Content without a translation

The texts of the catalog (titles, descriptions, slugs) are stored per language. When an item has no text in the language the visitor asked for, the `default_lang_without_translation` setting (**Configuration > Languages and URLs**) decides what the front office does:

| Value | An item without a text in the requested language |
|-------|--------------------------------------------------|
| `1` (the default) | Shows the text of the default language. |
| `0` (strict mode) | Shows no text. The front loops that extend `BaseI18nLoop` leave the item out of their results, and the `attr()` lookups return no text for it. |

In the default mode the cart shows the default-language title of a product that has no title in the visitor's language. The setting applies to the files of an image or a document the same way, see [Product media](../front-office/product-media.md).

In PHP, `ConfigQuery::getDefaultLangWhenNoTranslationAvailable()` returns the mode as an integer, `Lang::REPLACE_BY_DEFAULT_LANGUAGE` (`1`) or `Lang::STRICTLY_USE_REQUESTED_LANGUAGE` (`0`), whether the setting is stored, missing or overridden by an environment variable. Compare it with these constants. A class that extends `ConfigQuery` and overrides the method has to declare the `int` return type.

## Legacy Smarty

The legacy `default` back-office theme (Smarty) translated with the `{intl}` plugin and the `{format_date}` / `{format_number}` / `{format_money}` / `{format_address}` plugins. That theme is no longer installed as of Thelia 3.2. For its syntax, see [Smarty plugins](./smarty-plugins/index.md).

## Learn more

- [Emails and PDF](./emails-and-pdf.md): the `email` / `pdf` domains and their catalogs
- [`i18n:prune-overrides`](./cli/i18n_prune_overrides.md): clean up orphaned overrides
- [Smarty plugins](./smarty-plugins/index.md): the legacy `{intl}` / `{format_*}` reference
