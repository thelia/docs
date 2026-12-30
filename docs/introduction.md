---
title: Introduction
slug: /
sidebar_position: 1
---

# Thelia 3

Thelia is an open-source e-commerce platform built on **PHP 8.3 to 8.5**, **Symfony 7.4 LTS**, **API Platform 4.4** (standalone), and **Propel ORM**.

Version 3 introduces a modern front-office powered by Twig and Symfony UX, a full REST API, and a domain-layer architecture. The back-office has been ported to a Twig bundle (`default-twig`) on the same stack.

:::tip Are you a merchant?
This documentation is for developers and integrators. If you run a shop and use the back office, the [Thelia Academy](https://academy.thelia.net/en/) has step-by-step guides with no code.
:::

## At a glance

| Layer | Technology |
|-------|-----------|
| Framework | Symfony 7.4 LTS |
| ORM | Propel 2 (not Doctrine) |
| API | API Platform 4.4 standalone (`api-platform/symfony`), JWT authentication |
| Front-office | Twig, LiveComponents, TwigComponent, Stimulus |
| Back-office | Twig (`default-twig` bundle), Repositories + UiComponents, Hooks |
| Default front theme | Flexy, built with Tailwind CSS, more than 100 components |

## How data flows

```
Browser → Symfony Router → Twig Template
                              ↓
                     resources('/api/front/products')
                              ↓
                     DataAccessService (no HTTP overhead)
                              ↓
                     API Platform → Propel ORM → Database
```

Templates call the API internally through `DataAccessService`. External clients (mobile apps, SPAs) call the same API over HTTP.

## Quick start

```bash
git clone https://github.com/thelia/thelia.git && cd thelia

# With DDEV (recommended)
ddev start && ddev composer install
ddev exec php bin/install \
  --frontoffice_theme=flexy --backoffice_theme=default-twig \
  --pdf_theme=default --email_theme=default \
  --with-demo --with-admin \
  --admin_login=thelia --admin_password=thelia \
  --admin_first_name=thelia --admin_last_name=thelia \
  --admin_email=thelia@example.com

# Without DDEV
composer install
DATABASE_HOST=localhost DATABASE_NAME=thelia DATABASE_USER=root DATABASE_PASSWORD=secret \
  php bin/install \
  --frontoffice_theme=flexy --backoffice_theme=default-twig \
  --pdf_theme=default --email_theme=default
```

The theme flags pick the front-office theme (`flexy`) and the Twig back-office bundle (`default-twig`). When the install finishes, open the front-office in your browser and the back-office at `/admin`.

## What's new in Thelia 3

Compared to [Thelia 2](/docs/2.x):

- Twig replaces Smarty in the front-office.
- API Platform provides a full REST API, announced as "coming soon" in v2.
- LiveComponents enable reactive UIs without JavaScript.
- Domain facades (Cart, Customer, Checkout) encapsulate business logic.
- `bin/install` is a standalone installer that runs without the Symfony kernel.
- A testing framework ships with `IntegrationTestCase` and `FixtureFactory`.

The back-office has been ported to a Twig bundle (`default-twig`) built on Bootstrap 5, Twig and Stimulus. It is the only back-office Thelia 3 installs. The Smarty back-office of Thelia 2 (`thelia/backoffice-default-template`) is no longer installed or maintained.

## Documentation structure

The sections build on each other, from installation to reference:

1. [Getting Started](./getting-started/index.md): install and configure Thelia
2. [Architecture](./architecture/index.md): understand the system design
3. [Front-Office](./front-office/index.md): build pages with Twig and Symfony UX
4. [API](./api/index.md): REST endpoints, resources, filters
5. [Back-Office](./back-office/index.md): Twig admin bundle, repositories, hooks
6. [Modules](./modules): create and distribute extensions
7. [Testing](./testing/index.md): write tests with IntegrationTestCase
8. [Reference](./reference/index.md): events, forms, CLI commands, i18n

## Requirements

- PHP 8.3, 8.4 or 8.5 (8.4 or 8.5 recommended) with extensions: PDO_MySQL, openssl, intl, gd, curl, dom, fileinfo, mbstring, zip
- MariaDB 10.11 or later (recommended), or MySQL 8.x
- Composer 2+

## Community

- [GitHub](https://github.com/thelia/thelia): source code and issues
- [Discord](https://discord.gg/YgwpYEE3y3): real-time chat

Thelia is licensed under [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.en.html).
