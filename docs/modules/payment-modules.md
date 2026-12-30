---
title: Payment Modules
sidebar_position: 9
---

# Payment Modules

Payment modules handle the checkout payment step. They talk to a payment gateway, process the transaction, and react to the gateway's callbacks.

## Payment flow

1. Customer selects payment method at checkout
2. `isValidPayment()` determines if method is available
3. Customer clicks "Pay"
4. `pay()` method is called with the order
5. Customer is redirected to gateway or payment is processed
6. Gateway callback confirms payment
7. Order status is updated

## Creating a payment module

### Main class

Payment modules extend `AbstractPaymentModule`:

**MyPayment.php**:
```php
<?php

declare(strict_types=1);

namespace MyPayment;

use Symfony\Component\DependencyInjection\Loader\Configurator\ServicesConfigurator;
use Symfony\Component\HttpFoundation\Response;
use Thelia\Model\Order;
use Thelia\Module\AbstractPaymentModule;
use Thelia\Tools\URL;

final class MyPayment extends AbstractPaymentModule
{
    public const DOMAIN_NAME = 'mypayment';

    public static function configureServices(ServicesConfigurator $servicesConfigurator): void
    {
        $servicesConfigurator->load(self::getModuleCode().'\\', __DIR__)
            ->exclude([__DIR__.'/I18n/*'])
            ->autowire()
            ->autoconfigure();
    }

    /**
     * Check if this payment method is available.
     */
    public function isValidPayment(): bool
    {
        // Check if module is configured
        if (empty($this->getApiKey())) {
            return false;
        }

        // Check cart total (e.g., minimum order)
        $orderTotal = $this->getCurrentOrderTotalAmount();
        if ($orderTotal < 1.00) {
            return false;
        }

        // Check maximum amount
        if ($orderTotal > 10000) {
            return false;
        }

        return true;
    }

    /**
     * Process the payment.
     */
    public function pay(Order $order): ?Response
    {
        // Option 1: Redirect to payment gateway
        return $this->redirectToGateway($order);

        // Option 2: Direct API payment
        // return $this->processDirectPayment($order);

        // Option 3: Show payment form (card details)
        // return $this->showPaymentForm($order);
    }

    /**
     * Should stock be decremented when order is created?
     * Return false to decrement only when paid.
     */
    public function manageStockOnCreation(): bool
    {
        return false; // Decrement stock when payment confirmed
    }

    private function redirectToGateway(Order $order): Response
    {
        $gatewayUrl = $this->getGatewayUrl();

        $params = [
            'merchant_id' => $this->getMerchantId(),
            'order_id' => $order->getRef(),
            'amount' => $order->getTotalAmount(),
            'currency' => $order->getCurrency()->getCode(),
            'return_url' => $this->getPaymentSuccessPageUrl($order->getId()),
            'cancel_url' => $this->getPaymentFailurePageUrl($order->getId(), null),
            'callback_url' => $this->getCallbackUrl(),
        ];

        // Sign the request
        $params['signature'] = $this->generateSignature($params);

        return $this->generateGatewayFormResponse($order, $gatewayUrl, $params);
    }

    private function getApiKey(): string
    {
        return \Thelia\Model\ConfigQuery::read('mypayment_api_key', '');
    }

    private function getMerchantId(): string
    {
        return \Thelia\Model\ConfigQuery::read('mypayment_merchant_id', '');
    }

    private function getGatewayUrl(): string
    {
        $testMode = \Thelia\Model\ConfigQuery::read('mypayment_test_mode', '1');
        return $testMode === '1'
            ? 'https://sandbox.payment.com/pay'
            : 'https://payment.com/pay';
    }

    private function getCallbackUrl(): string
    {
        return URL::getInstance()->absoluteUrl('/mypayment/callback');
    }

    private function generateSignature(array $params): string
    {
        $secretKey = \Thelia\Model\ConfigQuery::read('mypayment_secret_key', '');
        $data = implode('', $params);
        return hash_hmac('sha256', $data, $secretKey);
    }
}
```

:::note Framework methods vs. your helpers
Only `generateGatewayFormResponse()`, `getPaymentSuccessPageUrl()`, `getPaymentFailurePageUrl()` and `manageStockOnCreation()` come from `AbstractPaymentModule`, which answers `true` to the last one. `pay()` and `isValidPayment()` come from `PaymentModuleInterface`. `getCurrentOrderTotalAmount()`, `getRequest()`, `getDispatcher()` and `getContainer()` come from `BaseModule`.

