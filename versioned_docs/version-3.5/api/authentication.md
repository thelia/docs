---
title: Authentication
sidebar_position: 2
---

# API Authentication

The Thelia 3 API uses JWT (JSON Web Token) authentication via the `lexik/jwt-authentication-bundle`.

The API layer relies on the standalone API Platform distribution rather than the full metapackage. The packages declared in `core/composer.json` are:

- `api-platform/symfony` `^4.4.13` (standalone, not `api-platform/api-platform`)
- `lexik/jwt-authentication-bundle` `^3.0`
- `nelmio/cors-bundle` `^2.2`

## Authentication methods

| Method | Use Case | Routes |
|--------|----------|--------|
| JWT Token | All authenticated API access | `/api/admin/*`, `/api/front/*` (protected) |
| None (public) | Front-office public data | `/api/front/*` (public endpoints) |

## JWT authentication

### Login endpoints

Thelia provides two login endpoints:

```http
POST /api/admin/login
Content-Type: application/json

{
    "username": "admin@example.com",
    "password": "your-password"
}
```

```http
POST /api/front/login
Content-Type: application/json

{
    "username": "customer@example.com",
    "password": "customer-password"
}
```

### Response

On successful authentication:

```json
{
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...",
    "refresh_token": "9f2c...64 random bytes, hex encoded...",
    "refresh_token_ttl": 2592000
}
```

`token` is the JWT to send on every authenticated request. `refresh_token` is an opaque
value that buys a new one when it expires, and `refresh_token_ttl` is its own lifetime in
seconds.

### Using the token

Include the JWT token in the `Authorization` header for authenticated requests:

```http
GET /api/admin/products
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...
```

### Token payload

The JWT token contains:

```json
{
    "username": "admin@example.com",
    "type": "Thelia\\Model\\Admin",
    "exp": 1234567890,
    "iat": 1234567800
}
```

The `type` field indicates whether the user is an Admin or a Customer.

## Two-factor authentication

An administrator account with a [second factor](../back-office/two-factor-authentication.md) needs a `code` field next to the username and the password:

```http
POST /api/admin/login
Content-Type: application/json

{
    "username": "admin@example.com",
    "password": "your-password",
    "code": "123456"
}
```

`code` is either the six-digit code of the authenticator app or one of the account's backup codes. It must be a JSON string. A number such as `"code": 123456` is read as no code, and would lose the leading zeros of a code like `012345` anyway. An account without a second factor ignores the field, and `/api/front/login` has no such field.

A missing, empty or wrong code gets exactly the answer of a wrong password, body included, so a caller cannot tell from the response whether the password was the part that failed:

```http
HTTP/1.1 401 Unauthorized

{
    "code": 401,
    "message": "Invalid credentials."
}
```

The same `401` answers a code that was already used, and any code once ten wrong ones have been sent for the account within ten minutes. A code is accepted once, so a second login in the same 30-second step needs the next code. A failed code is a failed login for the [login attempt caps](./rate-limiting), which answer `429` when they are reached.

On success the response is the usual `token`, `refresh_token` and `refresh_token_ttl`.

### Refresh tokens and the second factor

A refresh token remembers the second factor the account had when it was issued. `POST /api/admin/token/refresh` answers `401` (`Invalid or expired refresh token.`) for a token issued before the second factor was enabled, and for a token issued under a second factor that was since removed, reset or replaced. The client has to log in again, with a code.

### When the shop requires a second factor

