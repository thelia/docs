---
title: Configuration
sidebar_position: 4
---

# Configuration

Thelia 3 uses Symfony's configuration system with environment variables and YAML files.

## Environment variables

### .env files

Thelia uses the standard Symfony `.env` file hierarchy:

| File | Purpose | Committed |
|------|---------|-----------|
| `.env` | Default values | Yes |
| `.env.local` | Local overrides | No |
| `.env.test` | Test defaults | Yes |
| `.env.test.local` | Test local overrides | No |

### Key variables

The `.env` file of the `thelia/thelia` repository ships these values:

```bash
# Application
APP_ENV=dev
APP_SECRET=

# Database, set in .env.local
DATABASE_HOST=
DATABASE_PORT=3306
DATABASE_NAME=
DATABASE_USER=
DATABASE_PASSWORD=

# Mailer
MAILER_DSN=null://null

# Lock
LOCK_DSN=flock

# Background jobs: empty means no queue, every job runs at once
MESSENGER_TRANSPORT_DSN=

# CORS
CORS_ALLOW_ORIGIN='^https?://(localhost|127\.0\.0\.1)(:[0-9]+)?$'

# API tokens (JWT), lifetimes in seconds
JWT_SECRET_KEY=%kernel.project_dir%/config/jwt/private.pem
JWT_PUBLIC_KEY=%kernel.project_dir%/config/jwt/public.pem
JWT_PASSPHRASE=
JWT_TOKEN_TTL=3600
JWT_REFRESH_TOKEN_TTL=2592000

# Base URL of the addresses built outside a request, in a command for instance
DEFAULT_URI=http://localhost

# Active themes
ACTIVE_ADMIN_TEMPLATE=default-twig
ACTIVE_FRONT_TEMPLATE=flexy

# Application cache, empty keeps it on the local file system
THELIA_CACHE_DSN=
```

`bin/install` writes a random `APP_SECRET` to `.env.local` when none is set. In a project created
from `thelia/thelia-project`, the Symfony Flex recipes write the `.env`. It has no `DATABASE_*`,
`JWT_REFRESH_TOKEN_TTL` nor `THELIA_CACHE_DSN` line, and it adds the variables of the other
packages, such as the Stripe and AI keys.

Other variables are read when you set them:

| Variable | Default | Effect |
| --- | --- | --- |
| `THELIA_PASSWORD_HASH_COST` | the PHP default | The bcrypt cost of the password hashes. |
| `THELIA_DATA_ACCESS_CACHE` | `0` | `1` turns on the cache of the data read by the front through `resources()`. |
| `THELIA_DATA_ACCESS_CACHE_TTL` | `3600` | How long an entry of that cache lives, in seconds. |

### Background jobs and recurring tasks

These variables decide whether mails, exports, imports and the jobs of modules wait in a queue
for a worker, and when the recurring tasks run. Only `MESSENGER_TRANSPORT_DSN` is written in
`.env`. The others take the default below when they are not set.

| Variable | Default | Effect |
| --- | --- | --- |
| `MESSENGER_TRANSPORT_DSN` | empty | The queue of the jobs. Empty, every job runs at once in the request that dispatched it. `doctrine://default` keeps the queue in the shop database. |
| `MESSENGER_HEAVY_TRANSPORT_DSN` | derived from `MESSENGER_TRANSPORT_DSN` | The queue of the back-office exports and imports. |
| `MESSENGER_FAILURE_TRANSPORT_DSN` | `doctrine://default?queue_name=failed` | Where the jobs that failed every attempt are kept. |
| `THELIA_SCHEDULE_SALE_CHECK` | `* * * * *` | When `sale:check-activation` runs. Empty disables it. |
| `THELIA_SCHEDULE_MAINTENANCE_PURGE` | `30 3 * * *` | When `maintenance:purge` runs. Empty disables it. |
| `THELIA_SCHEDULE_FAILED_JOBS_PURGE` | `0 4 * * *` | When `thelia:messenger:purge-failed` runs. Empty disables it. |
| `THELIA_SCHEDULE_CURRENCY_RATES` | empty | When `currency:update-rates` runs. Off by default. |
| `THELIA_SCHEDULE_REPORT_MAILS` | `*/15 * * * *` | When `report:send-due` runs. Empty disables it. |
| `THELIA_SCHEDULE_SUBSCRIPTION_BILLING` | `*/15 * * * *` | When `subscription:bill-due` runs. Empty disables it. |
| `THELIA_SCHEDULE_CONTENT_PUBLICATION` | `* * * * *` | When `content:publish-scheduled` runs. Empty disables it. |
| `THELIA_SCHEDULE_STOCK_RESERVATION_PURGE` | `*/10 * * * *` | When `stock:reservation:purge` runs. Empty disables it. |
| `THELIA_SCHEDULE_ORDER_UNPAID_FOLLOWUP` | `20 * * * *` | When `order:unpaid-followup` runs. Empty disables it. |
| `THELIA_SCHEDULE_ORDER_RETURN_EXPIRY` | `45 3 * * *` | When `order-return:expire-unanswered` runs. Empty disables it. |
| `THELIA_SCHEDULE_ORDER_APPROVAL` | `10 * * * *` | When `order-approval:process` runs. Empty disables it. |
| `THELIA_SCHEDULE_QUOTE_EXPIRY` | `50 3 * * *` | When `quote:expire` runs. Empty disables it. |

