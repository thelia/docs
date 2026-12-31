---
title: Translatable Resources
sidebar_position: 4
---

# Translatable Resources

Many e-commerce entities, such as products, categories and content, require multilingual support. Thelia provides `AbstractTranslatableResource` for resources with i18n data.

## AbstractTranslatableResource

Extend this class instead of implementing `PropelResourceInterface` directly:

```php
use Thelia\Api\Resource\AbstractTranslatableResource;

class Product extends AbstractTranslatableResource
{
    // Resource properties...

    #[Groups([self::GROUP_ADMIN_READ, self::GROUP_ADMIN_WRITE])]
    public I18nCollection $i18ns;

    public static function getI18nResourceClass(): string
    {
        return ProductI18n::class;
    }

    public static function getPropelRelatedTableMap(): ?TableMap
    {
        return new ProductTableMap();
    }
}
```

## I18nCollection

The `I18nCollection` holds translations for all locales:

```php
#[Groups([self::GROUP_ADMIN_READ, self::GROUP_ADMIN_WRITE, self::GROUP_FRONT_READ])]
public I18nCollection $i18ns;
```

### JSON structure

```json
{
    "id": 1,
    "ref": "PROD-001",
    "i18ns": {
        "en_US": {
            "title": "Product Title",
            "description": "Product description in English",
            "chapo": "Short description",
            "postscriptum": "Additional notes"
        },
        "fr_FR": {
            "title": "Titre du produit",
            "description": "Description du produit en français",
            "chapo": "Description courte",
            "postscriptum": "Notes additionnelles"
        }
    }
}
```

## Creating the I18n resource

Each translatable resource needs a corresponding I18n resource. As for any resource, each field needs a getter and a setter:

```php
<?php

declare(strict_types=1);

namespace MyModule\Api\Resource;

use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints\NotBlank;
use Thelia\Api\Resource\I18n;

class ProductReviewI18n extends I18n
{
    #[Groups([
        ProductReview::GROUP_ADMIN_READ,
        ProductReview::GROUP_ADMIN_WRITE,
        ProductReview::GROUP_FRONT_READ,
        ProductReview::GROUP_FRONT_WRITE,
    ])]
    #[NotBlank(groups: [ProductReview::GROUP_ADMIN_WRITE])]
    protected ?string $title = null;

    #[Groups([
        ProductReview::GROUP_ADMIN_READ,
        ProductReview::GROUP_ADMIN_WRITE,
        ProductReview::GROUP_FRONT_READ,
        ProductReview::GROUP_FRONT_WRITE,
    ])]
    protected ?string $content = null;

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(?string $title): self
    {
        $this->title = $title;

        return $this;
    }

    public function getContent(): ?string
    {
        return $this->content;
    }

    public function setContent(?string $content): self
    {
        $this->content = $content;

        return $this;
    }
}
```

## Complete example

### Main resource

```php
<?php

declare(strict_types=1);

namespace MyModule\Api\Resource;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Delete;
use Propel\Runtime\Map\TableMap;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints\NotBlank;
use Thelia\Api\Bridge\Propel\Validator\I18nConstraint;
use Thelia\Api\Resource\AbstractTranslatableResource;
use Thelia\Api\Resource\I18nCollection;
use MyModule\Model\Map\FaqItemTableMap;

#[ApiResource(
    operations: [
        new Post(uriTemplate: '/admin/faq_items'),
        new GetCollection(uriTemplate: '/admin/faq_items'),
        new Get(uriTemplate: '/admin/faq_items/{id}'),
        new Put(uriTemplate: '/admin/faq_items/{id}'),
        new Delete(uriTemplate: '/admin/faq_items/{id}'),
    ],
    normalizationContext: ['groups' => [self::GROUP_ADMIN_READ]],
    denormalizationContext: ['groups' => [self::GROUP_ADMIN_WRITE]],
)]
#[ApiResource(
    operations: [
        new GetCollection(uriTemplate: '/front/faq_items'),
        new Get(uriTemplate: '/front/faq_items/{id}'),
    ],
    normalizationContext: ['groups' => [self::GROUP_FRONT_READ]],
)]
class FaqItem extends AbstractTranslatableResource
{
    public const GROUP_ADMIN_READ = 'admin:faq_item:read';
    public const GROUP_ADMIN_WRITE = 'admin:faq_item:write';
    public const GROUP_FRONT_READ = 'front:faq_item:read';

    #[Groups([self::GROUP_ADMIN_READ, self::GROUP_FRONT_READ])]
    protected ?int $id = null;

    #[Groups([self::GROUP_ADMIN_READ, self::GROUP_ADMIN_WRITE])]
    protected ?int $position = null;

    #[Groups([self::GROUP_ADMIN_READ, self::GROUP_ADMIN_WRITE])]
    protected bool $visible = true;

    #[I18nConstraint(groups: [self::GROUP_ADMIN_WRITE])]
    #[Groups([
        self::GROUP_ADMIN_READ,
        self::GROUP_ADMIN_WRITE,
        self::GROUP_FRONT_READ,
    ])]
    public I18nCollection $i18ns;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): self
    {
        $this->id = $id;

        return $this;
    }

    public function getPosition(): ?int
    {
        return $this->position;
    }

    public function setPosition(?int $position): self
    {
        $this->position = $position;

        return $this;
    }

    public function isVisible(): bool
    {
        return $this->visible;
    }

    public function setVisible(bool $visible): self
    {
        $this->visible = $visible;

        return $this;
    }

    public static function getI18nResourceClass(): string
    {
        return FaqItemI18n::class;
    }

    public static function getPropelRelatedTableMap(): ?TableMap
    {
        return new FaqItemTableMap();
    }
}
```