The methods `getApiKey()`, `getMerchantId()`, `getGatewayUrl()`, `getCallbackUrl()` and `generateSignature()` are your own helpers in this example. The framework does not provide them. Refunds have [their own interface](#refunds).
:::

:::caution getPaymentFailurePageUrl() signature
`getPaymentFailurePageUrl()` requires two arguments: `getPaymentFailurePageUrl(int $order_id, ?string $message)`. Pass `null` for a generic failure message, or a string to display a specific reason on the failure page.

```php
// AbstractPaymentModule.php
public function getPaymentSuccessPageUrl(int $order_id): string;
public function getPaymentFailurePageUrl(int $order_id, ?string $message): string;
```
:::

:::tip No routing.xml, no service declaration
The payment module is auto-wired through `configureServices()`, with autoconfigure enabled. Its controllers' routes are declared with PHP 8 `#[Route]` attributes, so you don't need a `routing.xml`.
:::

### module.xml

**Config/module.xml**:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<module xmlns="http://thelia.net/schema/dic/module"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://thelia.net/schema/dic/module http://thelia.net/schema/dic/module/module-2_2.xsd">
    <fullnamespace>MyPayment\MyPayment</fullnamespace>
    <descriptive locale="en_US">
        <title>My Payment Gateway</title>
        <description>Accept payments via My Payment</description>
    </descriptive>
    <languages>
        <language>en_US</language>
    </languages>
    <version>1.0.0</version>
    <type>payment</type>
    <thelia>2.5.0</thelia>
    <stability>prod</stability>
</module>
```

## isValidPayment()

Determine when the payment method appears:

```php
public function isValidPayment(): bool
{
    // Check configuration
    if (!$this->isConfigured()) {
        return false;
    }

    // Get current cart/order info
    $orderTotal = $this->getCurrentOrderTotalAmount();
    $currency = $this->getRequest()->getSession()->getCurrency();

    // Amount limits
    if ($orderTotal < 1.00 || $orderTotal > 50000) {
        return false;
    }

    // Currency support
    $supportedCurrencies = ['EUR', 'USD', 'GBP'];
    if (!in_array($currency->getCode(), $supportedCurrencies)) {
        return false;
    }

    // Customer requirements
    // Inside a module, the customer comes from the session (no getSecurityContext()
    // helper here: that one lives on the controllers, not on BaseModule).
    $customer = $this->getRequest()->getSession()->getCustomerUser();
    if ($customer && $this->isCustomerBlocked($customer)) {
        return false;
    }

    // IP restrictions for testing
    if ($this->isTestMode()) {
        $allowedIps = explode(',', \Thelia\Model\ConfigQuery::read('mypayment_test_ips', ''));
        if (!in_array($this->getRequest()->getClientIp(), $allowedIps)) {
            return false;
        }
    }

    return true;
}
```

## pay() method patterns

### Pattern 1: gateway redirect

Submit form data to an external gateway:

```php
public function pay(Order $order): ?Response
{
    $params = $this->buildGatewayParams($order);

    return $this->generateGatewayFormResponse(
        $order,
        'https://gateway.payment.com/checkout',
        $params
    );
}
```

This renders the `checkout-gateway` template to auto-submit the form to the payment gateway.

### Pattern 2: direct API payment

Process the payment directly through the API:

```php
use Symfony\Component\HttpFoundation\RedirectResponse;
use Thelia\Core\Event\Order\OrderEvent;
use Thelia\Core\Event\TheliaEvents;
use Thelia\Log\Tlog;
use Thelia\Model\OrderStatusQuery;

public function pay(Order $order): ?Response
{
    try {
        // PaymentApi is a public service of your module (#[Autoconfigure(public: true)])
        $result = $this->getContainer()->get(PaymentApi::class)->createPayment([
            'amount' => $order->getTotalAmount(),
            'currency' => $order->getCurrency()->getCode(),
            'order_ref' => $order->getRef(),
            'customer_email' => $order->getCustomer()->getEmail(),
            'card_token' => $this->getRequest()->request->get('card_token'),
        ]);

        if ($result['status'] === 'success') {
            // Mark the order as paid - the same pattern the core FreeOrder module uses
            $event = new OrderEvent($order);
            $event
                ->setStatus(OrderStatusQuery::getPaidStatus()->getId())
                ->setSourceModuleCode('MyPayment');
            $this->getDispatcher()->dispatch($event, TheliaEvents::ORDER_UPDATE_STATUS);

            return new RedirectResponse($this->getPaymentSuccessPageUrl($order->getId()));
        }

        // Payment failed
        return new RedirectResponse($this->getPaymentFailurePageUrl($order->getId(), null));

    } catch (\Exception $e) {
        Tlog::getInstance()->error('Payment failed: ' . $e->getMessage());

        return new RedirectResponse($this->getPaymentFailurePageUrl($order->getId(), null));
    }
}
```

:::caution Module methods vs controller methods
`AbstractPaymentModule` gives you `generateGatewayFormResponse()`, `getPaymentSuccessPageUrl()`, `getPaymentFailurePageUrl()`, plus `getRequest()` and `getDispatcher()` from `BaseModule`. It does **not** give you `generateRedirect()`, `getLog()`, `confirmPayment()` or `cancelPayment()`. Those live on the controllers (`BaseController`, `BasePaymentModuleController`). Inside `pay()`, return a plain Symfony `RedirectResponse` and dispatch `TheliaEvents::ORDER_UPDATE_STATUS` yourself, as shown above.

The examples that call `$this->paymentApi` stand for the same service, read from the container, because the module class takes no constructor arguments.

In your callback controller, which extends `BasePaymentModuleController`, prefer the `confirmPayment(EventDispatcherInterface $eventDispatcher, int $orderId)` and `cancelPayment()` helpers instead.
:::

### Pattern 3: hosted payment page

Redirect to the gateway's hosted page:

```php
public function pay(Order $order): ?Response
{
    $session = $this->paymentApi->createCheckoutSession([
        'amount' => $order->getTotalAmount(),
        'currency' => $order->getCurrency()->getCode(),
        'order_ref' => $order->getRef(),
        'success_url' => $this->getPaymentSuccessPageUrl($order->getId()),
        'cancel_url' => $this->getPaymentFailurePageUrl($order->getId(), null),
    ]);

    return new RedirectResponse($session['checkout_url']);
}
```

### Pattern 4: no gateway

A payment that happens outside the shop, by cheque or bank transfer, has nothing to redirect to. `pay()` returns `null`, and the order stays unpaid until the merchant sets it to paid.

```php
public function pay(Order $order): ?Response
{
    return null;
}
```

With the Flexy theme, a `null` answer sends the buyer to the confirmation page, which says "Your order has been placed" and empties the cart. The page declares the theme hook `order-placed.additional-payment-info` (since Flexy 1.3) with the placed order as `order`. Answer it to tell the buyer what is left to do, such as the payee and address of a cheque or the account of a transfer.

```php
final readonly class InstructionsThemeHook implements ThemeHookInterface
{
    public function __construct(private Environment $twig)
    {
    }

    public function supports(string $hookName): bool
    {
        return 'order-placed.additional-payment-info' === $hookName;
    }

    public function render(string $hookName, array $parameters): string
    {
        $order = $parameters['order'];

        // The hook is rendered for every payment method: answer for your own orders only.
        if ($order->getPaymentModuleId() !== MyPayment::getModuleId()) {
            return '';
        }

        return $this->twig->render('@MyPaymentModule/theme-hook/instructions.html.twig', ['order' => $order]);
    }
}
```

The hook class is registered the way [Theme hooks](../front-office/theme-hooks.md#answering-a-point-in-a-module) describes.

## Callback handling

Process gateway notifications:

**Controller/CallbackController.php**:
```php
<?php

declare(strict_types=1);

namespace MyPayment\Controller;

use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;
use Thelia\Module\BasePaymentModuleController;

final class CallbackController extends BasePaymentModuleController
{
    protected function getModuleCode(): string
    {
        return 'MyPayment';
    }

    #[Route('/mypayment/callback', name: 'mypayment.callback', methods: ['POST'])]
    public function callbackAction(Request $request, EventDispatcherInterface $eventDispatcher): Response
    {
        // Log incoming callback
        $this->getLog()->info('Payment callback received', [
            'data' => $request->request->all(),
        ]);

        // Verify signature
        if (!$this->verifySignature($request)) {
            $this->getLog()->error('Invalid callback signature');
            return new Response('Invalid signature', 400);
        }

        // Get order
        $orderRef = $request->request->get('order_ref');
        $order = $this->getOrderByRef($orderRef);

        if (!$order) {
            $this->getLog()->error('Order not found: ' . $orderRef);
            return new Response('Order not found', 404);
        }

        // Process based on status
        $status = $request->request->get('status');

        switch ($status) {
            case 'paid':
            case 'captured':
                $this->confirmPayment($eventDispatcher, $order->getId());
                $this->getLog()->info('Payment confirmed for order: ' . $orderRef);
                break;

            case 'cancelled':
            case 'failed':
                $this->cancelPayment($eventDispatcher, $order->getId());
                $this->getLog()->info('Payment cancelled for order: ' . $orderRef);
                break;

            case 'refunded':
                $this->handleRefund($order, $request);
                break;

            default:
                $this->getLog()->warning('Unknown payment status: ' . $status);
        }

        // Acknowledge receipt
        return new Response('OK', 200);
    }

    private function verifySignature(Request $request): bool
    {
        $receivedSignature = (string) $request->headers->get('X-Signature');
        $payload = $request->getContent();
        $secretKey = \Thelia\Model\ConfigQuery::read('mypayment_secret_key', '');

        // Anyone can compute a signature made with an empty key
        if ('' === $secretKey) {
            return false;
        }

        $expectedSignature = hash_hmac('sha256', $payload, $secretKey);

        return hash_equals($expectedSignature, $receivedSignature);
    }

    private function getOrderByRef(string $ref): ?\Thelia\Model\Order
    {
        return \Thelia\Model\OrderQuery::create()
            ->filterByRef($ref)
            ->findOne();
    }

    private function handleRefund($order, Request $request): void
    {
        // Update order status or create refund record
        // Implementation depends on your business logic
    }
}
```

### Customer return pages

Handle customer returns from the gateway:

```php
#[Route('/mypayment/return', name: 'mypayment.return')]
public function returnAction(Request $request): Response
{
    $orderId = (int) $request->query->get('order_id');
    $status = $request->query->get('status');

    // redirectToSuccessPage()/redirectToFailurePage() return void: they throw a
    // RedirectException that the kernel turns into the actual HTTP redirect.
    if ($status === 'success') {
        $this->redirectToSuccessPage($orderId);
    }

    $this->redirectToFailurePage($orderId, null);
}

#[Route('/mypayment/cancel', name: 'mypayment.cancel')]
public function cancelAction(Request $request): Response
{
    $orderId = (int) $request->query->get('order_id');

    $this->redirectToFailurePage($orderId, null);
}
```

## Stock management

Control when stock is decremented:

```php
/**
 * Return true to decrement stock when order is created.
 * Return false to decrement when payment is confirmed.
 */
public function manageStockOnCreation(): bool
{
    // For instant payments (credit card), decrement on creation
    // For delayed payments (bank transfer), decrement when paid
    return false;
}
```

## Split payments

A buyer can settle part of an order inside the shop, with a gift card, a credit note or a wallet, and the rest with a payment module. Two optional interfaces cover this:

- `Thelia\Module\InstantPaymentModuleInterface` is for the module that pays a part. `getAmountAppliedToCart()` says how much it applied to the cart, `settlePart()` spends it and `releasePart()` gives it back.
- `Thelia\Module\BalanceChargingPaymentModuleInterface` is a marker for the module that charges the rest. Its `pay()` sends `getAmountToCharge($order)` to the provider, never `Order::getTotalAmount()`. Without the marker, the core refuses to combine instant parts with the module. Such a module confirms a payment with its code as the source, through `confirmPayment()` or `OrderEvent::setSourceModuleCode()`.

## Stored payment methods

A module that keeps a customer's payment method at its provider implements `Thelia\Module\PaymentModuleWithStoredMethodsInterface`:

- `supportsStoredMethods(): bool` says whether the module offers stored methods right now.
- `payWithStoredMethod(Order $order, CustomerPaymentMethod $method): ?Response` follows the contract of `pay()`.
- `forgetStoredMethod(CustomerPaymentMethod $method): void` asks the provider to drop the method. Throw `StoredMethodRefusedException` when the provider refuses, and the shop keeps the method.

Once the provider has answered, record the method with `Thelia\Domain\Payment\CustomerPaymentMethodService::register()`. Give it the opaque reference of the provider and a label the customer recognizes. Never store a card number or a security code.

The anonymization and the deletion of a customer drop the methods first and call the provider afterwards. A module that needs data deleted with the row implements `DeferredStoredMethodForgettingPaymentModuleInterface`, whose `prepareToForgetStoredMethod()` reads that data and returns the closure to run later.

## Refunds

Added in Thelia 3.5. A module that gives money back through its provider implements `Thelia\Module\PaymentModuleWithRefundInterface`. Without it, the merchant can only [record a refund](../features/payment-journal.md#refunding-an-order) made another way.

Before calling the module, the core checks the amount against what the [journal](#journal-and-deferred-capture) says was collected and not yet given back, then writes the refund as pending. Your module calls the provider and reports the outcome:

- a refusal is returned as `PaymentOperationResult::failed()` or thrown as a `PaymentRefusedException`
- any other exception means the provider did not answer, so the line stays pending until its notification settles it

```php
use Thelia\Domain\Payment\DTO\PaymentOperationResult;
use Thelia\Domain\Payment\Enum\RefundReason;
use Thelia\Model\Order;
use Thelia\Model\OrderPaymentTransaction;

public function supportsRefund(): bool
{
    return '' !== (string) self::getConfigValue('api_key');
}

public function refund(Order $order, float $amount, OrderPaymentTransaction $transaction, RefundReason $reason, ?string $comment): PaymentOperationResult
{
    $result = $this->getContainer()->get(PaymentApi::class)->createRefund([
        'payment_id' => $order->getTransactionRef(),
        'amount' => $amount,
        'reason' => $reason->value,
    ]);

    return 'success' === $result['status']
        ? PaymentOperationResult::succeeded($result['refund_id'])
        : PaymentOperationResult::failed($result['code'] ?? null, $result['message'] ?? null);
}
```

A provider that, for some orders, only gives the payment back in full is declared with `PaymentModuleRefundingInFullInterface`. Its `refundsOnlyInFull(Order $order)` method is read when the order page is shown, so it must not call the provider or throw.

## Payment on account and deferred payment

Added in Thelia 3.5. Two marker interfaces describe a module that takes no payment when the order is placed:

- `Thelia\Module\DeferredPaymentModuleInterface`, for a payment collected later. With the setting `impersonation_payment_mode` set to `deferred`, these are the only modules an administrator can pay with when [acting on behalf](../features/acting-on-behalf.md) of a customer.
- `Thelia\Module\OnAccountPaymentModuleInterface`, which extends the first one. The core counts the order in the customer's outstanding and sets its due date.

Neither declares a method, so the module keeps writing only `pay()` and `isValidPayment()`. See [trade terms and credit](../features/trade-terms-and-credit.md) for the credit limit and the `PayOnAccount` module.

## Logging

Use a dedicated log file for debugging:

```php
// In BasePaymentModuleController
$this->getLog()->info('Payment initiated', [
    'order_ref' => $order->getRef(),
    'amount' => $order->getTotalAmount(),
]);

$this->getLog()->error('Payment failed', [
    'order_ref' => $order->getRef(),
    'error' => $errorMessage,
]);
```

Logs are stored in `var/log/mypayment.log`.

## Admin configuration

**Controller/Admin/ConfigController.php**:
```php
use Thelia\Core\Security\AccessManager;
use Thelia\Core\Security\Resource\AdminResources;
use Thelia\Model\ConfigQuery;

#[Route('/admin/module/MyPayment', name: 'mypayment.admin.config', methods: ['GET'])]
public function indexAction(): Response
{
    if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyPayment', AccessManager::VIEW)) {
        return $response;
    }

    return $this->render('module-config', [
        'api_key' => ConfigQuery::read('mypayment_api_key', ''),
        'merchant_id' => ConfigQuery::read('mypayment_merchant_id', ''),
        'test_mode' => ConfigQuery::read('mypayment_test_mode', '1'),
    ]);
}

