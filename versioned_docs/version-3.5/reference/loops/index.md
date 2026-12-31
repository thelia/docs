---
title: Loops
sidebar_position: 1
---

# Loops

:::caution Loops are a legacy data layer
Loops are the **legacy data-access mechanism** of Thelia 2, built for Smarty templates. They are **not** the recommended way to fetch data in Thelia 3:

- The **front-office** (Flexy/Twig theme) reads data through `resources()` / the `DataAccessService`. See [Front-Office Data Access](../../front-office/data-access.md).
- The new **Twig back-office** (the `default-twig` bundle) fetches data through dedicated **Repositories** (Propel queries) and renders lists with Twig UI components (DataTable). It does **not** use loops.

The loop classes (in `core/lib/Thelia/Core/Template/Loop/`, around 70 of them) stay in the core. A Twig template runs them with the `loop()` and `loopCount()` functions of the TwigEngine module, as the default email and PDF templates do (see [Emails and PDF](../emails-and-pdf.md#available-twig-functions)). A Smarty template runs them with `{loop}`, which needs the `TheliaSmarty` module, no longer installed as of Thelia 3.2. If you are building a module against the Twig back-office or the Flexy front-office, prefer the modern data paths linked above.
:::

A loop queries the database and iterates over the results. In a Smarty template, it is written as a `{loop}` block.

### Loops in Twig

In a Twig template, `loop()` takes a name, a loop type and the arguments, and returns the rows with the outputs in uppercase. `loopCount()` returns the number of results.

```twig
{% for product in loop('random_products', 'product', {limit: 4, order: 'random'}) %}
    {{ product.TITLE }} ({{ product.REF }})
{% else %}
    No product
{% endfor %}
```

### Classic loop

Here is some HTML listing 4 random products of your shop.

```html
<div>
    <div class="product-block">
        PRODUCT 0 (ref : 0535233)<br />
        The ideal product to have fun.<br />
        <strong>Afford it for 70 €</strong>
    </div>
    <div class="product-block">
        PRODUCT 1 (ref : 1245152)<br />
        A very beautiful product to make you happy.<br />
        <strong>Afford it for only 10 € (instead of 100) !</strong>
    </div>
    <div class="product-block">
        PRODUCT 2 (ref : 9437252)<br />
        A perfect product to procrastinate.<br />
        <strong>Afford it for 20 €</strong>
    </div>
    <div class="product-block">
        PRODUCT 4 (ref : 3566236)<br />
        The product which will change your life.<br />
        <strong>Afford it for only 1 000 € (instead of 1 000 000) !</strong>
    </div>
</div>
```
  
How do you make it dynamic, with the products set up in your Thelia back-office?

Use a product loop:

```smarty
<div>
    {loop type="product" name="my_product_loop" limit="4" order="random"}
        <div class="product-block">
            {$TITLE} (ref : {$REF})<br />
            {$DESCRIPTION}<br />
            <strong>
                {if $IS_PROMO == 1}
                    Afford it for only {$PROMO_PRICE} € (instead of {$PRICE}) !
                {else}
                    Afford it for {$PRICE} €
                {/if}
            </strong>
        </div>
    {/loop}
</div>
```
  
What if you only want the new products of categories 3 and 5 priced at 100 € or more?

Add the arguments:

```smarty
<div>
    {loop type="product" name="my_product_loop" limit="4" order="random" new="true" category="3,5" min_price="100"}
        <div class="product-block">
            [...]
        </div>
    {/loop}
</div>
```

You can nest loops and pass an output of the outer loop to an argument of the inner one.

```smarty
<div>
    {loop type="category" name="my_category_loop"}
        <h2>{$TITLE}</h2>
        {loop type="product" name="my_product_loop" category="{$ID}"}
            <div class="product-block">
                [...]
            </div>
        {/loop}
    {/loop}
</div>
```

The <strong>Loops</strong> sidebar menu lists all the loops with their arguments and outputs.

### Conditional loop

A conditional loop sets a different behaviour depending on whether a classic loop returns something.

A conditional loop is therefore linked to a classic loop using the ```rel``` attribute which must match a classic loop ```name``` attribute.

For example, you want to list the contents associated with a product. If there are none, you don't want an empty ```<ul></ul>``` but a message saying so.

```smarty
{ifloop rel="my_associated_content_loop"}
    Associated contents for this product :
    <ul>
        {loop type="associated_content" name="my_associated_content_loop" product="12"}
            <li>
                <a href="{$URL}">{$TITLE}</a>
            </li>
        {/loop}
    </ul>
{/ifloop}
{elseloop rel="my_associated_content_loop"}
    No associated content for this product
{/elseloop}
```

&nbsp;

### Page loop

A page loop can be used with any classic loop which has a ```page``` argument. It lists the pages needed to display all the results of that loop.

A page loop is therefore linked to a classic loop using the ```rel``` attribute which must match a classic loop ```name``` attribute.

By default, 10 pages are displayed. You can change this value with the ```limit``` argument.

The outputs are:

<div class="table-responsive">
    <table class="table table-striped table-bordered">
        <thead>
        <tr>
            <th>Variable</th>
            <th>Description</th>
        </tr>
        </thead>
        <tbody>
            <tr>
                <td>
                    $START
                </td>
                <td>
                    The first displayed page number
                </td>
            </tr>
            <tr>
                <td>
                    $PAGE
                </td>
                <td>
                    The page number of the current iteration. It goes from $START to $END.
                </td>
            </tr>
            <tr>
                <td>
                    $END
                </td>
                <td>
                    The last displayed page number
                </td>
            </tr>
            <tr>
                <td>
                    $CURRENT
                </td>
                <td>
                    The number of the page being displayed, equal to the ```page``` loop parameter
                </td>
            </tr>
            <tr>
                <td>
                    $LAST
                </td>
                <td>
                    Max page number. If a loop generates 761 pages, the value of $LAST is 761
                </td>
            </tr>
            <tr>
                <td>
                    $PREV
                </td>
                <td>
                    The previous page number, $CURRENT-1. It stays at 1 on the first page.
                </td>
            </tr>
            <tr>
                <td>
                    $NEXT
                </td>
                <td>
                    The next page number, $CURRENT+1. It stays at $LAST on the last page.
                </td>
            </tr>
        </tbody>
    </table>
</div>

```smarty
<div class="text-center">
    <ul class="pagination pagination-centered">
    {pageloop rel="customer_list" limit="20"}
        {if $PAGE == $CURRENT && $PAGE > 2}
            <li><a href="{url path="/admin/customers" page=$PREV}">&lsaquo;</a></li>
        {/if}

        {if $PAGE != $CURRENT}
            <li><a href="{url path="/admin/customers" page="{$PAGE}"}">{$PAGE}</a></li>

        {else}
            <li class="active"><a href="#">{$PAGE}</a></li>
        {/if}

        {if $PAGE == $END && $PAGE < $LAST}
            <li><a href="{url path="/admin/customers" page=$NEXT}">&rsaquo;</a></li>
        {/if}
    {/pageloop}
    </ul>
</div>
```

## Implement your loops

Thanks to namespaces, a loop can be anywhere in your module, but it is better to put all your loops in a `Loop` directory.

Create a class which extends `Thelia\Core\Template\Element\BaseLoop` and implements one of these interfaces:

- `Thelia\Core\Template\Element\ArraySearchLoopInterface` for an [Array loop](#array-loop)  
- `Thelia\Core\Template\Element\PropelSearchLoopInterface` for a [Propel loop](#propel-loop).  

You can also extend `BaseI18nLoop` instead of `BaseLoop`. It gives you the tools to handle translations.

The type of your loop is the class name in kebab-case. The `type` of `MyLoop.php` is `my-loop`, and `my_loop` is accepted too.  
In a template, you call it with `{loop type="my-loop" name="a_loop_name"}{/loop}`.

## Array loop

If the data of your loop does not come directly from a model, use an array loop. Three methods must be implemented:

- `getArgDefinitions` to describe what [arguments](#argument-types) are available for your loop
- `buildArray` to gather the data for the given arguments
- `parseResults` to assign the data to output variables for each iteration

```php
<?php
namespace MyModule\Loop;

use Thelia\Core\Template\Element\BaseLoop;
use Thelia\Core\Template\Element\LoopResult;
use Thelia\Core\Template\Element\LoopResultRow;
use Thelia\Core\Template\Element\ArraySearchLoopInterface;
use Thelia\Core\Template\Loop\Argument\ArgumentCollection;
use Thelia\Core\Template\Loop\Argument\Argument;

class MyLoop extends BaseLoop implements ArraySearchLoopInterface {

   protected $countable = true;
   protected $timestampable = false;
   protected $versionable = false;

    protected function getArgDefinitions(): ArgumentCollection
    {
        // Always return an ArgumentCollection
        return new ArgumentCollection(
            Argument::createIntTypeArgument('start', 0),
            Argument::createIntTypeArgument('stop', null, true)
        );
    }

    public function buildArray(): array
    {
        $items = [];

        // These magic methods get the loop arguments "start" and "stop"
        $start = $this->getStart();
        $stop = $this->getStop();

        // Get the data from where you want
        for ( $i = $start; $i <= $stop; $i++) {
           $items[] = [
               'number' => $i,
               'numberNext' => $i + 1
           ];
        }

        return $items;
    }

    public function parseResults(LoopResult $loopResult): LoopResult
    {
        // "getResultDataCollection" returns the items given by "buildArray"
        foreach ($loopResult->getResultDataCollection() as $item) {
            // Create a new result
            $loopResultRow = new LoopResultRow();

            // Assign the output variables, $CURRENT_NUMBER for example
            $loopResultRow->set("CURRENT_NUMBER", $item['number']);
            $loopResultRow->set("NEXT_NUMBER", $item['numberNext']);

            // Add the row to the loop result
            $loopResult->addRow($loopResultRow);
        }

        return $loopResult;
    }
}
```

## Propel loop

If the data of your loop comes directly from a model, use a Propel loop. Three methods must be implemented:

- `getArgDefinitions` to describe what [arguments](#argument-types) are available for your loop
- `buildModelCriteria` to build the Propel query to run
- `parseResults` to assign the data to output variables for each iteration

```php
<?php
namespace Thelia\Core\Template\Loop;

use Propel\Runtime\ActiveQuery\Criteria;
use Propel\Runtime\ActiveQuery\ModelCriteria;
use Thelia\Core\Template\Element\BaseLoop;
use Thelia\Core\Template\Element\LoopResult;
use Thelia\Core\Template\Element\LoopResultRow;
use Thelia\Core\Template\Element\PropelSearchLoopInterface;
use Thelia\Core\Template\Loop\Argument\Argument;
use Thelia\Core\Template\Loop\Argument\ArgumentCollection;
use Thelia\Model\Admin as AdminModel;
use Thelia\Model\AdminQuery;

class Admin extends BaseLoop implements PropelSearchLoopInterface
{
    protected function getArgDefinitions(): ArgumentCollection
    {
         // Always return an ArgumentCollection
        return new ArgumentCollection(
            Argument::createIntListTypeArgument('id'),
            Argument::createIntListTypeArgument('profile')
        );
    }

    public function buildModelCriteria(): ModelCriteria
    {
        $search = AdminQuery::create();

         // This magic method gets the loop argument "id"
        $id = $this->getId();
        if (null !== $id) {
            $search->filterById($id, Criteria::IN);
        }

        $profile = $this->getProfile();
        if (null !== $profile) {
            $search->filterByProfileId($profile, Criteria::IN);
        }

        $search->orderByFirstname(Criteria::ASC);

        // Don't execute the query, only return it
        return $search;
    }

    public function parseResults(LoopResult $loopResult): LoopResult
    {
        /** @var AdminModel $admin */
        foreach ($loopResult->getResultDataCollection() as $admin) {
             // Create a new result
            $loopResultRow = new LoopResultRow($admin);
            
             // Assign the output variables, $PROFILE for example
            $loopResultRow->set('ID', $admin->getId())
                ->set('PROFILE', $admin->getProfileId())
                ->set('FIRSTNAME', $admin->getFirstname())
                ->set('LASTNAME', $admin->getLastname())
                ->set('LOGIN', $admin->getLogin())
                ->set('LOCALE', $admin->getLocale())
                ->set('EMAIL', $admin->getEmail())
            ;
            $this->addOutputFields($loopResultRow, $admin);

             // Add the row to the loop result
            $loopResult->addRow($loopResultRow);
        }

        return $loopResult;
    }
}
```

## Argument types

The static methods of the `Argument` class specify which value an argument accepts.

| function                               | argument accepted                                        |
|:---------------------------------------|:---------------------------------------------------------|
| createAnyTypeArgument()                | Anything                                                 |
| createIntTypeArgument()                | Only an integer                                          |
| createFloatTypeArgument()              | Only a float                                             |
| createBooleanTypeArgument()            | Only a boolean                                           |
| createBooleanOrBothTypeArgument()      | A boolean or "*" for both                                |
| createIntListTypeArgument()            | A list of integers separated by a comma                  |
| createAnyListTypeArgument()            | A list of values separated by a comma                 |
| createAlphaNumStringTypeArgument()     | An alpha numeric string                                  |
| createAlphaNumStringListTypeArgument() | A list of alpha numeric strings separated by a comma     |
| createEnumListTypeArgument()           | A comma separated list of values taken from a given list |

## Options

The `BaseLoop` class declares three protected properties you can override in your loop.

```php
protected $countable = true;
protected $timestampable = false;
protected $versionable = false;
```

When a property is true, the loop adds the matching outputs.

```php
if($countable === true)
```

- `LOOP_COUNT`, the current iteration number, starting from 1
- `LOOP_TOTAL`, the number of results of the loop

```php
if($timestampable === true) //available if your table is timestampable
```

- `CREATE_DATE`, the date of creation
- `UPDATE_DATE`, the date of the last update

```php
if($versionable === true) //available if your table is versionable
```

- `VERSION`, `VERSION_DATE` and `VERSION_AUTHOR`

## Learn more

Loops remain available to Smarty templates maintained outside the core and to Twig templates through the `loop()` function, which the default e-mail and PDF themes use. For new development, prefer the modern data paths:

- [Front-Office Data Access](../../front-office/data-access.md) - fetch data with `resources()` / the `DataAccessService` in Flexy/Twig templates.
- [Back-Office Bundle structure](../../back-office/bundle-structure.md) - how the `default-twig` back-office bundle uses Repositories and presenters, not loops, to feed its DataTable lists.
- [Module Structure](../../modules/structure.md) - directory layout for a Thelia 3 module.
