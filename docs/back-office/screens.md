---
title: What the Back Office Offers
sidebar_position: 7
---

# What the Back Office Offers

This page describes, screen by screen, what the `default-twig` back office lets its users do. For how the bundle is built, see [Back-Office Development](./index.md). The rights named below are the ones an administration profile grants: view, create, update and delete, per resource.

## Dashboard

The home page of the back office (`/admin/home`) is titled **Dashboard**. It opens on the last 30 days. The period buttons are **Today**, **7 days**, **30 days**, **90 days**, **This month** and **This year**, and the choice travels in the `period` query parameter. Any other value falls back to 30 days.

The page holds:

- Four figure cards: **Revenue**, **Orders**, **Average order** and **New customers**. Each one shows the change against the previous period of the same length, which ends just before the chosen one starts. No change is shown when the previous period has nothing to compare with.
- Alerts above the cards, each linking to the matching filtered list.
- A **Revenue trend** chart (daily) and an **Order status** chart.
- The **Recent orders**, **Top selling products** and **Low stock** lists.

Some rules decide what a figure means:

- **Revenue** adds up the orders in the paid, processing and sent statuses. **Orders** counts every order created in the period, whatever its status. **Average order** is the revenue divided by the number of paid, processing and sent orders.
- The alert on **unpaid orders** counts the orders still in the not paid status, or in a custom status equivalent to it, that are older than the first step of the [unpaid order follow-up](../features/unpaid-order-followup.md). An authorized payment that awaits its capture is not counted. Without a schedule, or when the payment module is excluded from the follow-up, the limit is 48 hours. The alert **orders awaiting shipment** counts the orders in the paid or processing status. Neither follows the period.
- A third alert appears when [order returns](../features/order-returns.md) are enabled: return requests that have waited for an answer for more than 48 hours.
- **Recent orders** shows the 8 latest orders, and the **Order status** chart counts every order, both whatever the period.
- On a shop with [subscriptions](../features/subscriptions.md), a **Monthly recurring revenue** card shows to the administrators allowed to see them.
- A content or a folder whose scheduled publication or withdrawal date passed more than 24 hours ago raises an alert, because the `content:publish-scheduled` task has not handled it.
- **Top selling products** ranks the products of the period by units sold and shows the first 5, with the units and the amount sold. The ranking counts the order lines of every status, unpaid and cancelled orders included.
- **Low stock** lists the combinations with the lowest stock, among those at or under their alert threshold. A combination without its own threshold uses `low_stock_threshold`, 5 by default. The list holds 5 rows unless `dashboard_low_stock_limit` says otherwise, from 0 to 100, and 0 lists no combination. A line counts the online [bundles](../features/product-bundles.md) that cannot be ordered.
- A card gives the searches of the last seven days and the number of searches without results, to the administrators who may see the [search log](../features/search-log.md).
- From the first supplier on, a **Purchasing** card gives the **Articles to order** and the **Late supplier orders**, to the administrators allowed on supplier orders.

Each block checks its own right, and a block a profile may not see is not computed. The order figures, the charts, the alerts on orders, recent orders and top selling products need the view right on orders. **New customers** needs it on customers, and **Low stock** on products. The return alert needs the view right on order returns.

Modules add their own blocks through the `home.block` hook, shown under the figures. The hooks `home.top`, `home.bottom` and `home.js` are also available. See [Hooks](./hooks.md).

## The menu

