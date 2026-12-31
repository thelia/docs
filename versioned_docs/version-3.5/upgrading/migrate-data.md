---
title: Moving the data of a Thelia 2 shop
sidebar_position: 1.1
---

# Moving the data of a Thelia 2 shop

`update.php` refuses a Thelia 2 database, because Thelia 3 ships no update script between 2.5.5 and 3.0. The scripts it does ship can still convert the data, once you have prepared the database and played the first one by hand. This page gives that path. The code of your modules and themes is a separate job, described in [Migrating from Thelia 2](./migrate.md).

## What moves

| Data | What happens |
|------|--------------|
| Catalogue, customers, orders, invoice numbers | Kept, with the same ids and references |
| Passwords of customers and administrators | Kept, the hashes stay valid |
| Rewritten addresses and their redirections | Kept in `rewriting_url` |
| Image and document records | Kept. The files are not in the database, so you copy them |
| Carts | Kept, but the customer chooses the addresses again |
| Message subjects and texts | Kept. Simple Smarty variables are understood, the rest has to be rewritten |
| Modules | Their rows and tables stay, but the Thelia 2 code does not run |
| Smarty themes | Not usable |

The path starts from 2.5.5, 2.6.0, 2.6.1 or 2.6.2. Bring an older shop to 2.6.2 first, with the update script of Thelia 2. Bring its modules to their last Thelia 2 release at the same time.

## 1. Install an empty Thelia 3

Install the project next to the old shop, in a database of its own, as in [Standard Installation](../getting-started/installation.md). Do not load the demo data.

```bash
composer create-project thelia/thelia-project my-shop
cd my-shop
php bin/install --database_host=localhost --database_name=thelia_fresh \
    --database_user=thelia --database_password=your_password
```

This writes `.env.local` and installs the themes. Keep `thelia_fresh`, because you will compare the settings of the migrated shop with it.

**Check:** the home page and `/admin` of the empty shop answer.

## 2. Work on a copy of the database

Dump the old shop and import the dump in a new database. The Thelia 2 shop stays online and is never written to.

```bash
mysqldump --single-transaction -u <user> -p <thelia2_database> > thelia2.sql
mysql -u <user> -p -e "CREATE DATABASE thelia_migration CHARACTER SET utf8mb4"
sed -E 's/DEFINER=[^ *]+//' thelia2.sql | mysql -u <user> -p thelia_migration
```

`sed` takes out the `DEFINER` clauses. The database of Thelia 2 has a trigger that names the account it was created with, and a server that does not let you use this account refuses the import with error 1227. The account of `.env.local` needs all the rights on the new database.

In `.env.local`, set `DATABASE_NAME=thelia_migration`, `APP_ENV=prod` and `MAILER_DSN=null://null`. The copy holds real customer addresses, and this last line keeps it from sending them e-mails. It wins over the SMTP server saved in the back office.

**Check:** write down these figures, because step 10 compares them.

```sql
SELECT COUNT(*), MAX(id), SUM(postage), SUM(discount) FROM `order`;
SELECT COUNT(*), SUM(quantity), SUM(quantity * price) FROM order_product;
SELECT (SELECT COUNT(*) FROM customer) AS customers, (SELECT COUNT(*) FROM product) AS products,
       (SELECT COUNT(*) FROM rewriting_url) AS urls;
```

## 3. Prepare the database

Save this as `prepare.sql`:

```sql
-- Keep the list of the modules, then turn them all off.
CREATE TABLE `t2_module` AS SELECT * FROM `module`;
UPDATE `module` SET `activate` = 0;

-- Forget the hooks of the Thelia 2 modules, which name Smarty templates.
-- Each module registers its own again when it is activated.
DELETE FROM `module_hook`;

-- From 2.6.1, Thelia 2 stores the shop details per language (store_name_fr_FR).
-- Thelia 3 reads store_name: give it the value of the default language.
SET @locale := (SELECT `locale` FROM `lang` WHERE `by_default` = 1 LIMIT 1);

DELETE `plain` FROM `config` `plain`
INNER JOIN `config` `localized` ON `localized`.`name` = CONCAT(`plain`.`name`, '_', @locale)
WHERE `plain`.`name` LIKE 'store\_%';

UPDATE `config` SET `name` = SUBSTRING_INDEX(`name`, CONCAT('_', @locale), 1)
WHERE `name` LIKE 'store\_%' AND RIGHT(`name`, CHAR_LENGTH(@locale) + 1) = CONCAT('_', @locale);

-- The Thelia 2 themes are not there any more.
UPDATE `config` SET `value` = 'flexy' WHERE `name` = 'active-front-template';
UPDATE `config` SET `value` = 'default-twig' WHERE `name` = 'active-admin-template';
UPDATE `config` SET `value` = 'default' WHERE `name` IN ('active-mail-template', 'active-pdf-template');
```

