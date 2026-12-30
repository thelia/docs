---
title: Exports and imports
sidebar_position: 12
---

# Exports and imports

A module can add its own files to **Tools > Export** and **Tools > Import** in the back office. The merchant gets a CSV, JSON, XML or YAML file, edits it, and loads it back. The same definitions run from the command line.

```bash
php Thelia export <ref> thelia.csv
php Thelia import <ref> <file>
```

`php Thelia export --list-export` and `php Thelia import --list` show the references.

This page builds an export and the import that reads it back, for the low stock threshold of each combination.

## Declare them

Exports and imports are declared in `Config/config.xml`. The `id` is the reference used by the commands. The category `thelia.export.modules` and its import counterpart already exist.

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<config xmlns="http://thelia.net/schema/dic/config"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://thelia.net/schema/dic/config http://thelia.net/schema/dic/config/thelia-1.0.xsd">

    <exports>
        <export id="stockalert.export.thresholds" category_id="thelia.export.modules" class="StockAlert\Export\LowStockThresholdExport">
            <export_descriptive locale="en_US">
                <title>Low stock thresholds</title>
                <description>The low stock threshold of each combination</description>
            </export_descriptive>
        </export>
    </exports>

    <imports>
        <import id="stockalert.import.thresholds" category_id="thelia.import.modules" class="StockAlert\Import\LowStockThresholdImport">
            <import_descriptive locale="en_US">
                <title>Low stock thresholds</title>
                <description>The columns ref and low_stock_threshold</description>
            </import_descriptive>
        </import>
    </imports>
</config>
```

They are written to the database when the container is built, so clear the cache after a change. The classes are instantiated without arguments, so they cannot receive services in their constructor.

## The export

`getData()` returns the rows, and the keys of a row are the columns of the file. `ArrayAbstractExport` suits a file that fits in memory. For large volumes, extend `JsonFileAbstractExport` and pass `getDataJsonCache()` the executed statement, prepared on the Propel connection.

```php
<?php

declare(strict_types=1);

namespace StockAlert\Export;

use Thelia\Core\Security\Resource\AdminResources;
use Thelia\Domain\DataTransfer\Export\ArrayAbstractExport;
use Thelia\Domain\DataTransfer\Export\ResourceRestrictedExportInterface;
use Thelia\Model\ProductSaleElementsQuery;

final class LowStockThresholdExport extends ArrayAbstractExport implements ResourceRestrictedExportInterface
{
    public const FILE_NAME = 'low_stock_thresholds';

    public function requiredResource(): string
    {
        return AdminResources::PRODUCT;
    }

    protected function getData(): array
    {
        $rows = [];

        foreach (ProductSaleElementsQuery::create()->orderByRef()->find() as $combination) {
            $rows[] = [
                'ref' => $combination->getRef(),
                'low_stock_threshold' => $combination->getLowStockThreshold(),
            ];
        }

        return $rows;
    }
}
```

The CSV format already stops a spreadsheet from running a value such as `=1+2` as a formula, by putting a quote in front of it.

## The import

An import declares its mandatory columns and handles one row at a time. It returns `null` when the row is written, or the reason it was refused. A refused row does not stop the others. Count the written rows in `$importedRows`.

```php
<?php

declare(strict_types=1);

namespace StockAlert\Import;

use Symfony\Component\Translation\TranslatableMessage;
use Thelia\Core\Security\Resource\AdminResources;
use Thelia\Domain\DataTransfer\Export\SpreadsheetFormulaGuard;
use Thelia\Domain\DataTransfer\Import\AbstractImport;
use Thelia\Domain\DataTransfer\Import\AdminScopedImportInterface;
use Thelia\Domain\DataTransfer\Import\ExportFileImportInterface;
use Thelia\Domain\DataTransfer\Import\ResourceRestrictedImportInterface;
use Thelia\Model\Admin;
use Thelia\Model\ProductSaleElementsQuery;

final class LowStockThresholdImport extends AbstractImport implements AdminScopedImportInterface, ResourceRestrictedImportInterface, ExportFileImportInterface
{
    protected array $mandatoryColumns = ['ref', 'low_stock_threshold'];

    private ?Admin $admin = null;

    public function setAdmin(?Admin $admin): void
    {
        $this->admin = $admin;
    }

    public function getAdmin(): ?Admin
    {
        return $this->admin;
    }

    public function requiredResource(): string
    {
        return AdminResources::PRODUCT;
    }

    public function exportRef(): string
    {
        return 'stockalert.export.thresholds';
    }

    public function importData(array $data): string|TranslatableMessage|null
    {
        $ref = (string) SpreadsheetFormulaGuard::restore($data['ref']);
        $combination = ProductSaleElementsQuery::create()->findOneByRef($ref);

        if (null === $combination) {
            return new TranslatableMessage('Unknown reference %ref', ['%ref' => $ref], 'stockalert');
        }

        $threshold = $data['low_stock_threshold'];

        if (null !== $threshold && '' !== $threshold && (!self::isStorableNumber($threshold) || (float) $threshold < 0)) {
            return new TranslatableMessage('Invalid threshold for %ref', ['%ref' => $ref], 'stockalert');
        }

        $combination
            ->setLowStockThreshold(null === $threshold || '' === $threshold ? null : (float) $threshold)
            ->save();

        ++$this->importedRows;

        return null;
    }
}
```

The whole file is imported in one transaction when it is launched from the back office. An empty threshold clears the value, so the shop-wide threshold applies again.

Since Thelia 3.5, a refusal can be a `TranslatableMessage`, read in the language of whoever opens the result. Its translations go in the `I18n` folder of the module. Their domain, `stockalert` here, is the module code in lower case.

## Pair the two

`ExportFileImportInterface` tells the back office which export produces the file of an import, and it links the two screens. The export has to give every mandatory column of the import. Keep the column names untranslated, or the file will not read back in another language.

## Restrict what an export or import shows

The right to run exports does not cover everything. These interfaces narrow a file down to what the administrator may see. They are in `Thelia\Domain\DataTransfer\Export` and `Thelia\Domain\DataTransfer\Import`.

| Interface | Effect | Since |
| --- | --- | --- |
| `ResourceRestrictedExportInterface` | Also requires the view right on a resource | 3.5 |
| `ResourceRestrictedImportInterface` | Also requires the update right on a resource | 3.5 |
| `SaleUnitScopedExportInterface` | Receives the [points of sale](../features/sale-units.md) of the administrator | 3.4 |
| `CustomerPortfolioScopedExportInterface` | Receives the administrator whose customer portfolio bounds the file | 3.5 |
| `ShopWideExportInterface` | Refused to a sales representative, for a figure that cannot be narrowed | 3.5 |
| `PurchasePriceScopedExportInterface` | Says whether the cost columns may be written | 3.5 |
| `FilterableExportInterface` | Receives the filters of the screen the export is launched from | 3.5 |

`ResourceRestrictedImportInterface` is enough for the right to be checked, against the administrator who launched the import. Add `AdminScopedImportInterface`, as in the example, when the import itself needs to know that administrator. The command line is not restricted.

Thelia applies the two `ResourceRestricted` interfaces and `ShopWideExportInterface` by itself. The others only hand you a value, so `getData()` has to apply it. For `SaleUnitScopedExportInterface`, `null` means no restriction and an empty list means no order at all.

Imports are refused to an administrator restricted to some points of sale, whatever the import writes.

## Queue

Without a queue, a job runs inside the request. With `MESSENGER_TRANSPORT_DSN` set, exports and imports go to their own queue and a worker writes them. The class must then not rely on a request, a session or a signed-in user. See [Background jobs](../reference/background-jobs.md).
