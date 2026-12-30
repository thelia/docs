---
title: API Resources
sidebar_position: 3
---

# API Resources

API resources are the foundation of Thelia's API. They define how Propel models are exposed through API Platform.

## PropelResourceInterface

All API resources must implement `PropelResourceInterface`:

```php
interface PropelResourceInterface
{
    public function setPropelModel(ActiveRecordInterface $propelModel): self;
    public function getPropelModel(): ?ActiveRecordInterface;
    public function getResourceAddons(): array;
    public function getResourceAddon(string $addonName): ?ResourceAddonInterface;
    public function setResourceAddon(string $addonName, ?ResourceAddonInterface $addon): self;
    public static function getPropelRelatedTableMap(): ?TableMap;
    public function __get(string $property);
}
```

## Creating a basic resource

### 1. Define the Propel Schema

First, create your Propel model in `Config/schema.xml`:

```xml
<table name="product_review" namespace="MyModule\Model">
    <column name="id" primaryKey="true" required="true" type="INTEGER" autoIncrement="true"/>
    <column name="product_id" type="INTEGER" required="true"/>
    <column name="customer_id" type="INTEGER"/>
    <column name="content" type="LONGVARCHAR" required="true"/>
    <column name="rating" type="INTEGER" required="true"/>
    <column name="created_at" type="TIMESTAMP"/>
    <column name="updated_at" type="TIMESTAMP"/>

    <behavior name="timestampable"/>
</table>
```

Generate the Propel models:

```bash
php Thelia module:generate:model MyModule
php Thelia module:generate:sql MyModule
```

### 2. Create the Resource Class

```php
<?php

declare(strict_types=1);

namespace MyModule\Api\Resource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use Propel\Runtime\Map\TableMap;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints\NotBlank;
use Thelia\Api\Resource\PropelResourceInterface;
use Thelia\Api\Resource\PropelResourceTrait;
use MyModule\Model\Map\ProductReviewTableMap;

#[ApiResource(
    operations: [
        new Post(uriTemplate: '/admin/product_reviews'),
        new GetCollection(uriTemplate: '/admin/product_reviews'),
        new Get(uriTemplate: '/admin/product_reviews/{id}'),
        new Put(uriTemplate: '/admin/product_reviews/{id}'),
        new Delete(uriTemplate: '/admin/product_reviews/{id}'),
    ],
    normalizationContext: ['groups' => [self::GROUP_ADMIN_READ]],
    denormalizationContext: ['groups' => [self::GROUP_ADMIN_WRITE]],
)]
#[ApiResource(
    operations: [
        new GetCollection(uriTemplate: '/front/product_reviews'),
        new Get(uriTemplate: '/front/product_reviews/{id}'),
        new Post(uriTemplate: '/front/product_reviews'),
    ],
    normalizationContext: ['groups' => [self::GROUP_FRONT_READ]],
    denormalizationContext: ['groups' => [self::GROUP_FRONT_WRITE]],
)]
class ProductReview implements PropelResourceInterface
{
    use PropelResourceTrait;

    public const GROUP_ADMIN_READ = 'admin:product_review:read';
    public const GROUP_ADMIN_WRITE = 'admin:product_review:write';
    public const GROUP_FRONT_READ = 'front:product_review:read';
    public const GROUP_FRONT_WRITE = 'front:product_review:write';

    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_FRONT_READ,
    ])]
    protected ?int $id = null;

    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_ADMIN_WRITE,
        self::GROUP_FRONT_READ,
        self::GROUP_FRONT_WRITE,
    ])]
    #[NotBlank(groups: [self::GROUP_ADMIN_WRITE, self::GROUP_FRONT_WRITE])]
    protected ?int $productId = null;

    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_FRONT_READ,
    ])]
    protected ?int $customerId = null;

    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_ADMIN_WRITE,
        self::GROUP_FRONT_READ,
        self::GROUP_FRONT_WRITE,
    ])]
    #[NotBlank(groups: [self::GROUP_ADMIN_WRITE, self::GROUP_FRONT_WRITE])]
    protected string $content = '';

    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_ADMIN_WRITE,
        self::GROUP_FRONT_READ,
        self::GROUP_FRONT_WRITE,
    ])]
    protected int $rating = 0;

    #[Groups([self::GROUP_ADMIN_READ, self::GROUP_FRONT_READ])]
    protected ?\DateTime $createdAt = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): self
    {
        $this->id = $id;

        return $this;
    }

    public function getProductId(): ?int
    {
        return $this->productId;
    }

    public function setProductId(?int $productId): self
    {
        $this->productId = $productId;

        return $this;
    }

    public function getCustomerId(): ?int
    {
        return $this->customerId;
    }

    public function setCustomerId(?int $customerId): self
    {
        $this->customerId = $customerId;

        return $this;
    }

    public function getContent(): string
    {
        return $this->content;
    }

    public function setContent(string $content): self
    {
        $this->content = $content;

        return $this;
    }

    public function getRating(): int
    {
        return $this->rating;
    }

    public function setRating(int $rating): self
    {
        $this->rating = $rating;

        return $this;
    }

    public function getCreatedAt(): ?\DateTime
    {
        return $this->createdAt;
    }

    public function setCreatedAt(?\DateTime $createdAt): self
    {
        $this->createdAt = $createdAt;

        return $this;
    }

    public static function getPropelRelatedTableMap(): ?TableMap
    {
        return new ProductReviewTableMap();
    }
}
```