```bash
mysql -u <user> -p thelia_migration < prepare.sql
```

Never delete a row of `module`. Past orders point to the module that was used to pay or deliver them.

If the shop used the ChoiceFilter module, save its settings, because the next script drops and recreates its tables:

```sql
CREATE TABLE `t2_choice_filter` AS SELECT * FROM `choice_filter`;
```

If the old shop stored its address in `url_site`, the canonical links, the language links and the e-mails of the copy still lead to the old shop. Give it the address you test on, and put the final one back when you open the shop:

```sql
UPDATE `config` SET `value` = 'https://new.example.com' WHERE `name` = 'url_site';
```

**Check:** `SELECT name, value FROM config WHERE name LIKE 'store%'` shows the right name and e-mail address. The values of the other languages are still there under their old names, but Thelia 3 does not read them.

## 4. Play the first script by hand

```bash
mysql -u <user> -p thelia_migration < local/setup/update/sql/3.0.0-alpha1.sql
```

A new install refuses two orders with the same invoice number, thanks to a unique index. Look for duplicates before you add it:

```sql
UPDATE `order` SET `invoice_ref` = NULL WHERE `invoice_ref` = '';
SELECT `invoice_ref`, COUNT(*) FROM `order`
WHERE `invoice_ref` IS NOT NULL GROUP BY `invoice_ref` HAVING COUNT(*) > 1;
```

If the query returns nothing, add the index. Otherwise leave it out until your accountant has decided what to do with the duplicates.

```sql
ALTER TABLE `order` ADD UNIQUE INDEX `invoice_ref_UNIQUE` (`invoice_ref`);
```

Put the filters back if you saved them:

```sql
INSERT INTO `choice_filter` (`id`, `feature_id`, `attribute_id`, `other_id`, `category_id`, `template_id`, `position`, `visible`, `created_at`, `updated_at`)
SELECT `id`, `feature_id`, `attribute_id`, `other_id`, `category_id`, `template_id`, `position`, `visible`, `created_at`, `updated_at` FROM `t2_choice_filter`;
```

Then record the version the database has reached:

```sql
UPDATE `config` SET `value` = '3.0.0-alpha1' WHERE `name` = 'thelia_version';
```

**Check:** the script printed no error. It cannot be replayed, so if it stopped halfway, import the dump again and restart from step 2.

## 5. Run the update script

The themes need modules that are not active yet, and the application does not boot without them. Take the theme bundles out for the time of the update:

```bash
cp config/bundles.php bundles.php.bak
sed -i '/FlexyBundle/d;/BackOfficeDefaultTwigBundle/d;/SymfonycastsTailwindBundle/d' config/bundles.php
rm -rf var/cache/prod var/propel/prod
php local/setup/update.php
```

Answer yes to continue. The backup it offers goes to `local/backup/update.sql`, and you can do without it because you have the dump.

**Check:** the script ends with `Thelia has been successfully updated to version` and your version. Read the warnings and the instructions it prints. If it fails, answer no when it offers to restore its backup, because the restore leaves the new tables in place. Import the dump again and restart from step 2.

## 6. Activate the modules of the themes

```bash
php Thelia module:refresh
for module in TwigEngine TheliaLibrary ShortCode TheliaBlocks SEOne Page Tiptap; do
    php Thelia module:activate "$module" || break
done
```

Keep this order, since some of these modules need the previous ones. TheliaBlocks and TheliaLibrary find the blocks and the library images of the Thelia 2 modules in the database and keep them. If you replaced a theme, take the list from its `composer.json`.

Put the bundles back and rebuild:

```bash
cp bundles.php.bak config/bundles.php
rm -rf var/cache/prod var/propel/prod
php Thelia importmap:install
php Thelia tailwind:build
php Thelia sass:build
php Thelia cache:warmup
php Thelia asset-map:compile
```

**Check:** the home page, a product page and `/admin` answer. Sign in with an administrator of the old shop.

## 7. Bring back your own modules

