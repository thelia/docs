---
title: Update
sidebar_position: 2
---

# Updating Thelia

This guide covers updating an existing Thelia 3 site to a newer Thelia 3 release.
How long each series receives fixes is on [Release cycle and support](../security/release-cycle.md).

:::note Coming from Thelia 2?
Thelia 3 cannot update a Thelia 2 database in place. The updater refuses any database below
`3.0.0`, and moving a 2.x shop to 3.0 is a guided migration. Follow
[Moving the data of a Thelia 2 shop](./migrate-data.md) for the database, and
[Migrating from Thelia 2](./migrate.md) for the code of the modules and themes.
:::

## Before you start

Back up your files and your database. `mysqldump` is enough for the database:

```bash
mysqldump -u <user> -p <database> > backup.sql
```

Read the release notes of the version you move to, and the matching page in
[Notes for each version](#notes-for-each-version). A release can change behaviour a shop
relies on, and a module or a template you depend on may need its own bump in
`composer.json`.

If the shop runs background workers, stop them before you start and restart them at the end, as described in [Deploying](../getting-started/background-workers.md#deploying).

Close the shop to visitors before you run Composer, because the new code answers 500 on the old
database until the script of [step 2](#2-update-the-database) has run. Thelia has no maintenance
switch, so this is done in the web server. With Nginx, `return 503;` in the `server` block is
enough.

### Staying on your current series

A project created from `thelia/thelia-project` accepts every later 3.x release. A plain
`composer update` therefore moves a 3.4 shop to 3.5 as soon as 3.5 is out. To receive only the
fixes of your series, pin the core in the `require` section of your `composer.json`, here on 3.4:

```json
"thelia/core": "~3.4.0"
```

The setup scripts and the themes follow the core. Pinning `thelia/thelia-skeleton` is not enough,
because the skeleton accepts any later 3.x core. Remove the pin the day you want the next minor.

## 1. Update the code

A project installed with `composer create-project thelia/thelia-project` depends on
`thelia/thelia-skeleton`, which brings in the core packages and the themes. Updating it pulls
the whole set:

```bash
composer update thelia/thelia-skeleton --with-all-dependencies
```

To move the Thelia packages alone, name them. `thelia/core`, `thelia/setup` and `thelia/config`
are the core, and the themes follow it. Keep the skeleton in the list, because it decides which
theme versions go with the core:

```bash
composer update thelia/thelia-skeleton thelia/core thelia/setup thelia/config thelia/flexy \
  thelia/backoffice-default-twig-template thelia/email-default-template \
  thelia/pdf-default-template --with-all-dependencies
```

Drop from the list any theme your project does not use, and add the themes you replaced
them with.

### Check the version you got

```bash
composer show thelia/core
```

If it is still the old one, your own `composer.json` probably requires a package in a version that the new release no longer accepts. Composer then keeps the shop on its current version, answers `Nothing to modify` and exits without an error. This command shows which packages hold it back, here for 3.5.0:

```bash
composer why-not thelia/thelia-skeleton 3.5.0 --locked
```

Raise the constraint of the ones your `composer.json` names, or remove the line, then run the update again.

## 2. Update the database

A release can ship an SQL script that alters the schema, so new files on an old database
will break. Run the update script from the root of your project. `thelia/setup` installs
under `local/`, so the script is at `local/setup/update.php`:

```bash
php local/setup/update.php
```

It starts by removing the compiled container and the generated Propel models of the release you are
leaving, so the new schema is the one it reads. There is nothing to purge by hand beforehand. From
3.2, the script also purges `var/cache/<env>` and `var/propel/<env>` itself, accepts `-n` or
`--no-interaction`, and exits with code 0 when the database is already up to date. It then reports
the version it starts from and the one it moves to, and applies each database migration in order.
Several versions at once are applied in a single run. The script offers to back the database up
first, and to restore that backup if a migration fails. On a large database, take the manual
`mysqldump` above instead.

The script writes that backup to `local/backup/update.sql`. It holds the whole database, customers
included, so keep it out of version control. Projects created from `thelia/thelia-project` 3.2.2 or
later ignore it. In an older project, add these lines to `.gitignore`, the first one for the JWT
keys `bin/install` writes:

```
/config/jwt/*.pem
/local/backup/*
!/local/backup/.gitkeep
```

The web server user often owns `var/cache/<env>` and `var/propel/<env>`. From 3.2.1, when the script
cannot delete some of their files, it moves the directory aside (`var/cache/<env>.previous-…`),
where nothing loads it, prints the command that deletes it as its owner, and goes on. When it cannot
even move the directory, it stops with code `8` before touching the database and prints that
command. Run it, or run the script as the web server user, then start again.

A shop that keeps serving requests during the update can still stop the script, because the web
server recreates `var/cache/prod` under its own user between the move and the boot. The script then
exits with code `8`, the database unchanged, and prints the command that removes the directory. To
avoid it, close the shop while `update.php` runs, or run the script as the web server user.

:::danger Never run `thelia:install` on an existing shop
That command is the initial installer, not a migration tool. It replays `thelia.sql`, which
starts by dropping every table. From 3.5, it stops on a database that holds customers or orders
other than the demonstration data, unless it is given `--erase-existing-data`.
:::

## 3. Rebuild the cache

Do not run `cache:clear` in production, because it empties the cache without rebuilding it and the
first request then compiles it under load. Remove the compiled cache and the Propel runtime, then
warm the cache back up:

```bash
rm -rf var/cache/prod var/propel/prod
php Thelia cache:warmup --env=prod
```

In development, `var/cache/dev` and `var/propel/dev` are the ones to remove.

Do not skip the warmup. The production kernel does not build the LiveComponent template map
on demand, and every back-office page that renders a live component returns a 500 without it.

## 4. Rebuild the assets

Composer reinstalls the template packages, so whatever they had compiled is gone. Rebuild
the assets:

```bash
php Thelia importmap:install
php Thelia tailwind:build
php Thelia sass:build
```

The first two rebuild the front-office assets, the last one the back-office stylesheet. Skip any
command the console does not carry, because each comes from a package the corresponding template
requires.

In production, also run `php Thelia asset-map:compile`. It writes the files served from
`public/assets/`, with the minified CSS and the precompressed `.br`, `.zst` and `.gz` copies.
Install `brotli` (and optionally `zstd`) on the machine that runs it to get those formats, and
see [Nginx configuration](../getting-started/nginx-configuration.md#precompressed-assets) for the
server side.

## 5. Update the modules

Modules keep their own version numbers, so they update separately:

```bash
composer update thelia/module-name
```

Then let Thelia compare the version in `module.xml` with the one stored in the database and
run the module's own `update()` method. Do it even when you updated no module by hand, because
the skeleton brings modules of its own, which step 1 may have moved:

```bash
php Thelia module:refresh
```

Then rebuild the cache as in [step 3](#3-rebuild-the-cache), workers stopped.

## Going back

No script takes a database back to an earlier release. Keep the dump you took before the update
together with the `composer.lock` it goes with, and restore both. What the shop recorded since
the update is lost with the dump, so check the shop before you open it again.

Do not put the previous code back on an updated database. From 3.5, once `thelia:secrets:encrypt`
has run, that code can no longer read the secrets, and the administrators who sign in with two
factors are locked out.

## Notes for each version

Each release can ask for something the generic procedure above does not cover, such as a setting to
change or a module to update. Read the page for every minor version you cross, in order:

- [Updating from 3.0 to 3.1](./from-3.0-to-3.1.md), patch releases 3.1.1 to 3.1.6 included.
- [Updating from 3.1 to 3.2](./from-3.1-to-3.2.md), patch releases 3.2.1 to 3.2.5 included.
- [Updating from 3.2 to 3.3](./from-3.2-to-3.3.md): the background jobs, the AI layer, behaviour changes and constructor changes for modules, patch releases 3.3.1 to 3.3.8 included.
- [Updating from 3.3 to 3.4](./from-3.3-to-3.4.md): a long database script, new rights to grant, scheduled tasks, new settings and the prices that change, patch releases 3.4.1 to 3.4.9 included.
- [Updating from 3.4 to 3.5](./from-3.4-to-3.5.md): the four themes to move with the core, an encryption key, new rights to grant and scheduled tasks.

## Recommendations

1. Back up your database before updating.
2. Test the update on a staging environment first.
3. Review the release notes for behaviour and breaking changes.
4. Update only modules that are compatible with your Thelia version.
