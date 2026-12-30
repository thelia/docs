---
title: thelia:install
---

## Description
Install Thelia using the Symfony console command.

:::tip Preferred Method
For fresh installations, use `php bin/install` instead. It works without a booted kernel. See [Getting Started](../../getting-started/index.md).
:::

## Usage
```shell 
php Thelia thelia:install [options]
```

## Options
-   `--database_host[=DATABASE_HOST]`          Database host [default: "localhost"]
-   `--database_username[=DATABASE_USERNAME]`  Database username
-   `--database_password[=DATABASE_PASSWORD]`  Database password
-   `--database_name[=DATABASE_NAME]`          Database name
-   `--database_port[=DATABASE_PORT]`          Database port [default: "3306"]
-   `--frontoffice_theme`, `--backoffice_theme`, `--pdf_theme`, `--email_theme`  Templates to activate
-   `--with-demo`                              Import the demo data
-   `--with-admin`                             Create an administrator
-   `--admin_login_name`, `--admin_first_name`, `--admin_last_name`, `--admin_email`, `--admin_locale`, `--admin_password`  The administrator to create
-   `--default_language=CODE`                  Language of the shop, such as `fr` or `fr_FR` [default: "en"]
-   `--erase-existing-data`                    Install over a database that holds the customers or orders of a shop, which are lost

## Example

```shell
php Thelia thelia:install --database_host localhost --database_username myuser --database_password secret --database_name thelia
```