#[Route('/admin/module/MyPayment', name: 'mypayment.admin.config.save', methods: ['POST'])]
public function saveAction(): Response
{
    if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyPayment', AccessManager::UPDATE)) {
        return $response;
    }

    // Validate and save configuration
    $form = $this->createForm(ConfigurationForm::getName());

    try {
        $data = $this->validateForm($form)->getData();

        ConfigQuery::write('mypayment_api_key', $data['api_key']);
        ConfigQuery::write('mypayment_merchant_id', $data['merchant_id']);
        ConfigQuery::write('mypayment_test_mode', $data['test_mode'] ? '1' : '0');

        // null when the submitted form carries no success_url
        return $this->generateSuccessRedirect($form)
            ?? $this->generateRedirectFromRoute('mypayment.admin.config');
    } catch (\Exception $e) {
        $this->setupFormErrorContext('Configuration', $e->getMessage(), $form);

        return $this->indexAction();
    }
}
```

## Security considerations

### Signature verification

Always verify webhook signatures:

```php
private function verifyWebhookSignature(Request $request): bool
{
    $signature = (string) $request->headers->get('X-Webhook-Signature');
    $payload = $request->getContent();
    $timestamp = $request->headers->get('X-Webhook-Timestamp');

    // Check timestamp to prevent replay attacks
    if (abs(time() - (int) $timestamp) > 300) {
        return false;
    }

    $secret = (string) $this->getWebhookSecret();

    // Anyone can compute a signature made with an empty secret
    if ('' === $secret) {
        return false;
    }

    $expectedSignature = hash_hmac(
        'sha256',
        $timestamp . '.' . $payload,
        $secret
    );

    return hash_equals($expectedSignature, $signature);
}
```

### Secure configuration

Since Thelia 3.5, a setting saved with `setConfigValue()` is encrypted in the database when the module names it in `getSecretConfigNames()`. The admin API never reads it back, and `getConfigValue()` still returns it in clear. The shop needs a [`THELIA_ENCRYPTION_KEY`](../security/data-at-rest.md#the-encryption-key) to save it.

```php
public static function getSecretConfigNames(): array
{
    return ['api_key', 'secret_key'];
}
```

The examples of this page that call `ConfigQuery::write()` store the value in clear.

Keep card data out of the logs:

```php
// Never log full card numbers or CVV
$this->getLog()->info('Payment attempt', [
    'card_last_four' => substr($cardNumber, -4),
    // Never log: 'card_number' => $cardNumber
]);
```

## Testing

### Test mode

Support sandbox and test environments:

```php
private function getApiEndpoint(): string
{
    return $this->isTestMode()
        ? 'https://sandbox.api.payment.com'
        : 'https://api.payment.com';
}

