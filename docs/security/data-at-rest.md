---
title: Data protection at rest
sidebar_position: 2.5
---

# Data protection at rest

Thelia hashes the passwords, keeps the session and renewal tokens as fingerprints, and encrypts the
secrets the shop stores with a key kept out of the database. These secrets are the SMTP password,
the saved payment methods and the settings a module declares as secrets. Names, addresses, e-mails
and phone numbers are stored in clear, so protecting them is the job of the server that stores the
database, and this page says what to ask of your hosting.

The page describes Thelia 3.5. It says what a copy of the database gives away, whether it comes from
a leaked backup, a dump sent for support or an SQL injection, and what the shop owner must do about
the rest. The commands it quotes are run on the server by whoever installs and updates the shop,
your developer or your hosting provider. The last section lists the personal data the database
holds, for your record of processing.

## Three levels of protection

| What | How it is stored | What a copy of the database gives |
| --- | --- | --- |
| Passwords of customers and administrators | bcrypt hash (`password_hash`) | Nothing that signs in: the password cannot be read back. |
| Session and renewal tokens: remember-me cookies, password renewal links of administrators, API refresh tokens, AI tool tokens | Fingerprint (SHA-256) of a random token: a value computed from the token, from which the token cannot be found again | Nothing that opens a session: the token itself is never stored. |
| Integration secrets: settings a module declares as secrets, SMTP password, saved payment methods, TOTP secrets of administrators, webhook signing secrets | Encrypted with `THELIA_ENCRYPTION_KEY` (libsodium, authenticated) | An encrypted value, useless without the key, which is not in the database. |
| Identity and order data | In clear | The data itself: its protection is described in [What the hosting must protect](#what-the-hosting-must-protect). |

The API keys of the AI connections are encrypted too, with a key derived from `APP_SECRET`.

A module that declares no secret keeps every setting in clear, its API keys included. To know where
a module stands, look at its rows in `module_config_i18n`, where an encrypted value starts with
`thelia:enc:`. A developer declares the secrets of a module by overriding
`BaseModule::getSecretConfigNames()`.

## Passwords

A new customer password needs at least 12 characters, with a lowercase letter, an uppercase
letter, a digit and a special character. The setting `password.length` changes the minimum length
only. The rule applies when a password is set and never at sign-in, so the passwords accepted
before 3.5 still work. It does not cover the passwords of administrators, whose minimum length is
set by `minimum_admin_password_length`, 4 characters by default.

For a customer as for an administrator, a new password ends the remember-me cookies, the API refresh
tokens and the browser sessions opened under the old one, except the session that makes the change.

The bcrypt cost is the default of PHP, 10 on PHP 8.3 and 12 from PHP 8.4. The environment variable
`THELIA_PASSWORD_HASH_COST` sets another one. It is meant for test suites that create many
accounts, so leave it unset in production.

## Why identity data stays in clear

The back office finds a customer by a part of their name, e-mail, reference or phone number, and
sorts the customer list by name and e-mail. Both need the database to read these columns, because an
encrypted column can be neither searched for a part of its value nor sorted. Encrypting them would
remove this search, or move it into an index outside the database that would hold the same data in
clear.

Thelia keeps these columns readable and leaves their protection to the storage, where it
covers every column at once, the ones modules add included.

## What the hosting must protect

Identity data is protected by the server that stores it, not by Thelia. Each measure covers a
different risk, and none covers them all.

| Measure | What it covers | What it does not cover |
| --- | --- | --- |
| Encryption of the disk or volume of the database | A disk taken out of the server, or a snapshot of the volume copied elsewhere | Anyone who connects to the database: the data is decrypted for every query |
| Encryption of the tables by the database engine (MariaDB or MySQL data-at-rest encryption) | The data files and the engine logs copied from the disk | Same as above: an SQL query reads the data in clear |
| Encryption of the backups | A backup lost, stolen or kept by a third party | A backup restored by someone who has its key |
| Database reachable only from the application servers | Attempts to connect from elsewhere on the network | An attack that goes through the shop itself |
| A database user with only the rights the shop needs | The damage a compromised application can do beyond its own data | Reading the shop's own data |

Encryption at rest does not protect against an SQL injection, nor against a stolen administrator
account, because both go through the application, which reads the data in clear like any query.
These risks are covered by keeping Thelia and its modules up to date, and by two-factor
authentication for administrators.

Questions to ask your hosting provider:

- Is the storage of the database encrypted, and who holds its keys?
- Are the backups encrypted, where are they kept, and for how long?
- Which machines can connect to the database?
- Who among their staff can access the database or its backups, and is it logged?

## The encryption key

`THELIA_ENCRYPTION_KEY` is 32 random bytes encoded in base64. It is distinct from `APP_SECRET`,
so that changing one never makes the other unreadable.

### Setting it up

A new install gets one: `bin/install` writes it to `.env.local` when neither the environment
nor the Symfony secrets vault provides one. To create one yourself:

```bash
php Thelia thelia:secrets:generate-key
```

Keep it where the other secrets of the server are kept, never in the repository and never in
the database:

- in the environment of the server (the PHP-FPM pool, the container, the hosting panel);
- or in the Symfony secrets vault: `php bin/console secrets:set THELIA_ENCRYPTION_KEY`.

When updating a shop from an earlier version, declare the key first, update, then encrypt the
secrets saved before the update:

```bash
php Thelia thelia:secrets:encrypt --dry-run   # counts what would be encrypted
php Thelia thelia:secrets:encrypt
```

Until then, the secrets stored in clear are still read, and nothing stops working.

Without a key, the shop runs and reads the secrets stored in clear, but refuses to save a new
secret, with an error that names the missing variable.

### Replacing it

Replace the key when it may have been exposed, or when someone who knew it leaves.

1. Generate a new key and declare it in place of the old one.
2. Give the old key to the encryption command, which re-encrypts every secret with the new one:

   ```bash
   THELIA_ENCRYPTION_PREVIOUS_KEY=<old key> php Thelia thelia:secrets:encrypt --dry-run
   THELIA_ENCRYPTION_PREVIOUS_KEY=<old key> php Thelia thelia:secrets:encrypt
   ```

   `--stdin` reads the old key from the standard input instead, so that it does not end up in
   the history of the shell.
3. Check that the shop still sends its e-mails and that the payment modules still answer, then
   forget the old key.

The command works by batches and skips what the new key already encrypted, so if it stops, run it
again and it resumes where it stopped. It never prints a secret.

### If the key is lost

The encrypted secrets cannot be recovered, because nobody can decrypt them without the key. The shop
raises an error when it meets one rather than using an empty value. To recover:

1. Declare a new key.
2. Type the secrets again: SMTP password, API keys in the configuration of each module, webhook
   secrets (then give the new ones to the services that receive the webhooks).
3. Remove the second factor of each administrator who had one with
   `php Thelia admin:two-factor:reset <login>`. They enroll their authenticator app again from the back office
   after signing in with their password.
4. The customers save their payment methods again.

Keep a copy of the key in a safe place, apart from the backups of the database, because a backup
restored without its key gives back the shop without its integrations.

## Personal data in the database

The tables below list the core columns that hold personal data, so that a data controller can
fill in their record of processing without reading the schema. Modules add their own tables:
see [Declaring the personal data a module holds](./personal-data.md#declaring-the-personal-data-a-module-holds).

### Customers and their addresses

| Table | Columns | Stored |
| --- | --- | --- |
| `customer` | `firstname`, `lastname`, `email`, `ref`, `title_id`, `lang_id` | In clear |
| `customer` | `password` | bcrypt hash |
| `customer` | `remember_me_token` | Fingerprint |
| `address` | `firstname`, `lastname`, `company`, `address1` to `address3`, `zipcode`, `city`, `phone`, `cellphone`, `siret`, `vat_number`, `vat_verified_name` | In clear |
| `customer_payment_method` | `token` (the reference the payment provider handed back, never a card number) | Encrypted |
| `customer_payment_method` | `label` (such as "Visa ending 4242"), `expires_at` | In clear |
| `customer` | `confirmation_token` (the code that confirms an account) | Salted hash |
| `newsletter` | `email`, `firstname`, `lastname` | In clear |
| `customer_version` | A copy of each version of the `customer` row | As in `customer` |

### Orders and carts

| Table | Columns | Stored |
| --- | --- | --- |
| `order_address` | The same columns as `address`, frozen when the order is placed | In clear |
| `cart_address` | The same columns as `address`, for the cart being paid | In clear |
| `order` | `gift_message`, `transaction_ref` | In clear |
| `cart` | `gift_message` | In clear |
| `order_return` | `customer_comment`, `refusal_reason` | In clear |
| `order_history` | `comment`, `actor_label` | In clear |
| `order_settlement` | `reference`, `note`, `cancel_reason`, `admin_login` | In clear |
| `order_consent` | `ip_address`, with the consent answered at payment | In clear |
| `order_version`, `order_return_version` | A copy of each version of the row | As in the table |

### Quotes and order approvals

| Table | Columns | Stored |
| --- | --- | --- |
| `quote` | `buyer_comment` | In clear |
| `quote_revision` | `merchant_note` | In clear |
| `quote_revision_address` | `firstname`, `lastname`, `company`, `address1` to `address3`, `zipcode`, `city`, `vat_number` | In clear |
| `order_approval_request` | `delivery_address`, `invoice_address`, `buyer_comment`, `gift_message`, `decision_reason` | In clear |
| `order_approval_request_event` | `actor_name`, `comment` | In clear |

### Companies and suppliers

| Table | Columns | Stored |
| --- | --- | --- |
| `company` | `name`, `siret`, `vat_number`, `notification_email`, `internal_note` | In clear |
| `supplier` | `name`, `order_email`, `phone`, `address1`, `address2`, `zipcode`, `city`, `note` | In clear |
| `supplier_contact` | `name`, `role`, `email`, `phone` | In clear |
| `company_invitation_use`, `company_departure` | `addressee`, the e-mail address of the person invited or leaving | SHA-256 fingerprint |

### Administration

| Table | Columns | Stored |
| --- | --- | --- |
| `admin` | `firstname`, `lastname`, `login`, `email` | In clear |
| `admin` | `password` | bcrypt hash |
| `admin` | `remember_me_token`, `password_renew_token` | Fingerprint |
| `admin_two_factor` | `secret` | Encrypted |
| `admin_log` | `admin_login`, `admin_firstname`, `admin_lastname`, `message`, `request` (the request that made the change) | In clear |
| `impersonation_log` | `admin_login`, `ip_address`, with the customer the administrator acted for | In clear |
| `report_mailing` | `recipients`, `pending_recipients` | In clear |
| `form_firewall` | `ip_address` | In clear |

### Integrations

| Table | Columns | Stored |
| --- | --- | --- |
| `config` | `value` of `smtp.password` | Encrypted |
| `module_config_i18n`, `sale_unit_module_config` | `value` of the settings a module declares as secrets | Encrypted |
| `webhook_subscription` | `secret` | Encrypted |
| `webhook_delivery` | `payload`, `response_body`: what was sent, which may name a customer | In clear |
| `ai_connection` | `api_key_encrypted` | Encrypted with a key derived from `APP_SECRET` |

How long the shop keeps carts, administration logs and inactive accounts, and how to export or
anonymize what it holds about someone, is on the [Personal data](./personal-data.md) page.
