---
title: First Steps
sidebar_position: 5
---

# First Steps

Once Thelia 3 is installed, you can create your first content and learn the basic workflows.

## Access the back-office

Open your admin panel:

- URL: `https://your-site.ddev.site/admin` (DDEV) or `http://localhost:8000/admin`
- Login: use the credentials created during installation

## Create your first category

Categories organize your products. To create one:

1. Go to **Catalog > Categories**
2. Click **Add a new category**
3. Give it the title "Electronics" and create it
4. On the category page, add a description, leave it online and save

### Via API

```http
POST /api/admin/categories
Content-Type: application/json
Authorization: Bearer {token}

{
    "visible": true,
    "position": 1,
    "i18ns": {
        "en_US": {
            "title": "Electronics",
            "description": "Electronic devices and accessories"
        }
    }
}
```

### In Twig (front-office)

```twig
{% set categories = resources('/api/front/categories', {
    'visible': true,
    'order[position]': 'asc'
}) %}

<nav>
    {% for category in categories %}
        <a href="{{ category.publicUrl }}">
            {{ category.i18ns.title }}
        </a>
    {% endfor %}
</nav>
```

## Create your first product

1. Go to **Catalog > Products**
2. Click **Add a new product**
3. Fill in the **Create a new product** window:
   - **Reference**: "PHONE-001"
   - **Title**: "Smartphone XYZ"
   - **Default category**: "Electronics"
   - the price, the currency, the tax rule and the quantity
4. On the product page, complete the variations in the **Prices & stock** tab (price, stock, weight)
5. Add images in the **Images** tab
6. Save

### Via API

```http
POST /api/admin/products
Content-Type: application/json
Authorization: Bearer {token}

{
    "ref": "PHONE-001",
    "visible": true,
    "taxRule": "/api/admin/tax_rules/1",
    "productCategories": [
        {
            "category": "/api/admin/categories/1",
            "defaultCategory": true
        }
    ],
    "productSaleElements": [
        {
            "ref": "PHONE-001-DEFAULT",
            "isDefault": true,
            "quantity": 100,
            "productPrices": [
                {
                    "currency": "/api/admin/currencies/1",
                    "price": 599.99
                }
            ]
        }
    ],
    "i18ns": {
        "en_US": {
            "title": "Smartphone XYZ",
            "description": "The latest smartphone with amazing features",
            "chapo": "Next generation smartphone"
        }
    }
}
```

### Display in Twig

```twig
{% set productId = attr('product', 'id') %}
{% set product = resources('/api/front/products/' ~ productId) %}

<article class="product">
    <h1>{{ product.i18ns.title }}</h1>
    <p class="chapo">{{ product.i18ns.chapo }}</p>

    <div class="price">
        {% set pse = product.productSaleElements|first %}
        {% set price = pse.productPrices|first %}
        {{ price.price|number_format(2) }} EUR
    </div>

    <div class="description">
        {{ product.i18ns.description|raw }}
    </div>
</article>
```

## Customize the theme

### Understanding Flexy

The default Flexy theme uses:
- Twig templates
- LiveComponents for reactivity
- Stimulus for JavaScript behavior

### Override a template

To customize a file without modifying the original:

1. Create your theme directory:
   ```bash
   mkdir -p templates/frontOffice/myTheme
   ```

2. Add a `template.xml` in it that names Flexy as its parent, as shown in
   [Inheriting from another theme](../front-office/flexy-theme/creating-theme.md#inheriting-from-another-theme).
   The theme then inherits every file of Flexy.

3. Copy the files you want to change, the base layout for instance:
   ```bash
   cp templates/frontOffice/flexy/base.html.twig templates/frontOffice/myTheme/
   ```

4. Modify your copy

5. Activate your theme:
   ```bash
   php Thelia template:set frontOffice myTheme
   ```

### Modify styles

Edit the files in the theme's `assets/` directory. Flexy is served through AssetMapper, so a change
to a template, an image or a Stimulus controller shows up on the next request. Only the Tailwind
stylesheet is compiled:

```bash
php Thelia tailwind:build --watch
```

## Add a simple page

### Create content

1. Go to **Content and SEO > Folders and contents**
2. Click **Add a new folder** and create a folder "Information"
3. Open that folder
4. Click **Add a new content** and create the content "About Us"
5. Add its text and save

### Display content

```twig
{% set content = resources('/api/front/contents/1') %}

<article>
    <h1>{{ content.i18ns.title }}</h1>
    {{ content.i18ns.description|raw }}
</article>
```

## Configure shipping

1. Go to **Configuration > Shipping zones**
2. Create zones (e.g., "Domestic", "Europe", "International")
3. Go to **Configuration > Delivery modes per zone** and attach the delivery modules to the zones
4. Go to **Modules**
5. Check that a delivery module is active, such as **CustomDelivery**, and set its prices

## Configure payment

1. Go to **Modules**
2. Activate a payment module (e.g., "PayPal", "Stripe")
3. Configure the module with your credentials

## Test the checkout

1. Visit your front-office
2. Add a product to cart
3. Proceed to checkout
4. Complete the order flow

## Common tasks

### Clear cache

```bash
# DDEV
ddev exec php Thelia cache:clear

# Standard
php Thelia cache:clear
```

### View logs

```bash
# DDEV
ddev logs

# Standard
tail -f var/log/dev.log
```

### Create admin user

```bash
php Thelia admin:create
```

### Import demo data

```bash
php Thelia thelia:demo:import
```

## Understanding the front-office flow

```
1. User visits the address of a category
       │
       ▼
2. The rewritten URL resolves to the `category` view
       │
       ▼
3. DefaultController renders category.html.twig
       │
       ▼
4. Template calls resources('/api/front/categories/1')
       │
       ▼
5. DataAccessService fetches from API
       │
       ▼
6. LiveComponents render product grid
       │
       ▼
7. User interacts (filters, adds to cart)
       │
       ▼
8. LiveComponents update via AJAX
```

## Next steps

- [Architecture](../architecture/index.md) - understand the full system
- [Front-Office Development](../front-office/index.md) - build custom UIs
- [API Documentation](../api/index.md) - work with the API
- [Module Development](../modules/index.md) - extend functionality
