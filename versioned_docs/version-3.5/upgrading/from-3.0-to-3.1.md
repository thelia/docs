---
title: Updating from 3.0 to 3.1
sidebar_position: 2.1
---

# Updating from 3.0 to 3.1

This page lists what is specific to the move from Thelia 3.0 to 3.1, patch releases 3.1.1
to 3.1.6 included. The procedure itself (backup, Composer, database script, cache, assets,
modules) is on [Update](./update.md). Moving on to 3.2 is covered in
[Updating from 3.1 to 3.2](./from-3.1-to-3.2.md).

## Before you update

Two changes of the 3.1.0 release show up in production without anything being asked for, and
both concern integrations that call the API.

The API caps a page at one hundred items. A caller asking for more receives one hundred items
and no error, so an integration that walks a catalogue in a single call has to move to
paginated reads. A project that needs another ceiling redefines
`pagination_maximum_items_per_page` in its own `api_platform` configuration:

```yaml
# config/packages/api_platform.yaml
api_platform:
    defaults:
        pagination_maximum_items_per_page: 500
```

The API also limits its rate. An anonymous caller gets two hundred requests a minute, an
authenticated customer eight hundred and the administration two thousand. Failed login attempts are
capped at ten and token refreshes at twenty. Each ceiling is set by a `THELIA_API_RATE_LIMIT_*`
environment variable, and a list of addresses and CIDR ranges exempts trusted callers, which is what
a payment gateway or a data feed needs. See [Rate
limiting](https://doc.thelia.net/docs/api/rate-limiting).

Three more points to check before you update:

- An updated shop and a fresh install differ on one row. The terms and conditions consent is
  created mandatory on a fresh install, and optional on an updated shop, so that a theme
  which does not render the consent box yet cannot block the checkout. Switch it to mandatory
  from the consent configuration screen once the theme shows it. See
  [Consents at payment](../features/checkout.md#consents-at-payment).
- The connection now names its character set in the DSN, `utf8mb4`, when the DSN named none.
  A DSN written in a `database.yml` is taken as it is, so a shop that picked its own keeps
  it. A database inherited from a Thelia 2 migration whose tables stayed in `latin1` has to
  name its set in the DSN before updating.
- Every response carries `X-Frame-Options: SAMEORIGIN` unless the shop already sets the
  header. A shop displayed in an iframe on another domain has to write its own value. See
  [Default response headers](../security/http-headers.md).

## Packages and themes

`thelia/setup` and `thelia/config` ship as 3.1.1 with this core, because their 3.1.0 tags were
published early and lack the last tables of the release. Updating through `thelia/thelia-skeleton`
picks the right ones on its own.

The themes follow the core. Flexy 1.1.0, default-twig 1.1.0, email 1.1.0 and pdf 1.1.0 need a 3.1
core, because they render the checkout steps, the consent boxes, the offered cart lines, the
reserved sales and the order returns this release adds. Rebuild the cache and the theme assets as
described in [Update](./update.md).

## Patch release 3.1.1

3.1.1 is a security release of the 3.1 line, without any breaking change. It ships
`setup/update/sql/3.1.1.sql`, which changes no schema and only records the new version.
`thelia/setup` ships as 3.1.2 with this core, and `thelia/config` does not change and stays at
3.1.1.

- Uploaded SVG images are sanitized more strictly and only reach the image cache once
  sanitized. After the update, empty the image cache:

  ```bash
  php bin/console image-cache:clear
  ```

- Update the back-office theme `thelia/backoffice-default-twig-template` to 1.1.1 at the same
  time. It runs the store logo and banner through the same checks, and the combinations and
  default price forms of a product only save through a POST that carries the form token.
- A fresh install no longer dies at boot on `thelia/thelia-library-module` 2.0.10, which relies on a
  class of the 3.2 core. The core now declares a conflict with that release, so Composer keeps
  2.0.9.

## Patch release 3.1.2

3.1.2 is a security release of the 3.1 line, without any breaking change. It ships
`setup/update/sql/3.1.2.sql`, which changes no schema and records the new version, so that the
update runs and protects the documents already published. `thelia/setup` ships as 3.1.3 with this
core, its 3.1.2 tag being already taken, and `thelia/config` does not change and stays at 3.1.1. The
full notes are on the [GitHub release](https://github.com/thelia/thelia/releases/tag/3.1.2).

The 3.1 series has received no fix since 29 October 2026 (see
[Security policy](../security/security-policy.md#supported-versions)): move on to a supported
series, starting with [Updating from 3.1 to 3.2](./from-3.1-to-3.2.md).

To stay on 3.1, update the core and the setup package rather than the skeleton. The project
keeps the 3.1 line of the skeleton, so Composer keeps the core on 3.1:

```bash
composer update thelia/core thelia/setup --with-all-dependencies
php local/setup/update.php
php Thelia cache:warmup --env=prod
```

The core refuses a back-office theme `thelia/backoffice-default-twig-template` older than 1.1.2,
which carries the same CSV export fix for the newsletter subscribers. Update it to 1.1.2 at the same
time. The front theme does not change.

3.1.2 fixes the three advisories 3.2.1 fixes on the 3.2 line:
[GHSA-5524-qfxp-33v9](https://github.com/thelia/thelia/security/advisories/GHSA-5524-qfxp-33v9),
[GHSA-7wrm-pcw6-4g9m](https://github.com/thelia/thelia/security/advisories/GHSA-7wrm-pcw6-4g9m)
and
[GHSA-gcgv-f8rf-w2wc](https://github.com/thelia/thelia/security/advisories/GHSA-gcgv-f8rf-w2wc).
The [release notes](https://github.com/thelia/thelia/releases/tag/3.1.2) describe each fix on
this line. The steps that follow the update are the same as on 3.2.1:

- on nginx, add the document cache block to the server block (see
  [Nginx configuration](../getting-started/nginx-configuration.md#document-cache));
- on Apache, the update script writes `public/cache/documents/.htaccess`, which needs the
  `FileInfo` override and `mod_headers` (see
  [Apache configuration](../getting-started/apache-configuration.md#htaccess-files));
- list the files uploaded before the update and remove the ones the command finds, as
  [Files uploaded before the update](./from-3.1-to-3.2.md#files-uploaded-before-the-update)
  describes. In 3.1.2 as well, deleting an image or a document over the admin API removes its
  row only, and deleting it from the back office leaves its copy under `public/cache/`.

## Patch release 3.1.3

3.1.3 is a maintenance release of the 3.1 line with the fixes 3.2.2 brings to the 3.2 line: coupons
and automatic promotions, the refund of a return that carries the postage, and a reserved operation
that showed to every visitor while it was not running. It ships `setup/update/sql/3.1.3.sql`, which
changes no schema and records the new version. `thelia/setup` ships as 3.1.4 with this core, because
its 3.1.3 tag was already taken. `thelia/config` stays at 3.1.1 and the themes do not change. The full
notes are on the [GitHub release](https://github.com/thelia/thelia/releases/tag/3.1.3).

To stay on 3.1, update the core and the setup package rather than the skeleton:

```bash
composer update thelia/core thelia/setup --with-all-dependencies
php local/setup/update.php
php Thelia cache:warmup --env=prod
```

The coupons saved from the back-office need the same step as on 3.2.2, and modules see the same
changes. See [Patch release 3.2.2](./from-3.1-to-3.2.md#patch-release-322).

## Patch release 3.1.4

3.1.4 is a security release of the 3.1 line with the fix 3.2.3 brings to the 3.2 line for
[GHSA-q679-2j8v-rh79](https://github.com/thelia/thelia/security/advisories/GHSA-q679-2j8v-rh79): a
signed-in customer updating their account through the front API could write account fields reserved
to the administration, and empty their own e-mail. It ships `setup/update/sql/3.1.4.sql`, which
changes no schema and records the new version. `thelia/setup` ships as 3.1.5 with this core, because
its 3.1.4 tag was already taken. `thelia/config` stays at 3.1.1 and the themes do not change. The full
notes are on the [GitHub release](https://github.com/thelia/thelia/releases/tag/3.1.4).

To stay on 3.1, update the core and the setup package rather than the skeleton:

```bash
composer update thelia/core thelia/setup --with-all-dependencies
php local/setup/update.php
php Thelia cache:warmup --env=prod
```

Modules see the same change as on 3.2.3: see
[Patch release 3.2.3](./from-3.1-to-3.2.md#patch-release-323).

## Patch releases 3.1.5 and 3.1.6

These two security releases are the last ones of the 3.1 line. They bring it the fixes of 3.2.4
and 3.2.5 and are installed with the same commands as 3.1.4. `thelia/setup` ships as 3.1.6 with
the 3.1.5 core and as 3.1.7 with the 3.1.6 core.

3.1.5 enforces the usage limits of the coupons on paid and pending orders. It adds the setting
`coupon_unpaid_order_hold_days`, described in
[Patch release 3.2.4](./from-3.1-to-3.2.md#patch-release-324). 3.1.6 refuses with 422 a return
request that names a return line which already exists.