The bridge reads a property through its `get` or `is` method and fills it through its `set` method. A property without a setter is left empty.

### 3. PropelResourceTrait

The `PropelResourceTrait` provides default implementations:

- Links the resource to its Propel model
- Manages resource addons
- Provides common getter/setter patterns

```php
use Thelia\Api\Resource\PropelResourceTrait;

class ProductReview implements PropelResourceInterface
{
    use PropelResourceTrait;
    // ...
}
```

### 4. Declare the admin permission

The admin API refuses an operation of a module to every administrator but the super administrator, until the resource is named in the `thelia.api.admin_resources` parameter with the permission it asks for. The module class adds its entries to the ones already there:

```php
use MyModule\Api\Resource\ProductReview;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Thelia\Core\Security\Resource\AdminResources;

public static function loadConfiguration(ContainerBuilder $containerBuilder): void
{
    $containerBuilder->setParameter('thelia.api.admin_resources', [
        ...$containerBuilder->getParameter('thelia.api.admin_resources'),
        ProductReview::class => AdminResources::PRODUCT,
    ]);
}
```

Keep the entries already there, as above. The parameter is shared by every module, so a `->set()` in the configuration of a module erases what the others declared.

## Property attributes

### Groups

Control field visibility:

```php
#[Groups([
    self::GROUP_ADMIN_READ,    // Visible in admin read operations
    self::GROUP_ADMIN_WRITE,   // Writable in admin operations
    self::GROUP_FRONT_READ,    // Visible in front read operations
])]
public string $ref;
```

### Validation

Add validation constraints:

```php
use Symfony\Component\Validator\Constraints as Assert;

#[Assert\NotBlank(groups: [self::GROUP_ADMIN_WRITE])]
#[Assert\Length(min: 3, max: 255, groups: [self::GROUP_ADMIN_WRITE])]
public string $title;

#[Assert\Range(min: 1, max: 5, groups: [self::GROUP_FRONT_WRITE])]
public int $rating;

#[Assert\NotNull(groups: [self::GROUP_ADMIN_WRITE])]
#[Assert\Positive(groups: [self::GROUP_ADMIN_WRITE])]
public float $price;

#[Assert\Email(groups: [self::GROUP_ADMIN_WRITE])]
public ?string $email = null;
```

### Relations

Define related resources:

```php
use Thelia\Api\Bridge\Propel\Attribute\Relation;

#[Relation(targetResource: Category::class)]
#[Groups([self::GROUP_ADMIN_READ, self::GROUP_ADMIN_WRITE])]
public ?Category $category = null;

#[Relation(targetResource: ProductImage::class)]
#[Groups([self::GROUP_ADMIN_READ])]
public array $images = [];
```

### Column mapping

Map to Propel column names when they differ:

```php
use Thelia\Api\Bridge\Propel\Attribute\Column;

#[Column(propelFieldName: 'productSaleElementss')]  // Note: Propel uses plural
#[Relation(targetResource: ProductSaleElements::class)]
public array $productSaleElements = [];
```

## Operation types

### GetCollection

List resources with filtering and pagination:

```php
new GetCollection(
    uriTemplate: '/admin/products',
    paginationEnabled: true,
    paginationItemsPerPage: 30,
)
```

### Get

Retrieve a single resource:

```php
new Get(
    uriTemplate: '/admin/products/{id}',
    normalizationContext: ['groups' => [self::GROUP_ADMIN_READ, self::GROUP_ADMIN_READ_SINGLE]],
)
```

### Post

Create a new resource:

```php
new Post(
    uriTemplate: '/admin/products',
    validationContext: ['groups' => [self::GROUP_ADMIN_WRITE]],
)
```

### Put / Patch

Update a resource:

