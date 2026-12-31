---
title: Commands
sidebar_position: 11
---

# Console Commands

Thelia ships a console application built on the [Symfony Console component](https://symfony.com/doc/current/console.html). Run any Thelia command from the project root:

```shell
php Thelia <command>
```

`./Thelia` is a small shim that boots Symfony Runtime and the `Thelia\Core\Application` (wrapping `App\Kernel`, or `KernelInstall` when Thelia is not installed yet). Symfony's own built-in commands, such as `lint:twig`, `debug:router` and `debug:event-dispatcher`, are registered on that same application, so they run through `php Thelia` as well.

:::note There is no `bin/console`
The `thelia/thelia` repository ships no `bin/console`. Projects created with `composer create-project thelia/thelia-project` do ship one, but it only requires the very same `Thelia` shim. Use `php Thelia <command>`, which works in every layout.
:::

:::tip
List every available command and its description with `php Thelia list`. Add `--help` to any command (`php Thelia module:list --help`) to see its arguments and options.
:::

## Available commands

All commands below live in `Thelia\Command\`, in `core/lib/Thelia/Command/`. Most are declared with the `#[AsCommand(name: ..., description: ...)]` attribute, the Symfony 7 way. A few legacy ones still declare their name with `setName()` in `configure()`, and this is noted where relevant.

### Modules

| Command | Description |
| --- | --- |
| `module:list` | List the modules (code, active, type, version). |
| `module:activate` | Activate a module. |
| `module:deactivate` | Deactivate a module. |
| `module:refresh` | Refresh the modules list (scan the modules directories). |
| `module:position` | Set module(s) position. |
| `module:generate` | Generate all the files needed to create a new module. |
| `module:generate:model` | Generate the Propel model for a specific module. |
| `module:generate:sql` | Generate the SQL from a module `schema.xml` file. |
| `module:schema:apply` | Apply the SQL schema for one or all modules. |
| `module:post-activate-all` | Run `postActivation()` for all active modules. |

### Cache and assets

| Command | Description |
| --- | --- |
| `thelia:cache:clear` | Invalidate the application, assets, image and document caches. |
| `image-cache:clear` | Empty part or all of the web-space image cache. |
| [`hook:clean`](./hook_clean.md) | Delete the module hooks and recreate them from the module declarations, keeping the positions set in the back office. |
| `catalog-price-rule:recompute` | Recompute the stored prices of the [catalog price rules](../../features/catalog-price-rules.md): the rules still to be recomputed, or every rule with `--full`, one with `--rule=<id>`, one product with `--product=<id>`. `--purge-only` only drops the price segments already over. |

:::note
`thelia:cache:clear` empties the Thelia caches and `image-cache:clear` empties the images
generated in the web space. Clearing one does not clear the other. Symfony's own `cache:clear` is also available
through `php Thelia`, and empties the Symfony cache only.
:::

### Installation and database

| Command | Description |
| --- | --- |
| `thelia:install` | Install Thelia from the CLI (MySQL/MariaDB only). |
| `thelia:database:create` | Create the Thelia database if it does not exist. |
| `thelia:database:populate` | Apply the core schema and reference data to the database. |
| `thelia:demo:import` | Import the demo catalog, customers, orders and carts (dev/test only). |
| `thelia:dev:db:diff` | Generate SQL to update the database structure to the global Propel schema. |
| `thelia:dev:reloadDB` | Erase the current database and recreate it. |
| `thelia:database:convert-utf8mb4` | List the tables that are not in `utf8mb4`, then convert them with `--force`. `--table` limits the run to the tables named. |
| `thelia:test:volume:generate`, `thelia:test:volume:measure`, `thelia:test:volume:purge` | Fill a disposable database with a large dataset, time the main screens against it, then remove it. These three live in `Thelia\Test\Volume\Command\`. |

:::caution
`thelia:dev:db:diff` and `thelia:dev:reloadDB` are development helpers. `thelia:dev:reloadDB` drops your data, so never run it against a production database.
:::

### Administrators

| Command | Description |
| --- | --- |
| `admin:create` | Create a new administrator user. |
| `admin:updatePassword` | Change an administrator password. A random one is printed when `--password` is omitted. |
| `admin:two-factor:reset <login>` | Remove the second factor of an administrator who lost their phone and their backup codes. |

### Secrets and AI

| Command | Description |
| --- | --- |
| `thelia:secrets:generate-key` | Print a new key for `THELIA_ENCRYPTION_KEY`. |
| `thelia:secrets:encrypt` | Encrypt the stored secrets with `THELIA_ENCRYPTION_KEY`, after an update or a change of key. The former key is read from `THELIA_ENCRYPTION_PREVIOUS_KEY`, or from the standard input with `--stdin`. `--dry-run` writes nothing. See [Where secrets go](../../security/secrets.md). |
| `thelia:ai:rotate-keys` | Encrypt the API keys of the AI connections again after `APP_SECRET` changed. The former secret is read from `THELIA_AI_PREVIOUS_SECRET`, or from the standard input with `--stdin`. `--dry-run` writes nothing. |
| `thelia:ai:usages` | List the AI usages of the shop with their AI Act status, with `--format=table`, `json` or `csv`, and `--locale`. |

### Data import/export and generation

| Command | Description |
| --- | --- |
| `export` | Export data through a registered export handler. The sales journal and the tax summary are described in [Accounting Exports](../../features/accounting-exports.md); `thelia.fec` writes the French accounting entries file. |
| `import` | Import data through a registered import handler. |
| `generate:sql` | Generate the core SQL files (`insert.sql`, `update*.sql`). |
| `thelia:generate-resources` | Output the admin resources (ACL resource keys). |

### Configuration and maintenance

| Command | Description |
| --- | --- |
| `thelia:config` | Manage configuration variables. |
| [`maintenance:purge`](./maintenance_purge.md) | Purge old data: carts without orders, anonymous carts, admin logs, form firewall records, and the identity of accounts nobody uses anymore. |
| [`stock:reservation:purge`](./stock_reservation_purge.md) | Clear the stock reservations of cart lines that have run out. |
| `sale:check-activation` | Check the activation/deactivation dates of sales and apply the required action. |
| [`thelia:price-list:import`](./thelia_price_list_import.md) | Import the lines of a price list from a CSV file, with `--dry-run` to preview. See [Price Lists](../../features/price-lists.md). |
| `currency:update-rates` | Update currency exchange rates. |
| `content:publish-scheduled` | Put online the contents and folders whose scheduled date has passed, and take offline those whose withdrawal date has come. `--dry-run` writes nothing, `--batch-size` defaults to 100. |
| `subscription:bill-due` | Bill the due installments of the [subscriptions](../../features/subscriptions.md). `--dry-run` lists them without sending any job. |
| `tag:prune-orphans` | List the tags attached to a customer that no longer exists, and remove them with `--force`. |
| `order-approval:process` | Expire the order approval requests past their delay, and remind the approvers of those about to expire. |
| `order-return:expire-unanswered` | Expire the return requests the merchant left unanswered longer than the delay of the shop. `--dry-run` lists them. |
| `quote:expire` | Mark as expired the quotes whose validity has ended. |
| `thelia:search:reindex` | Rebuild the index of the [catalogue search](../../features/shipped-modules/catalogue-search.md) by batches, resuming an interrupted run. Options: `--family`, `--locale`, `--batch-size` (200), `--purge`, `--restart`, `--queue`. |
| `admin-log:purge` | Delete the entries of the administration log older than `--older-than` days, from 1 to 3650. The option is required. `--dry-run` counts them first. |
| [`report:send-due`](./report_send_due.md) | Send the scheduled reports that are due, each period once. |
| [`report:mail`](./report_mail.md) | Send one scheduled report now. |
| [`order:unpaid-followup`](./order_unpaid_followup.md) | Remind the customers of unpaid orders, then cancel the orders, as the schedule of the shop says. |
| `thelia:order:rounding-mode` | Show or switch how order line totals are rounded, freezing the orders already placed. |
| `sequence:set` | Set a gapless sequence counter (`order_ref`, `invoice_ref_<year>`, ...) to a given value. |
| `import-export:clean` | Delete the exports and imports whose handler class is no longer available. |

`thelia:order:rounding-mode` writes a pivot in the same run, so the orders already invoiced keep the
amounts they were invoiced with. `sequence:set` is what you reach for when a shop moves to Thelia
with an existing invoice numbering to continue.

:::note
`maintenance:purge`, `customer:anonymize` and `customer:export-personal-data` still declare their name with `setName()` in `configure()` rather than the `#[AsCommand]` attribute. Both styles work, and new commands should use the attribute.
:::

### Background jobs

| Command | Description |
| --- | --- |
| `messenger:consume` | Run a worker on one or more transports (`async`, `async_heavy`, `scheduler_thelia`). |
| `messenger:stats` | Count the messages waiting in each transport. |
| `messenger:failed:show` | List the failed jobs, or show one with its error. |
| `messenger:failed:retry` | Replay failed jobs. |
| `messenger:failed:remove` | Delete failed jobs. |
| `messenger:stop-workers` | Ask the workers to stop after their current message. |
| [`thelia:messenger:purge-failed`](./thelia_messenger_purge_failed.md) | Delete the failed jobs set aside for more than a number of days. |

The `messenger:*` commands come from Symfony Messenger. See [Background jobs](../background-jobs.md)
and [Running the workers](../../getting-started/background-workers.md).

### Customers and personal data

| Command | Description |
| --- | --- |
| [`customer:anonymize`](./customer_anonymize.md) | Erase the identifying data of a customer, keeping the accounting record of the orders. |
| [`customer:export-personal-data`](./customer_export_personal_data.md) | Export everything the shop knows about one customer, as JSON. |

These two commands answer a right of access and a right to erasure. Both are also available from the
back-office, on the customer sheet, and both call the modules that declare personal data. See
[Personal data](../../security/personal-data.md).

### Templates, e-mail, PDF and i18n

| Command | Description |
| --- | --- |
| `template:set` | Set the active front-office, back-office, e-mail or PDF template. |
| [`mail:check-messages`](./mail_check_messages.md) | List the messages edited in the back office that the store refuses to render. |
| [`mail:render`](./mail_render.md) | Render a mail message to a file without sending it (preview or template work). |
| [`pdf:render`](./pdf_render.md) | Render an order PDF (invoice or delivery) to a file without the HTTP flow. |
| [`i18n:prune-overrides`](./i18n_prune_overrides.md) | List or remove local translation overrides whose base string no longer exists. |

`mail:render` and `pdf:render` render the active email/PDF template through the same parser the store uses, without sending or serving anything, so you can preview a rendering or work on a template from the CLI. See [Emails and PDF](../emails-and-pdf.md#previewing-a-rendering). `i18n:prune-overrides` maintains the local translation override layer described in [Internationalization](../internationalization.md#pruning-orphaned-overrides).

## Creating a custom command

Thelia commands are autodiscovered Symfony console commands. Declare the command name and description with the `#[AsCommand]` attribute, then put your logic in `execute()`.

If your command needs the Thelia service container (event dispatcher, translator, request initialization), extend `Thelia\Command\ContainerAwareCommand`:

```php
// local/modules/MyModule/Command/HelloWorldCommand.php
<?php

declare(strict_types=1);

namespace MyModule\Command;

use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Thelia\Command\ContainerAwareCommand;

#[AsCommand(name: 'hello:world', description: 'output hello world')]
class HelloWorldCommand extends ContainerAwareCommand
{
    protected function configure(): void
    {
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $output->writeln('Hello world !');

        return self::SUCCESS;
    }
}
```

Run it from the project root:

```shell
php Thelia hello:world
```

A few points:

- `#[AsCommand(name: 'hello:world', description: 'output hello world')]` replaces the old `setName()` / `setDescription()` calls inside `configure()`. With the attribute, `configure()` is only needed to declare arguments and options (and can be left empty).
- `execute()` must return an `int`. Return `Command::SUCCESS` (`0`) on success, or `Command::FAILURE` / `Command::INVALID` on error. `self::SUCCESS` is the same constant, inherited from `Symfony\Component\Console\Command\Command`.
- `ContainerAwareCommand` exposes `getContainer()`, `getDispatcher()` and `initRequest()` for commands that dispatch Thelia events or need a `Request` in the request stack.

:::tip
If your command does not need the Thelia container helpers, extend `Symfony\Component\Console\Command\Command` directly. With the `#[AsCommand]` attribute it is still autodiscovered and registered. See `core/lib/Thelia/Command/ModulePostActivateAllCommand.php` for a real example that extends the plain Symfony `Command`.
:::

See `core/lib/Thelia/Command/ModuleListCommand.php` for a complete reference. It uses `#[AsCommand]`, extends `ContainerAwareCommand`, and renders a table.

:::note
Use native return and parameter types on every method you override (`protected function configure(): void`, `protected function execute(InputInterface $input, OutputInterface $output): int`). Symfony 7 interfaces require them.
:::

## `thelia:demo:import`: load demo data

`thelia:demo:import` populates a fresh store with a realistic demo dataset: catalog (categories, products, features, attributes, brands), content folders, customers, sales, coupons, orders and carts. It also copies the matching demo images into `local/media/images/` unless you pass `--skip-images`.

```shell
php Thelia thelia:demo:import
```

Options:

| Option | Effect |
| --- | --- |
| `--reset` | Empty the affected tables before importing. |
| `--skip-images` | Do not import or copy images. |
| `--quiet-errors` | Display errors concisely. |

This is what `bin/install --with-demo` runs after activating the modules (it passes `--skip-images` when you add `--skip-demo-images`).

:::caution
`thelia:demo:import` is only available in the `dev` and `test` environments and must run from the CLI. It refuses to run in `prod`.
:::

### The demo importer is extensible

`thelia:demo:import` follows the Thelia convention of auto-discovering its work units instead of registering them in a central place. The command does not hard-code its steps. It injects every importer through `#[AutowireIterator('thelia.demo_importer')]` (not `#[TaggedIterator]`, which is deprecated in Symfony 7.1):

```php
// core/lib/Thelia/Command/Import/DemoImportCommand.php (excerpt)
use Symfony\Component\DependencyInjection\Attribute\AutowireIterator;

public function __construct(
    #[Autowire('%kernel.environment%')]
    private readonly string $env,
    private readonly RouterInterface $router,
    #[AutowireIterator('thelia.demo_importer')]
    iterable $importers,
) {
    // importers are sorted by priority(), lower runs first
}
```

Each importer is a service implementing `Thelia\Command\Import\DemoImporterInterface` (most extend `AbstractDemoImporter`). The interface is tagged automatically:

```php
// core/lib/Thelia/Command/Import/DemoImporterInterface.php
use Symfony\Component\DependencyInjection\Attribute\AutoconfigureTag;

#[AutoconfigureTag('thelia.demo_importer')]
interface DemoImporterInterface
{
    public function priority(): int;

    public function description(): string;

    public function import(DemoImportContext $context): void;
}
```

Because the interface carries `#[AutoconfigureTag('thelia.demo_importer')]`, any service implementing it is collected by the iterator without extra configuration. To add your own demo data, create a class extending `AbstractDemoImporter`, return a `priority()` that runs after its producers (categories before products, for instance), and Thelia will pick it up.

## `module:post-activate-all`

`module:post-activate-all` runs `postActivation()` on every active module:

```shell
php Thelia module:post-activate-all
```

This is the step that lets modules create their own tables and seed their data. It is run automatically by:

- `bin/install`, after the modules are activated and before the demo import (see the [install reference](../../getting-started/install-reference.md)).
- `bin/test-prepare`, so module tables exist in the isolated test database (see [Testing](../../testing/index.md)).

If you activate a module manually and its tables are missing, run this command (or reactivate the module) to trigger its `postActivation()`.

## Learn more

- [Symfony Console documentation](https://symfony.com/doc/current/console.html)
- [Install reference](../../getting-started/install-reference.md)
- [Testing](../../testing/index.md)
