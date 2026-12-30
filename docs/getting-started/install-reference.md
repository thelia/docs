---
title: Install Reference
sidebar_position: 6
---

# bin/install Reference

`bin/install` is a standalone script that sets up Thelia without requiring the Symfony kernel. It works around a chicken-and-egg problem: you need a database to boot the kernel, but you need the kernel to create the database.

## How it works

The script runs in two phases:

**Standalone phase** (no kernel needed):

1. Checks permissions on the `var/`, `public/` and `local/` directories
2. Checks the module descriptors
3. Refuses a database that holds customers or orders other than demo data, unless `--erase-existing-data` is given
4. Creates the database if it does not exist
5. Applies the core schema (`thelia.sql` + `insert.sql`), which drops the tables already there
6. Generates a form secret for CSRF protection
7. Writes the database credentials to `.env.local`, with a random `APP_SECRET` when none is set, and a `THELIA_ENCRYPTION_KEY` when none is given. The file is readable by its owner only
8. Registers all modules and applies their SQL schemas

**Kernel phase** (boots Symfony for these steps only):

9. Generates the JWT key pair the API authenticates with
10. Configures and installs templates
11. Runs the post-activation hooks of the modules
12. Imports demo data (if `--with-demo`)
13. Creates admin user (if `--with-admin`)
14. Builds the assets

## Assets

The last step runs `importmap:install`, `tailwind:build`, then `sass:build`. All three read the
templates that step 10 selected, which is why they run at the end. `importmap:install` and
`tailwind:build` build the front-office assets. `sass:build` compiles the back-office stylesheet.

None of these commands belongs to the core. They come from packages the templates require,
`symfony/asset-mapper` and `symfonycasts/tailwind-bundle` for the Flexy front office,
`symfonycasts/sass-bundle` for the `default-twig` back office. `bin/install` skips whichever one
the console does not carry, so a template built on another pipeline installs without an error.

## Options

### Theme options

| Option | Default | Description |
|--------|---------|-------------|
| `--frontoffice_theme` | `flexy` | Front-office template |
| `--backoffice_theme` | `default-twig` | Back-office template. `default-twig` is the Twig admin and the only back-office the core installs. The Smarty `default` one is no longer installed or maintained |
| `--pdf_theme` | `default` | PDF template |
| `--email_theme` | `default` | Email template |

Each of these also reads an environment variable when the flag is absent: `ACTIVE_FRONT_TEMPLATE`,
`ACTIVE_ADMIN_TEMPLATE`, `ACTIVE_PDF_TEMPLATE`, `ACTIVE_EMAIL_TEMPLATE`.

### Setup options

| Option | Default | Description |
|--------|---------|-------------|
| `--with-demo` | - | Import demo catalog |
| `--skip-demo-images` | - | With `--with-demo`, import the catalog without its images |
| `--with-admin` | - | Create admin user |
| `--strict-themes` | - | Remove the bundles of the templates you did not select |
| `--url` | `DEFAULT_URI` | Address the shop is served on, written to `url_site` (since 3.4.1) |
| `--default_language` | `en` | Language of the shop, as a code (`fr`) or a locale (`fr_FR`) |
| `--erase-existing-data` | - | Install over a database that holds customers or orders other than demo data. They are erased |
| `-h`, `--help` | - | List the options and stop |

`--skip-demo-images` passes `--skip-images` to `thelia:demo:import`. The demo catalog is created
without downloading or copying the product images, which makes the install noticeably faster. It has
no effect without `--with-demo`.

`--strict-themes` is off by default so that several templates of the same type can sit side by side
in one installation, for instance to switch a front-office theme without reinstalling. With the flag on, `bin/install` scans `templates/<type>/` and removes from
`config/bundles.php` every bundle belonging to a template other than the selected one. Use it for a
lean production install, not on a development checkout where you switch templates.

### Admin options (requires `--with-admin`)

| Option | Default | Description |
|--------|---------|-------------|
| `--admin_login` | `thelia` | Admin username |
| `--admin_password` | generated | Admin password. Without it, a random one is generated and printed once at the end |
| `--admin_first_name` | `Admin` | Admin first name |
| `--admin_last_name` | `Thelia` | Admin last name |
| `--admin_email` | `admin@thelia.net` | Admin email. It also becomes the recipient of the shop notifications when none is set |

## Database credentials

Credentials can be given either as CLI options or as environment variables. Each setting is resolved
in this order: **CLI option, then environment variable, then default.**

| Option | Variable | Required | Default | Description |
|--------|----------|----------|---------|-------------|
| `--database_host` | `DATABASE_HOST` | Yes | - | Database hostname |
| `--database_port` | `DATABASE_PORT` | No | `3306` | Database port |
| `--database_name` | `DATABASE_NAME` | Yes | - | Database name |
| `--database_user` | `DATABASE_USER` | Yes | - | Database user |
| `--database_password` | `DATABASE_PASSWORD` | Yes | - | Database password |

Host and name have no default, so the script exits with an error if neither the option nor the
variable is set. Whichever way you pass them, `bin/install` writes the resolved values to
`.env.local`.

In a clone of `thelia/thelia` run with DDEV, `.ddev/config.yaml` injects the variables, so no
database option is needed. In a project created from `thelia/thelia-project`, DDEV writes them to
`.env.local`, see [DDEV](./ddev.md#building-a-store).

## Examples

### Minimal (DDEV)

```bash
ddev exec php bin/install --frontoffice_theme=flexy
```

### With demo and admin (DDEV)

```bash
ddev exec php bin/install --frontoffice_theme=flexy \
    --with-demo --skip-demo-images --with-admin \
    --admin_login=admin --admin_password=admin123
```

### Standard environment, credentials as options

```bash
php bin/install --database_host=localhost --database_name=thelia \
    --database_user=thelia --database_password=secret \
    --frontoffice_theme=flexy --with-demo --with-admin
```

### Standard environment, credentials as variables

```bash
DATABASE_HOST=localhost DATABASE_NAME=thelia \
DATABASE_USER=thelia DATABASE_PASSWORD=secret \
php bin/install --frontoffice_theme=flexy --with-demo --with-admin
```

### Custom themes

```bash
ddev exec php bin/install --frontoffice_theme=myTheme --strict-themes
```

## Dual layout support

`bin/install` auto-detects the project layout:

| Layout | Detection | Use case |
|--------|-----------|----------|
| Development (`thelia/thelia`) | `core/` at project root | Contributing to Thelia |
| Project (`thelia/thelia-project`) | `vendor/thelia/core/` | Building a store |

You do not need to configure anything.

## bin/test-prepare

A stripped-down variant for CI and test environments. It creates the database, applies the schema, and registers modules. It also runs the post-activation hooks of the modules and generates the JWT
keys. It skips the permission checks, the form secret, the templates, the admin user and the demo
data. It accepts no CLI options.

```bash
APP_ENV=test php bin/test-prepare
```

See [Testing](../testing/index.md) for details.
