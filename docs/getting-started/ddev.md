---
title: DDEV Installation
sidebar_position: 2
---

# DDEV Installation (Recommended)

[DDEV](https://ddev.com/) is the recommended way to develop Thelia 3 locally. It gives you a pre-configured Docker environment that behaves the same on every machine.

## Prerequisites

1. **Docker Desktop** (Mac/Windows) or **Docker Engine** (Linux)
2. **DDEV** 1.25.0 or later, for PHP 8.5 ([Installation Guide](https://ddev.readthedocs.io/en/stable/users/install/))
3. A **GitHub token** for Composer, see below

### A GitHub token for Composer

Composer reads the Thelia Flex recipes through the GitHub API, which rate-limits anonymous calls.
When it is rate-limited, Flex silently falls back on auto-generated recipes and the install fails
later on `You must either configure a "public_key" or a "secret_key"`. Create a token on
[github.com/settings/tokens](https://github.com/settings/tokens). It needs no scope. Both
installations below give it to the Composer that runs inside the container, right after
`ddev start`, with this command:

```bash
ddev composer config --global github-oauth.github.com <your-token>
```

This setting lives in the container and is lost at the next `ddev restart`. To keep it for all your
projects, put your Composer `auth.json` in `~/.ddev/homeadditions/.composer/`, which DDEV copies
into each container it starts.

## Quick installation

### Building a store

Start from an empty directory and create the project inside the container, so your machine needs
neither PHP nor Composer:

```bash
mkdir my-shop
cd my-shop

ddev config --project-type=symfony --docroot=public --php-version=8.5
ddev start
ddev composer config --global github-oauth.github.com <your-token>
ddev composer create-project thelia/thelia-project
ddev exec php bin/install --frontoffice_theme=flexy
ddev launch
```

With the `symfony` project type, DDEV writes the database credentials to `.env.local`, where
`bin/install` reads them. It also points `MAILER_DSN` at Mailpit there, so the mails of the shop
are caught locally. If `bin/install` answers that `DATABASE_HOST` and `DATABASE_NAME` must be set,
add `--database_host=db --database_name=db --database_user=db --database_password=db`.

The installer creates no administrator account unless you ask for one. To sign in to `/admin`, create
it now:

```bash
ddev exec php Thelia admin:create
```

### Contributing to Thelia

Clone the repository instead, which already ships a `.ddev/` configuration. It runs PHP 8.3, the
oldest version Thelia supports, so keep it for your contributions:

```bash
# Clone Thelia 3
git clone https://github.com/thelia/thelia.git
cd thelia

# Start DDEV
ddev start

# Give Composer your GitHub token
ddev composer config --global github-oauth.github.com <your-token>

# Install dependencies
ddev composer install

# Install Thelia (Twig front-office + Twig back-office)
ddev exec php bin/install --frontoffice_theme=flexy

# Open in browser
ddev launch
```

Your site is now accessible at **https://thelia.ddev.site**

:::note The hostname follows the directory name
Thelia's `.ddev/config.yaml` sets no `name` key, so DDEV derives the project name from the
directory you cloned into. `git clone https://github.com/thelia/thelia.git` creates a `thelia/`
directory and gives you `https://thelia.ddev.site`. A `my-shop/` directory gives you
`https://my-shop.ddev.site`. Run `ddev describe` to see the URLs of the current project.
:::

:::note The installer builds the assets
`bin/install` runs `importmap:install` and `tailwind:build` for the active front-office template,
and `sass:build` for the back-office stylesheet, so the storefront and `/admin` both answer right
after the install.
:::

:::tip
In a clone of `thelia/thelia`, `.ddev/config.yaml` sets `DATABASE_HOST`, `DATABASE_NAME` and the
other database variables, so `bin/install` needs no database option.
:::

## Install with demo data and admin

Running `bin/install` again drops and recreates the shop tables, so only run this on a shop you can
reset. On a shop you want to keep, `ddev exec php Thelia admin:create` creates an admin account
alone.

```bash
ddev exec php bin/install \
    --frontoffice_theme=flexy \
    --with-demo \
    --with-admin \
    --admin_login=admin \
    --admin_password=admin123 \
    --admin_email=admin@example.com
```

:::note The back-office theme defaults to `default-twig`
`--backoffice_theme` defaults to `default-twig`, the Twig back-office, so you do not need to pass it.
Since Thelia 3.2 it is the only back-office theme the distribution ships. The Smarty admin
(`thelia/backoffice-default-template`) is retired and no longer maintained.
:::

See [Install Reference](./install-reference) for all available options and environment variables.

## DDEV commands reference

### Daily commands

```bash
ddev start                  # Start environment
ddev stop                   # Stop environment
ddev restart                # Restart
ddev ssh                    # SSH into container
ddev describe               # View project info
ddev launch                 # Open in browser
```

### Running PHP commands

```bash
ddev exec php Thelia cache:clear
ddev exec php Thelia module:list
ddev exec php Thelia module:activate ModuleName
ddev exec php Thelia admin:create
```

### Composer

```bash
ddev composer install
ddev composer require vendor/package
```

### Database

```bash
ddev mysql                           # MySQL CLI
ddev import-db --file=dump.sql.gz    # Import
ddev export-db --file=dump.sql.gz    # Export
ddev snapshot                        # Create snapshot
ddev snapshot restore                # Restore snapshot
```

### Logs

```bash
ddev logs                   # View logs
ddev logs -f                # Follow mode
ddev logs -s web            # Web server logs
ddev logs -s db             # Database logs
```

## Accessing services

Replace `thelia` with your own directory name if you cloned or created the project elsewhere.

| Service | URL |
|---------|-----|
| Front-office | https://thelia.ddev.site |
| Back-office | https://thelia.ddev.site/admin |
| Mailpit | https://thelia.ddev.site:8026 |

## Theme development

The Flexy front-office theme is served through AssetMapper, so editing a Twig template, a Stimulus
controller or a CSS file needs no bundler. Only the Tailwind stylesheet is compiled, and a watcher
rebuilds it as you type:

```bash
ddev exec php Thelia tailwind:build --watch
```

The `default-twig` back-office follows the same model. It is served through AssetMapper, only its
Sass stylesheet is compiled, and a watcher rebuilds it as you type:

```bash
ddev exec php Thelia sass:build --watch
```

## Troubleshooting

### Port conflicts

```bash
ddev poweroff    # Stop all DDEV projects
ddev start       # Restart
```

### Permission issues

```bash
ddev exec chmod -R 777 var/cache var/log
```

### Complete reset

```bash
ddev delete -O
ddev start
ddev exec php bin/install --frontoffice_theme=flexy
```

## Next steps

- [Configuration](./configuration): environment variables and settings
- [First Steps](./first-steps): create your first product
- [Architecture](../architecture/index.md): understand Thelia 3