### I18n resource

```php
<?php

declare(strict_types=1);

namespace MyModule\Api\Resource;

use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints\NotBlank;
use Thelia\Api\Resource\I18n;

class FaqItemI18n extends I18n
{
    #[Groups([
        FaqItem::GROUP_ADMIN_READ,
        FaqItem::GROUP_ADMIN_WRITE,
        FaqItem::GROUP_FRONT_READ,
    ])]
    #[NotBlank(groups: [FaqItem::GROUP_ADMIN_WRITE])]
    protected ?string $title = null;

    #[Groups([
        FaqItem::GROUP_ADMIN_READ,
        FaqItem::GROUP_ADMIN_WRITE,
        FaqItem::GROUP_FRONT_READ,
    ])]
    #[NotBlank(groups: [FaqItem::GROUP_ADMIN_WRITE])]
    protected ?string $answer = null;

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(?string $title): self
    {
        $this->title = $title;

        return $this;
    }

    public function getAnswer(): ?string
    {
        return $this->answer;
    }

    public function setAnswer(?string $answer): self
    {
        $this->answer = $answer;

        return $this;
    }
}
```

## I18nConstraint

Validate that a translation is there:

```php
use Thelia\Api\Bridge\Propel\Validator\I18nConstraint;

#[I18nConstraint(groups: [self::GROUP_ADMIN_WRITE])]
public I18nCollection $i18ns;
```

The constraint requires at least one locale with a non-empty `title`, so the I18n resource needs a `title` field. It is not checked on `PATCH`.

## Accessing translations via DataAccessService

When using `DataAccessService::resources()`, in PHP or through the `resources()` Twig function, the `i18ns` property is **automatically flattened** to the current locale. On a front route, a record that has no translation in that locale takes the one of the default language, if the shop is set to replace missing translations. A record with neither keeps its `i18ns` keyed by locale.

:::important
The DataAccessService returns one translation per record. You cannot ask it for another locale.
:::

### In Twig

```twig
{% set product = resources('/api/front/products/' ~ productId) %}

{# Translations are flattened to current locale #}
<h1>{{ product.i18ns.title }}</h1>
<p>{{ product.i18ns.description }}</p>
<p>{{ product.i18ns.chapo }}</p>
```

The returned structure is:

```json
{
    "id": 1,
    "ref": "PROD-001",
    "i18ns": {
        "title": "Product Title",
        "description": "Product description...",
        "chapo": "Short description"
    }
}
```

**Not** a multi-locale structure like the raw API returns.

### In PHP

```php
$product = $this->dataAccessService->resources('/api/front/products/1');

// Access current locale (already flattened)
$title = $product['i18ns']['title'];
$description = $product['i18ns']['description'];
```

## Accessing all locales (raw API)

If you need access to all translations, use the HTTP API directly:

```http
GET /api/admin/products/1
Accept: application/json
```

Response includes all locales:

```json
{
    "id": 1,
    "ref": "PROD-001",
    "i18ns": {
        "en_US": {
            "title": "Product Title",
            "description": "Product description in English"
        },
        "fr_FR": {
            "title": "Titre du produit",
            "description": "Description du produit en français"
        }
    }
}
```

:::important
This multi-locale shape is what **both** the `/api/admin` and `/api/front` HTTP endpoints return. The front endpoints are **not** flattened either, so `i18ns` is always keyed by locale over HTTP.

Flattening to the current locale happens **only** through the `DataAccessService`, with the `resources()` Twig function or the PHP service, not on the HTTP API. The source is `ResourceService::formatI18ns()` in `core/lib/Thelia/Api/Service/API/ResourceService.php`.
:::

## Propel I18n Table

Declare the translated columns with the `i18n` behavior of Propel. It generates the `faq_item_i18n` table and the `setLocale()` method that the API calls to write each translation:

```xml
<table name="faq_item" namespace="MyModule\Model">
    <column name="id" type="INTEGER" primaryKey="true" required="true" autoIncrement="true"/>
    <column name="position" type="INTEGER"/>
    <column name="visible" type="BOOLEAN" default="true"/>
    <column name="title" type="VARCHAR" size="255"/>
    <column name="answer" type="CLOB"/>

    <behavior name="i18n">
        <parameter name="i18n_columns" value="title, answer"/>
    </behavior>
</table>
```

## Core translatable resources

Among the translatable resources of the core:

| Resource | I18n Fields |
|----------|-------------|
| `Product` | title, description, chapo, postscriptum |
| `Category` | title, description, chapo, postscriptum, metaTitle, metaDescription, metaKeywords |
| `Content` | title, description, chapo, postscriptum, metaTitle, metaDescription, metaKeywords |
| `Folder` | title, description, chapo, postscriptum, metaTitle, metaDescription, metaKeywords |
| `Brand` | title, description, chapo, postscriptum |
| `Feature` | title, description, chapo, postscriptum |
| `FeatureAv` | title, description, chapo, postscriptum |
| `Attribute` | title, description, chapo, postscriptum |
| `AttributeAv` | title, description, chapo, postscriptum |

## Best practices

1. Keep i18n fields in a separate class for cleaner organization.
2. Validate required locales with `I18nConstraint`.
3. Include `i18ns` in every read group, since clients need the translations.
4. Handle missing translations by providing fallbacks.

## Next steps

- [Resources](./resources) - Basic resource creation
- [Addons](./addons) - Extending resources
- [Serialization Groups](./serialization-groups) - Controlling visibility