private function isTestMode(): bool
{
    return ConfigQuery::read('mypayment_test_mode', '1') === '1';
}
```

### Test cards

Document test card numbers in your module's README:

```
Test Cards (Sandbox):
- Success: 4242 4242 4242 4242
- Decline: 4000 0000 0000 0002
- 3D Secure: 4000 0000 0000 3220
```

## Thelia 3.2

Thelia 3.2 changes what a payment module sees when the buyer pays a second time, and which cart and amount it works on. A module that extends `AbstractPaymentModule` keeps working without a line changed. The sections below say when to act.

### Payment retries

A buyer whose card was declined, or who closed the gateway tab, comes back to the same cart and pays again. `Thelia\Domain\Checkout\Service\CheckoutPaymentService` decides what happens to the unpaid order of that cart. It compares a fingerprint of the cart lines, both addresses, the delivery module and its postage, the payment module, the currency and the discounts:

| Cart since the last attempt | `supportsPaymentRetry()` | Result |
|-----------------------------|--------------------------|--------|
| Unchanged | `true` | The same order is presented to `pay()` again, with the same reference and no second confirmation e-mail |
| Unchanged | `false` (default) | The unpaid order is cancelled, a new order is placed |
| Changed | any | The unpaid order is cancelled, a new order is placed |

A cart never carries more than one live unpaid order.

Since Thelia 3.5, an unpaid order that the shop [edited](../features/order-edition.md) is not replaced, because a new order would take the prices of the cart and lose the edit. The core asks its payment module again when the buyer pays with the same one and the module supports retries or wrote no reference on the order. Otherwise the buyer is told to contact the shop. A module without retries that keeps the provider reference in its own table can therefore be asked to charge twice. Write the reference in `order.transaction_ref`, or support retries.

`PaymentModuleInterface` declares the method, and `AbstractPaymentModule` answers `false`:

```php
public function supportsPaymentRetry(): bool;
```

Return `true` only when both conditions hold:

- the provider reference varies at each attempt, with a new session or payment intent per `pay()` call
- your callback finds the order back by the order's own reference, not by a single provider key stored on the order

A module that writes one provider key on the order and overwrites it at each attempt must keep the default. With a retry, a late notification of the first attempt would land on the wrong transaction, or on none.

```php
final class MyPayment extends AbstractPaymentModule
{
    public function supportsPaymentRetry(): bool
    {
        return true; // callbacks look the order up by $order->getRef()
    }
}
```

A module that implements `PaymentModuleInterface` directly, without extending `AbstractPaymentModule`, has to declare the method itself.

### The cart stays until the payment is confirmed

Placing an order no longer empties the cart. `Thelia\Action\Order::create()` stops raising `ORDER_CART_CLEAR`, and the cart is consumed when it is read again while the order that names it is paid. A declined card, a cancelled payment or a closed tab leaves the shopper with the cart they had.

For your module this means that `pay()` now runs with the cart the shopper filled, where it used to find an empty one. `AbstractPaymentModule::cartItemCount()` still answers zero when there is no session. A module that raises `ORDER_CART_CLEAR` itself still empties the cart.

### Amount checked by `isValidPayment()` and `pay()`

`BaseModule::getCurrentOrderTotalAmount()` prices the cart the payment is about:

- while a module is asked whether it accepts the payment, the cart carried by `MODULE_PAYMENT_IS_VALID`
- while it is asked to pay, the cart the order is built from, held by `Thelia\Domain\Module\Payment\PaymentCartContext`
- the session cart only when no payment is under way
- `0` outside any request, such as in a console command or a worker, instead of an exception

The cart is taxed in the country of its delivery address, or in the country of its customer's default address when it has no delivery address yet. The amount includes the postage when `$with_postage` is `true`, which is the default:

```php
public function getCurrentOrderTotalAmount(bool $with_tax = true, bool $with_discount = true, bool $with_postage = true): float|int
```

The postage used to be read from a session order that nothing writes in 3.x, so the amount a module checked never included the delivery. A module that compares this amount to a minimum or a maximum now compares what the order will carry. This is also what lets a module judge an order placed through the front API on the cart being ordered.

`PaymentCartContext` exposes two methods:

```php
public function within(Cart $cart, callable $call): mixed;
public function cart(): ?Cart;
```

You rarely call them, because the core wraps `MODULE_PAY` in `within()`. If you instantiate `Thelia\Action\Order` or `Thelia\Action\Payment` yourself, pass the context to the constructor.

### Cancelling an order

`Thelia\Model\Order::setCancelled()` now goes through `ORDER_UPDATE_STATUS` instead of writing the status on the row, so cancelling gives the stock back and runs the status listeners. It takes the event dispatcher:

```php
$order->setCancelled($this->getDispatcher());
```

### Stock shortage

A stock shortage while an order is being written is raised as `Thelia\Domain\Order\Exception\StockShortageException`. It extends `TheliaProcessException` and carries the product reference:

```php
use Thelia\Domain\Order\Exception\StockShortageException;