```php
new Put(
    uriTemplate: '/admin/products/{id}',
    denormalizationContext: ['groups' => [self::GROUP_ADMIN_WRITE, self::GROUP_ADMIN_WRITE_UPDATE]],
)

new Patch(
    uriTemplate: '/admin/products/{id}',
    denormalizationContext: ['groups' => [self::GROUP_ADMIN_WRITE]],
)
```

### Delete

Remove a resource:

```php
new Delete(
    uriTemplate: '/admin/products/{id}',
)
```

## Custom validation

Use callback constraints for complex validation:

```php
use Symfony\Component\Validator\Constraints\Callback;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

#[Callback(groups: [self::GROUP_ADMIN_WRITE])]
public function validateUniqueRef(ExecutionContextInterface $context): void
{
    $existingProduct = ProductQuery::create()
        ->filterByRef($this->ref)
        ->findOne();

    if ($existingProduct && $existingProduct->getId() !== $this->id) {
        $context->buildViolation('Reference already exists')
            ->atPath('ref')
            ->addViolation();
    }
}
```

## Computed properties

Add properties that are not stored in the database:

```php
#[Groups([self::GROUP_ADMIN_READ, self::GROUP_FRONT_READ])]
public function getPublicUrl(): string
{
    $propelModel = $this->getPropelModel();

    return $propelModel?->getUrl() ?? '';
}
```

## Auto-discovery

Resources are auto-discovered from:

- `core/lib/Thelia/Api/Resource/` (core resources)
- `Api/Resource/` inside any **activated** module's directory

Discovery is driven by the database. Thelia queries activated modules via `ModuleQuery::getActivated()`, resolves each module's base directory, whether in `local/modules/` or `vendor/`, and registers any `Api/Resource/` subdirectory found. Only activated modules are scanned, so placing a resource file in a deactivated module has no effect.

No additional configuration is required beyond activating the module.

## State providers

Thelia uses custom state providers to bridge API Platform with Propel. They all live in the `Thelia\Api\Bridge\Propel\State\` namespace:

| Provider | Purpose |
|----------|---------|
| `PropelCollectionProvider` | Handles GetCollection operations |
| `PropelItemProvider` | Handles Get operations |
| `PropelPersistProcessor` | Handles Post, Put, Patch |
| `PropelRemoveProcessor` | Handles Delete |

These are configured automatically for resources implementing `PropelResourceInterface`.

## Adding filters

Add API Platform filters for searching and filtering:

```php
use ApiPlatform\Metadata\QueryParameter;
use Thelia\Api\Bridge\Propel\Filter\SearchFilter;

#[ApiResource(/* ... */)]
#[QueryParameter(key: 'content', filter: SearchFilter::class, property: 'content', filterContext: 'partial')]
#[QueryParameter(key: 'rating', filter: SearchFilter::class, property: 'rating')]
class ProductReview implements PropelResourceInterface
{
    // ...
}
```

Query examples:
```
GET /api/admin/product_reviews?content=great
GET /api/admin/product_reviews?rating=5
```

## Query extensions

A module can change what a collection reads by adding a Propel collection extension. Two things changed in 3.4.

### Front or admin

`Thelia\Api\Bridge\Propel\FrontOperation::isFront($operation)` tells whether an API Platform operation is served under `/front/`. Use it in a processor, a provider or an extension that behaves differently on the storefront than on the admin side. It answers `false` for `null`.

### Result extensions

An extension that implements `QueryResultCollectionExtensionInterface` can answer for the whole collection through `getResult()`. Before 3.4, all of them ran and the last answer won. Now they are asked in the order of `getDefaultPriority()`, and the first one that answers something other than `null` is served. Return `null` to leave the collection to the next one.

The pagination extension has the priority `-100`, so it is asked last. An extension of a module at the default priority (0) is asked, and served, before it.

## Best practices

1. Name serialization groups consistently.
2. Keep admin and front separate, with different routes and groups for each.
3. Add validation constraints to every writable field.
4. Include related data only when you need it.
5. Document the API by adding descriptions to operations and properties.

## Product videos

`ProductVideo`, `ProductVideoI18n` and `ProductSaleElementsProductVideo` follow the
same pattern as the image resources: `ProductVideo` is a translatable resource exposed
at `/admin/product_videos` and `/front/product_videos`, with a file operation at
`/product_videos/{id}/file` for hosted videos, and `ProductSaleElementsProductVideo`
attaches a video to a product sale element the same way `ProductSaleElementsProductImage`
attaches an image. See [Product media](../front-office/product-media) for the front-office
behavior these resources support.

## Next steps

- [Translatable Resources](./translatable-resources) - Resources with i18n support
- [Addons](./addons) - Extending existing resources
- [Serialization Groups](./serialization-groups) - Advanced group configuration