`SELECT code, version FROM t2_module WHERE activate = 1` lists what the old shop used. Look for a Thelia 3 release of each module, a replacement, or [port it](./migrate.md#modules-configxml--configureservices--autoconfiguration). The hook modules of the Smarty front office (`HookCart`, `HookSearch` and the others) have no use any more.

Payment and delivery modules such as `Cheque` or `CustomDelivery` are installed with the project but still inactive, so activate the ones you need. Add the modules one at a time, with `module:refresh` then `module:activate`, and count the rows of the module's tables before and after. Some modules recreate their tables on activation, which empties them. For the same reason, do not run `module:post-activate-all` on this database.

## 8. Copy the images and documents

```bash
rsync -a /path/to/thelia2/local/media/ local/media/
rsync -a /path/to/thelia2/local/library/ local/library/
```

`local/library` holds the images of TheliaLibrary. It does not exist if the shop never used this module, and you can then skip the second line.

Leave `web/cache` behind, because Thelia 3 generates its own files. The document root is now `public/`, no longer `web/`, so update the web server and copy over the redirections you had written there.

**Check:** open a few product images and a library image, and download a document.

## 9. Review the settings

The update keeps the behaviour of an existing shop, so some settings differ from a new install. These are the ones to look at first:

| Setting | Migrated shop | New install |
|---------|---------------|-------------|
| `image_formats` | Empty, no WebP image is generated | `webp` |
| `invoice_ref_auto` | `0`, the core gives no invoice number | `1` |
| `order_rounding_mode` | `1`, the historical rounding | `2` |
| Terms and conditions consent | Optional | Mandatory |

Before you set `invoice_ref_auto` to `1` in the middle of a year, run `php Thelia sequence:set invoice_ref_<year> <last number>`. To change the rounding, use `php Thelia thelia:order:rounding-mode rounding-of-sums`, which leaves past orders alone.

`order_shipped_email_enabled` is `1`, so customers receive an e-mail when their order is shipped. Set it to `0` if the old shop sent none, or if a module already sends one.

The old tables are still in `utf8mb3` and refuse emojis. [Convert them](./from-3.1-to-3.2.md#converting-a-database-migrated-from-thelia-2-to-utf8mb4). Then follow [Updating from 3.4 to 3.5](./from-3.4-to-3.5.md) for the encryption of the stored secrets and the rights, and set up the [scheduled tasks](../reference/background-jobs.md#recurring-tasks).

## 10. Check before opening

1. Run the queries of step 2 again. The figures must be the same, as long as nobody has placed an order on the copy.
2. Render the invoice of several past orders, one per payment and delivery module, and compare them with the originals: `php Thelia pdf:render invoice --order=<id> --out=invoice.pdf`.
3. Render the messages with `php Thelia mail:render order_confirmation --order=<id>`, and rewrite the ones that still show Smarty tags (see [Messages seeded by Thelia 2 modules](./migrate.md#messages-seeded-by-thelia-2-modules)).
4. Sign in as a customer and open the order history.
5. Open the pages that hold content blocks and compare them with the old shop, because the new theme draws them its own way.
6. Request the old addresses on the new shop. An address that worked must answer 200 or 301. A product or category that is offline is expected in the list:

```bash
mysql -N -u <user> -p thelia_migration -e "SELECT url FROM rewriting_url" | while read -r url; do
    curl -s -o /dev/null -w "%{http_code} $url\n" "https://new.example.com/$url"
done | grep -v '^\(200\|301\)'
```

7. Place an order with each payment module. Its reference must follow the last one of the old shop.

## 11. Open the shop, or go back

Rehearse the whole path and time it. On the day, close the old shop, stop its scheduled tasks, take a last dump and replay steps 2 to 10 on it, in a new database. Then replace the value of `MAILER_DSN` in `.env.local` with your mail server. Do not just remove the line, because the `.env` of the project also says `null://null` and no e-mail would leave. Set `url_site` to the final address, clear the cache, check the return addresses declared at your payment provider, and point the domain to the new server.

The old shop and its database have not changed, and `thelia2.sql` is a second copy of them. Until the new shop takes orders or registers customers, going back means pointing the domain to the old server again. Afterwards, these orders and accounts exist only on the new shop, and no script takes them back to Thelia 2. Close the new shop, export the orders, and enter them by hand in the old one. Thelia 2 numbers an order from its id, so first raise the counter of the old database above the last order of the new shop:

```sql
ALTER TABLE `order` AUTO_INCREMENT = <last order id of the new shop + 1>;
```