From Thelia 3.5, the side menu is organised by task. **Home** comes first, then **Orders**, **Customers**, **Catalog**, **Purchasing**, **Prices and promotions**, **Content and SEO** and **Statistics**. **Tools**, **Modules** and **Configuration** are grouped below, under **Administration**. A section shows only the entries the administrator may open, and a section with none is left out. [Hooks](./hooks.md#adding-links-to-the-back-office-menu) explains how a module adds its links.

**Configuration** is a single page that lists the settings by group, with a **Search a setting** field.

## Catalog

### Bulk actions on products

In **Catalog > Products**, ticking products shows a toolbar with a **Bulk actions** menu:

| Action | Needs | What it does |
| --- | --- | --- |
| **Edit** | Update on products | Opens a form to change several fields at once |
| **Put online**, **Take offline** | Update on products | Changes the visibility of the selection |
| **Delete** | Delete on products | Deletes the selection after a confirmation |

The **Edit** form changes only the fields that are filled in: a field left on **Unchanged** keeps each product's value. It can set:

- the online status,
- the default category,
- the product template (**No template** removes it),
- the brand (**No brand** removes it),
- additional categories to add or remove,
- associated contents to add or remove,
- related products to add or remove, for the relation type chosen in the form.

For the online status and the template, products that already have the requested value are skipped and the confirmation message counts only the products that changed. Each batch is written to the [administration log](#administration-logs): an edit with the number of products and the changes made, a deletion with the references of the deleted products.

### Category tree

**Tree view**, at the top of **Catalog > Categories**, opens the whole category tree on one page (`/admin/categories/tree`). Each line shows the title, whether the category is online, and its position. The titles are those of the default language of the shop.

Dragging a category onto another one makes it a child of that category. Dropping it on the root drop zone moves it to the top level. The page reloads when the move succeeds. A category cannot become its own child, nor go under one of its own descendants. The server refuses the move and nothing changes.

Viewing the tree needs the view right on categories, and moving a category needs the update right.

## Orders

The order list changes the status of several orders at once. With the update right on orders, a tick box appears on each row. Once orders are ticked, a toolbar offers **Move the selected orders to** a status.

The [status graph](../features/order-status-transitions.md) decides order by order. The menu only offers the statuses that every ticked order can reach. When there is none, the page says so and asks to narrow the selection. When the form is sent, the server checks again. The orders that may take the new status are moved, and the references of the others are listed in a warning as skipped. A failure on one order is reported by its reference and does not stop the others.

A batch is written to the [administration log](#administration-logs) as one line with the code of the target status and the number of orders moved.

## Customers

The customer sheet (**Customers**, then a customer) starts with an **Overview** band, then the form, then collapsible sections.

The band shows **Total spent**, **Orders**, **Average basket**, **First order**, **Last order** and **Customer since**. Every figure but **Customer since** counts the paid, processing and sent orders only, like the dashboard revenue. The number of orders left out (cancelled, refunded, unpaid) is shown under **Orders**. When the customer ordered in several currencies, the amounts are added up without conversion and the band says so. An administrator without the view right on orders sees only **Customer since**, and the orders section is not shown to them.

Other sections:

- **Carts** loads when it is opened. It shows the cart in progress, meaning the latest one with activity in the last 24 hours, and the abandoned carts, up to 20. Carts older than the `purification_cart_no_order_days` setting (60 days by default) are not looked for, because the [`maintenance:purge`](../reference/cli/maintenance_purge.md) command removes them.
- **Addresses** and **Orders** list the addresses and the orders of the customer.
- Modules add sections through the `customer.tab` hook.
- **Personal data** holds **Download personal data**, which streams the personal data of the customer as a JSON file, and **Anonymize this customer**. The export needs the view right on customers and the anonymization the delete right. [Personal data](../security/personal-data.md) lists what the export contains and what the anonymization erases and keeps.

**Send a password reset link**, at the top of the sheet, mails the customer the usual lost-password message with a link to choose a new password. The link is valid for one hour unless the `password_reset_link_lifetime` setting says otherwise. The button needs the update right on customers and is not shown for a customer who ordered without an account or whose account is anonymized. The same customer can be sent at most 3 links per hour, and this limit is separate from the one a customer spends on the storefront. A refusal and a mail that did not leave are both reported on the sheet.

### Newsletter subscribers

**Customers > Newsletter sign-ups** lists the subscribers who have not unsubscribed, most recent first, with sortable columns. **Export CSV** downloads the file `newsletter-subscribers-<date>.csv`, with the columns `email`, `firstname`, `lastname`, `locale` and `created_at`.

The **Unsubscribe** action of a row marks the subscriber as unsubscribed. The row stays in the database and leaves the list. The export reads the whole table, so unsubscribed subscribers are in the file too, with no column to tell them apart.

Viewing and exporting need the view right on the newsletter, and **Unsubscribe** needs the delete right.

The header of the page shows whether the sign-up is on and, to an administrator who may update the newsletter, a button that turns it on or off. See [Newsletter](../features/newsletter.md).

## Tools

### CSV templates for imports

Each page of **Tools > Import** has a **Download a CSV template** button. The file contains only the header row: the columns the import expects. It is named after the reference of the import, in lower case, as in `<import>-template.csv`. The button is absent when the import declares no columns.

## Configuration

### System information

**Configuration > System information** (`/admin/configuration/system-information`) gathers what a developer or a host asks for when a shop misbehaves:

| Block | Content |
| --- | --- |
| Thelia | Version, environment, debug mode, active back-office and front-office templates, project root |
| PHP | Version, server API, `memory_limit`, `post_max_size`, `upload_max_filesize`, `max_execution_time`, timezone, OPcache |
| PHP extensions | Whether each extension of a fixed list (`curl`, `dom`, `fileinfo`, `gd`, `intl`, `json`, `openssl`, `pdo`, `pdo_mysql`, `simplexml`, `zip`) is loaded |
| Symfony | Version, end of maintenance and end of life dates |
| Database | Server version, database name, driver, character set, collation, `sql_mode` |
| Cache and logs | Cache and log directories with their write status, cache size, Thelia log level |

**Copy the summary** puts the whole page in the clipboard as plain text, ready to paste in a support request. The cache size reads **Not computed** when the cache directory holds more than 50,000 files. The page needs the view right on the advanced configuration or on the cache.

Modules add content at the bottom through the `system-information.bottom` hook.

### Administration logs

**Configuration > Administration logs** lists what administrators did, filtered by period (the last 7 days by default), administrator, resource and module. Two things are kept out of an entry:

- The request stored with it has no `Cookie`, `Authorization` or HTTP Basic header.
- A failed back-office sign-in is logged without the request body, so a password typed by mistake is not kept.

The screen needs the view right on the administration logs. See [Two-Factor Authentication](./two-factor-authentication.md) for what that feature writes to the log.

### Administrators

**Configuration > Administrators** applies one rule to accounts. An administrator who has a profile is limited by it, and only a superadministrator (an account with no profile) can:

- create an account with no profile,
- edit or delete a superadministrator account,
- reset the second factor of a superadministrator.

An administrator with a profile cannot change the profile of their own account, and nobody can delete their own account.

## When an action fails

Since 3.4, an action that fails on a technical error, such as a database, an HTTP client or a PHP error, or an exception that wraps one, shows the administrator a generic message: "The action failed on an internal error. The details are in the log." The detail goes to the log instead of the screen, so that table names, queries, URLs and file paths are not shown.

A refusal worded by a rule is still shown as it is worded, for instance a capture above the authorization or a forbidden status transition.

## Search

The search box of the top bar opens `/admin/search`. Press **/** from any screen to reach it, unless the cursor is already in a field. A term of fewer than 2 characters is not searched.

Results come in groups, each shown only when it has a match:

| Group | Found by | Right needed |
|---|---|---|
| Products | reference, reference or GTIN of a combination, title | view on products |
| Combinations | reference, GTIN | view on products |
| Categories, folders, contents, brands, sales | title | view on each |
| Customers | reference, first name, last name, full name, email address, phone number | view on customers |
| Orders | reference, invoice reference, transaction reference | view on orders |
| Coupons | code, title | view on coupons |
| Administrators | login, name, email address | view on administrators |
| Modules | code, title | view on modules |

Some rules decide what comes first and what is shown:

- In each group, a reference, code or title equal to the term comes first, then one starting with it, then one holding it. Orders of equal rank come newest first, the other groups alphabetically.
- A GTIN is found when it is typed in full: `4006381333931`, `4 006381 333931` or `4006381-333931`. Part of a GTIN finds nothing.
- A term that is the full reference of a product or a combination, or a GTIN, is first looked up through the database indexes, so the exact match and the references starting with it come up at once on a large catalog. Products and combinations list them first, then the references and titles that only contain the term, each row once. Any other term is searched anywhere in the references and the titles.
- A product found through a combination names that combination under its title.
- `%`, `_` and quotes are searched as characters.
- Titles are shown in the language of the administrator, then in the default language of the shop when the title is missing there, then in any language that has one. A title in any language is searched.
- A group holds 25 rows. When more match, its header reads "25 of N". Products, customers and orders link to their list filtered on the term. The other groups link to the search narrowed to that group, 25 rows per page.

A group the profile may not view is not searched at all, so a profile restricted to the catalogue sees no customer, order, coupon or administrator. Orders stay limited to the sale units of the administrator. The page needs the view right on `admin.search`, and answers 403 without it. An administrator who searches more than 120 times in a minute is asked to wait. When the TntSearch module is active, `/admin/search` shows the module's search page instead.

## Small screens

On a narrow screen, the lists of orders, customers, products, coupons, sales, catalog price rules, order returns, currencies, countries and languages hide their secondary columns. A chevron at the start of each row expands a detail line with the hidden values. When a sortable column is hidden, a **Sort by** form with a direction and a **Sort** button replaces the clickable headers. Other lists, such as the newsletter subscribers, drop their secondary columns below a given width and have no detail line.

A DataTable column declares the width it appears from with `visibleFrom` (`sm`, `md`, `lg`, `xl` or `xxl`).
