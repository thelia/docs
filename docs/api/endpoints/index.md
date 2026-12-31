---
title: Endpoints Reference
sidebar_position: 1
---

# API Endpoints Reference

Reference documentation for Thelia's core API endpoints.

:::note Order returns are behind a setting
The order return resources answer 404, rather than 403, while `order_return_enabled` is off. See
[Order Returns](../../features/order-returns.md).
:::

## Endpoint overview

Each table gives the paths and the operations of the core resources. "CRUD" stands for `POST`, `GET` (collection and item), `PUT`, `PATCH` and `DELETE`, and "read" for `GET` on the collection and the item. The exact parameters and bodies are in the [OpenAPI documentation](#openapi-documentation).

### Admin endpoints (`/api/admin/`)

Every request needs an administrator token. An administrator who is not a super administrator also needs the right in the last column, with the view access for `GET`, the create access for `POST`, the update access for `PUT` and `PATCH`, the delete access for `DELETE`. An operation that acts on an existing row, such as `transition`, `send`, `secret` or the upload of a new image file, asks for the update access even though it is a `POST`. Paths below are under `/api/admin/`.

#### Catalogue

| Path | Operations | Right |
|------|------------|-------|
| `products` | CRUD | `admin.product` |
| `categories` | CRUD | `admin.category` |
| `brands` | CRUD | `admin.brand` |
| `product_sale_elements` | CRUD | `admin.product` |
| `product_categories/{product}/categories/{category}`, `product_prices/{productSaleElements}/currencies/{currency}` | `GET` | `admin.product` |
| `product_images`, `product_documents` | CRUD, plus their `file` operations | `admin.product` |
| `product_videos` | CRUD, plus `upload` and `{id}/file` | `admin.product` |
| `product_sale_elements_product_image`, `product_sale_elements_product_video` | CRUD | `admin.product` |
| `product_associations` | `POST`, `GET`, `DELETE` | `admin.product` |
| `product_associated_contents/{id}`, `attribute_combinations/{productSaleElements}/attribute_av/{attributeAv}` | `GET` | `admin.product` |
| `product_bundle_items` | CRUD | `admin.product` |
| `product_destination_restrictions`, `product_excluded_delivery_modules` | `POST`, `GET`, `DELETE` | `admin.product` |
| `feature_products` | `POST`, `GET`, `PATCH`, `DELETE` | `admin.product` |
| `product_association_types` | CRUD | `admin.configuration` |
| `category_images`, `category_documents` | CRUD, plus their `file` operations | `admin.category` |
| `brand_images`, `brand_documents` | CRUD, plus their `file` operations | `admin.brand` |
| `attributes`, `attribute_avs` | CRUD | `admin.configuration.attribute` |
| `features`, `feature_avs` | CRUD | `admin.configuration.feature` |
| `templates` | `POST`, `GET`, `DELETE` | `admin.configuration.template` |
| `attribute-templates`, `feature-templates` | `GET` | `admin.configuration.template` |

#### Content

| Path | Operations | Right |
|------|------------|-------|
| `contents` | CRUD | `admin.content` |
| `content_images`, `content_documents` | CRUD, plus their `file` operations | `admin.content` |
| `content_folders/{content}/folders/{folder}` | `GET` | `admin.content` |
| `folders` | CRUD | `admin.folder` |
| `folder_images`, `folder_documents` | CRUD, plus their `file` operations | `admin.folder` |

#### Prices and promotions

| Path | Operations | Right |
|------|------------|-------|
| `price_lists`, `price_list_items`, `price_list_assignments`, `catalog_restrictions` | CRUD | `admin.pricing` |
| `catalog_price_rules` | read | `admin.catalog-price-rule` |
| `sales` | read | `admin.sales` |
| `sale_units`, `sale_unit_product_prices`, `sale_unit_product_sale_elements` | CRUD | `admin.sale-unit` |
| `sale_unit_configs` | CRUD | `admin.configuration` |
| `sale_unit_module_configs` | CRUD | `admin.module` |

#### Customers and companies

| Path | Operations | Right |
|------|------------|-------|
| `customers` | CRUD | `admin.customer` |
| `addresses` | CRUD | `admin.address` |
| `customer_titles` | CRUD | `admin.customer.title` |
| `customer_groups`, `customer_group_product_prices` | CRUD, plus `registration_link` operations on a group | `admin.customer.group` |
| `customer_payment_methods` | read | `admin.customer.payment-method` |
| `companies` | CRUD | `admin.company` |
| `company_customers`, `company_roles` | `POST`, `GET`, `PATCH`, `DELETE` | `admin.company` |
| `tags` | CRUD | `admin.configuration.tag` |
| `tag-elements` | `POST`, `GET`, `DELETE` | `admin.customer` |
| `news_letters` | CRUD | `admin.newsletter` |

#### Orders, payments and returns

| Path | Operations | Right |
|------|------------|-------|
| `orders` | CRUD | `admin.order` |
| `orders/{orderId}/history`, `orders/{orderId}/payment`, `orders/{orderId}/payment_transactions` | `GET` | `admin.order` |
| `orders/{orderId}/capture` | `POST` | `admin.order.payment-capture` |
| `order_addresses` | CRUD | `admin.order` |
| `order_coupons`, `order_products`, `order_product_taxes` | CRUD | `admin.order` to read, `admin.order.edit` (update) to write |
| `order_payment_parts`, `order_shipment_items`, `cart_addresses` | `GET` | `admin.order` |
| `order_shipments` | `GET`, `POST`, `{id}/transition` | `admin.order`, update access to write |
| `carts`, `cart_items` | CRUD | `admin.order` |
| `order_statutes` | CRUD, plus `code/{code}` | `admin.configuration.order-status` |
| `order_returns` | `GET`, `POST`, `PATCH`, `DELETE`, `{id}/transition` | `admin.order-return` |
| `order_return_lines` | `GET`, `PATCH` | `admin.order-return` |
| `order_return_statutes` | read, plus `code/{code}` | `admin.order-return` |
| `order_return_reasons` | `POST`, `GET`, `PATCH`, `DELETE` | `admin.configuration.order-return-reason` |

#### Quotes, subscriptions and purchasing

| Path | Operations | Right |
|------|------------|-------|
| `quotes` | `GET`, `POST`, `DELETE`, `PUT {id}/draft`, `send`, `extend`, `remind` | `admin.quote` |
| `quotes/{id}/revisions`, `quotes/{id}/revisions/{number}/items` | `GET` | `admin.quote` |
| `subscriptions` | read | `admin.subscription` |
| `subscription_plans` | CRUD | `admin.subscription` |
| `suppliers`, `supplier_contacts`, `product_sale_elements_suppliers` | `POST`, `GET`, `PATCH`, `DELETE` | `admin.supplier` |
| `supplier_closures` | `POST`, `GET`, `DELETE` | `admin.supplier` |
| `supplier_orders` | `GET`, `POST`, `PATCH`, plus `send`, `mark-sent`, `confirm`, `receive`, `cancel-last-reception`, `close`, `cancel` | `admin.supplier-order` |
| `supplier_order_lines` | `GET {id}`, `POST`, `PATCH`, `DELETE` | `admin.supplier-order` |
| `replenishment_lines` | `GET`, `POST create-orders` | `admin.supplier-order` |

Purchase prices need `admin.purchase-price` on top of the right of the resource.

#### Configuration

| Path | Operations | Right |
|------|------------|-------|
| `modules` | `POST`, `GET`, `PUT`, `DELETE` | `admin.module` |
| `module_configs` | CRUD | `admin.module` |
| `module_images` | CRUD, plus its `file` operations | `admin.module` |
| `configs` | CRUD | `admin.configuration` |
| `languages` | CRUD | `admin.configuration.language` |
| `currencies` | CRUD | `admin.configuration.currency` |
| `countries` | CRUD, plus `iso/{isoalpha3}` | `admin.configuration.country` |
| `states` | CRUD, plus `iso/{countryIso3}/{stateIso}` | `admin.configuration.state` |
| `taxes`, `tax_rules` | CRUD | `admin.configuration.tax` |
| `tax_rules_country/{id}` | `GET` | `admin.configuration.tax` |
| `destination_restrictions` | CRUD | `admin.configuration.destination-restriction` |
| `destination_restriction_countries` | `POST`, `GET`, `DELETE` | `admin.configuration.destination-restriction` |
| `ai/connections` | `POST`, `GET`, `PATCH`, `DELETE`, `{id}/test` | `admin.configuration.ai` |
| `ai/models`, `ai/tiers`, `ai/usage-settings` | `POST`, `GET`, `PATCH`, `DELETE` | `admin.configuration.ai` |
| `ai/usages` | read | `admin.configuration.ai` |
| `ai/consumption` | `GET` | `admin.configuration.ai` |
| `webhook-subscriptions` | `GET`, `POST`, `PATCH`, `DELETE`, `{id}/secret` | `admin.configuration.webhook` |
| `webhook-deliveries` | read | `admin.configuration.webhook` |

Writing the lines, coupons, discount, postage or currency of an order through `/api/admin/orders` also needs `admin.order.edit`, and is otherwise refused with "You are not allowed to change the lines, the coupons or the amounts of an order.". The resources of a module answer to the right named in [`thelia.api.admin_resources`](../resources.md#4-declare-the-admin-permission). Changing a module, its images or its settings also needs access to that module. A sales representative only reaches the customers of their portfolio, with their orders, carts and quotes, and the others answer 404.

### Front endpoints (`/api/front/`)

Paths below are under `/api/front/`.

#### Public catalogue and shop data

| Path | Operations |
|------|------------|
| `products`, `categories`, `brands`, `contents`, `folders` | read |
| `product_sale_elements`, `product_sale_elements_product_image`, `product_sale_elements_product_video` | read |
| `product_images`, `product_documents`, `product_videos` | read, plus `{id}/file` |
| `category_images`, `category_documents`, `brand_images`, `brand_documents`, `content_images`, `content_documents`, `module_images` | read, plus `{id}/file` |
| `product_categories/{product}/categories/{category}`, `product_prices/{productSaleElements}/currencies/{currency}`, `product_associated_contents/{id}`, `content_folders/{content}/folders/{folder}`, `attribute_combinations/{productSaleElements}/attribute_av/{attributeAv}` | `GET` |
| `product_association_types`, `product_associations`, `product_bundle_items` | read |
| `attributes`, `attribute_avs`, `features`, `feature_avs`, `feature_products` | read |
| `taxes`, `tax_rules`, `tax_rules_country/{id}` | `GET` |
| `countries` (and `iso/{isoalpha3}`), `currencies`, `languages`, `customer_titles`, `order_statutes` (and `code/{code}`), `visitor_country` | `GET` |
| `delivery_modules`, `delivery_modules/{moduleId}/delivery_dates`, `delivery_pickup_locations/{city}/{zipcode}`, `payment/modules`, `payment/express-buttons` | `GET` |
| `sales`, `sale_units`, `subscription_plans` | read |
| `tfilters/{resource}` | `GET` |

#### Cart and visitors

| Path | Operations |
|------|------------|
| `carts` | `POST` |
| `carts/{id}` | `GET`, `PUT`, `DELETE`, with the token of the owner |
| `cart` | `GET` |
| `cart_items` | `POST`, `GET`, `PUT`, `DELETE`, owner only |
| `customers` | `POST` |
| `guest-customers`, `guest-customers/{id}/convert` | `POST` |
| `guest/addresses` | `POST`, with a guest token |
| `guest-orders/{token}`, `company-invitations/{token}` | `GET` |

#### Customer account

These need a customer JWT and only reach the data of that customer.

| Path | Operations |
|------|------------|
| `account/customers/{id}` | `GET`, `PUT` |
| `account/addresses` | `POST`, `GET`, `PUT`, `DELETE` |
| `account/orders`, `account/order_products`, `account/order_shipments` | `GET` |
| `account/order_returns` | `GET`, `POST` |
| `account/order_return_reasons`, `account/order_return_statutes` | `GET` |
| `account/payment_methods` | `GET`, `PATCH`, `DELETE` |
| `account/subscriptions` | `GET`, `POST` (`cancel`, `pause`, `resume`, `payment_method`) |
| `account/quotes` | `GET`, `POST`, `counter-offer`, `accept`, `reject`, `revisions` |
| `account/company` | `GET`, `PATCH` |
| `account/company/customers` | `GET`, `PATCH`, `DELETE` |
| `account/company/roles` | `GET` |
| `account/company/invitations`, `account/company/invitations/accept` | `POST` |
| `account/purchase-lists` | `GET`, `POST`, `PATCH`, `DELETE`, with their items, `duplicate` and creation from a cart or an order |
| `account/quick-order/resolve`, `account/quick-order/{cartId}/add` | `POST` |
| `account/checkout/{cartId}` | `POST` (`delivery_address`, `invoice_address`, `delivery_module`, `delivery_date`, `payment_module`, `place`), `GET` (`validation`) |
| `customer_groups/{id}` | `GET`, the group of the customer |

:::note
`/api/front/cart` returns the cart of the current session through a dedicated controller, so its `id` is not needed. The `/api/front/carts/{id}` operations need the token of the cart's owner, a customer or a guest.
:::

:::caution
`POST /api/front/customers` is the public account-creation endpoint. The `account/` paths require a customer JWT and only expose the authenticated customer's own data.
:::

The checkout operations are documented on their own page: [Checkout over the front API](../checkout.md).

### Promotions are not served by the front API

Since 3.4 the front API no longer serves promotions. `GET /api/front/coupons`, `GET /api/front/coupons/{id}` and `GET /api/front/coupons/{code}/by-code` answer 404, and the serialization groups `front:coupon:read` and `front:coupon:read:single` are gone with them. `Thelia\Api\Resource\Coupon` is no longer an API resource. A customer enters a code through the cart. A module that used those groups, extended the resource through an addon or built its IRI has to drop that use.

### Registering an account

`POST /api/front/customers` takes this body:

```json
{
    "firstname": "Ada",
    "lastname": "Lovelace",
    "email": "ada@example.com",
    "password": "Secret-password-123",
    "langId": 1,
    "registrationToken": "optional-token-of-a-registration-link"
}
```

`firstname`, `lastname`, `email` and `password` are required. `langId` is optional and must be an existing language. `registrationToken` is optional, and without it the account joins the default customer group. A token that opens no group is refused, and nothing is created. The field `customerTitle` and the IRI field `lang` are not read. The e-mail address must not belong to an account yet, and the password must reach the length set by `password.length` (12 by default since 3.5) and hold a lowercase letter, an uppercase letter, a digit and a special character. Before 3.5, only the length was checked.

An account read from `/api/front/account/customers/{id}` no longer carries `confirmationToken`. A client that read it must use the link sent by e-mail.

## Subscriptions

Added in Thelia 3.4. The feature is described in [Subscriptions](../../features/subscriptions.md).
Null fields are left out of the JSON.

### Front: the account of the customer

These routes need a customer JWT and only reach the subscriptions of that customer.

| Request | Effect |
| --- | --- |
| `GET /api/front/account/subscriptions` | The subscriptions of the customer. |
| `GET /api/front/account/subscriptions/{id}` | One subscription, with its `installments`. |
| `POST /api/front/account/subscriptions/{id}/cancel` | Cancels it. No body. |
| `POST /api/front/account/subscriptions/{id}/pause` | Pauses an active subscription, when its plan allows. No body. |
| `POST /api/front/account/subscriptions/{id}/resume` | Resumes a paused subscription, and nothing else. No body. |
| `POST /api/front/account/subscriptions/{id}/payment_method` | Changes the payment method, of any subscription still billed but a cancelled one. |

```http
POST /api/front/account/subscriptions/3/payment_method
Content-Type: application/json

{"paymentMethod": "/api/front/account/payment_methods/12"}
```

| Status | When |
| --- | --- |
| `401` | No token. |
| `403` | An administrator token. |
| `404` | The subscription is another customer's. |
| `409` | The state of the subscription refuses the action. |
| `422` | The payment method is not the customer's. |

A subscription:

```json
{
  "id": 3,
  "ref": "SUB1A2B3C4D5E6F",
  "status": "active",
  "quantity": 1,
  "periodUnit": "month",
  "periodCount": 1,
  "commitmentCount": 3,
  "pausable": true,
  "unitPrice": 9.9,
  "installmentsBilled": 1,
  "currentPeriodStart": "2028-01-31T10:00:00+01:00",
  "currentPeriodEnd": "2028-02-29T10:00:00+01:00",
  "nextBillingAt": "2028-02-29T10:00:00+01:00",
  "createdAt": "2028-01-31T10:00:00+01:00",
  "currencyCode": "EUR",
  "productId": 12,
  "productRef": "BOX",
  "productTitle": "Monthly box",
  "paymentMethodLabel": "Visa ending 4242",
  "paymentMethodId": 5,
  "initialOrderId": 40,
  "initialOrderRef": "ORD000000000040",
  "installments": [
    {"number": 1, "state": "paid", "orderId": 40, "orderRef": "ORD000000000040", "date": "2028-01-31", "attemptCount": 1}
  ]
}
```

The payment method is shown by its label only, never by its token.

### Front: the plans of a product

`GET /api/front/subscription_plans?product.id=12` lists the visible plans of an online product, and
`GET /api/front/subscription_plans/{id}` reads one. `price` is the price of one installment in the
currency being browsed.

A plan follows its product. The plan of a product the visitor may not see (a private drop they are
not part of, a category closed to their customer group, a rule of a module) is left out of the list
and answers `404` by id, as the product does. When the product shows no price to the visitor (prices
for signed-in customers only, prices on request), the plan comes without `price`.

```json
{
  "id": 7,
  "periodUnit": "month",
  "periodCount": 1,
  "trialDays": 14,
  "commitmentCount": 3,
  "pausable": false,
  "position": 1,
  "i18ns": {"en_US": {"title": "Monthly box"}},
  "productId": 12,
  "price": 9.9,
  "currencyCode": "EUR"
}
```

A plan goes into the cart with `subscriptionPlanId` on the line. The cart refuses a plan beside any
other line, a second plan, a plan that is not visible or not the product's, and a visitor who is not a
signed-in customer, with a `422`.

### Admin

`GET /api/admin/subscriptions` and `/{id}` need the `admin.subscription` right. They accept the filters
`status`, `ref` and `customer.id`, and the order `nextBillingAt`. They add `customer`, `failureCount`
and `nextRetryAt` to the subscription, and `lastError` to each installment.

`/api/admin/subscription_plans` supports `POST`, `GET`, `PUT`, `PATCH` and `DELETE`. `prices` replaces
every price when it is sent, and a price in the default currency is required:

```json
{
  "product": "/api/admin/products/12",
  "periodUnit": "month",
  "periodCount": 1,
  "trialDays": 7,
  "pausable": true,
  "visible": true,
  "installmentCount": null,
  "commitmentCount": 3,
  "i18ns": {"en_US": {"title": "Monthly box"}},
  "prices": [{"currencyId": 1, "price": 12.5, "fromDefaultCurrency": false}]
}
```

## Newsletter subscribers

`/api/admin/news_letters` lists and edits the subscribers. It needs the `admin.newsletter` right, which no profile holds until an administrator grants it. It filters on `id`, `email` and `unsubscribed`. It keeps working when the shop has turned its newsletter off. See [Newsletter](../../features/newsletter.md).

## Payment journal and capture

Added in Thelia 3.4. Every order keeps a journal of its money movements. These operations read it and let an administrator take money held by an authorization. Nothing of it is exposed on the front API.

| Request | Right | Effect |
| --- | --- | --- |
| `GET /api/admin/orders/{orderId}/payment_transactions` | `admin.order` | The journal, latest movement first, twenty a page. |
| `GET /api/admin/orders/{orderId}/payment` | `admin.order` | The sums of the journal, and whether the payment module can capture. |
| `POST /api/admin/orders/{orderId}/capture` | `admin.order.payment-capture` (create) | Captures through the payment module. |

A line of the journal has the fields `id`, `type`, `state`, `amount`, `currencyId`, `pspReference`, `parentId`, `paymentModuleId`, `actorType`, `actorLabel`, `adminId`, `errorCode`, `errorMessage` and `createdAt`. `amount` is a decimal string.

The summary holds `transactionRef`, `paymentModuleId`, `paymentModuleCode`, `authorized`, `captured`, `voided`, `refunded`, `pendingCapture` and `remainingToCapture`, all amounts as decimal strings, and `supportsCapture`. `remainingToCapture` is what the authorization still holds once the captures waiting for their answer are set aside. It is zero when the module took the price at once, or when its provider takes a single capture and one was asked.

### Capturing

```http
POST /api/admin/orders/42/capture
Authorization: Bearer <administrator JWT>
Content-Type: application/json

{"amount": 50.0}
```

`amount` is in the currency of the order. Send `{}` or `{"amount": null}` to capture everything still held. The answer is `201` with the line of the journal the capture wrote. The line is succeeded, failed with the code and the message of the provider, or pending when the provider answers later.

| Status | When |
| --- | --- |
| `403` | The administrator lacks the `admin.order.payment-capture` right. |
| `404` | No such order. |
| `409` | The same amount was captured on the order within the last minute, or another worker is writing its journal. A repeated call is not taken twice. |
| `422` | The module takes the price at once, nothing is left to capture, the amount is not positive, has more decimals than the currency or exceeds the authorization, or the provider refused. A capture waiting for its answer counts as taken. |
| `429` | The administrator account asked more captures than `THELIA_API_RATE_LIMIT_ORDER_CAPTURE` allows in a minute, 10 by default. The answer carries `Retry-After` and the module is not called. See [Rate limiting](../rate-limiting.md). |
| `502` | The module could not reach its provider. The capture stays pending in the journal. |
| `500` | Any other failure. It is a fault of the shop, not the silence of the provider. |

The back office and the API share these guards, so neither a double click nor a retried call takes the money twice. An administrator who signs in with a JWT is the author of the journal and history lines the call writes.

### Updating an order

`PUT` or `PATCH /api/admin/orders/{id}` follows two rules:

- It answers `422` when it changes the `transactionRef` or the `paymentModule` of an order whose journal holds a line. A refund or a release would otherwise go to the transaction of another order. An order without a journal takes them as before. The orders paid before 3.4.0 get a journal line on update, so an integration that rewrites their `transactionRef` is refused too. No reference and an empty one count as the same.
- With a new status, it checks the transition graph first, and the capture right when the status cancels an order whose authorization still holds an amount (`403`). A refused transition answers `422`. Nothing of the request is written before these checks. The other fields are then written in the transaction that writes the status, under the lock of the order. The listeners of the status change run after it is committed, since they call payment modules and write the journal.

## Common patterns

### Collection request

```http
GET /api/front/products?itemsPerPage=20&page=1
Accept: application/ld+json
```

### Sorting a collection

Sorting is asked for with the `order` parameter, keyed by the property to sort on, with `asc` or
`desc` as its value:

```http
GET /api/front/products?order[createdAt]=desc&itemsPerPage=20
```

The product collection, both on `/api/admin/products` and on `/api/front/products`, sorts on:

| Property | Sorts by |
| --- | --- |
| `ref` | The product reference |
| `position` | The manual position |
| `productCategories.position` | The manual position inside a category |
| `productCategories.createdAt` | The date the product was added to the category |
| `createdAt` | The date the product was created |
| `updatedAt` | The date the product was last written |
| `title` | The product title in the requested language |

The two `productCategories` sorts need the `productCategories.category.id` filter in the same request, as [OrderFilter](../filters.md#orderfilter) describes. The newest arrivals of a category come with:

```http
GET /api/front/products?productCategories.category.id=10&order[productCategories.createdAt]=desc
```

`order[title]` is a filter of its own rather than the generic one, because a title lives in the
translation rows of the product, and sorting through the plain relation path would multiply the rows
of the collection. It takes the same `asc` and `desc` values as the others.

Several keys can be combined, and they apply in the order they are written:

```http
GET /api/front/products?order[position]=asc&order[title]=asc
```

### Collection response

```json
{
    "@context": "/api/contexts/Product",
    "@id": "/api/front/products",
    "@type": "hydra:Collection",
    "hydra:totalItems": 150,
    "hydra:member": [
        {
            "@id": "/api/front/products/1",
            "@type": "Product",
            "id": 1,
            "ref": "PROD-001",
            "visible": true,
            "i18ns": {
                "en_US": {
                    "title": "Product Title",
                    "description": "..."
                }
            }
        }
    ],
    "hydra:view": {
        "@id": "/api/front/products?page=1",
        "hydra:first": "/api/front/products?page=1",
        "hydra:last": "/api/front/products?page=8",
        "hydra:next": "/api/front/products?page=2"
    }
}
```

### Single item request

```http
GET /api/front/products/1
Accept: application/ld+json
```

### Single item response

```json
{
    "@context": "/api/contexts/Product",
    "@id": "/api/front/products/1",
    "@type": "Product",
    "id": 1,
    "ref": "PROD-001",
    "visible": true,
    "position": 1,
    "createdAt": "2024-01-15T10:30:00+00:00",
    "i18ns": {
        "en_US": {
            "title": "Product Title",
            "description": "Full product description...",
            "chapo": "Short description",
            "postscriptum": "Additional notes"
        }
    },
    "productCategories": [...],
    "productSaleElements": [...],
    "featureProducts": [...]
}
```

### Create request (admin)

```http
POST /api/admin/products
Content-Type: application/json
Authorization: Bearer {token}

{
    "ref": "NEW-PROD-001",
    "visible": true,
    "taxRule": "/api/admin/tax_rules/1",
    "productCategories": [
        {
            "category": "/api/admin/categories/5",
            "defaultCategory": true
        }
    ],
    "i18ns": {
        "en_US": {
            "title": "New Product",
            "description": "Product description"
        }
    }
}
```

### Update request (admin)

Use `PATCH` to change part of a resource. Properties the payload leaves out keep
their value.

```http
PATCH /api/admin/products/1
Content-Type: application/merge-patch+json
Authorization: Bearer {token}

{
    "visible": false
}
```

The `Content-Type` matters: a `PATCH` sent as `application/json` answers `415`.

### PUT replaces the whole resource

`PUT` writes the resource the payload describes, so every writable property the
payload omits is emptied. Sending only the property you want to change deletes
the rest:

```http
PUT /api/admin/products/1
Content-Type: application/json
Authorization: Bearer {token}

{
    "visible": false
}
```

That request answers `422` naming `taxRule`, `ref` and `i18ns`, the writable
properties it left out. Use `PUT` when you send the complete resource, and
`PATCH` otherwise.

### Nested collections are replaced, not merged

A collection sent inside its parent replaces the collection that was there, for
`PATCH` as well as for `PUT`. This follows the JSON merge patch rules, where an
array is replaced as a whole.

The practical consequences on a product and its sale elements:

- A sale element absent from `productSaleElements` is deleted, along with its
  attribute combinations and its customer family prices.
- A sale element present but carrying no `productPrices` ends up with no price.
- A sale element with no `id` is matched on its `ref` under the same product, so
  a client holding its own references keeps addressing the same row. Two rows
  sharing a reference are ambiguous, and a new one is created instead.

To update a sale element on its own, address it directly and leave
`productSaleElements` out of the product payload:

```http
PATCH /api/admin/product_sale_elements/42
Content-Type: application/merge-patch+json
Authorization: Bearer {token}

{
    "quantity": 12
}
```

### Delete request (admin)

```http
DELETE /api/admin/products/1
Authorization: Bearer {token}
```

## Error responses

:::note
An error is sent as `application/problem+json`. With `Accept: application/ld+json` it also carries the Hydra keys shown below. With `Accept: application/json` it holds only `title`, `detail`, `status` and `type`.
:::

### 400 Bad Request

A request the API cannot read, such as a body that is not valid JSON, answers `400` with the same keys as the `404` below.

### 422 Unprocessable Entity

A write that breaks a validation rule answers `422` and writes no row. Each
violation names the property at fault in `propertyPath`:

```json
{
    "@context": "/api/contexts/ConstraintViolation",
    "@type": "ConstraintViolation",
    "status": 422,
    "violations": [
        {
            "propertyPath": "firstname",
            "message": "This value should not be blank.",
            "code": "c1051bb4-d103-4f74-8988-acbcafc7fdc3"
        },
        {
            "propertyPath": "lastname",
            "message": "This value should not be blank.",
            "code": "c1051bb4-d103-4f74-8988-acbcafc7fdc3"
        }
    ],
    "detail": "firstname: This value should not be blank.\nlastname: This value should not be blank.",
    "hydra:title": "An error occurred",
    "hydra:description": "firstname: This value should not be blank.\nlastname: This value should not be blank."
}
```

The checks that clients synchronising data, such as an ERP, run into most often:

| Request | Refused when | Violations |
|---------|--------------|------------|
| `POST /api/admin/customers`, `POST /api/front/customers` | `firstname` or `lastname` is left out or empty | `firstname`, `lastname` |
| `PUT /api/admin/customers/{id}`, `PUT /api/front/account/customers/{id}` | `firstname` or `lastname` is left out or empty | `firstname`, `lastname` |
| `PUT /api/admin/customers/{id}` | `email` or `password` is left out or empty, as a `PUT` replaces the whole resource | `email`, `password` |
| `PATCH /api/admin/customers/{id}` | `firstname` or `lastname` is sent empty | `firstname`, `lastname` |
| `POST /api/admin/customers` | `email` is left out, empty or not an email address, or `password` is left out or empty | `email`, `password` |
| `POST /api/admin/product_sale_elements`, `PUT /api/admin/product_sale_elements/{id}` | `product` or `ref` is left out or empty, or `quantity` is left out | `product`, `ref`, `quantity` |
| `PUT` on another admin resource | a required property is left out (see [PUT replaces the whole resource](#put-replaces-the-whole-resource)) | the properties left out |

Two customer checks answer in their own way. A customer password that misses a criterion gives
one violation per criterion. `POST /api/front/customers` names them `password` in `propertyPath`.
An email address another customer already uses is refused.

Since 3.5, a price created without a promo price, or with a promo price of 0, takes its price as promo price. A `PATCH` that sends `promoPrice: 0` on an existing price still writes 0, and an article on sale is then sold at 0.

Property names are the ones the resource declares, so a payload sending
`firstName` where the customer resource reads `firstname` is refused as a
customer without a first name. A `quantity` of `0` is accepted.

A violation found in a nested resource carries the path to that resource. When
the second address posted with a customer has an empty label, the response
names `addresses[1].label`, the index being the position of the address in the
payload:

```json
{
    "violations": [
        {
            "propertyPath": "addresses[1].label",
            "message": "This value should not be blank."
        }
    ],
    "detail": "addresses[1].label: This value should not be blank."
}
```

### 404 Not Found

```json
{
    "@context": "/api/contexts/Error",
    "@id": "/api/errors/404",
    "@type": "hydra:Error",
    "detail": "Not Found",
    "status": 404,
    "type": "/errors/404",
    "hydra:title": "An error occurred",
    "hydra:description": "Not Found"
}
```

### 401 Unauthorized

A missing or refused token is answered before the request reaches the API, so the body is the same whatever the `Accept` header:

```json
{
    "code": 401,
    "message": "JWT Token not found"
}
```

## Available formats

| Format | Accept Header | Description |
|--------|---------------|-------------|
| JSON-LD | `application/ld+json` | Canonical format, with Hydra metadata (pagination info) |
| JSON | `application/json` | Plain JSON, enabled by default |
| HTML | `text/html` | Serves the interactive OpenAPI documentation |

:::note
JSON-LD (`application/ld+json`) is the canonical format Thelia configures for its API and the one used in the examples of this page.
:::

## OpenAPI documentation

Thelia's API is documented with OpenAPI. The interactive documentation is available at:

```
/api/docs
```

It offers:
- "Try it out" functionality
- Complete schema definitions
- Authentication testing
- Example requests and responses
