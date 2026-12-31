---
title: Breaking changes
sidebar_position: 5
---

# Breaking changes

This page lists, release by release, what a module or a theme has to change when it moves to a new Thelia 3 version. It covers constructors you instantiate yourself, methods that changed contract, and behaviors a module may have relied on. Changes that need no action from you are in the CHANGELOG.

For the update procedure itself, see [Update](./update.md).

## Thelia 3.5

These changes ship in a minor release, which departs from the [compatibility promise](./release-policy.md#compatibility-promise). The exact signatures are in [`UPGRADE-3.5.md`](https://github.com/thelia/thelia/blob/3.5.0/UPGRADE-3.5.md), and the update gestures in [Updating from 3.4 to 3.5](./from-3.4-to-3.5.md), API clients and rights included.

### Removed

- The CSRF token is refused in the URL. Send it in the `_token` field or the `X-CSRF-Token` header. `thelia.token.accept_query_string: true` under `parameters` in `config/services.yaml` accepts it again while you update.
- `Customer::verifyPasswordLength()` and `CustomerRegistrationInput::validatePasswordLength()` are removed. A form that takes a customer password uses the constraint `Thelia\Domain\Customer\Validator\CustomerPassword`.
- The web installation wizard and `THELIA_SETUP_WIZARD_DIRECTORY` are removed. Install with `bin/install`, which now refuses a database that holds real data without `--erase-existing-data`.
- The search log classes of the back-office theme are gone.

### Constructors and signatures

- Several services take new constructor arguments. A class read from the container needs nothing, while a subclass or a class built by hand passes them.
- Several methods take new optional arguments that a subclass declares too, `ExportHandler::export()` and `ImportHandler::import()` among them.
- Flexy account actions and several components take new required arguments. A child theme that overrides one follows its new signature.
- A class that extends an import of the core and returns the result of its parent widens the return type of `importData()` to `string|TranslatableMessage|null`.
- Code that calls `RefreshTokenService::issue()` passes `CredentialMark::of($user)` as fourth argument, otherwise its tokens are refused.
- `OrderEditRefusal` has a new case, `BelowInstantPayments`. An exhaustive `match` adds it.

### Behaviors a module may rely on

- `ReferenceQuantity::$quantity`, `QuickOrderLine::$quantity` and the column `customer_list_item.quantity` are decimals. Compare them with `QuantityScale::isTheSameQuantity()`.
- A module that creates an attribute or a feature with `AttributeCreateEvent` or `FeatureCreateEvent` and wants it in every product template calls `setAddToAllTemplates(true)`. Without this call, it joins none.
- A controller with an `__invoke()` method that extends `BaseAdminController` needs a signed-in administrator. Set the route default `not-logged` to `'1'` when it has to stay open.
- `remember_me_token` and `password_renew_token` hold a fingerprint. Code that writes them writes `TokenFingerprint::of($token)`.
- A coupon code may name the promotions of several sale units. Look one up with `CouponQuery::findOneByCodeForSaleUnit()` or `FacadeInterface::findOneCouponByCode()`.
- `ORDER_GET_STOCK_UPDATE_OPERATION_ON_ORDER_STATUS_CHANGE` also runs for the simulations of the back office. A listener checks `isSimulation()` and writes nothing then.
- `PRODUCT_SALE_ELEMENTS_LOW_STOCK_REACHED` also reports the own stock of a sale unit. A listener that acts on the national stock skips an event whose `getSaleUnitId()` is not null.
- `Order::setCancelled()` leaves the order alone when its status changed in the database since it was read. Reload the order and check `isCancelled()`.
- `getAllDeliveryData()` and `clearDeliveryData()` now read the session, so the data a delivery module stores there is erased once the order is placed.
- A payment module that does not support payment retries writes its provider reference in `order.transaction_ref`. Otherwise it can be asked to charge twice for an unpaid order the shop edited.
- The front API can answer `3` in `outOfStockPolicy`, for an article ordered from the supplier at each sale. A theme that tells an article sold without limit by comparing the value with `1` accepts `3` too.
- `/api/front` serves the products, categories and brands that are online. An offline one answers 404. `resources()` does not change.
- The `customer`, `address` and `order` loops return no row when nobody is signed in and the template does not say whose rows it wants. Pass `current="false"` to `customer`, `customer="*"` or a customer id to `order`, and a customer id to `address`.
- The hook `order-edit.delivery-module-bottom` loses its `module` argument and calls every module that listens to it, where it called only the carrier of the order. A module that relied on it compares `module_id` with its own id, otherwise it shows its block on the orders of other carriers.

### Product sheet of the back office

- An overridden product sheet of `default-twig` that still posts `price[]`, `quantity[]`, `reference[]`, `weight[]`, `sale_price[]` or `ean_code[]` is not saved, and the back office says so. Name each field by the id of its combination (`price[12]`), and drop `price_with_tax` and `sale_price_with_tax`.
- The hooks `product.details-pricing-form`, `product.details-details-form` and `product.details-promotion-form` move into the unfolded line of the grid and receive the id of the combination in `pse`. Adapt a script of a module that looks for the old form around its block.

### Translations and PDF themes

- The back-office theme translates in the `backoffice` domain. Move an override of a back-office text from `translations/messages.<locale>.*` to `translations/backoffice.<locale>.*`.
- A PDF theme that overrides the invoice or the credit note prints the fixed taxes and the amounts with `order_fixed_taxes_in_base()`, `order_line_totals()` and `credit_note_amounts()`. `UPGRADE-3.5.md` describes what each one returns.

### Deprecated

`Thelia\Core\Template\Loop\Cart::getDispatcher()` is removed in 4.0. Read the protected `$dispatcher` property.

## Thelia 3.4.2

### API Platform 4.4

`thelia/core` requires `api-platform/symfony` `^4.4.11` and no longer declares the Composer `conflict` with API Platform 4.4 that [3.2 introduced](#api-platform-pinned-to-43). Every 4.3 release is now refused by Composer because the security advisories are fixed in 4.4 only, and the conflict was lifted because API Platform 4.4.x loads its upgrade command only when `api-platform/doctrine-common` is installed, so the console works without Doctrine.

- Run `composer update "api-platform/*"` in your project. A project that pinned API Platform to 4.3 (for instance `^4.3` in `composer.json`, as the 3.2 upgrade asked) lifts that pin.
- A module that requires API Platform 4.4 can now be installed next to Thelia.
- API Platform 4.4 deprecates `#[ApiFilter]` and `Operation::$filters` in favor of `#[QueryParameter]` and `parameters`, and plans to remove them in 6.0. A module that still declares `#[ApiFilter]` keeps working, and the deprecation shows in the logs when the metadata is built. Move to `#[QueryParameter]` when convenient. The core filters move to it in Thelia 3.5.

## Thelia 3.4

These changes ship in a minor release, which departs from the [compatibility promise](./release-policy.md#compatibility-promise). They correct a price or a stock calculation, or close an access that the promise should not protect. No official module or theme depends on them. The exact signatures are in the "Breaking changes" of [`CHANGELOG.md`](https://github.com/thelia/thelia/blob/3.4.0/CHANGELOG.md), and [`UPGRADE-3.4.md`](https://github.com/thelia/thelia/blob/3.4.0/UPGRADE-3.4.md) says what to do for each entry. The update gestures are in [Updating from 3.3 to 3.4](./from-3.3-to-3.4.md).

### Constructors and signatures

Many services of the price lists, customer groups, stock reservation, product bundles and express payment take new constructor arguments with no default. A module that builds one by hand passes them, and a module that reads the service from the container has nothing to do. A subclass that overrides a method which gained an optional argument declares it too: `Action\Cart::refreshCartItemPrices()` (`bool $bundleLinesOnly = false`), `ReservedSaleProductRule::visibleProductClause()` (`bool $defaultVisitor = false`), `StockDecrementer::decrement()`, `FilterService` and `Category::countAllProducts()`. `CouponInterface` declares `getPriority()` and `isStopProcessing()`: a promotion type that extends `CouponAbstract` inherits them.

### Classes and events

- `ModelConfigListener` is no longer `readonly`, so a subclass declared `readonly class` drops the modifier.
- `RecordOrderHistoryListener::rememberStatusBeforeChange()` is removed. Read the previous status from `OrderEvent::getPreviousStatusId()`.
- The first result extension of the Propel collection provider that answers something other than `null` is served, in the order of `getDefaultPriority()`, where all ran and the last answer won.
- `CART_ADDITEM`, `CUSTOMER_CREATEACCOUNT`, `CUSTOMER_UPDATEACCOUNT` and `CUSTOMER_UPDATEPROFILE` may throw `ProductNotAvailableException` or `InvalidCustomerDiscountException`, so a module that dispatches them catches the exception. `CustomerGroup::preDelete()` throws `DefaultCustomerGroupProtectedException` for the default group.
- Every customer row needs a group, so a module or an import that inserts into `customer` with SQL sets `customer_group_id`.

### Quantities, prices and totals

- Quantities are floats: `ProductSaleElements::$quantity`, `CartEvent::getQuantity()` and its protected property `$quantity` (`?float` instead of `?int`), `Product::createProductSaleElement()`. A class that overrides or redeclares them follows, and a listener that compares a quantity to an integer with `===` changes.
- Prices of a sale element can be `null` in the API when the shop does not show the price to the caller (`ProductPrice::getPrice()` returns `?float`).
- Totals and line amounts round half up to the cent, so an order total may differ by a cent. Code that adds up cart lines reads `CartItem::getSummedTotalRealPrice()`.
- Prices change for customers with a discount or a group that prices anything.
- Paying a cart whose prices moved is refused once with a 409 Conflict, and the next attempt goes through.

### API

- `GET /api/front/coupons` and its two siblings answer 404, because `Thelia\Api\Resource\Coupon` is no longer an API resource.
- `confirmationToken` is removed from the customer read representation, and `POST /api/front/customers` no longer reads `customerTitle` nor a `lang` IRI.

### Themes

- Update the themes together with the core, Flexy, back-office and e-mail to 1.4.0 at least and PDF to 1.5.0 at least, because these are the first releases that require `thelia/core ^3.4`.
- A child theme that overrides a Flexy component listed in `UPGRADE-3.4.md` (`Summary\Checkout`, `NextButton\Base`, `Cart\Base`, `ProductDetails\Base`) follows its new signature. The back-office search of `default-twig` changes the public methods of `SearchRepository` and `SearchResultsPresenter`.
- An AI connection that reads `THELIA_AI_<X>_KEY` and calls a base URL of its own needs `THELIA_AI_<X>_BASE_URL`.

## Thelia 3.3

The update gestures (the Symfony Messenger recipe, the shared directories, the queue of the heavy jobs) are in [Updating from 3.2 to 3.3](./from-3.2-to-3.3.md). See [Background jobs](../architecture/background-jobs.md) for the model.

### Doctrine DBAL 4

The core requires `doctrine/dbal ^4.2`, for the queue in the shop database (DBAL alone, no ORM). A project or a module held on DBAL 3 must move to DBAL 4 before it updates.

### Back-office theme

The `default-twig` back-office theme requires `thelia/core ^3.3` in its `composer.json`. Update the core and the theme together.

### Export and import handlers

`ExportHandler::export()`, `ImportHandler::import()` and `ImportHandler::validateUpload()` take a new optional last argument. A module that overrides one of them has to declare it.

| Method | New last argument |
|--------|-------------------|
| `Thelia\Domain\DataTransfer\ExportHandler::export()` | `?\Closure $onProgress = null`, told the rows written |
| `Thelia\Domain\DataTransfer\ImportHandler::import()` | `?\Closure $onProgress = null`, told the rows read |
| `Thelia\Domain\DataTransfer\ImportHandler::validateUpload()` | `?File $file = null`, the uploaded file whose content is checked |

`processExport()` and `processImport()` keep their signature. `ImportHandler::import()` now extracts an archive through a private method, so an override of `extractArchive()` is no longer called by it.

`ImportHandler` takes a fourth constructor argument, `Thelia\Domain\DataTransfer\ArchiveInspector`. A module that builds or extends it passes it. `AbstractArchiver` implements the new `Thelia\Core\Archiver\ClosableArchiverInterface` (`close(): bool`, `discard(): void`): an archiver of a module that declares either method with another signature must align it.

### Mails

- The order history line `email_sent` is written once the mail server has taken the mail, by `Thelia\Mailer\EventListener\OrderEmailHistoryListener` on the Symfony Mailer `SentMessageEvent`, and no longer by `MailerFactory` right after handing the mail over. Without a queue this happens in the same request; with one, it is the worker that writes it, later, and the author of the line is `system`.
- `MailerFactory` names the order in two headers of the mail, `X-Thelia-Order-Id` and `X-Thelia-Message-Code`, and gives every mail an identifier in `X-Thelia-Mail-Id`. They travel through the queue and are removed right before the mail is handed to the mail server. A worker keeps the identifiers of the mails the server accepted for a week, and does not send a mail whose identifier it kept, because the queue may hand a job out twice when a worker stopped before acknowledging it.
- `MailerFactory` no longer takes an `OrderHistoryRecorder`. Its fourth constructor argument is now the required `Symfony\Component\Mailer\Transport\TransportInterface` (the `mailer.transports` service), used by `sendNow()`. A module that builds it with `new` and still passes the recorder gets a `TypeError`.
- With a queue, `sendEmailMessageOrFail()` and the methods built on it only throw when the mail could not be built or queued. A delivery failure no longer reaches the caller, and the mail goes to the failure transport, `failed`.
- A `TemplatedEmail` that is not rendered yet is refused when it is queued, with a `LogicException`, because the worker renders nothing. Render it before sending it (`BodyRenderer`), or send it without a queue.

### Messenger configuration

The core configures Messenger for the whole application. Its serializer, its bus, its `failure_transport` and the routing of its messages come before the configuration of the project. An application or a module that already queued messages of its own (`App\Message\…`) gets a `LogicException` on dispatch until their classes are listed in the `thelia.messenger.allowed_message_classes` parameter, or live in the namespace of an active module and have a handler. See [Which classes a queue accepts](../architecture/background-jobs.md#which-classes-a-queue-accepts).

### Import right

Launching an import from the back office takes the `UPDATE` right on `admin.import`. The `VIEW` right used to be enough, but it now only shows the imports and their jobs. Review the profiles of the administrators who import.

## Thelia 3.2

A class you read from the container needs nothing when its constructor gains arguments. The "has to pass" cases below concern a module that builds the class with `new`.

### Smarty back office removed

The Smarty back office (`thelia/backoffice-default-template`) is no longer required nor activated. `default-twig` is the only back office the core installs, and the Smarty one is not maintained in 3.x.

| | Before | After |
|---|--------|-------|
| Installed back office | `default-twig`, or the Smarty `default` side by side | `default-twig` only |
| `thelia/hook-admin-home-module` (dashboard of `default-twig`) | Came with the Smarty back office | Required by the root package |
| `thelia/smarty-module`, `thelia/web-profiler-module` | Installed in development | Not installed. The Symfony profiler stays; the Thelia panels it added (Smarty among them) go away |

The update script switches a shop whose `active-admin-template` is still `default` to `default-twig`, and turns off `TheliaSmarty` and `VirtualProductControl`, which only came with it.

A shop that still runs the Smarty back office has to:

1. require `thelia/backoffice-default-template` itself;
2. register `BackOfficeDefaultBundle\BackOfficeDefaultBundle` in `config/bundles.php`;
3. set `active-admin-template` back to `default`;
4. activate `TheliaSmarty` again.

Classes that moved with it:

- `Thelia\Form\Lang\LangUrlEvent` ships with the core, under the same name.
- `CouponAbstract::COUPON_FORM_NAME` names the coupon form the coupon fields are posted under. It replaces `Thelia\Form\CouponCreationForm::COUPON_CREATION_FORM_NAME`, with the same value, `thelia_coupon_creation`.
- Every other class of `Thelia\Controller\Admin` and `Thelia\Form` that came with the Smarty back office goes away. A module that extends one of them stops loading. This includes the versions of EasyProductManager and EasyCustomerManager written before their Thelia 3 port (they extend `Thelia\Controller\Admin\ProductController`) and Dealer up to 4.0.0 (`Thelia\Controller\Admin\FileController`). EasyProductManager 4.0.0, EasyCustomerManager 3.0.0 and Dealer 4.0.7 onwards no longer use them.
- CustomerFamily reads the form name `thelia_product_creation` only, which `default-twig` builds too.

See [Back-office](../back-office/index.md) for the Twig conventions to port to.

### Payment modules

| | Before | After |
|---|--------|-------|
| Cart during `MODULE_PAY` | Emptied before the module is called: `pay()` read an empty cart | Kept until the payment is confirmed: `pay()` reads the cart the shopper filled. `AbstractPaymentModule::cartItemCount()` still answers 0 without a session |
| `getCurrentOrderTotalAmount($with_tax, $with_discount, $with_postage)` | Read the postage off the session order, which nothing in 3.x writes to: the amount never included the delivery | Counts the postage of the cart when `$with_postage` is `true`, as its signature always said |
| Cart that method prices | The session cart | The cart carried by `MODULE_PAYMENT_IS_VALID` while the module is asked whether it accepts the payment, the cart the order is built from while it is asked to pay (held by `PaymentCartContext`), the session cart only when no payment is under way. Taxed in the country of the delivery address, or of the customer's default address. Answers `0` outside any request instead of throwing |
| New attempt on the same cart | Another order was placed | Depends on `supportsPaymentRetry()`, see below |

What to do:

- A module that compares `getCurrentOrderTotalAmount()` to a minimum or a maximum now compares the amount the order will carry. FreeOrder, which accepted a free cart whose delivery is charged, now refuses it.
- `Thelia\Module\PaymentModuleInterface` declares `supportsPaymentRetry(): bool`. `AbstractPaymentModule` answers `false`, so a module extending it has nothing to do. A module implementing the interface directly has to declare the method. Say `true` only when the provider reference varies at each attempt and the notification finds the order back by the order's own reference.
- A module that relied on the cart being empty during `pay()` has to stop doing so.
- `ORDER_CART_CLEAR` stays declared and listened to, but `Thelia\Action\Order::create()` no longer raises it. A module that raises it itself still empties the cart and still retires the guest.

See [Payment modules](../modules/payment-modules.md#thelia-32) for the retry rules.

### Constructors that take new arguments

A module that instantiates one of these classes with `new` has to pass the new arguments. A module that reads the service from the container has nothing to do.

| Class | New or replaced arguments |
|-------|---------------------------|
| `Thelia\Action\Order::__construct()` | `PaymentCartContext` |
| `Thelia\Action\Payment::__construct()` | `PaymentCartContext` |
| `Thelia\Domain\Checkout\Service\CheckoutPaymentService::__construct()` | `OrderFacade`, `OrderFingerprint` and `PaymentCartContext`, on top of what it took |
| `Thelia\Controller\Admin\SessionController::__construct()` | `AdminTwoFactorManager` and `TwoFactorChallenge` |
| `Thelia\Core\HttpFoundation\Session\SessionManager::__construct()` | `AdminTwoFactorManager` and `TwoFactorChallenge` |
| `RefreshTokenController::__construct()` | `AdminTwoFactorManager` |
| `AuthenticationSuccessSubscriber::__construct()` | `AdminTwoFactorManager` |
| `Thelia\Core\Template\Loop\Product` | `EffectivePriceCatalog` and `PricingActivityChecker`, in place of `ReservedSalePriceCatalog` |
| `Thelia\Core\Template\Loop\ProductSaleElements` and `ProductSaleElementsAccessService` | `EffectivePriceCatalog`, in place of `ReservedSalePriceCatalog` |
| `Thelia\Action\Cart` | `EffectivePriceResolver` and `PricingActivityChecker`, in place of `ReservedSalePriceResolver` and `SaleAudienceChecker` |
| `Thelia\Domain\Media\MediaFacade::__construct()` | `FileProcessorService` and `ProductMediaOrder`, on top of what it took |
| `BackOfficeDefaultTwigBundle\Service\Dashboard\DashboardStatsProvider::__construct()` | `PeriodOptions`, which now builds the period presets the dashboard and the reports share |

`DashboardStatsProvider` belongs to the `default-twig` back-office theme, not to the core.

### Orders

- `Thelia\Model\Order::setCancelled()` takes the event dispatcher and goes through `ORDER_UPDATE_STATUS` instead of writing the status on the row.

  ```php
  // Before
  $order->setCancelled();

  // After
  $order->setCancelled($dispatcher); // Symfony\Contracts\EventDispatcher\EventDispatcherInterface
  ```

  A caller that cancelled an order by hand has to pass the dispatcher. It gets the restocking and the status listeners it did not have before.
- A stock shortage while an order is being written is raised as `Thelia\Domain\Order\Exception\StockShortageException`, which names the product, rather than as a plain `TheliaProcessException`. The class extends `TheliaProcessException`, so existing `catch` blocks still match. Code that matched the wording of the message to tell a shortage from another failure can match the class instead.
- A cart is turned into an order once. The order transaction locks the cart and refuses a second order for it. The guard covers every path that writes an order, `ORDER_CREATE_MANUAL` included. A cancelled order does not count. A shop running on more than one node should point `LOCK_DSN` at a store its nodes share; the shipped default, `flock`, is a file on the local disk.
- An order that carries a currency or a language when `ORDER_PAY` is raised is frozen with them, and the session is only read for what the order leaves unsaid. A module that set a currency on the order and relied on the session overriding it now gets the one it set.

### Pricing

- `Thelia\Api\EventListener\ReservedSalePriceListener` is now `EffectivePriceListener`, which serves the rule price as well as the reserved one.
- `Thelia\Api\Service\API\ResourceCache` reads `thelia.api.data_access.cache.visitor_dependent_price_prefixes` and asks `PricingActivityChecker`. The former `reserved_sale_sensitive_prefixes` parameter is kept as an alias of the new one.
- The front `ProductSaleElements` resource carries `displayInitialPrice`, null unless a rule or a reserved operation priced the sale element on that read.

### API persist and remove processors

The API persist and remove processors dispatch `Thelia\Api\Bridge\Propel\Event\ResourcePersistedEvent` after a write, and the collection provider dispatches `CollectionModelsLoadedEvent` before transforming a page. Only the core listens to them for now, and a module may too.

### Image files are stored per language

The `file` column of the `*_image` tables (`product_image`, `category_image`, `content_image`, `folder_image`, `brand_image`, `module_image`) is dropped. The file now lives in `*_image_i18n.file`, nullable, so that each language of an image may show its own file.

| | Before | After |
|---|--------|-------|
| Where the file is stored | `product_image.file` | `product_image_i18n.file` (same for the five other image types) |
| `getFile()` on an image model | The column of the row | The file of the current locale. A language without a file of its own shows the file of the default language when the shop replaces missing translations (`default_lang_without_translation`), and an empty string otherwise |

The model classes use `Thelia\Model\Tools\LocalizedFileTrait`, which also offers `getOwnFile()` (the file of the current locale, or `null`), `getStoredFiles()` and `isFileUsedByAnotherLocale()`.

What to do:

- Read the file through the model (`getFile()`), not through SQL or a query on the image table. `ProductImageQuery` no longer has `filterByFile()`. Query the `*_image_i18n` table (or join it with `joinWithI18n()`) when you need to filter on the file. `setFile()` on an image model writes the file of its current locale.
- A module that creates image rows with its own SQL must write the file into the translation.
- The update script `setup/update/sql/3.2.0.sql` copies the file into every translation of each image, gives the default language a translation when it had none, then drops the column. A shop that came from Thelia 2.6 already holds the files in the translations, and they are kept as they are. An empty file name is stored as `NULL`.

### Back-office list actions and CSRF token

- The toggle and position actions of `Thelia\Controller\Admin\AbstractCrudController` (`setToggleVisibilityAction()`, `updatePositionAction()`, `genericUpdatePositionAction()`) answer 403 to a request without the session token. A module whose back-office list toggles or reorders rows through them has to send `_token`.
- `Thelia\Tools\TokenProvider::checkRequestToken()` reads the token from the `_token` body field, then from the `X-CSRF-Token` header, then from the query string.

  | Token sent in | 3.2 |
  |---------------|-----|
  | Request body (`_token`) | Accepted. Use a POST request |
  | `X-CSRF-Token` header | Accepted |
  | Query string | Still accepted, with a deprecation. The same applies to a value a caller read from the URL itself and handed to `checkToken()` |

  A token in the URL leaks through access logs, browser history and Referer headers. Move the action to a POST request that carries the token in the body. Setting the `thelia.token.accept_query_string` parameter to `false` refuses a token in the URL; Thelia 3.5 makes that the default.

  ```yaml
  # config/services.yaml of the project, to test your module on 3.2 to 3.4
  parameters:
      thelia.token.accept_query_string: false
  ```

### Product media positions

The images and the videos of a product share one sequence of positions. Moving a product image up or down swaps it with the medium right before or after it, whichever table that medium lives in, and deleting one closes the gap in both tables. A module reading `product_image.position` alone may find gaps where the videos sit.

### Admin log and request dump

`Thelia\Core\HttpFoundation\Request::toString()` leaves the `Cookie` and `Authorization` headers out, and the `PHP_AUTH_USER`, `PHP_AUTH_PW` and `PHP_AUTH_DIGEST` values Symfony copies into the headers. A module reading these from the dump, for instance in a custom log, no longer finds them.

### API Platform pinned to 4.3

`thelia/core` declares a Composer `conflict` with `api-platform/symfony` and the split packages `documentation`, `http-cache`, `hydra`, `json-schema`, `jsonld`, `metadata`, `openapi`, `serializer`, `state` and `validator` from 4.4.0 (`>=4.4.0 <5.0`). The line stays on API Platform 4.3.x, because the upgrade command of 4.4 breaks the console in a project that does not use Doctrine. A project or a module that requires API Platform 4.4 or later cannot be installed next to Thelia 3.2. This conflict is lifted in [Thelia 3.4.2](#api-platform-44).
