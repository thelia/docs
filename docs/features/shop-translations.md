---
title: Shop translations
sidebar_position: 37
---

# Shop translations

Added in Thelia 3.5.

The translations screen of the back office changes the wording of a Twig theme (shop, back office, e-mail or PDF) without touching the theme. Your changes are written to `local/I18n/symfony/`, which no theme update overwrites.

- Keep `local/I18n/symfony/` across deployments, and do not version it.
- On several web servers, share the directory or copy it to each server.
- Give `admin.configuration.translations` with update to the profiles that translate.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/shop-translations.md) describes how it works.