If the shop turns on [the obligation for every administrator](../back-office/two-factor-authentication.md#requiring-it-for-every-administrator), an administrator who has no second factor yet:

- gets `401` (`Invalid credentials.`) from `POST /api/admin/login`, whatever the password, and `401` (`Invalid or expired refresh token.`) from the refresh endpoint;
- gets `403` on `/api/admin/*` with a token issued before the setting was turned on:

```json
{
    "message": "The second factor of this account must be enabled from the back office first."
}
```

The administrator has to sign in to the back office and enable the second factor before the API gives them a token again.

## Refresh tokens

A short-lived JWT keeps the damage of a leaked token small, but it forces the client to
send the credentials again every hour. The refresh token solves that. It is issued
alongside the JWT at login, and exchanged for a fresh pair when the JWT expires.

### Refresh endpoints

```http
POST /api/admin/token/refresh
POST /api/front/token/refresh
Content-Type: application/json

{
    "refresh_token": "9f2c..."
}
```

The endpoints also accept a form-encoded body (`refresh_token=9f2c...`). The response has
the same shape as a login response:

```json
{
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...",
    "refresh_token": "1a7e...",
    "refresh_token_ttl": 2592000
}
```

### How it behaves

- **Opaque, not a JWT.** The value is 64 random bytes, hex encoded. It carries no
  information and cannot be decoded.
- **Single use.** Consuming a refresh token deletes it before the payload is returned, and
  the response carries a new one. Replaying the same value fails.
- **Scoped.** A token issued on `/api/admin/login` only works on
  `/api/admin/token/refresh`, and a token issued on `/api/front/login` only on
  `/api/front/token/refresh`. Presenting one on the other endpoint returns `401`.
- **Bound to the second factor.** For an administrator, the token carries the state of the second factor at the time it was issued. See [Refresh tokens and the second factor](#refresh-tokens-and-the-second-factor).
- **Bound to the password.** A new password ends the refresh tokens issued before it, while an access token already issued stays valid until it expires. A refresh token is also refused when its login or e-mail address now belongs to another account. Refresh tokens issued before 3.4.7, or before 3.3.6 on the 3.3 line, are refused, so a client that still holds one logs in again.
- **Stored in its own cache pool.** Refresh tokens live in `thelia.cache.security`, which
  nothing empties on a deployment or on a cache clear, so releasing a new version does not
  sign the clients out. Eviction still invalidates a token and forces a new login. See
  [Application cache](../getting-started/application-cache.md) for the backend and the
  eviction policy to use in production.

| Response | Meaning |
| --- | --- |
| `400` | No `refresh_token` in the request body |
| `401` | Unknown, expired, already used, or wrong-scope token |
| `200` | New JWT and new refresh token |

The lifetime is set by `JWT_REFRESH_TOKEN_TTL` (default `2592000`, i.e. 30 days). See
[JWT configuration](#jwt-configuration).

:::tip
Store the refresh token where the access token is not, because it is the credential that survives.
On a browser client, prefer a same-site cookie set by your own backend over
`localStorage`.
:::

## Front routes (public)

Public front routes (`/api/front/*`) do not require authentication:

```http
GET /api/front/products
GET /api/front/categories
GET /api/front/brands
```

These routes serve what is online and open to the visitor. An offline product, category or brand answers 404 and is left out of the lists, like a product of a private sale or a category reserved to a customer group. The images, documents, prices and combinations of a product follow it.

An online category under an offline parent stays available, because its page does too.

A template that reads the same addresses with `resources()` also gets the offline rows, since an order history shows products the shop no longer sells. Pass `visible: true` when a template lists products.

### Customer-authenticated routes

Some front routes require customer authentication to return personalized data:

```http
GET /api/front/account/orders
Authorization: Bearer {customer-jwt-token}
```

## JWT configuration

JWT keys are configured in your environment. The default configuration uses RSA keys:

```bash
# Generate keys (one-time setup)
php Thelia lexik:jwt:generate-keypair
```

Set these in `.env.local`, which stays out of version control:

```bash
JWT_SECRET_KEY=%kernel.project_dir%/config/jwt/private.pem
JWT_PUBLIC_KEY=%kernel.project_dir%/config/jwt/public.pem
JWT_PASSPHRASE=your-passphrase
# Token lifetime in seconds (read by lexik_jwt_authentication.token_ttl)
JWT_TOKEN_TTL=3600
# Refresh token lifetime in seconds
JWT_REFRESH_TOKEN_TTL=2592000
```

:::note
The bundle configuration, `config/packages/lexik_jwt_authentication.yaml`, maps these variables directly to `secret_key`, `public_key`, `pass_phrase` and `token_ttl: '%env(int:JWT_TOKEN_TTL)%'`. Tokens expire after `JWT_TOKEN_TTL` seconds (default `3600`, i.e. one hour). `JWT_REFRESH_TOKEN_TTL` is read by Thelia itself, not by the bundle, and drives the [refresh tokens](#refresh-tokens).
:::

## CORS configuration

Thelia ships with `nelmio/cors-bundle` pre-configured in `config/packages/nelmio_cors.yaml`. The default configuration allows origins matching `CORS_ALLOW_ORIGIN` set in `.env`, where it allows `localhost` and `127.0.0.1`:

```yaml
nelmio_cors:
    defaults:
        origin_regex: true
        allow_origin: ['%env(CORS_ALLOW_ORIGIN)%']
        allow_methods: ['GET', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE']
        allow_headers: ['Content-Type', 'Authorization']
        expose_headers: ['Link']
        max_age: 3600
    paths:
        '^/': null
```

To allow all origins during development, set in `.env.local`:

```bash
CORS_ALLOW_ORIGIN='^https?://.*$'
```

## Error responses

### 401 Unauthorized

```json
{
    "code": 401,
    "message": "JWT Token not found"
}
```

Or for invalid/expired tokens:

```json
{
    "code": 401,
    "message": "Expired JWT Token"
}
```

### 403 Forbidden

```json
{
    "title": "An error occurred",
    "detail": "You are not allowed to perform this action.",
    "status": 403,
    "type": "/errors/403"
}
```

The admin API answers `403` to anything that is not an administrator, whether a customer token or no user at all. The listener `AdminApiPermissionListener` checks it itself, so the answer does not depend on the `ROLE_ADMIN` rule of the firewall. A firewall rule that a module edits, reorders or shadows no longer opens the admin API to a customer. With the shipped firewall a caller sees no change, since that rule still answers first, and a call without a token gets its `401`.

## Best practices

1. Always use HTTPS in production to protect tokens in transit.
2. Configure a token lifetime suited to your use case.
3. Keep the JWT private keys out of version control and restrict access to them.
4. Validate tokens on the server. Never trust client-side validation.
5. Treat the refresh token as the credential that survives. Store it apart from the access token, and discard it on logout.

## OpenAPI documentation

The `/api/docs` endpoint documents JWT authentication and provides an "Authorize" button for testing authenticated endpoints.

## Rate limiting

Failed login attempts and token refreshes are capped per caller, and a capped caller gets `429` with a `Retry-After` header instead of another `401`. Every refused authentication is written to a log of its own. See [Rate Limiting](./rate-limiting), and read its proxy section before deploying behind a load balancer.

## Next steps

- [Rate Limiting](./rate-limiting) - Login attempt caps and API budgets
- [Resources](./resources) - Creating API resources
- [Endpoints Reference](./endpoints) - Available endpoints