try {
    // ...
} catch (StockShortageException $shortage) {
    $reference = $shortage->productReference; // ?string
}
```

Match the class instead of the wording of the message to tell a shortage from any other order failure. A shortage is a conflict with the state of the shop, so a retry may succeed. Any other `TheliaProcessException` is a defect.

See [Breaking changes](../upgrading/breaking-changes.md#thelia-32) for the constructors that changed.

## Journal and deferred capture

Added in Thelia 3.4.

Every money movement of an order is written to the payment journal (`order_payment_transaction`).
See [Payment journal and deferred capture](../features/payment-journal.md) for what the merchant
sees. A module that takes the price at once needs no change. When its order reaches a paid status,
the core writes a succeeded capture of the total, authored by the module.

A module that reserves the amount first and takes it later implements optional interfaces.
Each one is separate from `PaymentModuleInterface`, so every published module keeps working
untouched.

| Interface | Method | The module answers |
| --- | --- | --- |
| `Thelia\Module\PaymentModuleWithCaptureInterface` | `supportsDeferredCapture(): bool` | Whether, as configured now, the module authorizes first. When it turns `false`, authorizations the journal still holds open can still be captured and released. |
| | `capture(Order $order, float $amount, OrderPaymentTransaction $transaction): PaymentOperationResult` | Takes `$amount` from the authorization. `$transaction` is the pending line the core already wrote. |
| | `voidAuthorization(Order $order, OrderPaymentTransaction $transaction): PaymentOperationResult` | Releases what the authorization still holds. |
| `Thelia\Module\PaymentModuleCapturingOnceInterface` | `capturesOnce(): bool` | `true` when the provider takes a single capture per authorization. Once a capture is asked, the core offers no other. |
| `Thelia\Module\PaymentModuleCancellingOnReleaseInterface` | `cancelsOrderOnRelease(): bool` | `true` when the module cancels the order itself once its provider ended the authorization with nothing taken. |
| `Thelia\Module\PaymentModuleManagingOrderStatusInterface` | `managesOrderStatus(): bool` | `true` when the module moves the order status itself, from its own configuration. The core then leaves the status alone and the module still writes its journal lines. |

`PaymentModuleCapturingOnceInterface` extends `PaymentModuleWithCaptureInterface`. The two others
extend `PaymentModuleInterface`.

The core calls these methods with the configuration of the sale unit the order was placed on, so a
module whose keys or mode are set per sale unit reads the right ones from the back office and the
admin API as from the checkout. A deactivated module is not called.

### Writing the authorization

The module writes the authorization itself when the provider confirms it, usually from its
notification controller, through `Thelia\Domain\Payment\Service\PaymentTransactionRecorder`:

```php
$recorder->recordAuthorization(
    $order,
    '120.00',
    $providerReference, // required
    moduleCode: 'MyPayment',
);
```

The recorder has one method per movement: `recordAuthorization()`, `recordCapture()`,
`recordRefund()`, `recordVoid()`, `recordExpiry()`, `settle()` and `attachReference()`.

- A movement reported with an outcome carries the reference the provider gave it. Without it, a
  replayed notification cannot be told from a second movement
  (`MissingProviderReferenceException`). A reference holds at most 100 characters and no control
  character.
- A movement reported again is answered with the line already written. A reference the journal
  holds with another outcome or amount is refused (`ConflictingPaymentReferenceException`): a new
  attempt carries a new reference.
- A capture never exceeds what the authorization holds, and a refund never exceeds what was taken.
- Never call the recorder inside a database transaction your module opened.
- When an authorization lapses at the provider, record it with `recordExpiry()`.

### Answering a capture

`capture()` and `voidAuthorization()` call the provider and return a `PaymentOperationResult`:

- `PaymentOperationResult::succeeded(?string $pspReference)`
- `PaymentOperationResult::failed(?string $errorCode, ?string $errorMessage, ?string $pspReference)`
- `PaymentOperationResult::pending(?string $pspReference)`, when the outcome comes later. The
  module then reports it through the recorder under the same reference, which settles the line.

A `PaymentRefusedException` thrown by the module is a refusal, so the line is settled as failed. Build
it with `PaymentRefusedException::withProviderCode($message, $code)` to keep the provider's code
on the line. Any other exception, a timeout for instance, leaves the line pending, because the
call may have reached the provider. The caller receives a `PaymentProviderUnreachableException`,
and the technical message goes to the log only.

### Listening to the journal

| Event | Class | When |
| --- | --- | --- |
| `TheliaEvents::ORDER_PAYMENT_TRANSACTION_RECORDED` | `OrderPaymentTransactionEvent` | After each write, settlement and replay. It can fire twice for the same line, so a listener must stand being called twice. |
| `TheliaEvents::ORDER_PAYMENT_CAPTURE` | `OrderPaymentCaptureEvent` | A capture is asked, from the back office or the admin API. |
| `TheliaEvents::ORDER_PAYMENT_TRANSACTION_SETTLE` | `OrderPaymentSettlementEvent` | An administrator records by hand the outcome of a pending line. |

### Orders with nothing to pay

When a coupon covers the whole order, the core marks it paid and does not call `pay()`. A module
with a reason to be called anyway listens to `TheliaEvents::ORDER_NOTHING_TO_PAY` and calls
`OrderNothingToPayEvent::refuse()`. See [Checkout](../features/checkout.md#orders-with-nothing-to-pay).

### Express payment

A wallet module also implements `Thelia\Module\ExpressPaymentModuleInterface`. See
[Express payment](../features/express-payment.md).

## Subscriptions

A module that stores payment methods can also be asked to charge one without the customer, for the
installments of a [subscription](../features/subscriptions.md). See
[Charging a stored method off session](./recurring-payments.md).

## Best practices

### Do

- Always verify signatures on callbacks
- Log all payment events, for debugging and audit
- Handle every error case gracefully
- Use HTTPS for all payment URLs
- Store transaction references for reconciliation
- Implement idempotency to handle duplicate callbacks

### Don't

- Never log sensitive data (full card numbers, CVV)
- Never trust client-side data for payment amounts
- Don't skip callback verification, even in test mode
- Don't process payments without validating the order