The recurring tasks only run when a worker consumes the `scheduler_thelia` transport. Naming a
queue in `MESSENGER_TRANSPORT_DSN` without running a worker leaves the mails undelivered. See the
[background jobs reference](../reference/background-jobs.md#configuration) for the details of
each variable, and [Running the workers](./background-workers.md) to run them.

### Database configuration

Database credentials are set as individual environment variables, not as a `DATABASE_URL` string:

```bash
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=thelia
DATABASE_USER=thelia
DATABASE_PASSWORD=your_password
```

`bin/install` writes them to `.env.local` during setup. The `.ddev/config.yaml` of the
`thelia/thelia` repository injects them in the container. In a project created from
`thelia/thelia-project`, DDEV writes them to `.env.local`, see
[DDEV](./ddev.md#building-a-store).

## Symfony configuration

The core ships its own defaults for the framework, API Platform, Twig and security. The
`thelia/thelia` repository only tracks three files in `config/packages/`:

```
config/packages/
├── api_platform.yaml
├── liip_imagine.yaml
└── monolog.yaml
```

`composer install` then runs the Symfony Flex recipes of the installed packages, which write
the other files, such as `framework.yaml`, `security.yaml` or `lexik_jwt_authentication.yaml`.

:::info No Doctrine
Thelia uses Propel ORM, not Doctrine. There is no `doctrine.yaml`.
:::

### Framework, API Platform and Twig

The defaults are in `core/lib/Thelia/Config/Resources/packages/`, in `framework.php`,
`api_platform.php` and `twig.php`. A key you set in `config/packages/` wins over the default of
the core:

```yaml
# config/packages/api_platform.yaml
api_platform:
    title: My shop API
```

### Security

The core declares the user providers for the administrators and the customers, the
`frontLogin`, `adminLogin`, `mcp` and `api` firewalls and their access control rules. What a
project declares in its security configuration is merged with them by key. The Thelia core
authenticates both administrators and customers.

## Thelia configuration

### Store settings

In the back office, **Configuration > Store info** holds the store name, the company and the
contact details. The default currency is set in **Configuration > Currencies** and the default
language in **Configuration > Languages and URLs**.

### Theme configuration

```bash
php Thelia template:set frontOffice flexy
php Thelia template:set backOffice default-twig
```

### Overriding a stored variable from the environment

Every variable of the `config` table can be overridden by an environment variable, which is handy for values that differ between your machines and your servers without touching the database.

The name is derived from the variable name: uppercase, with `.` and `-` replaced by `_`. So `store_name` is overridden by `STORE_NAME`, and `rewriting_enable` by `REWRITING_ENABLE`.

```bash
# .env.local
STORE_NAME="My shop, staging"
REWRITING_ENABLE=0
```

The override happens when the value is read (`Config::getValue()`), so it applies to `ConfigQuery::read()` and to everything built on it. The database row is left untouched: remove the environment variable and the stored value applies again.

The override is applied each time the value is read, and never kept in the shared configuration cache. A process started with the new variable reads it without a cache clear.

A variable of the form `FEATURE_FLAG_<KEY>` switches a feature flag the same way. See [Feature flags](../architecture/feature-flags.md). Where secrets such as passwords and keys belong is described in [Where secrets go](../security/secrets.md).

## Caching

### Clear cache

```bash
# Development
php Thelia cache:clear

# Production
php Thelia cache:clear --env=prod

# DDEV
ddev exec php Thelia cache:clear
```

`cache:clear` empties the container cache, in `var/cache/<env>`: the compiled service
container, the routes, the translations, the compiled templates.

What the shop computed and reads back later, so catalog payloads, API refresh tokens and
rate limit counters, is the application cache. It is held in separate pools that survive
`cache:clear`, and `THELIA_CACHE_DSN` moves those pools to a shared server such as Redis.
`php Thelia thelia:cache:clear`, and the button under Configuration > Advanced configuration,
also empty the catalog pool; `php Thelia cache:pool:clear <pool>` empties one pool and
nothing else. See [Application cache](./application-cache.md).

## Debug mode

```bash
# Development (default)
APP_ENV=dev
# APP_DEBUG is derived from APP_ENV

# Production
APP_ENV=prod
```

:::warning
Never set `APP_ENV=dev` in production. It exposes sensitive information via the debug toolbar and profiler.
:::

## Mail configuration

The mail server of the shop is set in the back office, under **Configuration > Mailing
system**. When the `MAILER_DSN` variable is defined, it wins over that screen, which becomes
read only:

```bash
# .env.local
MAILER_DSN=smtp://user:password@smtp.example.com:587

# Send nothing, the value of the .env of a new shop
MAILER_DSN=null://null
```

A new shop therefore sends no mail. Set `MAILER_DSN` to your mail server in `.env.local`. To use
the screen of the back office instead, remove `MAILER_DSN` from the `.env` files, delete
`config/packages/mailer.yaml`, which requires the variable, and clear the cache.

## Next steps

- [First Steps](./first-steps): create your first content
- [Architecture](../architecture/index.md): understand the system
- [Module Development](../modules/index.md): extend Thelia
