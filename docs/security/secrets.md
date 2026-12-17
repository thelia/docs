---
title: Where Secrets Go
sidebar_position: 4
---

# Where Secrets Go

A shop holds a few secrets: the database password, `APP_SECRET`, the key that signs the API tokens, the credentials of the mail server, the API keys of payment and shipping services. This page says where each kind belongs.

## The rules

- **Never in a file under version control.** The committed `.env` holds defaults and placeholders only. `.env.local`, `.env.*.local` and `config/jwt/*.pem` are ignored by Git in a Thelia project: keep it that way.
- **Infrastructure secrets go in the environment.** Set them as environment variables of the server, or through the mechanism your host provides. On a host that offers neither, put them in `.env.local`.
- **Files holding secrets are readable by the account the shop runs as, and no other.**
- **No new secret in the store settings.** The `config` table is for settings. A secret already stored there by necessity, such as the SMTP password entered in the back office, stays there; do not add more.

## Where each secret goes

| Secret | Where |
| --- | --- |
| Database password (`DATABASE_PASSWORD`) | Environment, or `.env.local` |
| `APP_SECRET` | Environment, or `.env.local`. The installer generates one when none is set. |
| Mail server credentials (`MAILER_DSN`) | Environment, or `.env.local` |
| Cache, queue and lock DSN with a password | Environment, or `.env.local` |
| Private key signing the API tokens | `config/jwt/private.pem`, outside the public folder, mode 600 |
| Passphrase of that key (`JWT_PASSPHRASE`) | Environment, or `.env.local` |
| API keys of a module (payment, carrier, AI provider) | Where the module documents it. For a module you write: environment variables, or the encrypted vault below |

## File permissions

From Thelia 3.5, `bin/install` and `thelia:install` leave `.env.local` readable by its owner only (mode 600), and `bin/install` does the same with the private key of the API tokens. The owner is the account that ran the install.

Run the install as the account the shop runs as (the PHP-FPM or web server account). If the shop runs as another account, give it read access through a group:

```bash
chgrp www-data .env.local config/jwt/private.pem
chmod 640 .env.local config/jwt/private.pem
```

On an older install, set these permissions by hand. Check what other accounts of the host can read:

```bash
ls -l .env.local config/jwt/private.pem
```

## The encrypted vault (optional)

Symfony can keep secrets encrypted in the project, under `config/secrets/<env>/`, and decrypt them at runtime. The encrypted values can be committed; the decryption key cannot.

```bash
php bin/console secrets:set MY_MODULE_API_KEY --env=prod
```

The decryption key then has to reach the server: as the file `config/secrets/prod/prod.decrypt.private.php`, or as the environment variable `SYMFONY_DECRYPTION_SECRET`. That moves the problem rather than solving it on a host where you cannot set environment variables, which is why Thelia does not require the vault. An environment variable of the same name wins over a value of the vault.

See the [Symfony documentation on secrets](https://symfony.com/doc/current/configuration/secrets.html).
