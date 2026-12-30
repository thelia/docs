---
title: Controllers
sidebar_position: 4
---

# Controllers

Controllers handle HTTP requests in your module. Thelia provides two base controller types, one for the front office and one for the back office.

## Controller types

| Type | Base Class | Template engine | Authorization |
|------|------------|-----------------|---------------|
| Front | `BaseFrontController` | Active front-office template (Flexy / Twig) | Manual: call `checkAuth()` when a page requires a logged-in customer |
| Admin | `BaseAdminController` | Active back-office template | Manual: call `checkAuth($resources, $modules, $accesses)` per action |

:::note The back-office reference is the default-twig bundle
Admin controllers render through the **active back-office template**, resolved by `TheliaTemplateHelper` (via `getActiveAdminTemplate()`). The reference back-office template in Thelia 3 is the `default-twig` bundle (Twig). The Smarty `default` back-office theme is no longer installed as of Thelia 3.2, so target Twig templates.
:::

:::caution Authorization is not automatic
Extending `BaseAdminController` only makes the core ask for a signed-in administrator, whatever their rights. You must call `checkAuth()` at the start of each action that needs protection (see [Authorization Checks](#authorization-checks)).
:::

## Front controllers

Front controllers render public-facing pages with Twig templates.

### Basic front controller

```php
<?php

declare(strict_types=1);

namespace MyProject\Controller\Front;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Front\BaseFrontController;

final class PageController extends BaseFrontController
{
    #[Route('/my-feature', name: 'myproject.front.index')]
    public function indexAction(): Response
    {
        return $this->render('my-page');
    }

    #[Route('/my-feature/{id}', name: 'myproject.front.show', requirements: ['id' => '\d+'])]
    public function showAction(int $id): Response
    {
        return $this->render('my-page-detail', [
            'item_id' => $id,
        ]);
    }
}
```

### Template location

A template name such as `my-page` is looked up in this order:
1. the active theme, for instance `templates/frontOffice/flexy/`
2. `local/modules/MyProject/templates/frontOffice/flexy/`, the directory named after the active theme
3. `local/modules/MyProject/templates/frontOffice/default/`

### Injecting services

```php
<?php

declare(strict_types=1);

namespace MyProject\Controller\Front;

use MyProject\Service\ProductService;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Front\BaseFrontController;

final class ProductController extends BaseFrontController
{
    public function __construct(
        private readonly ProductService $productService,
    ) {}

    #[Route('/featured-products', name: 'myproject.front.featured')]
    public function featuredAction(): Response
    {
        $products = $this->productService->getFeaturedProducts();

        return $this->render('featured-products', [
            'products' => $products,
        ]);
    }
}
```

### Accessing request data

```php
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

#[Route('/search', name: 'myproject.front.search')]
public function searchAction(Request $request): Response
{
    $query = $request->query->get('q', '');
    $page = $request->query->getInt('page', 1);

    $results = $this->searchService->search($query, $page);

    return $this->render('search-results', [
        'query' => $query,
        'results' => $results,
        'page' => $page,
    ]);
}
```

### JSON responses

```php
use Symfony\Component\HttpFoundation\JsonResponse;

#[Route('/api/check-availability/{productId}', name: 'myproject.front.check_availability')]
public function checkAvailabilityAction(int $productId): JsonResponse
{
    $stock = $this->stockService->getAvailableStock($productId);

    return new JsonResponse([
        'available' => $stock > 0,
        'quantity' => $stock,
    ]);
}
```

### Requiring a logged-in customer

On the front office, `checkAuth()` takes **no arguments**. It throws a `RedirectException` to the login page when no customer is authenticated:

```php
// core/lib/Thelia/Controller/Front/BaseFrontController.php
public function checkAuth(): void
```

Call it at the start of an action that must only be reachable by a logged-in customer:

```php
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Front\BaseFrontController;

final class AccountController extends BaseFrontController
{
    #[Route('/my-account/orders', name: 'myproject.front.account_orders')]
    public function ordersAction(): Response
    {
        // Redirects to the login page if no customer is logged in
        $this->checkAuth();

        $customer = $this->getSecurityContext()->getCustomerUser();

        return $this->render('account-orders', [
            'customer' => $customer,
        ]);
    }
}
```

:::caution Front vs admin signature
The argument-based form `checkAuth($resources, $modules, $accesses)` exists **only** on `BaseAdminController`. On `BaseFrontController`, `checkAuth()` is argument-less. Do not pass `AccessManager` constants to a front controller's `checkAuth()`.
:::

### Coming back to the page after signing in

Since Thelia 3.1, a visitor bounced to the login page comes back to where they were instead of landing on their account. `checkAuth()` appends the page it is leaving as a `redirect` query parameter, and `Thelia\Domain\Customer\Service\AuthenticationReturnUrl` is what a theme uses on the other end:

```php
use Thelia\Domain\Customer\Service\AuthenticationReturnUrl;

public function __construct(
    private readonly AuthenticationReturnUrl $returnUrl,
) {
}

// On the sign-in and registration screens: remember where the visitor came from
$this->returnUrl->capture();

// Once the customer is signed in, or registered
return $this->generateRedirect($this->returnUrl->consume('/account'));
```

- `of($request)` gives the value a sign-in link should carry for the page it sits on.
- `capture()` stores the parameter of the current request in the session, under `thelia.authentication_return_url`, so it survives the POST that signs the customer in and the detour through the registration form. A request without the parameter leaves what is remembered untouched.
- `consume()` reads the destination back and clears it, the parameter of the current request winning over the remembered one, and falls back to the URL you pass when there is nothing to come back to.
- `forget()` drops it, for a flow that decides its destination itself.

`Thelia\Tools\RedirectUrl::isSafe()` checks every URL that goes through the service. An empty value, a protocol-relative `//host` target, a backslash, a scheme other than `http` or `https`, or an absolute URL on another host is refused, and the fallback applies. An open redirect on the login form is a common way to send a customer to a phishing page, so do not bypass the check by reading the parameter yourself.

### Redirects

```php
use Symfony\Component\HttpFoundation\RedirectResponse;

#[Route('/old-page', name: 'myproject.front.old_page')]
public function oldPageAction(): RedirectResponse
{
    // getRoute() turns a route id into a URL string, generateRedirect() wraps it in a RedirectResponse
    return $this->generateRedirect(
        $this->getRoute('myproject.front.new_page')
    );
}
```

:::tip Redirect to a route in one call
`generateRedirectFromRoute()` combines both steps. Pass URL parameters as the second argument:

```php
return $this->generateRedirectFromRoute(
    'myproject.front.show',
    [],            // extra query parameters appended to the URL
    ['id' => 42],  // route parameters (placeholders)
);
```
:::

## Admin controllers

Admin controllers render back-office pages through the active back-office template (the `default-twig` bundle). Permission checks are **not** automatic, so call `checkAuth()` in each action that modifies data or exposes restricted resources.

:::caution The `/admin` prefix protects nothing
The core asks for a signed-in administrator only before a controller that extends `BaseAdminController`, whether the route calls a method or `__invoke()`. Any other controller on a `/admin/...` route is open to every visitor until it checks the right itself. A route of a `BaseAdminController` that has to stay open to visitors sets the default `not-logged` to `'1'`.
:::

A controller that does not extend `BaseAdminController` checks the right with the `AdminAccessChecker` service of the `default-twig` bundle. It sends a visitor to the login page and answers 403 to an administrator who lacks the right:

```php
use BackOfficeDefaultTwigBundle\Service\Admin\AdminAccessChecker;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Core\Security\AccessManager;
use Thelia\Core\Security\Resource\AdminResources;
use Twig\Environment;

final readonly class ReportController
{
    public function __construct(
        private AdminAccessChecker $access,
        private Environment $twig,
    ) {}

    #[Route('/admin/module/MyProject/report', name: 'myproject.admin.report', methods: ['GET'])]
    public function report(): Response
    {
        if (null !== $denied = $this->access->check(AdminResources::MODULE, 'MyProject', AccessManager::VIEW)) {
            return $denied;
        }

        return new Response($this->twig->render('@MyProjectModule/backOffice/default-twig/report.html.twig'));
    }
}
```

### Basic admin controller

```php
<?php

declare(strict_types=1);

namespace MyProject\Controller\Admin;

use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Admin\BaseAdminController;
use Thelia\Core\Security\AccessManager;
use Thelia\Core\Security\Resource\AdminResources;

final class ConfigController extends BaseAdminController
{
    #[Route('/admin/module/MyProject', name: 'myproject.admin.config')]
    public function indexAction(): Response
    {
        if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyProject', AccessManager::VIEW)) {
            return $response;
        }

        return $this->render('module-config');
    }
}
```

### Template location

The admin templates of a module live in the directory named after the active back-office theme:

```
local/modules/MyProject/templates/backOffice/default-twig/
```

### Form handling

```php
<?php

declare(strict_types=1);

namespace MyProject\Controller\Admin;

use MyProject\Form\ConfigurationForm;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Thelia\Controller\Admin\BaseAdminController;
use Thelia\Core\Security\AccessManager;
use Thelia\Core\Security\Resource\AdminResources;
use Thelia\Model\ConfigQuery;

final class ConfigController extends BaseAdminController
{
    #[Route('/admin/module/MyProject', name: 'myproject.admin.config', methods: ['GET'])]
    public function indexAction(): Response
    {
        if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyProject', AccessManager::VIEW)) {
            return $response;
        }

        return $this->render('module-config', [
            'api_key' => ConfigQuery::read('myproject_api_key', ''),
            'enabled' => ConfigQuery::read('myproject_enabled', '1'),
        ]);
    }

    #[Route('/admin/module/MyProject', name: 'myproject.admin.config.save', methods: ['POST'])]
    public function saveAction(): Response
    {
        // Check authorization
        if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyProject', AccessManager::UPDATE)) {
            return $response;
        }

        $form = $this->createForm(ConfigurationForm::getName());

        try {
            $data = $this->validateForm($form)->getData();

            ConfigQuery::write('myproject_api_key', $data['api_key']);
            ConfigQuery::write('myproject_enabled', $data['enabled'] ? '1' : '0');

            // null when the submitted form carries no success_url
            return $this->generateSuccessRedirect($form)
                ?? $this->generateRedirectFromRoute('myproject.admin.config');
        } catch (\Exception $e) {
            $this->setupFormErrorContext(
                'Configuration',
                $e->getMessage(),
                $form
            );

            return $this->render('module-config', [
                'api_key' => ConfigQuery::read('myproject_api_key', ''),
                'enabled' => ConfigQuery::read('myproject_enabled', '1'),
            ]);
        }
    }
}
```

### Authorization checks

Control access to specific actions:

```php
use Thelia\Core\Security\AccessManager;
use Thelia\Core\Security\Resource\AdminResources;

// The right on the modules section, and on your module
if (null !== $response = $this->checkAuth(
    AdminResources::MODULE,  // Resources
    'MyProject',             // Modules
    AccessManager::UPDATE    // Access type
)) {
    return $response; // User not authorized
}
```

:::caution Name what you protect
`checkAuth([], [], AccessManager::DELETE)`, with no resource and no module, lets every administrator through.
:::

Access types:
- `AccessManager::VIEW` - Read access
- `AccessManager::CREATE` - Create new items
- `AccessManager::UPDATE` - Modify existing items
- `AccessManager::DELETE` - Delete items

### AJAX actions

```php
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

#[Route('/admin/module/MyProject/ajax/toggle/{id}', name: 'myproject.admin.toggle', methods: ['POST'])]
public function toggleAction(Request $request, int $id): JsonResponse
{
    if (null !== $response = $this->checkAuth(AdminResources::MODULE, 'MyProject', AccessManager::UPDATE)) {
        return new JsonResponse(['error' => 'Unauthorized'], 403);
    }

    // CSRF token sent in the `_token` body field or the `X-CSRF-Token` header
    $this->tokenProvider->checkRequestToken($request);

    try {
        $item = \MyProject\Model\MyProjectDataQuery::create()->findPk($id);

        if (!$item) {
            return new JsonResponse(['error' => 'Item not found'], 404);
        }

        $item->setIsActive(!$item->getIsActive());
        $item->save();

        return new JsonResponse([
            'success' => true,
            'active' => $item->getIsActive(),
        ]);
    } catch (\Exception $e) {
        return new JsonResponse(['error' => $e->getMessage()], 500);
    }
}
```

### Flash messages

```php
use Thelia\Core\Translation\Translator;

// Success message
$this->getSession()->getFlashBag()->add(
    'success',
    Translator::getInstance()->trans('Configuration saved', [], 'myproject')
);

// Error message
$this->getSession()->getFlashBag()->add(
    'error',
    Translator::getInstance()->trans('An error occurred', [], 'myproject')
);
```

## Route configuration

Declare routes with PHP 8 `#[Route]` attributes directly on your controller methods. Thelia scans every active module's `Controller/` directory at boot through `ModuleAttributeLoader` and registers the routes automatically. There is no XML to write and nothing to import.

```php
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/my-feature/{id}', name: 'myproject.front.show', requirements: ['id' => '\d+'], methods: ['GET'])]
public function showAction(int $id): Response
{
    // ...
}
```

The `#[Route]` attributes shown throughout this page are picked up the same way, with no extra registration step.

:::note Route prefix
`ModuleAttributeLoader` prepends each module's route prefix to every path it discovers. The prefix comes from the module's `getRoutePrefix()` method (defined on `BaseModule`). Keep this in mind when you generate URLs or read paths in the route table.
:::

:::caution Legacy `routing.xml`
Older modules declared routes in `Config/routing.xml`. This still works but is no longer the recommended approach for new code. Prefer `#[Route]` attributes, which keep the route next to its action and require no XML maintenance.
:::

## Useful controller methods

The following methods live on `BaseController` and are available to both front and admin controllers.

### Shared (BaseController)

```php
// Render a template ($args, then optional HTTP status)
$this->render('template-name', ['var' => 'value']);

// Generate a URL string from a route id (ABSOLUTE_URL by default)
$url = $this->getRoute('myproject.front.show', ['id' => 42]);

// Build a RedirectResponse from a URL
$this->generateRedirect($url);

// Build a RedirectResponse directly from a route id
$this->generateRedirectFromRoute('myproject.front.show', [], ['id' => 42]);

// Access the session
$session = $this->getSession();

// Access the security context (current customer or admin)
$securityContext = $this->getSecurityContext();

// Access the current request
$request = $this->getRequest();

// Create and validate a Thelia form
$form = $this->createForm(MyForm::getName());
$validatedForm = $this->validateForm($form);

// Build a RedirectResponse to the form's success_url (null if none defined)
$this->generateSuccessRedirect($form);

// Build the form error context (title, message, form)
$this->setupFormErrorContext($action, $errorMessage, $form);
```

### Front-specific (BaseFrontController)

```php
// Require a logged-in customer (redirects to login otherwise) - no arguments
$this->checkAuth();

// Get the current customer
$customer = $this->getSecurityContext()->getCustomerUser();
```

### Admin-specific (BaseAdminController)

```php
// Check authorization (arguments: resources, modules, accesses)
// Returns a Response (the error page) when not granted, null when allowed
if (null !== $response = $this->checkAuth($resources, $modules, $accesses)) {
    return $response;
}

// Get the current admin
$admin = $this->getSecurityContext()->getAdminUser();
```

## Best practices

### Do

- Inject services through the constructor instead of reaching into the container directly
- Declare routes with `#[Route]` attributes
- Validate all input from requests
- Return the response type that fits the action: `Response`, `JsonResponse`, or `RedirectResponse`
- Follow the naming conventions: `{action}Action` for methods, `{module}.{context}.{action}` for routes

### Don't

- Don't put business logic in controllers. Move it into services
- Don't skip authorization checks in admin controllers
- Don't return HTML from AJAX endpoints. Return JSON
- Don't hardcode URLs. Generate them from route ids
