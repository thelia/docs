---
title: Events
sidebar_position: 1
---

Thelia dispatches many events during its workflows, such as account creation and the order process. You can listen to any of these events to add or replace logic, and you can dispatch your own events for other modules to listen to.
The [Symfony documentation](https://symfony.com/doc/current/components/event_dispatcher.html) covers the Event Dispatcher component in detail.

To listen to an event, create an event subscriber: a class that implements `EventSubscriberInterface` and declares a `getSubscribedEvents` method to choose which events to listen to.
```php
<?php

namespace MyModule\EventListener;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Thelia\Core\Event\TheliaEvents;

class LogoutListener implements EventSubscriberInterface
{
    protected $requestStack;

    public function __construct(RequestStack $requestStack)
    {
        $this->requestStack = $requestStack;
    }


    public static function getSubscribedEvents(): array
    {
        // return the subscribed events, their methods and priorities
        return [
            TheliaEvents::CUSTOMER_LOGOUT => ['onCustomerLogout', 30]
        ];
    }

    public function onCustomerLogout()
    {
       // Do what you want at customer logout
    }
}
```

### Native events
Thelia native events are all listed in the `TheliaEvents` class.


### Propel events
Propel dispatches several events during a model's lifecycle:

| Constant name | Description                            |
|:--------------|:---------------------------------------|
| PRE_SAVE      | Before persisting the object           |
| POST_SAVE     | After persisting the object            |
| PRE_INSERT    | Before inserting to database           |
| POST_INSERT   | After inserting to database            |
| PRE_UPDATE    | Before updating the object in database |
| POST_UPDATE   | After updating the object in database  |
| PRE_DELETE    | Before deleting the object in database |
| POST_DELETE   | After deleting the object in database  |

Each constant lives on the class named after the model with an `Event` suffix.
For example, to listen for a product update, use `ProductEvent::POST_UPDATE`.

```php
<?php

namespace MyModule\EventListener;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Thelia\Model\Event\ProductEvent;

class ProductListener implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        // return the subscribed events, their methods and priorities
        return [
            ProductEvent::POST_UPDATE => ['postProductUpdate', 30]
        ];
    }

    public function postProductUpdate(ProductEvent $event)
    {
        $productModel = $event->getModel();
       // Do what you want with the product
    }
}
```

## Every event list

Each section gives the constants of a domain, their value and the class their listeners receive, then what those classes carry. A class is written with its constructor arguments, followed by the methods to read it, setters left out. Classes live in `Thelia\Core\Event`, as a rule in a sub-namespace of it, or in the `Event` namespace of their domain under `Thelia\Domain`. The table gives the full name of the others. "Plus `BrandEvent`" means that the methods of `BrandEvent` are there too. A class is described once, where it is first used, and the ones that serve everywhere are under [Shared event classes](#shared-event-classes).

Most events whose value starts with `action.` ask the core to do something, and its own listener does the work, as a rule at priority 128. A listener with a higher priority runs before the change, a listener with a lower one after it.

The classes marked as deprecated since 2.4 have a counterpart of the same name in `Thelia\Model\Event`, which Propel dispatches when the model is written. They remain the parents of other classes, and the core still passes some of them, such as `CustomerEvent`, so type your listener on the class of the table.

### Address

| Constant | Value | Event class | Details |
|---|---|---|---|
| `ADDRESS_CREATE` | `action.createAddress` | `AddressCreateOrUpdateEvent` | Creates an address. |
| `ADDRESS_UPDATE` | `action.updateAddress` | `AddressCreateOrUpdateEvent` | |
| `ADDRESS_DELETE` | `action.deleteAddress` | `Thelia\Model\Event\AddressEvent` | |
| `ADDRESS_DEFAULT` | `action.defaultAddress` | `Thelia\Model\Event\AddressEvent` | Sets an address as the default one. |

- `AddressCreateOrUpdateEvent($label, $title, $firstname, $lastname, $address1, $address2, $address3, $zipcode, $city, $country, $cellphone, $phone, $company, $isDefault, $state, $siret, $vatNumber)`: `getAddress1()`, `getAddress2()`, `getAddress3()`, `getCellphone()`, `getCity()`, `getCompany()`, `getSiret()`, `getVatNumber()`, `getCountry()`, `getState()`, `getFirstname()`, `getLabel()`, `getLastname()`, `getPhone()`, `getTitle()`, `getZipcode()`, `getIsDefault()`, `getCustomer()`, `getAddress()`

### Admin

| Constant | Value | Event class | Details |
|---|---|---|---|
| `ADMIN_LOGOUT` | `action.admin_logout` | `DefaultActionEvent` | Before the administrator is logged out. |
| `ADMIN_LOGIN` | `action.admin_login` | `DefaultActionEvent` | The administrator is logged in. |

### Administrator

| Constant | Value | Event class |
|---|---|---|
| `ADMINISTRATOR_CREATE` | `action.createAdministrator` | `AdministratorEvent` |
| `ADMINISTRATOR_UPDATE` | `action.updateAdministrator` | `AdministratorEvent` |
| `ADMINISTRATOR_DELETE` | `action.deleteAdministrator` | `AdministratorEvent` |
| `ADMINISTRATOR_UPDATEPASSWORD` | `action.generatePassword` | `AdministratorUpdatePasswordEvent` |
| `ADMINISTRATOR_CREATEPASSWORD` | `action.createPassword` | `AdministratorEvent` |
| `ADMINISTRATOR_UPDATE_SALE_UNITS` | `action.updateAdministratorSaleUnits` | `AdministratorSaleUnitsEvent` |

- `AdministratorEvent($administrator)`: `hasAdministrator()`, `getAdministrator()`, `getId()`, `getFirstname()`, `getLastname()`, `getLogin()`, `getPassword()`, `getProfile()`, `getLocale()`, `getEmail()`
- `AdministratorUpdatePasswordEvent($admin)`: `getPassword()`, `getAdmin()`
- `AdministratorSaleUnitsEvent($adminId, $saleUnitIds)`: `getAdminId()`, `getSaleUnitIds()`

### Area

| Constant | Value | Event class | Details |
|---|---|---|---|
| `AREA_CREATE` | `action.createArea` | `Thelia\Model\Event\AreaEvent` | |
| `AREA_UPDATE` | `action.updateArea` | `Thelia\Model\Event\AreaEvent` | |
| `AREA_DELETE` | `action.deleteArea` | `Thelia\Model\Event\AreaEvent` | |
| `AREA_REMOVE_COUNTRY` | `action.area.removeCountry` | `AreaRemoveCountryEvent` | |
| `AREA_POSTAGE_UPDATE` | `action.area.postageUpdate` | None | Not raised by the core or its themes. |
| `AREA_ADD_COUNTRY` | `action.area.addCountry` | `AreaAddCountryEvent` | |

- `AreaAddCountryEvent($area, $countryIds)`: `getCountryIds()`, `getModel()`
- `AreaRemoveCountryEvent($area, $countryIds, $stateId)`: `getStateId()`, plus `AreaAddCountryEvent`

### Attributes

| Constant | Value | Event class |
|---|---|---|
| `ATTRIBUTE_CREATE` | `action.createAttribute` | `AttributeCreateEvent` |
| `ATTRIBUTE_UPDATE` | `action.updateAttribute` | `AttributeUpdateEvent` |
| `ATTRIBUTE_DELETE` | `action.deleteAttribute` | `AttributeDeleteEvent` |
| `ATTRIBUTE_UPDATE_POSITION` | `action.updateAttributePosition` | `UpdatePositionEvent` |
| `ATTRIBUTE_REMOVE_FROM_ALL_TEMPLATES` | `action.removeAttributeFromAllTemplate` | `AttributeEvent` |
| `ATTRIBUTE_ADD_TO_ALL_TEMPLATES` | `action.addAttributeToAllTemplate` | `AttributeEvent` |

- `AttributeEvent($attribute)`: `hasAttribute()`, `getAttribute()`. Deprecated since 2.4
- `AttributeCreateEvent($attribute)`: `getLocale()`, `getTitle()`, `getAddToAllTemplates()`, plus `AttributeEvent`. The attribute joins every product template only after `setAddToAllTemplates(true)`
- `AttributeUpdateEvent($attributeId)`: `getAttributeId()`, `getDescription()`, `getChapo()`, `getPostscriptum()`, plus `AttributeCreateEvent`
- `AttributeDeleteEvent($attributeId)`: `getAttributeId()`, plus `AttributeEvent`

### Attributes values

| Constant | Value | Event class |
|---|---|---|
| `ATTRIBUTE_AV_CREATE` | `action.createAttributeAv` | `AttributeAvCreateEvent` |
| `ATTRIBUTE_AV_UPDATE` | `action.updateAttributeAv` | `AttributeAvUpdateEvent` |
| `ATTRIBUTE_AV_DELETE` | `action.deleteAttributeAv` | `AttributeAvDeleteEvent` |
| `ATTRIBUTE_AV_UPDATE_POSITION` | `action.updateAttributeAvPosition` | `UpdatePositionEvent` |

- `AttributeAvEvent($attributeAv)`: `hasAttributeAv()`, `getAttributeAv()`. Deprecated since 2.4
- `AttributeAvCreateEvent($attributeAv)`: `getLocale()`, `getTitle()`, `getAttributeId()`, plus `AttributeAvEvent`
- `AttributeAvUpdateEvent($attributeAv_id)`: `getAttributeAvId()`, `getDescription()`, `getChapo()`, `getPostscriptum()`, plus `AttributeAvCreateEvent`
- `AttributeAvDeleteEvent($attributeAv_id)`: `getAttributeAvId()`, plus `AttributeAvEvent`

### Brands

| Constant | Value | Event class |
|---|---|---|
| `BRAND_CREATE` | `action.createBrand` | `BrandCreateEvent` |
| `BRAND_UPDATE` | `action.updateBrand` | `BrandUpdateEvent` |
| `BRAND_DELETE` | `action.deleteBrand` | `BrandDeleteEvent` |
| `BRAND_UPDATE_POSITION` | `action.updateBrandPosition` | `UpdatePositionEvent` |
| `BRAND_TOGGLE_VISIBILITY` | `action.toggleBrandVisibility` | `BrandToggleVisibilityEvent` |
| `BRAND_UPDATE_SEO` | `action.updateBrandSeo` | `UpdateSeoEvent` |
| `VIEW_BRAND_ID_NOT_VISIBLE` | `action.viewBrandIdNotVisible` | `ViewCheckEvent` |

- `BrandEvent($brand)`: `getBrand()`, `hasBrand()`. Deprecated since 2.4
- `BrandCreateEvent($brand)`: `getLocale()`, `getTitle()`, `getVisible()`, plus `BrandEvent`
- `BrandUpdateEvent($brandId)`: `getChapo()`, `getBrandId()`, `getDescription()`, `getPostscriptum()`, `getLogoImageId()`, plus `BrandCreateEvent`
- `BrandDeleteEvent($brand_id)`: `getBrandId()`, plus `BrandEvent`
- `BrandToggleVisibilityEvent($brand)`: same as `BrandEvent`

### Cache

| Constant | Value | Event class | Details |
|---|---|---|---|
| `CACHE_CLEAR` | `thelia.cache.clear` | `CacheEvent` | Clears the cache. |

- `CacheEvent($dir, $onKernelTerminate, $invalidatePropelSchema)`: `getDir()`, `isOnKernelTerminate()`, `invalidatesPropelSchema()`

### Cart

| Constant | Value | Event class | Details |
|---|---|---|---|
| `CART_PERSIST` | `cart.persist` | `CartPersistEvent` | Persists a cart. |
| `CART_RESTORE_CURRENT` | `cart.restore.current` | `CartRestoreEvent` | Restores the current cart in the session, from the database or as a new cart. |
| `CART_CREATE_NEW` | `cart.create.new` | `CartCreateEvent` | Creates an empty cart in the session and attaches it to the current customer, if any. |
| `CART_DUPLICATE` | `cart.duplicate` | `CartDuplicationEvent` | An existing cart was duplicated, because the current customer is not the one of the cart. The old cart is already deleted from the database. |
| `CART_DUPLICATED` | `cart.duplicated` | `CartDuplicationEvent` | The cart was duplicated and the old one is not deleted yet. |
| `CART_ITEM_DUPLICATE` | `cart.item.duplicate` | `CartItemDuplicationItem` | A line of the cart was duplicated. |
| `CART_FOLLOW_SALE_UNIT` | `cart.follow.saleUnit` | `CartEvent` | The session hands out its cart, which follows the sale unit of the visitor. |
| `CART_SALE_UNIT_SWITCHED` | `cart.saleUnit.switched` | `CartSaleUnitSwitchedEvent` | The cart was checked against a new sale unit. |
| `CART_LINES_REPRICED` | `cart.lines.repriced` | `CartEvent` | The lines were priced again outside of a cart change. |
| `CART_LINES_REMOVED` | `cart.lines.removed` | `CartEvent` | Lines were taken out of a restored cart, because its visitor no longer sees their products. |
| `CART_ITEM_QUANTITY_ADJUSTED` | `cart.item.quantityAdjusted` | `CartItemQuantityAdjustedEvent` | A line no longer met the quantity rules, and was reduced or removed. |
| `AFTER_CARTADDITEM` | `cart.after.addItem` | `CartEvent` | A line was added to the cart. |
| `CART_FINDITEM` | `cart.findItem` | `CartEvent` | Looks for a line in the cart. |
| `AFTER_CARTUPDATEITEM` | `cart.updateItem` | `CartEvent` | A line of the cart was changed. |
| `CART_ADDITEM` | `action.addArticle` | `CartEvent` | Adds a product to the cart. |
| `CART_UPDATEITEM` | `action.updateArticle` | `CartEvent` | Changes a line of the cart. |
| `CART_DELETEITEM` | `action.deleteArticle` | `CartEvent` | |
| `CART_CLEAR` | `action.clear` | `CartEvent` | Empties the cart. Not raised by the core or its themes. |
| `CART_ITEM_CREATE_BEFORE` | `action.cart.item.create.before` | `CartItemEvent` | Before a line is inserted in the database. |
| `CART_ITEM_UPDATE_BEFORE` | `action.cart.item.update.before` | `CartItemEvent` | Before a line is updated in the database. |
| `CART_SET_DELIVERY_ADDRESS` | `action.cart.setDeliveryAddress` | `CartCheckoutEvent` | |
| `CART_SET_DELIVERY_ADDRESS_MANUAL` | `action.cart.setDeliveryAddressManual` | `CartCheckoutEvent` | |
| `CART_SET_DELIVERY_MODULE` | `action.cart.setDeliveryModule` | `CartCheckoutEvent` | |
| `CART_SET_POSTAGE` | `action.cart.setPostage` | `CartCheckoutEvent` | |
| `CART_SET_INVOICE_ADDRESS` | `action.cart.setInvoiceAddress` | `CartCheckoutEvent` | |
| `CART_SET_INVOICE_ADDRESS_MANUAL` | `action.cart.setInvoiceAddressManual` | `CartCheckoutEvent` | Not raised by the core or its themes. |
| `CART_SET_PAYMENT_MODULE` | `action.cart.setPaymentModule` | `CartCheckoutEvent` | |

- `CartPersistEvent($cart)`: `getCart()`, `hasCart()`
- `CartRestoreEvent()`: `getCart()`, `markLinesRemoved()`, `haveLinesBeenRemoved()`
- `CartCreateEvent()`: `getCart()`
- `CartEvent($cart)`: `getAppend()`, `clearCartItem()`, `getCartItem()`, `getCartItemId()`, `getNewness()`, `getProductId()`, `getProductSaleElementsId()`, `getQuantity()`, `getBundleComposition()`, `getBundleAvailability()`, `isOfferedByAPromotion()`, `getSubscriptionPlanId()`, `getCart()`
- `CartDuplicationEvent($duplicatedCart, $originalCart)`: `getDuplicatedCart()`, `getOriginalCart()`, plus `CartEvent`
- `CartItemDuplicationItem($newItem, $oldItem)`: `getNewItem()`, `getOldItem()`
- `CartSaleUnitSwitchedEvent($cart, $previousSaleUnitId, $saleUnitId, $changes)`: `getCart()`, `getPreviousSaleUnitId()`, `getSaleUnitId()`, `getChanges()`, `hasChanges()`, `getRemovedLines()`, `getReducedLines()`, `getRepricedLines()`, `getCouponCodesBeforeTheSwitch()`, `getRemovedCouponCodes()`, `hasRemovedCoupons()`, `toSummary()`
- `CartItemQuantityAdjustedEvent($cartItem, $decision)`: `getCartItem()`, `getDecision()`, `isRemoved()`, `getMessage()`
- `CartItemEvent($cartItem)`: `getCartItem()`
- `CartCheckoutEvent($cart)`: `getCart()`, `getPostage()`, `getDeliveryModuleId()`, `getDeliveryAddressId()`, `getInvoiceAddressId()`, `getPaymentModuleId()`, `getCustomerPaymentMethodId()`, `getExtendedData()`, `removeExtendedData()`, `getCartAddress()`

### Catalog price rules

| Constant | Value | Event class |
|---|---|---|
| `CATALOG_PRICE_RULE_CREATE` | `action.createCatalogPriceRule` | `CatalogPriceRuleCreateEvent` |
| `CATALOG_PRICE_RULE_UPDATE` | `action.updateCatalogPriceRule` | `CatalogPriceRuleUpdateEvent` |
| `CATALOG_PRICE_RULE_DELETE` | `action.deleteCatalogPriceRule` | `CatalogPriceRuleDeleteEvent` |
| `CATALOG_PRICE_RULE_TOGGLE_ACTIVITY` | `action.toggleCatalogPriceRuleActivity` | `CatalogPriceRuleToggleActivityEvent` |
| `CATALOG_PRICE_RULE_RECOMPUTE` | `action.recomputeCatalogPriceRule` | `CatalogPriceRuleRecomputeEvent` |

- `CatalogPriceRuleEvent($catalogPriceRule)`: `getCatalogPriceRule()`, `hasCatalogPriceRule()`
- `CatalogPriceRuleCreateEvent($catalogPriceRule)`: `getLocale()`, `getTitle()`, `getDescription()`, `isActive()`, `getPriority()`, `isStopProcessing()`, `getStartDate()`, `getEndDate()`, `getEffectType()`, `getPercentageValue()`, `getEffectValuesByCurrency()`, `getAudienceMode()`, `getCustomerIds()`, `getCustomerGroupIds()`, `isDisplayInitialPrice()`, `isIncludeSubcategories()`, `getCriteria()`, plus `CatalogPriceRuleEvent`
- `CatalogPriceRuleUpdateEvent($catalogPriceRuleId)`: `getCatalogPriceRuleId()`, plus `CatalogPriceRuleCreateEvent`
- `CatalogPriceRuleDeleteEvent($catalogPriceRuleId)`: `getCatalogPriceRuleId()`, plus `CatalogPriceRuleEvent`
- `CatalogPriceRuleToggleActivityEvent($catalogPriceRuleId, $active)`: `getCatalogPriceRuleId()`, `getWantedActiveState()`, plus `CatalogPriceRuleEvent`
- `CatalogPriceRuleRecomputeEvent($catalogPriceRuleId)`: `getCatalogPriceRuleId()`, plus `CatalogPriceRuleEvent`

### Categories

| Constant | Value | Event class |
|---|---|---|
| `CATEGORY_CREATE` | `action.createCategory` | `CategoryCreateEvent` |
| `CATEGORY_UPDATE` | `action.updateCategory` | `CategoryUpdateEvent` |
| `CATEGORY_DELETE` | `action.deleteCategory` | `CategoryDeleteEvent` |
| `CATEGORY_TOGGLE_VISIBILITY` | `action.toggleCategoryVisibility` | `CategoryToggleVisibilityEvent` |
| `CATEGORY_UPDATE_POSITION` | `action.updateCategoryPosition` | `UpdatePositionEvent` |
| `CATEGORY_ADD_CONTENT` | `action.categoryAddContent` | `CategoryAddContentEvent` |
| `CATEGORY_REMOVE_CONTENT` | `action.categoryRemoveContent` | `CategoryDeleteContentEvent` |
| `CATEGORY_UPDATE_SEO` | `action.updateCategorySeo` | `UpdateSeoEvent` |
| `VIEW_CATEGORY_ID_NOT_VISIBLE` | `action.viewCategoryIdNotVisible` | `ViewCheckEvent` |

- `CategoryEvent($category)`: `hasCategory()`, `getCategory()`. Deprecated since 2.4
- `CategoryCreateEvent($category)`: `getTitle()`, `getParent()`, `getLocale()`, `getVisible()`, plus `CategoryEvent`
- `CategoryUpdateEvent($category_id)`: `getCategoryId()`, `getChapo()`, `getDescription()`, `getPostscriptum()`, `getDefaultTemplateId()`, plus `CategoryCreateEvent`
- `CategoryDeleteEvent($categoryId)`: `getCategoryId()`, plus `CategoryEvent`
- `CategoryToggleVisibilityEvent($category)`: same as `CategoryEvent`
- `CategoryAddContentEvent($category, $content_id)`: `getContentId()`, plus `CategoryEvent`
- `CategoryDeleteContentEvent($category, $content_id)`: `getContentId()`, plus `CategoryEvent`

### Checkout steps

| Constant | Value | Event class |
|---|---|---|
| `CHECKOUT_STEP_UPDATE_POSITION` | `action.updateCheckoutStepPosition` | `CheckoutStepUpdatePositionEvent` |
| `CHECKOUT_STEP_TOGGLE_ACTIVE` | `action.toggleCheckoutStepActive` | `CheckoutStepToggleActiveEvent` |
| `CHECKOUT_STEP_SYNCHRONIZE` | `action.synchronizeCheckoutSteps` | `CheckoutStepSynchronizeEvent` |

- `CheckoutStepEvent($checkoutStep)`: `hasCheckoutStep()`, `getCheckoutStep()`
- `CheckoutStepUpdatePositionEvent($code, $position)`: `getCode()`, `getPosition()`, plus `CheckoutStepEvent`
- `CheckoutStepToggleActiveEvent($code, $active)`: `getCode()`, `isActive()`, plus `CheckoutStepEvent`
- `CheckoutStepSynchronizeEvent($checkoutStep)`: `getCreatedCodes()`, plus `CheckoutStepEvent`

### Clone

| Constant | Value | Event class |
|---|---|---|
| `PRODUCT_CLONE` | `action.cloneProduct` | `ProductCloneEvent` |
| `FILE_CLONE` | `action.cloneFile` | `ProductCloneEvent` |
| `PSE_CLONE` | `action.clonePSE` | `ProductCloneEvent` |

- `ProductCloneEvent($ref, $lang, $originalProduct)`: `getRef()`, `getLang()`, `getOriginalProduct()`, `getClonedProduct()`, `getTypes()`, `addClonedDocumentId()`, `getClonedDocumentId()`, `addClonedImageId()`, `getClonedImageId()`, `addClonedVideoId()`, `getClonedVideoId()`

### Companies

| Constant | Value | Event class |
|---|---|---|
| `COMPANY_CREATE` | `action.company.create` | `CompanyEvent` |
| `COMPANY_UPDATE` | `action.company.update` | `CompanyEvent` |
| `COMPANY_SUSPEND` | `action.company.suspend` | `CompanyEvent` |
| `COMPANY_REACTIVATE` | `action.company.reactivate` | `CompanyEvent` |
| `COMPANY_DELETE` | `action.company.delete` | `CompanyEvent` |
| `COMPANY_CUSTOMER_ATTACH` | `action.company.customer.attach` | `CompanyCustomerEvent` |
| `COMPANY_CUSTOMER_DETACH` | `action.company.customer.detach` | `CompanyCustomerDetachedEvent` |
| `COMPANY_CUSTOMER_CHANGE_ROLE` | `action.company.customer.changeRole` | `CompanyCustomerRoleChangedEvent` |
| `COMPANY_CUSTOMER_CHANGE_LIMITS` | `action.company.customer.changeLimits` | `CompanyCustomerEvent` |

- `CompanyEvent($company)`: `getCompany()`
- `CompanyCustomerEvent($buyer)`: `getBuyer()`
- `CompanyCustomerDetachedEvent($companyId, $customerId, $roleCode, $transferredAddressIds, $transferredToCustomerId)`: `getCompanyId()`, `getCustomerId()`, `getRoleCode()`, `getTransferredAddressIds()`, `getTransferredToCustomerId()`
- `CompanyCustomerRoleChangedEvent($buyer, $previousRoleCode, $roleCode)`: `getBuyer()`, `getPreviousRoleCode()`, `getRoleCode()`

### Configuration

| Constant | Value | Event class |
|---|---|---|
| `CONFIG_CREATE` | `action.createConfig` | `ConfigCreateEvent` |
| `CONFIG_SETVALUE` | `action.setConfigValue` | `ConfigUpdateEvent` |
| `CONFIG_UPDATE` | `action.updateConfig` | `ConfigUpdateEvent` |
| `CONFIG_DELETE` | `action.deleteConfig` | `ConfigDeleteEvent` |

- `ConfigEvent($config)`: `hasConfig()`, `getConfig()`. Deprecated since 2.4
- `ConfigCreateEvent($config)`: `getEventName()`, `getValue()`, `getLocale()`, `getTitle()`, `getHidden()`, `getSecured()`, plus `ConfigEvent`
- `ConfigUpdateEvent($configId)`: `getConfigId()`, `getDescription()`, `getChapo()`, `getPostscriptum()`, plus `ConfigCreateEvent`
- `ConfigDeleteEvent($config_id)`: `getConfigId()`, plus `ConfigEvent`

### Consents

| Constant | Value | Event class |
|---|---|---|
| `CONSENT_CREATE` | `action.createConsent` | `ConsentCreateEvent` |
| `CONSENT_UPDATE` | `action.updateConsent` | `ConsentUpdateEvent` |
| `CONSENT_DELETE` | `action.deleteConsent` | `ConsentDeleteEvent` |
| `CONSENT_UPDATE_POSITION` | `action.updateConsentPosition` | `UpdatePositionEvent` |
| `CONSENT_TOGGLE_ACTIVE` | `action.toggleConsentActive` | `ConsentToggleActiveEvent` |

- `ConsentEvent($consent)`: `hasConsent()`, `getConsent()`
- `ConsentCreateEvent($consent)`: `getLocale()`, `getCode()`, `getTitle()`, `getDescription()`, `getContentId()`, `getMandatory()`, `getActive()`, plus `ConsentEvent`
- `ConsentUpdateEvent($consentId)`: `getConsentId()`, plus `ConsentCreateEvent`
- `ConsentDeleteEvent($consentId)`: `getConsentId()`, plus `ConsentEvent`
- `ConsentToggleActiveEvent($consentId)`: `getConsentId()`, plus `ConsentEvent`

### Contact

| Constant | Value | Event class | Details |
|---|---|---|---|
| `CONTACT_SUBMIT` | `thelia.contact.submit` | `ContactEvent` | The contact form is submitted. Since 2.4. |

- `ContactEvent($form)`: `getSubject()`, `getMessage()`, `getEmail()`, `getName()`

### Content

| Constant | Value | Event class |
|---|---|---|
| `CONTENT_CREATE` | `action.createContent` | `ContentCreateEvent` |
| `CONTENT_UPDATE` | `action.updateContent` | `ContentUpdateEvent` |
| `CONTENT_DELETE` | `action.deleteContent` | `ContentDeleteEvent` |
| `CONTENT_TOGGLE_VISIBILITY` | `action.toggleContentVisibility` | `ContentToggleVisibilityEvent` |
| `CONTENT_UPDATE_POSITION` | `action.updateContentPosition` | `UpdatePositionEvent` |
| `CONTENT_UPDATE_SEO` | `action.updateContentSeo` | `UpdateSeoEvent` |
| `CONTENT_ADD_FOLDER` | `action.contentAddFolder` | `ContentAddFolderEvent` |
| `CONTENT_REMOVE_FOLDER` | `action.contentRemoveFolder` | `ContentRemoveFolderEvent` |
| `CONTENT_UPDATE_PUBLICATION` | `action.updateContentPublication` | `ContentUpdatePublicationEvent` |
| `VIEW_CONTENT_ID_NOT_VISIBLE` | `action.viewContentIdNotVisible` | `ViewCheckEvent` |

- `ContentEvent($content)`: `getContent()`, `hasContent()`. Deprecated since 2.4
- `ContentCreateEvent($content)`: `getLocale()`, `getDefaultFolder()`, `getVisible()`, `getTitle()`, plus `ContentEvent`
- `ContentUpdateEvent($content_id)`: `getChapo()`, `getContentId()`, `getDescription()`, `getPostscriptum()`, plus `ContentCreateEvent`
- `ContentDeleteEvent($content_id)`: `getContentId()`, `getDefaultFolderId()`, plus `ContentEvent`
- `ContentToggleVisibilityEvent($content)`: same as `ContentEvent`
- `ContentAddFolderEvent($content, $folderId)`: `getFolderId()`, plus `ContentEvent`
- `ContentRemoveFolderEvent($content, $folderId)`: same as `ContentAddFolderEvent`
- `ContentUpdatePublicationEvent($content, $request)`: `getStatus()`, plus `ContentEvent`

### Core

| Constant | Value | Event class | Details |
|---|---|---|---|
| `BOOT` | `thelia.boot` | Symfony `Event` | The kernel has booted. Not raised before the shop is installed. |
| `VIEW_CHECK` | `thelia.view_check` | `ViewCheckEvent` | The view of the page is checked. |

### Country

| Constant | Value | Event class |
|---|---|---|
| `COUNTRY_CREATE` | `action.state.create` | `CountryCreateEvent` |
| `COUNTRY_UPDATE` | `action.state.update` | `CountryUpdateEvent` |
| `COUNTRY_DELETE` | `action.state.delete` | `CountryDeleteEvent` |
| `COUNTRY_TOGGLE_DEFAULT` | `action.toggleCountryDefault` | `CountryToggleDefaultEvent` |
| `COUNTRY_TOGGLE_VISIBILITY` | `action.state.toggleVisibility` | `CountryToggleVisibilityEvent` |

- `CountryEvent($country)`: `getCountry()`, `hasCountry()`. Deprecated since 2.4
- `CountryCreateEvent($country)`: `getIsoAlpha2()`, `getIsoAlpha3()`, `getIsocode()`, `getLocale()`, `getTitle()`, `getArea()`, `isVisible()`, `isHasStates()`, plus `CountryEvent`
- `CountryUpdateEvent($country_id)`: `getChapo()`, `getDescription()`, `getPostscriptum()`, `getCountryId()`, `isNeedZipCode()`, `getZipCodeFormat()`, plus `CountryCreateEvent`
- `CountryDeleteEvent($country_id)`: `getCountryId()`, plus `CountryEvent`
- `CountryToggleDefaultEvent($country_id)`: `getCountryId()`, plus `CountryEvent`
- `CountryToggleVisibilityEvent($country)`: same as `CountryEvent`

### Coupon

| Constant | Value | Event class | Details |
|---|---|---|---|
| `COUPON_CREATE` | `action.create_coupon` | `CouponCreateOrUpdateEvent` | Creates a coupon. |
| `COUPON_UPDATE` | `action.update_coupon` | `CouponCreateOrUpdateEvent` | Changes a coupon. |
| `COUPON_DELETE` | `action.delete_coupon` | `CouponDeleteEvent` | Deletes a coupon. |
| `COUPON_CONSUME` | `action.consume_coupon` | `CouponConsumeEvent` | A coupon code is entered. |
| `COUPON_CLEAR_ALL` | `action.clear_all_coupon` | `DefaultActionEvent` | Drops the coupons of the current session. |
| `COUPON_CONDITION_UPDATE` | `action.update_coupon_condition` | `CouponCreateOrUpdateEvent` | Changes the conditions of a coupon. |

- `CouponCreateOrUpdateEvent($code, $serviceId, $title, $effects, $shortDescription, $description, $isEnabled, $expirationDate, $isAvailableOnSpecialOffers, $isCumulative, $isRemovingPostage, $maxUsage, $locale, $freeShippingForCountries, $freeShippingForMethods, $perCustomerUsageCount, $startDate)`: `getPerCustomerUsageCount()`, `getFreeShippingForCountries()`, `getFreeShippingForMethods()`, `getTriggerMode()`, `getPriority()`, `hasPriority()`, `isStopProcessing()`, `hasStopProcessing()`, `getSaleUnitId()`, `hasSaleUnitId()`, `getExcludedCouponIds()`, `getCode()`, `getTitle()`, `getShortDescription()`, `getDescription()`, `isCumulative()`, `isRemovingPostage()`, `getAmount()`, `getStartDate()`, `getExpirationDate()`, `isAvailableOnSpecialOffers()`, `isEnabled()`, `getMaxUsage()`, `getServiceId()`, `getLocale()`, `getEffects()`, `getIsAvailableOnSpecialOffers()`, `getIsCumulative()`, `getIsEnabled()`, `getIsRemovingPostage()`, `getCouponModel()`, `getConditions()`
- `CouponDeleteEvent($coupon)`: `getCoupon()`
- `CouponConsumeEvent($code, $discount, $isValid, $freeShipping)`: `getFreeShipping()`, `getCode()`, `getDiscount()`, `getIsValid()`

### Credit accounts and settlements

| Constant | Value | Event class |
|---|---|---|
| `CREDIT_ACCOUNT_BLOCK` | `action.credit.account.block` | `CreditAccountEvent` |
| `CREDIT_ACCOUNT_UNBLOCK` | `action.credit.account.unblock` | `CreditAccountEvent` |
| `CREDIT_ACCOUNT_OVERRIDE_GRANT` | `action.credit.account.overrideGrant` | `CreditAccountEvent` |
| `CREDIT_ACCOUNT_OVERRIDE_REVOKE` | `action.credit.account.overrideRevoke` | `CreditAccountEvent` |
| `CREDIT_SETTLEMENT_RECORD` | `action.credit.settlement.record` | `SettlementEvent` |
| `CREDIT_SETTLEMENT_CANCEL` | `action.credit.settlement.cancel` | `SettlementEvent` |

- `CreditAccountEvent($customer, $admin, $overrideUntil)`: `getCustomer()`, `getAdmin()`, `getOverrideUntil()`
- `SettlementEvent($settlement)`: `getSettlement()`

### Currencies

| Constant | Value | Event class |
|---|---|---|
| `CURRENCY_CREATE` | `action.createCurrency` | `CurrencyCreateEvent` |
| `CURRENCY_UPDATE` | `action.updateCurrency` | `CurrencyUpdateEvent` |
| `CURRENCY_DELETE` | `action.deleteCurrency` | `CurrencyDeleteEvent` |
| `CURRENCY_SET_DEFAULT` | `action.setDefaultCurrency` | `CurrencyUpdateEvent` |
| `CURRENCY_SET_VISIBLE` | `action.setVisibleCurrency` | `CurrencyUpdateEvent` |
| `CURRENCY_UPDATE_RATES` | `action.updateCurrencyRates` | `CurrencyUpdateRateEvent` |
| `CURRENCY_UPDATE_POSITION` | `action.updateCurrencyPosition` | `UpdatePositionEvent` |
| `CHANGE_DEFAULT_CURRENCY` | `action.changeDefaultCurrency` | `CurrencyChangeEvent` |

- `CurrencyEvent($currency)`: `hasCurrency()`, `getCurrency()`, `getCurrencyId()`. Deprecated since 2.4
- `CurrencyCreateEvent($currency)`: `getCurrencyName()`, `getLocale()`, `getSymbol()`, `getFormat()`, `getCode()`, `getIsocodeNumeric()`, `getRate()`, plus `CurrencyEvent`
- `CurrencyUpdateEvent($currencyId)`: `getIsDefault()`, `getVisible()`, plus `CurrencyCreateEvent`
- `CurrencyDeleteEvent($currencyId)`: same as `CurrencyEvent`
- `CurrencyUpdateRateEvent()`: `addUndefinedRate()`, `hasUndefinedRates()`, `getUndefinedRates()`
- `CurrencyChangeEvent($currency, $request)`: `getRequest()`, plus `CurrencyEvent`

### Customer

| Constant | Value | Event class | Details |
|---|---|---|---|
| `CUSTOMER_LOGOUT` | `action.customer_logout` | `DefaultActionEvent` | Before the customer is logged out. |
| `CUSTOMER_LOGIN` | `action.customer_login` | `CustomerLoginEvent` | The customer is logged in. |
| `CUSTOMER_CREATEACCOUNT` | `action.createCustomer` | `CustomerCreateOrUpdateEvent` | Creates a customer account. |
| `CREATE_CUSTOMER_MINIMAL` | `action.create.customer.minimal` | `CustomerCreateOrUpdateMinimalEvent` | Creates an account with the shortest form. |
| `CUSTOMER_GUEST_CREATE` | `action.create.customer.guest` | `CustomerGuestCreateEvent` | Creates the account without a password that carries a guest order. |
| `CUSTOMER_GROUP_CHANGED` | `action.customer.groupChanged` | `CustomerGroupChangedEvent` | A customer was moved to another group. |
| `CUSTOMER_UPDATEACCOUNT` | `action.updateCustomer` | `CustomerCreateOrUpdateEvent` | Updates a customer account. |
| `CUSTOMER_UPDATEPROFILE` | `action.updateProfileCustomer` | `CustomerCreateOrUpdateEvent` | Updates the profile of a customer. |
| `CUSTOMER_DELETEACCOUNT` | `action.deleteCustomer` | `CustomerEvent` | Deletes a customer. |
| `CUSTOMER_ANONYMIZE` | `action.anonymizeCustomer` | `CustomerAnonymizeEvent` | Erases the identifying data of a customer and keeps the orders. |
| `CUSTOMER_PERSONAL_DATA_EXPORT` | `action.exportCustomerPersonalData` | `CustomerPersonalDataExportEvent` | Collects what the shop knows about a customer. |
| `CUSTOMER_PAYMENT_METHOD_CREATE` | `action.customer.paymentMethod.create` | `CustomerPaymentMethodEvent` | A stored payment method was recorded. |
| `CUSTOMER_PAYMENT_METHOD_DELETE` | `action.customer.paymentMethod.delete` | `CustomerPaymentMethodEvent` | A stored payment method was dropped. |
| `LOST_PASSWORD` | `action.lostPassword` | `LostPasswordEvent` | A customer asks for a link to choose a new password. |
| `CUSTOMER_RESET_PASSWORD` | `action.customer.resetPassword` | `CustomerResetPasswordEvent` | A customer comes back with a reset link and a new password. |
| `SEND_ACCOUNT_CONFIRMATION_EMAIL` | `action.customer.sendAccountConfirmationEmail` | `CustomerEvent` | Sends the e-mail that confirms the creation of the account. |
| `VAT_NUMBER_VERIFIED` | `action.vatNumberVerified` | `VatNumberVerifiedEvent` | An authority answered about the VAT number of an address. |

- `CustomerEvent($customer)`: `getCustomer()`, `hasCustomer()`. Deprecated since 2.4
- `CustomerLoginEvent($customer)`: same as `CustomerEvent`
- `CustomerCreateOrUpdateEvent($title, $firstname, $lastname, $address1, $address2, $address3, $phone, $cellphone, $zipcode, $city, $country, $email, $password, $langId, $reseller, $sponsor, $discount, $company, $ref, $state, $siret, $vatNumber, $customerGroupId)`: `getCustomerGroupId()`, `getCompany()`, `getSiret()`, `getVatNumber()`, `getAddress1()`, `getAddress2()`, `getAddress3()`, `getCountry()`, `getState()`, `getEmail()`, `getFirstname()`, `getLangId()`, `getLastname()`, `getPassword()`, `getPhone()`, `getCellphone()`, `getTitle()`, `getZipcode()`, `getCity()`, `getDiscount()`, `getReseller()`, `getSponsor()`, `getRef()`, `getEmailUpdateAllowed()`, `getNotifyCustomerOfAccountCreation()`, `getNotifyCustomerOfAccountModification()`, plus `CustomerEvent`
- `CustomerCreateOrUpdateMinimalEvent($customer)`: `getCustomer()`, `getFirstname()`, `getLastname()`, `getEmail()`, `getPassword()`, `getTitle()`, `getLangId()`, `getSponsor()`, `getRef()`, `getDiscount()`, `isForceEmailUpdate()`, `isEnabled()`, `joinGroup()`, `getCustomerGroupId()`, `isReseller()`
- `CustomerGuestCreateEvent($customer)`: `getCustomer()`, `getFirstname()`, `getLastname()`, `getEmail()`, `getTitle()`, `getLangId()`
- `CustomerGroupChangedEvent($customer, $previousCustomerGroupId, $customerGroupId)`: `getCustomer()`, `getPreviousCustomerGroupId()`, `getCustomerGroupId()`
- `CustomerAnonymizeEvent($customer)`: `getCustomer()`
- `CustomerPersonalDataExportEvent($customer)`: `getCustomer()`, `getPersonalData()`, `addSection()`
- `CustomerPaymentMethodEvent($paymentMethod)`: `getPaymentMethod()`
- `LostPasswordEvent($email)`: `getEmail()`
- `CustomerResetPasswordEvent($token, $password)`: `getToken()`, `getPassword()`, `getCustomer()`
- `VatNumberVerifiedEvent($address, $result)`: `getVerifiedVatNumber()`, `getVerifiedCountryId()`, `getAddress()`, `getResult()`

### Customer title

| Constant | Value | Event class |
|---|---|---|
| `CUSTOMER_TITLE_CREATE` | `action.title.create` | `CustomerTitleEvent` |
| `CUSTOMER_TITLE_UPDATE` | `action.title.update` | `CustomerTitleEvent` |
| `CUSTOMER_TITLE_DELETE` | `action.title.delete` | `CustomerTitleEvent` |

- `CustomerTitleEvent()`: `getCustomerTitle()`, `isDefault()`, `getLocale()`, `getLong()`, `getShort()`

### Delivery

| Constant | Value | Event class |
|---|---|---|
| `MODULE_DELIVERY_GET_POSTAGE` | `thelia.module.delivery.postage` | `DeliveryPostageEvent` |
| `MODULE_DELIVERY_GET_PICKUP_LOCATIONS` | `thelia.module.delivery.pickupLocations` | `PickupLocationEvent` |
| `MODULE_DELIVERY_GET_OPTIONS` | `thelia.module.delivery.options` | `Thelia\Api\Bridge\Propel\Event\DeliveryModuleOptionEvent` |

`MODULE_DELIVERY_GET_POSTAGE` is raised as is for every delivery module, then once more with the code of the module added in lower case. `TheliaEvents::getModuleEvent($eventName, $moduleCode)` gives the name to listen to for one module.

- `DeliveryPostageEvent($module, $cart, $address, $country, $state)`: `getCart()`, `getAddress()`, `getDeliveryDate()`, `getModule()`, `getPostage()`, `isValidModule()`, `hasAdditionalData()`, `getAdditionalData()`, `addAdditionalData()`, `getCountry()`, `getState()`, `getDeliveryMode()`
- `PickupLocationEvent($addressModel, $radius, $maxRelays, $address, $city, $zipCode, $orderWeight, $state, $country, $moduleIds)`: `getAddress()`, `getCity()`, `getZipCode()`, `getState()`, `getCountry()`, `getRadius()`, `getModuleIds()`, `getLocations()`, `appendLocation()`, `getOrderWeight()`, `getMaxRelays()`
- `DeliveryModuleOptionEvent($module, $address, $cart, $country, $state)`: `getDeliveryModuleOptions()`, `appendDeliveryModuleOptions()`, `getModule()`, `getCart()`, `getAddress()`, `getCountry()`, `getState()`

### Document

| Constant | Value | Event class | Details |
|---|---|---|---|
| `DOCUMENT_PROCESS` | `action.processDocument` | `DocumentEvent` | Processes a document. |
| `DOCUMENT_CLEAR_CACHE` | `action.clearDocumentCache` | `ImageEvent` | Clears the document cache. |
| `DOCUMENT_SAVE` | `action.saveDocument` | `FileCreateOrUpdateEvent` | Saves the given documents. |
| `DOCUMENT_UPDATE` | `action.updateDocument` | `FileCreateOrUpdateEvent` | Updates the given documents. |
| `DOCUMENT_UPDATE_POSITION` | `action.updateDocumentPosition` | `UpdateFilePositionEvent` | |
| `DOCUMENT_TOGGLE_VISIBILITY` | `action.toggleDocumentVisibility` | `FileToggleVisibilityEvent` | |
| `DOCUMENT_DELETE` | `action.deleteDocument` | `FileDeleteEvent` | Deletes the given document. |

- `DocumentEvent()`: `getDocumentPath()`, `getDocumentUrl()`, plus `CachedFileEvent`

### Export

| Constant | Value | Event class |
|---|---|---|
| `EXPORT_CHANGE_POSITION` | `export.change.position` | `UpdatePositionEvent` |
| `EXPORT_CATEGORY_CHANGE_POSITION` | `export.category.change.position` | `UpdatePositionEvent` |
| `EXPORT_BEGIN` | `export.begin` | `ExportEvent` |
| `EXPORT_FINISHED` | `export.finished` | `ExportEvent` |
| `EXPORT_SUCCESS` | `export.success` | `ExportEvent` |

- `ExportEvent($export, $serializer, $archiver)`: `getExport()`, `getSerializer()`, `getArchiver()`, `getFilePath()`

### Features

| Constant | Value | Event class |
|---|---|---|
| `FEATURE_CREATE` | `action.createFeature` | `FeatureCreateEvent` |
| `FEATURE_UPDATE` | `action.updateFeature` | `FeatureUpdateEvent` |
| `FEATURE_DELETE` | `action.deleteFeature` | `FeatureDeleteEvent` |
| `FEATURE_UPDATE_POSITION` | `action.updateFeaturePosition` | `UpdatePositionEvent` |
| `FEATURE_REMOVE_FROM_ALL_TEMPLATES` | `action.removeFeatureFromAllTemplate` | `FeatureEvent` |
| `FEATURE_ADD_TO_ALL_TEMPLATES` | `action.addFeatureToAllTemplate` | `FeatureEvent` |

- `FeatureEvent($feature)`: `hasFeature()`, `getFeature()`. Deprecated since 2.4
- `FeatureCreateEvent($feature)`: `getLocale()`, `getTitle()`, `getAddToAllTemplates()`, plus `FeatureEvent`. The feature joins every product template only after `setAddToAllTemplates(true)`
- `FeatureUpdateEvent($feature_id)`: `getFeatureId()`, `getDescription()`, `getChapo()`, `getPostscriptum()`, plus `FeatureCreateEvent`
- `FeatureDeleteEvent($feature_id)`: `getFeatureId()`, plus `FeatureEvent`

### Features values

| Constant | Value | Event class |
|---|---|---|
| `FEATURE_AV_CREATE` | `action.createFeatureAv` | `FeatureAvCreateEvent` |
| `FEATURE_AV_UPDATE` | `action.updateFeatureAv` | `FeatureAvUpdateEvent` |
| `FEATURE_AV_DELETE` | `action.deleteFeatureAv` | `FeatureAvDeleteEvent` |
| `FEATURE_AV_UPDATE_POSITION` | `action.updateFeatureAvPosition` | `UpdatePositionEvent` |

- `FeatureAvEvent($featureAv)`: `hasFeatureAv()`, `getFeatureAv()`. Deprecated since 2.4
- `FeatureAvCreateEvent($featureAv)`: `getLocale()`, `getTitle()`, `getFeatureId()`, plus `FeatureAvEvent`
- `FeatureAvUpdateEvent($featureAv_id)`: `getFeatureAvId()`, `getDescription()`, `getChapo()`, `getPostscriptum()`, plus `FeatureAvCreateEvent`
- `FeatureAvDeleteEvent($featureAv_id)`: `getFeatureAvId()`, plus `FeatureAvEvent`

### Folder

| Constant | Value | Event class |
|---|---|---|
| `FOLDER_CREATE` | `action.createFolder` | `FolderCreateEvent` |
| `FOLDER_UPDATE` | `action.updateFolder` | `FolderUpdateEvent` |
| `FOLDER_DELETE` | `action.deleteFolder` | `FolderDeleteEvent` |
| `FOLDER_TOGGLE_VISIBILITY` | `action.toggleFolderVisibility` | `FolderToggleVisibilityEvent` |
| `FOLDER_UPDATE_POSITION` | `action.updateFolderPosition` | `UpdatePositionEvent` |
| `FOLDER_UPDATE_SEO` | `action.updateFolderSeo` | `UpdateSeoEvent` |
| `FOLDER_UPDATE_PUBLICATION` | `action.updateFolderPublication` | `FolderUpdatePublicationEvent` |
| `VIEW_FOLDER_ID_NOT_VISIBLE` | `action.viewFolderIdNotVisible` | `ViewCheckEvent` |

- `FolderEvent($folder)`: `getFolder()`, `hasFolder()`. Deprecated since 2.4
- `FolderCreateEvent($folder)`: `getLocale()`, `getParent()`, `getTitle()`, `getVisible()`, plus `FolderEvent`
- `FolderUpdateEvent($folder_id)`: `getChapo()`, `getDescription()`, `getFolderId()`, `getPostscriptum()`, plus `FolderCreateEvent`
- `FolderDeleteEvent($folder_id)`: `getFolderId()`, plus `FolderEvent`
- `FolderToggleVisibilityEvent($folder)`: same as `FolderEvent`
- `FolderUpdatePublicationEvent($folder, $request)`: `getStatus()`, plus `FolderEvent`

### Form

| Constant | Value | Event class |
|---|---|---|
| `FORM_BEFORE_BUILD` | `thelia.form.before_build` | `TheliaFormEvent` |
| `FORM_AFTER_BUILD` | `thelia.form.after_build` | `TheliaFormEvent` |

The name of the form is added to the constant, so listen to `TheliaEvents::FORM_AFTER_BUILD.'.'.$name`, where `$name` is what `getName()` returns for the form.

- `TheliaFormEvent($form)`: `getForm()`, `getName()`

### Gift wrappings

| Constant | Value | Event class |
|---|---|---|
| `GIFT_WRAPPING_CREATE` | `action.createGiftWrapping` | `GiftWrappingCreateEvent` |
| `GIFT_WRAPPING_UPDATE` | `action.updateGiftWrapping` | `GiftWrappingUpdateEvent` |
| `GIFT_WRAPPING_DELETE` | `action.deleteGiftWrapping` | `GiftWrappingDeleteEvent` |
| `GIFT_WRAPPING_UPDATE_POSITION` | `action.updateGiftWrappingPosition` | `UpdatePositionEvent` |
| `GIFT_WRAPPING_TOGGLE_ACTIVE` | `action.toggleGiftWrappingActive` | `GiftWrappingToggleActiveEvent` |

- `GiftWrappingEvent($giftWrapping)`: `hasGiftWrapping()`, `getGiftWrapping()`
- `GiftWrappingCreateEvent($giftWrapping)`: `getLocale()`, `getCode()`, `getTitle()`, `getDescription()`, `getPrice()`, `getTaxRuleId()`, `getActive()`, plus `GiftWrappingEvent`
- `GiftWrappingUpdateEvent($giftWrappingId)`: `getGiftWrappingId()`, plus `GiftWrappingCreateEvent`
- `GiftWrappingDeleteEvent($giftWrappingId)`: `getGiftWrappingId()`, plus `GiftWrappingEvent`
- `GiftWrappingToggleActiveEvent($giftWrappingId)`: `getGiftWrappingId()`, plus `GiftWrappingEvent`

### Hook

| Constant | Value | Event class |
|---|---|---|
| `HOOK_CREATE` | `thelia.hook.action.create` | `HookCreateEvent` |
| `HOOK_UPDATE` | `thelia.hook.action.update` | `HookUpdateEvent` |
| `HOOK_DELETE` | `thelia.hook.action.delete` | `HookDeleteEvent` |
| `HOOK_TOGGLE_NATIVE` | `thelia.hook.action.toggleNative` | `HookToggleNativeEvent` |
| `HOOK_TOGGLE_ACTIVATION` | `thelia.hook.action.toggleActivation` | `HookToggleActivationEvent` |
| `HOOK_CREATE_ALL` | `thelia.hook.action.createAll` | `HookCreateAllEvent` |
| `HOOK_DEACTIVATION` | `thelia.hook.action.deactivation` | `HookDeactivationEvent` |
| `MODULE_HOOK_CREATE` | `thelia.moduleHook.action.create` | `ModuleHookCreateEvent` |
| `MODULE_HOOK_UPDATE` | `thelia.moduleHook.action.update` | `ModuleHookUpdateEvent` |
| `MODULE_HOOK_DELETE` | `thelia.moduleHook.action.delete` | `ModuleHookDeleteEvent` |
| `MODULE_HOOK_UPDATE_POSITION` | `thelia.moduleHook.action.updatePosition` | `UpdatePositionEvent` |
| `MODULE_HOOK_TOGGLE_ACTIVATION` | `thelia.moduleHook.action.toggleActivation` | `ModuleHookToggleActivationEvent` |

`HookRenderEvent` and `HookRenderBlockEvent` are what a module hook receives when a template renders a hook. See [Hooks](../back-office/hooks.md).

- `HookEvent($hook)`: `hasHook()`, `getHook()`
- `HookCreateEvent($hook)`: `getLocale()`, `getNative()`, `getTitle()`, `getType()`, `getActive()`, `getCode()`, plus `HookEvent`
- `HookUpdateEvent($hook_id)`: `getHookId()`, `getBlock()`, `getByModule()`, `getChapo()`, `getDescription()`, plus `HookCreateEvent`
- `HookDeleteEvent($hook_id)`: `getHookId()`, plus `HookEvent`
- `HookToggleNativeEvent($hook_id)`: `getHookId()`, plus `HookEvent`
- `HookToggleActivationEvent($hook_id)`: `getHookId()`, plus `HookEvent`
- `HookCreateAllEvent($hook)`: `getLocale()`, `getNative()`, `getTitle()`, `getType()`, `getActive()`, `getCode()`, `getBlock()`, `getByModule()`, `getChapo()`, `getDescription()`, plus `HookEvent`
- `HookDeactivationEvent($hook_id)`: `getHookId()`, plus `HookEvent`
- `ModuleHookEvent($moduleHook)`: `hasModuleHook()`, `getModuleHook()`
- `ModuleHookCreateEvent($moduleHook)`: `getHookId()`, `getModuleId()`, `getClassname()`, `getMethod()`, `getTemplates()`, plus `ModuleHookEvent`
- `ModuleHookUpdateEvent($moduleHook)`: `getModuleHookId()`, `getActive()`, plus `ModuleHookCreateEvent`
- `ModuleHookDeleteEvent($module_hook_id)`: `getModuleHookId()`, plus `ModuleHookEvent`
- `ModuleHookToggleActivationEvent($moduleHook)`: same as `ModuleHookEvent`
- `BaseHookRenderEvent($code, $arguments, $templateVars)`: `getCode()`, `getArguments()`, `getTemplateVars()`, `getArgument()`, `hasArgument()`, `getTemplateVar()`, `hasTemplateVar()`
- `HookRenderEvent($code, $arguments, $templateVariables)`: `add()`, `get()`, plus `BaseHookRenderEvent`
- `HookRenderBlockEvent($code, $arguments, $fields, $templateVariables)`: `add()`, `addFragment()`, `get()`, `getFields()`, plus `BaseHookRenderEvent`

### Image

| Constant | Value | Event class | Details |
|---|---|---|---|
| `IMAGE_PROCESS` | `action.processImage` | `ImageEvent` | Processes an image. |
| `IMAGE_PREPROCESSING` | `action.preProcessImage` | `ImageEvent` | Just after the image object is created from the file. |
| `IMAGE_POSTPROCESSING` | `action.postProcessImage` | `ImageEvent` | Just before the processed image is saved on disk. |
| `IMAGE_CLEAR_CACHE` | `action.clearImageCache` | `ImageEvent` | Clears the image cache. |
| `IMAGE_SAVE` | `action.saveImages` | `FileCreateOrUpdateEvent` | Saves the given images. |
| `IMAGE_UPDATE` | `action.updateImages` | `FileCreateOrUpdateEvent` | Updates the given images. |
| `IMAGE_UPDATE_POSITION` | `action.updateImagePosition` | `UpdateFilePositionEvent` | |
| `IMAGE_TOGGLE_VISIBILITY` | `action.toggleImageVisibility` | `FileToggleVisibilityEvent` | |
| `IMAGE_DELETE` | `action.deleteImage` | `FileDeleteEvent` | Deletes the given image. |

- `ImageEvent()`: `isOriginalImage()`, `getOptionsHash()`, `getCategory()`, `getWidth()`, `getHeight()`, `getResizeMode()`, `getBackgroundColor()`, `getEffects()`, `getRotation()`, `getQuality()`, `getOriginalFileUrl()`, `getCacheOriginalFilepath()`, `getImageObject()`, `getAllowZoom()`, `getFormat()`, plus `CachedFileEvent`

### Import

| Constant | Value | Event class |
|---|---|---|
| `IMPORT_CHANGE_POSITION` | `import.change.position` | `UpdatePositionEvent` |
| `IMPORT_CATEGORY_CHANGE_POSITION` | `import.category.change.position` | `UpdatePositionEvent` |
| `IMPORT_BEGIN` | `import.begin` | `ImportEvent` |
| `IMPORT_FINISHED` | `import.finished` | `ImportEvent` |
| `IMPORT_SUCCESS` | `import.success` | `ImportEvent` |

- `ImportEvent($import, $serializer, $admin)`: `getImport()`, `getSerializer()`, `getAdmin()`, `getErrors()`, `getErrorMessages()`, `addError()`

### Lang

| Constant | Value | Event class |
|---|---|---|
| `LANG_UPDATE` | `action.lang.update` | `LangUpdateEvent` |
| `LANG_CREATE` | `action.lang.create` | `LangCreateEvent` |
| `LANG_DELETE` | `action.lang.delete` | `LangDeleteEvent` |
| `LANG_DEFAULTBEHAVIOR` | `action.lang.defaultBehavior` | `LangDefaultBehaviorEvent` |
| `LANG_URL` | `action.lang.url` | `Thelia\Form\Lang\LangUrlEvent` |
| `LANG_TOGGLEDEFAULT` | `action.lang.toggleDefault` | `LangToggleDefaultEvent` |
| `LANG_TOGGLEACTIVE` | `action.lang.toggleActive` | `LangToggleActiveEvent` |
| `LANG_TOGGLEVISIBLE` | `action.lang.toggleVisible` | `LangToggleVisibleEvent` |

- `LangEvent($lang)`: `getLang()`, `hasLang()`. Deprecated since 2.4
- `LangCreateEvent($lang)`: `getCode()`, `getDateTimeFormat()`, `getDateFormat()`, `getLocale()`, `getTimeFormat()`, `getTitle()`, `getDecimalSeparator()`, `getDecimals()`, `getThousandsSeparator()`, `getActive()`, `getVisible()`, plus `LangEvent`
- `LangUpdateEvent($id)`: `getId()`, plus `LangCreateEvent`
- `LangDeleteEvent($lang_id)`: `getLangId()`, plus `LangEvent`
- `LangDefaultBehaviorEvent($defaultBehavior)`: `getDefaultBehavior()`
- `LangToggleDefaultEvent($lang_id)`: `getLangId()`, plus `LangEvent`
- `LangToggleActiveEvent($lang_id)`: same as `LangToggleDefaultEvent`
- `LangToggleVisibleEvent($lang_id)`: same as `LangToggleDefaultEvent`

### Loop

| Constant | Value | Event class |
|---|---|---|
| `LOOP_EXTENDS_ARG_DEFINITIONS` | `loop.extends.arg_definitions` | `LoopExtendsArgDefinitionsEvent` |
| `LOOP_EXTENDS_INITIALIZE_ARGS` | `loop.extends.initialize_args` | `LoopExtendsInitializeArgsEvent` |
| `LOOP_EXTENDS_BUILD_MODEL_CRITERIA` | `loop.extends.build_model_criteria` | `LoopExtendsBuildModelCriteriaEvent` |
| `LOOP_EXTENDS_BUILD_ARRAY` | `loop.extends.build_array` | `LoopExtendsBuildArrayEvent` |
| `LOOP_EXTENDS_PARSE_RESULTS` | `loop.extends.parse_results` | `LoopExtendsParseResultsEvent` |

The name of the loop is added to the constant. `TheliaEvents::getLoopExtendsEvent($eventName, $loopName)` gives the name to listen to.

- `LoopExtendsEvent($loop)`: `getLoop()`, `getLoopName()`
- `LoopExtendsArgDefinitionsEvent($loop)`: `getArgumentCollection()`, plus `LoopExtendsEvent`
- `LoopExtendsInitializeArgsEvent($loop, $loopParameters)`: `getLoopParameters()`, plus `LoopExtendsEvent`
- `LoopExtendsBuildModelCriteriaEvent($loop, $modelCriteria)`: `getModelCriteria()`, plus `LoopExtendsEvent`
- `LoopExtendsBuildArrayEvent($loop, $array)`: `getArray()`, plus `LoopExtendsEvent`
- `LoopExtendsParseResultsEvent($loop, $loopResult)`: `getLoopResult()`, plus `LoopExtendsEvent`

### Mailing system

| Constant | Value | Event class |
|---|---|---|
| `MAILING_SYSTEM_UPDATE` | `action.updateMailingSystem` | `MailingSystemEvent` |

- `MailingSystemEvent()`: `getAuthMode()`, `getEnabled()`, `getEncryption()`, `getHost()`, `getPassword()`, `getPort()`, `getSourceIp()`, `getTimeout()`, `getUsername()`

### Maintenance

| Constant | Value | Event class |
|---|---|---|
| `MAINTENANCE_PURGE` | `action.maintenance.purge` | `MaintenancePurgeEvent` |

- `MaintenancePurgeEvent($dryRun)`: `isDryRun()`, `addResult()`, `getResults()`

### Messages

| Constant | Value | Event class |
|---|---|---|
| `MESSAGE_CREATE` | `action.createMessage` | `MessageCreateEvent` |
| `MESSAGE_UPDATE` | `action.updateMessage` | `MessageUpdateEvent` |
| `MESSAGE_DELETE` | `action.deleteMessage` | `MessageDeleteEvent` |

- `MessageEvent($message)`: `hasMessage()`, `getMessage()`. Deprecated since 2.4
- `MessageCreateEvent($message)`: `getMessageName()`, `getLocale()`, `getTitle()`, `getSecured()`, plus `MessageEvent`
- `MessageUpdateEvent($message_id)`: `getMessageId()`, `getTextMessage()`, `getHtmlMessage()`, `getSubject()`, `getHtmlLayoutFileName()`, `getHtmlTemplateFileName()`, `getTextLayoutFileName()`, `getTextTemplateFileName()`, plus `MessageCreateEvent`
- `MessageDeleteEvent($message_id)`: `getMessageId()`, plus `MessageEvent`

### Meta data

| Constant | Value | Event class | Details |
|---|---|---|---|
| `META_DATA_CREATE` | `thelia.metadata.create` | `MetaDataCreateOrUpdateEvent` | Not raised by the core or its themes. |
| `META_DATA_UPDATE` | `thelia.metadata.update` | `MetaDataCreateOrUpdateEvent` | Not raised by the core or its themes. |
| `META_DATA_DELETE` | `thelia.metadata.delete` | `MetaDataDeleteEvent` | Not raised by the core or its themes. |

- `MetaDataEvent($metaData)`: `getMetaData()`
- `MetaDataDeleteEvent($metaKey, $elementKey, $elementId)`: `getMetaKey()`, `getElementKey()`, `getElementId()`, plus `MetaDataEvent`
- `MetaDataCreateOrUpdateEvent($metaKey, $elementKey, $elementId, $value)`: `getValue()`, plus `MetaDataDeleteEvent`

### Module

| Constant | Value | Event class | Details |
|---|---|---|---|
| `MODULE_TOGGLE_ACTIVATION` | `thelia.module.toggleActivation` | `ModuleToggleActivationEvent` | Turns a module on or off. |
| `MODULE_UPDATE_POSITION` | `thelia.module.action.updatePosition` | `UpdatePositionEvent` | Changes the position of a module. |
| `MODULE_CREATE` | `thelia.module.create` | None | Not raised by the core or its themes. |
| `MODULE_UPDATE` | `thelia.module.update` | `ModuleEvent` | |
| `MODULE_DELETE` | `thelia.module.delete` | `ModuleDeleteEvent` | |
| `MODULE_INSTALL` | `thelia.module.install` | `ModuleInstallEvent` | |

- `ModuleEvent($module)`: `getChapo()`, `getDescription()`, `getId()`, `getLocale()`, `getPostscriptum()`, `getTitle()`, `getModule()`, `hasModule()`
- `ModuleToggleActivationEvent($moduleId, $assumeDeactivate)`: `getModuleId()`, `isNoCheck()`, `isRecursive()`, `getAssumeDeactivate()`, plus `ModuleEvent`
- `ModuleDeleteEvent($module_id, $assume_delete)`: `getModuleId()`, `getDeleteData()`, `areFilesKeptForComposer()`, `keepFilesForComposer()`, `getComposerPackage()`, `getAssumeDelete()`, plus `ModuleEvent`
- `ModuleInstallEvent($module)`: `getModule()`, `hasModule()`, `getModuleDefinition()`, `getModulePath()`

### Newsletter

| Constant | Value | Event class | Details |
|---|---|---|---|
| `NEWSLETTER_SUBSCRIBE` | `thelia.newsletter.subscribe` | `NewsletterEvent` | Subscribes an address to the newsletter. |
| `NEWSLETTER_UPDATE` | `thelia.newsletter.update` | `NewsletterEvent` | |
| `NEWSLETTER_UNSUBSCRIBE` | `thelia.newsletter.unsubscribe` | `NewsletterEvent` | |
| `NEWSLETTER_CONFIRM_SUBSCRIPTION` | `thelia.newsletter.confirmSubscription` | `NewsletterEvent` | |

- `NewsletterEvent($email, $locale)`: `getNewsletter()`, `hasNewsletter()`, `getEmail()`, `getFirstname()`, `getLastname()`, `getLocale()`, `getId()`

### Order

| Constant | Value | Event class | Details |
|---|---|---|---|
| `ORDER_SET_DELIVERY_ADDRESS` | `action.order.setDeliveryAddress` | `OrderEvent` | Not raised by the core or its themes. The checkout raises `CART_SET_DELIVERY_ADDRESS`. |
| `ORDER_SET_DELIVERY_MODULE` | `action.order.setDeliveryModule` | `OrderEvent` | Not raised by the core or its themes. The checkout raises `CART_SET_DELIVERY_MODULE`. |
| `ORDER_SET_POSTAGE` | `action.order.setPostage` | `OrderEvent` | Deprecated, use `CART_SET_POSTAGE`. Not raised by the core or its themes. |
| `ORDER_SET_INVOICE_ADDRESS` | `action.order.setInvoiceAddress` | `OrderEvent` | Not raised by the core or its themes. The checkout raises `CART_SET_INVOICE_ADDRESS`. |
| `ORDER_SET_PAYMENT_MODULE` | `action.order.setPaymentModule` | `OrderEvent` | Not raised by the core or its themes. The checkout raises `CART_SET_PAYMENT_MODULE`. |
| `ORDER_PAY` | `action.order.pay` | `OrderEvent` | |
| `ORDER_PAY_GET_TOTAL` | `action.order.pay.getTotal` | `OrderPayTotalEvent` | |
| `ORDER_BEFORE_PAYMENT` | `action.order.beforePayment` | `OrderEvent` | |
| `ORDER_CART_CLEAR` | `action.order.cartClear` | `OrderEvent` | Not raised by the core or its themes. See below. |
| `ORDER_CREATE_MANUAL` | `action.order.createManual` | `OrderManualEvent` | Creates an order outside the checkout. Not raised by the core or its themes. |
| `ORDER_UPDATE_STATUS` | `action.order.updateStatus` | `OrderEvent` | |
| `ORDER_BEFORE_EDIT` | `action.order.beforeEdit` | `OrderEditEvent` | Inside the transaction of an order edit, so a listener that throws stops it. |
| `ORDER_AFTER_EDIT` | `action.order.afterEdit` | `OrderEditEvent` | After the commit of an order edit. |
| `ORDER_GET_STOCK_UPDATE_OPERATION_ON_ORDER_STATUS_CHANGE` | `action.order.getStockUpdateOperationOnOrderStatusChange` | `GetStockUpdateOperationOnOrderStatusChangeEvent` | |
| `ORDER_SEND_CONFIRMATION_EMAIL` | `action.order.sendOrderConfirmationEmail` | `OrderEvent` | |
| `ORDER_SEND_NOTIFICATION_EMAIL` | `action.order.sendOrderNotificationEmail` | `OrderEvent` | |
| `ORDER_UPDATE_DELIVERY_REF` | `action.order.updateDeliveryRef` | `OrderEvent` | |
| `ORDER_UPDATE_TRANSACTION_REF` | `action.order.updateTransactionRef` | `OrderEvent` | |
| `ORDER_UPDATE_ADDRESS` | `action.order.updateAddress` | `OrderAddressEvent` | |
| `ORDER_PRODUCT_BEFORE_CREATE` | `action.orderProduct.beforeCreate` | `OrderProductEvent` | |
| `ORDER_PRODUCT_AFTER_CREATE` | `action.orderProduct.afterCreate` | `OrderProductEvent` | |

The cart is kept after the order is placed and is consumed when an order that names it is paid, so a buyer whose payment is declined still finds the cart. This is why the core no longer raises `ORDER_CART_CLEAR` itself. It still listens to the event, which empties the session cart and order, for the modules that raise it at a moment of their own.

- `OrderEvent($order)`: `getCartItemId()`, `getOrder()`, `getPlacedOrder()`, `hasPlacedOrder()`, `getInvoiceAddress()`, `getDeliveryAddress()`, `getDeliveryModule()`, `getPaymentModule()`, `getPostage()`, `getRef()`, `getStatus()`, `getStockPlan()`, `getPreviousStatusId()`, `forceStatusTransition()`, `isStatusTransitionForced()`, `expectStatus()`, `getExpectedStatusId()`, `writeWithStatus()`, `getWriteWithStatus()`, `getDeliveryRef()`, `getResponse()`, `hasResponse()`, `getPostageTax()`, `getPostageTaxRuleTitle()`, `getSourceModuleCode()`, `getTransactionRef()`
- `OrderPayTotalEvent($order)`: `isIncludePostage()`, `isIncludeDiscount()`, `getTax()`, `getTotal()`, plus `OrderEvent`
- `OrderManualEvent($order, $currency, $lang, $cart, $customer)`: `getCurrency()`, `getLang()`, `getCart()`, `getCustomer()`, `getUseOrderDefinedAddresses()`, plus `OrderEvent`
- `OrderEditEvent($order, $edit, $summary)`: `getOrder()`, `getEdit()`, `getSummary()`
- `GetStockUpdateOperationOnOrderStatusChangeEvent($order, $newOrderStatus, $simulation)`: `getOrder()`, `getNewOrderStatus()`, `getOperation()`, `getDecidingActionId()`, `isSimulation()`
- `OrderAddressEvent($title, $firstname, $lastname, $address1, $address2, $address3, $zipcode, $city, $country, $phone, $company, $cellphone, $state, $siret, $vatNumber)`: `getAddress1()`, `getAddress2()`, `getAddress3()`, `getCity()`, `getCompany()`, `getSiret()`, `getVatNumber()`, `getCountry()`, `getState()`, `getFirstname()`, `getLastname()`, `getPhone()`, `getCellphone()`, `getTitle()`, `getZipcode()`, `getOrderAddress()`, `getOrder()`, `hasOrder()`
- `OrderProductEvent($order, $id)`: `getId()`, plus `OrderEvent`

### Order approval

| Constant | Value | Event class |
|---|---|---|
| `ORDER_APPROVAL_CREATE` | `action.order_approval.create` | `OrderApprovalRequestEvent` |
| `ORDER_APPROVAL_DECIDE` | `action.order_approval.decide` | `OrderApprovalRequestEvent` |
| `ORDER_APPROVAL_CLOSE` | `action.order_approval.close` | `OrderApprovalRequestEvent` |

- `OrderApprovalRequestEvent($request, $action, $actor)`: `getRequest()`, `getAction()`, `getActor()`

### Order payments and refunds

| Constant | Value | Event class | Details |
|---|---|---|---|
| `ORDER_NOTHING_TO_PAY` | `action.order.pay.nothingToPay` | `OrderNothingToPayEvent` | Before the core pays an order whose discount leaves nothing to pay. `refuse()` leaves it to the payment module. |
| `ORDER_PAYMENT_PART_SETTLE` | `action.order.paymentPart.settle` | `OrderPaymentPartEvent` | A part of the payment was settled. |
| `ORDER_PAYMENT_PART_RELEASE` | `action.order.paymentPart.release` | `OrderPaymentPartEvent` | A part of the payment was given back by its module. |
| `ORDER_PAYMENT_TRANSACTION_RECORDED` | `action.order.paymentTransactionRecorded` | `OrderPaymentTransactionEvent` | A line of the payment journal was written, or a pending one settled. |
| `ORDER_PAYMENT_CAPTURE` | `action.order.paymentCapture` | `OrderPaymentCaptureEvent` | Takes all or part of what the authorization still holds. |
| `ORDER_PAYMENT_TRANSACTION_SETTLE` | `action.order.paymentTransactionSettle` | `OrderPaymentSettlementEvent` | Records by hand the outcome of a pending line. |
| `ORDER_PAYMENT_REFUND` | `action.order.paymentRefund` | `OrderPaymentRefundEvent` | Gives back all or part of what was collected. |
| `ORDER_REFUNDED` | `action.order.refunded` | `OrderRefundedEvent` | Money was given back on an order. |

- `OrderNothingToPayEvent($order)`: `getOrder()`, `refuse()`, `isRefused()`
- `OrderPaymentPartEvent($part)`: `getPart()`
- `OrderPaymentTransactionEvent($order, $transaction, $sourceModuleCode, $replay)`: `getOrder()`, `getTransaction()`, `getSourceModuleCode()`, `isReplay()`
- `OrderPaymentCaptureEvent($order, $amount)`: `getOrder()`, `getAmount()`, `getTransaction()`, `hasTransaction()`
- `OrderPaymentSettlementEvent($transaction, $state, $pspReference, $note)`: `getTransaction()`, `getState()`, `getPspReference()`, `getNote()`
- `OrderPaymentRefundEvent($order, $amount, $reason, $comment, $offline)`: `getOrder()`, `getAmount()`, `getReason()`, `getComment()`, `isOffline()`, `getTransaction()`
- `OrderRefundedEvent($order, $transaction, $reason, $comment, $offline)`: `getOrder()`, `getTransaction()`, `getReason()`, `getComment()`, `isOffline()`

### Order returns

| Constant | Value | Event class |
|---|---|---|
| `ORDER_RETURN_CREATE` | `action.orderReturn.create` | `OrderReturnEvent` |
| `ORDER_RETURN_UPDATE_STATUS` | `action.orderReturn.updateStatus` | `OrderReturnEvent` |
| `ORDER_RETURN_RECEIVE` | `action.orderReturn.receive` | `OrderReturnEvent` |
| `ORDER_RETURN_SEND_STATUS_EMAIL` | `action.orderReturn.sendStatusEmail` | `OrderReturnEvent` |

- `OrderReturnEvent($orderReturn)`: `getOrderReturn()`, `getTargetStatusId()`, `getReceivedLines()`, `getRefusalReason()`, `getPreviousStatusCode()`, `getExpectedStatusCode()`

### Return reasons

| Constant | Value | Event class |
|---|---|---|
| `ORDER_RETURN_REASON_CREATE` | `action.createOrderReturnReason` | `OrderReturnReasonCreateEvent` |
| `ORDER_RETURN_REASON_UPDATE` | `action.updateOrderReturnReason` | `OrderReturnReasonUpdateEvent` |
| `ORDER_RETURN_REASON_DELETE` | `action.deleteOrderReturnReason` | `OrderReturnReasonDeleteEvent` |
| `ORDER_RETURN_REASON_UPDATE_POSITION` | `action.updateOrderReturnReasonPosition` | `UpdatePositionEvent` |

- `OrderReturnReasonEvent()`: `getCode()`, `getVisible()`, `getLocale()`, `getTitle()`, `getDescription()`, `getOrderReturnReason()`
- `OrderReturnReasonCreateEvent()`: same as `OrderReturnReasonEvent`
- `OrderReturnReasonUpdateEvent($id)`: `getId()`, plus `OrderReturnReasonEvent`
- `OrderReturnReasonDeleteEvent($id)`: same as `OrderReturnReasonUpdateEvent`

### Order status

| Constant | Value | Event class |
|---|---|---|
| `ORDER_STATUS_CREATE` | `action.createOrderStatus` | `OrderStatusCreateEvent` |
| `ORDER_STATUS_UPDATE` | `action.updateOrderStatus` | `OrderStatusUpdateEvent` |
| `ORDER_STATUS_DELETE` | `action.deleteOrderStatus` | `OrderStatusDeleteEvent` |
| `ORDER_STATUS_UPDATE_POSITION` | `action.updateOrderStatusPosition` | `UpdatePositionEvent` |

- `OrderStatusEvent()`: `getPosition()`, `hasOrderStatus()`, `getOrderStatus()`, `getLocale()`, `getCode()`, `getEquivalentCode()`, `getColor()`, `getTitle()`, `getDescription()`, `getChapo()`, `getPostscriptum()`
- `OrderStatusCreateEvent()`: same as `OrderStatusEvent`
- `OrderStatusUpdateEvent($id)`: `getId()`, plus `OrderStatusEvent`
- `OrderStatusDeleteEvent($id)`: same as `OrderStatusUpdateEvent`

### Shipments

| Constant | Value | Event class |
|---|---|---|
| `ORDER_SHIPMENT_CREATE` | `action.order.shipment.create` | `OrderShipmentEvent` |
| `ORDER_SHIPMENT_SHIP` | `action.order.shipment.ship` | `OrderShipmentEvent` |
| `ORDER_SHIPMENT_CANCEL` | `action.order.shipment.cancel` | `OrderShipmentEvent` |

- `OrderShipmentEvent($orderShipment)`: `getOrderShipment()`

### Payment

| Constant | Value | Event class |
|---|---|---|
| `MODULE_PAY` | `thelia.module.pay` | `OrderPaymentEvent` |
| `MODULE_PAYMENT_IS_VALID` | `thelia.module.payment.is_valid` | `IsValidPaymentEvent` |
| `MODULE_PAYMENT_MANAGE_STOCK` | `thelia.module.payment.manage_stock` | `ManageStockOnCreationEvent` |
| `MODULE_PAYMENT_GET_OPTIONS` | `thelia.module.payment.options` | `Thelia\Api\Bridge\Propel\Event\PaymentModuleOptionEvent` |

`MODULE_PAYMENT_IS_VALID` is raised as is for every payment module, then once more with the code of the module added in lower case. `MODULE_PAYMENT_MANAGE_STOCK` is only raised with the code. `TheliaEvents::getModuleEvent($eventName, $moduleCode)` gives the name to listen to for one module.

- `OrderPaymentEvent($order)`: `getOrder()`, `getResponse()`, `hasResponse()`
- `BasePaymentEvent($module)`: `getModule()`
- `IsValidPaymentEvent($module, $cart)`: `getCart()`, `isValidModule()`, `getMinimumAmount()`, `getMaximumAmount()`, plus `BasePaymentEvent`
- `ManageStockOnCreationEvent($module)`: `getManageStock()`, plus `BasePaymentEvent`
- `PaymentModuleOptionEvent($module, $cart)`: `getPaymentModuleOptionGroups()`, `appendPaymentModuleOptionGroups()`, `getModule()`, `getCart()`, `getAddress()`, `getCountry()`, `getState()`

### Product

| Constant | Value | Event class |
|---|---|---|
| `PRODUCT_CREATE` | `action.createProduct` | `ProductCreateEvent` |
| `PRODUCT_UPDATE` | `action.updateProduct` | `ProductUpdateEvent` |
| `PRODUCT_DELETE` | `action.deleteProduct` | `ProductDeleteEvent` |
| `PRODUCT_TOGGLE_VISIBILITY` | `action.toggleProductVisibility` | `ProductToggleVisibilityEvent` |
| `PRODUCT_UPDATE_POSITION` | `action.updateProductPosition` | `UpdatePositionEvent` |
| `PRODUCT_UPDATE_SEO` | `action.updateProductSeo` | `UpdateSeoEvent` |
| `PRODUCT_ADD_CONTENT` | `action.productAddContent` | `ProductAddContentEvent` |
| `PRODUCT_REMOVE_CONTENT` | `action.productRemoveContent` | `ProductDeleteContentEvent` |
| `PRODUCT_EXCLUDE_DELIVERY_MODULE` | `action.productExcludeDeliveryModule` | `ProductDeliveryModuleExclusionEvent` |
| `PRODUCT_ALLOW_DELIVERY_MODULE` | `action.productAllowDeliveryModule` | `ProductDeliveryModuleExclusionEvent` |
| `PRODUCT_UPDATE_CONTENT_POSITION` | `action.updateProductContentPosition` | `UpdatePositionEvent` |
| `PRODUCT_ADD_PRODUCT_SALE_ELEMENT` | `action.addProductSaleElement` | `ProductSaleElementCreateEvent` |
| `PRODUCT_DELETE_PRODUCT_SALE_ELEMENT` | `action.deleteProductSaleElement` | `ProductSaleElementDeleteEvent` |
| `PRODUCT_UPDATE_PRODUCT_SALE_ELEMENT` | `action.updateProductSaleElement` | `ProductSaleElementUpdateEvent` |
| `PRODUCT_PRODUCT_SALE_ELEMENT_TOGGLE_VISIBILITY` | `action.toggleProductSaleElementVisibility` | `ProductSaleElementToggleVisibilityEvent` |
| `PRODUCT_PRODUCT_SALE_ELEMENT_UPDATE_POSITION` | `action.updateProductSaleElementPosition` | `UpdatePositionEvent` |
| `PRODUCT_COMBINATION_GENERATION` | `action.productCombinationGeneration` | `ProductCombinationGenerationEvent` |
| `PRODUCT_SET_TEMPLATE` | `action.productSetTemplate` | `ProductSetTemplateEvent` |
| `PRODUCT_ADD_ACCESSORY` | `action.productAddProductAccessory` | `ProductAddAccessoryEvent` |
| `PRODUCT_REMOVE_ACCESSORY` | `action.productRemoveProductAccessory` | `ProductDeleteAccessoryEvent` |
| `PRODUCT_UPDATE_ACCESSORY_POSITION` | `action.updateProductAccessoryPosition` | `UpdatePositionEvent` |
| `PRODUCT_FEATURE_UPDATE_VALUE` | `action.updateProductFeatureValue` | `FeatureProductUpdateEvent` |
| `PRODUCT_FEATURE_DELETE_VALUE` | `action.deleteProductFeatureValue` | `FeatureProductDeleteEvent` |
| `PRODUCT_ADD_CATEGORY` | `action.addProductCategory` | `ProductAddCategoryEvent` |
| `PRODUCT_REMOVE_CATEGORY` | `action.deleteProductCategory` | `ProductDeleteCategoryEvent` |
| `VIRTUAL_PRODUCT_ORDER_HANDLE` | `action.virtualProduct.handleOrder` | `VirtualProductOrderHandleEvent` |
| `VIRTUAL_PRODUCT_ORDER_DOWNLOAD_RESPONSE` | `action.virtualProduct.downloadResponse` | `VirtualProductOrderDownloadResponseEvent` |
| `VIEW_PRODUCT_ID_NOT_VISIBLE` | `action.viewProductIdNotVisible` | `ViewCheckEvent` |

- `ProductEvent($product)`: `hasProduct()`, `getProduct()`. Deprecated since 2.4
- `ProductCreateEvent($product)`: `getRef()`, `getTitle()`, `getLocale()`, `getDefaultCategory()`, `getVisible()`, `getVirtual()`, `getBasePrice()`, `getBaseWeight()`, `getTaxRuleId()`, `getCurrencyId()`, `getBaseQuantity()`, `getTemplateId()`, plus `ProductEvent`
- `ProductUpdateEvent($product_id)`: `getProductId()`, `getChapo()`, `getDescription()`, `getPostscriptum()`, `getBrandId()`, `getVirtualDocumentId()`, `getGuestCheckoutForbidden()`, `getShippingSurcharge()`, `getShippingSurchargeMode()`, `getFreeShipping()`, `getIsBundle()`, `getBundlePriceMode()`, `getBundleDiscount()`, `getBundleDiscountType()`, plus `ProductCreateEvent`
- `ProductDeleteEvent($product_id)`: `getProductId()`, plus `ProductEvent`
- `ProductToggleVisibilityEvent($product)`: same as `ProductEvent`
- `ProductAddContentEvent($product, $content_id)`: `getContentId()`, plus `ProductEvent`
- `ProductDeleteContentEvent($product, $content_id)`: `getContentId()`, plus `ProductEvent`
- `ProductDeliveryModuleExclusionEvent($product, $moduleId)`: `getModuleId()`, plus `ProductEvent`
- `ProductSaleElementEvent($product_sale_element)`: `hasProductSaleElement()`, `getProductSaleElement()`
- `ProductSaleElementCreateEvent($product, $attribute_av_list, $currency_id)`: `getAttributeAvList()`, `getCurrencyId()`, `getProduct()`, `getOutOfStockPolicy()`, `hasOutOfStockPolicy()`, `getPreorderLimit()`, `hasPreorderLimit()`, `getRestockDate()`, `hasRestockDate()`, `getLowStockThreshold()`, `hasLowStockThreshold()`, `getPurchasePrice()`, `hasPurchasePrice()`, plus `ProductSaleElementEvent`
- `ProductSaleElementDeleteEvent($product_sale_element_id, $currency_id)`: `getProductSaleElementId()`, `getCurrencyId()`, plus `ProductSaleElementEvent`
- `ProductSaleElementUpdateEvent($product, $product_sale_element_id)`: `getProductSaleElementId()`, `getPrice()`, `getCurrencyId()`, `getWeight()`, `getQuantity()`, `getSalePrice()`, `getOnsale()`, `getIsnew()`, `getEanCode()`, `getMpn()`, `getManufacturerBrandId()`, `getQuantityRule()`, `getIsdefault()`, `getReference()`, `getProduct()`, `getTaxRuleId()`, `getFromDefaultCurrency()`, `getOutOfStockPolicy()`, `hasOutOfStockPolicy()`, `getPreorderLimit()`, `hasPreorderLimit()`, `getRestockDate()`, `hasRestockDate()`, `getLowStockThreshold()`, `hasLowStockThreshold()`, `getPurchasePrice()`, `hasPurchasePrice()`, plus `ProductSaleElementEvent`
- `ProductSaleElementToggleVisibilityEvent($product_sale_element_id)`: `getProductSaleElementId()`, plus `ProductSaleElementEvent`
- `ProductCombinationGenerationEvent($product, $currency_id, $combinations)`: `getCurrencyId()`, `getReference()`, `getPrice()`, `getWeight()`, `getQuantity()`, `getSalePrice()`, `getOnsale()`, `getIsnew()`, `getEanCode()`, `getCombinations()`, plus `ProductEvent`
- `ProductSetTemplateEvent($product, $template_id, $currency_id)`: `getTemplateId()`, `getCurrencyId()`, plus `ProductEvent`
- `ProductAddAccessoryEvent($product, $accessory_id)`: `getAccessoryId()`, plus `ProductEvent`
- `ProductDeleteAccessoryEvent($product, $accessory_id)`: `getAccessoryId()`, plus `ProductEvent`
- `FeatureProductEvent($featureProduct)`: `hasFeatureProduct()`, `getFeatureProduct()`. Deprecated since 2.4
- `FeatureProductUpdateEvent($product_id, $feature_id, $feature_value, $is_text_value)`: `getProductId()`, `getFeatureId()`, `getFeatureValue()`, `getIsTextValue()`, `getLocale()`, plus `FeatureProductEvent`
- `FeatureProductDeleteEvent($product_id, $feature_id)`: `getProductId()`, `getFeatureId()`, plus `FeatureProductEvent`
- `ProductAddCategoryEvent($product, $category_id)`: `getCategoryId()`, plus `ProductEvent`
- `ProductDeleteCategoryEvent($product, $category_id)`: `getCategoryId()`, plus `ProductEvent`
- `VirtualProductOrderHandleEvent($order, $pseId)`: `getOrder()`, `getPath()`, `getPseId()`, `isUseStock()`, `isVirtual()`
- `VirtualProductOrderDownloadResponseEvent($orderProduct)`: `getOrderProduct()`, `getResponse()`

### Product associations

| Constant | Value | Event class |
|---|---|---|
| `PRODUCT_ADD_ASSOCIATION` | `action.productAddProductAssociation` | `ProductAddAssociationEvent` |
| `PRODUCT_REMOVE_ASSOCIATION` | `action.productRemoveProductAssociation` | `ProductDeleteAssociationEvent` |
| `PRODUCT_UPDATE_ASSOCIATION_POSITION` | `action.updateProductAssociationPosition` | `UpdatePositionEvent` |
| `PRODUCT_ASSOCIATION_TYPE_CREATE` | `action.createProductAssociationType` | `ProductAssociationTypeCreateEvent` |
| `PRODUCT_ASSOCIATION_TYPE_UPDATE` | `action.updateProductAssociationType` | `ProductAssociationTypeUpdateEvent` |
| `PRODUCT_ASSOCIATION_TYPE_DELETE` | `action.deleteProductAssociationType` | `ProductAssociationTypeDeleteEvent` |
| `PRODUCT_ASSOCIATION_TYPE_UPDATE_POSITION` | `action.updateProductAssociationTypePosition` | `UpdatePositionEvent` |
| `PRODUCT_ASSOCIATION_TYPE_TOGGLE_VISIBLE` | `action.toggleProductAssociationTypeVisible` | `ProductAssociationTypeToggleVisibleEvent` |

- `ProductAssociationEvent($product, $associatedProductId, $typeCode, $applyReciprocity, $announceAccessoryEvent)`: `getProduct()`, `getAssociatedProductId()`, `getTypeCode()`, `appliesReciprocity()`, `announcesAccessoryEvent()`
- `ProductAddAssociationEvent($product, $associatedProductId, $typeCode, $applyReciprocity, $announceAccessoryEvent)`: same as `ProductAssociationEvent`
- `ProductDeleteAssociationEvent($product, $associatedProductId, $typeCode, $applyReciprocity, $announceAccessoryEvent)`: same as `ProductAssociationEvent`
- `ProductAssociationTypeEvent($productAssociationType, $productAssociationTypeId)`: `hasProductAssociationType()`, `getProductAssociationType()`, `getProductAssociationTypeId()`
- `ProductAssociationTypeCreateEvent($productAssociationType, $productAssociationTypeId)`: `getLocale()`, `getCode()`, `getTitle()`, `getDescription()`, `getVisible()`, `getReciprocal()`, plus `ProductAssociationTypeEvent`
- `ProductAssociationTypeUpdateEvent($productAssociationTypeId)`: `carriesTitle()`, `carriesDescription()`, `carriesWording()`, `carriesVisible()`, `carriesReciprocal()`, plus `ProductAssociationTypeCreateEvent`
- `ProductAssociationTypeDeleteEvent($productAssociationTypeId)`: same as `ProductAssociationTypeEvent`
- `ProductAssociationTypeToggleVisibleEvent($productAssociationTypeId)`: same as `ProductAssociationTypeEvent`

### Product bundles

| Constant | Value | Event class |
|---|---|---|
| `PRODUCT_BUNDLE_ITEM_ADD` | `action.productBundleItemAdd` | `ProductBundleItemEvent` |
| `PRODUCT_BUNDLE_ITEM_UPDATE` | `action.productBundleItemUpdate` | `ProductBundleItemEvent` |
| `PRODUCT_BUNDLE_ITEM_DELETE` | `action.productBundleItemDelete` | `ProductBundleItemEvent` |
| `PRODUCT_BUNDLE_ITEM_UPDATE_POSITION` | `action.productBundleItemUpdatePosition` | `ProductBundleItemPositionEvent` |

- `ProductBundleItemEvent($bundleProductId, $bundleItemId, $productSaleElementsId, $quantity, $minQuantity, $maxQuantity, $required, $position)`: `getBundleProductId()`, `getBundleItemId()`, `getProductSaleElementsId()`, `getQuantity()`, `getMinQuantity()`, `getMaxQuantity()`, `isRequired()`, `getPosition()`, `getItem()`
- `ProductBundleItemPositionEvent($bundleItemId, $position)`: `getBundleItemId()`, `getPosition()`, `getItem()`

### Product videos

| Constant | Value | Event class |
|---|---|---|
| `PRODUCT_VIDEO_CREATE` | `action.createProductVideo` | `FileCreateOrUpdateEvent` |
| `PRODUCT_VIDEO_UPDATE` | `action.updateProductVideo` | `FileCreateOrUpdateEvent` |
| `PRODUCT_VIDEO_DELETE` | `action.deleteProductVideo` | `FileDeleteEvent` |
| `PRODUCT_VIDEO_PROCESS` | `action.processProductVideo` | `DocumentEvent` |
| `PRODUCT_VIDEO_UPDATE_POSITION` | `action.updateProductVideoPosition` | `UpdateFilePositionEvent` |
| `PRODUCT_VIDEO_TOGGLE_VISIBILITY` | `action.toggleProductVideoVisibility` | `FileToggleVisibilityEvent` |

### Product templates

| Constant | Value | Event class |
|---|---|---|
| `TEMPLATE_CREATE` | `action.createTemplate` | `TemplateCreateEvent` |
| `TEMPLATE_UPDATE` | `action.updateTemplate` | `TemplateUpdateEvent` |
| `TEMPLATE_DELETE` | `action.deleteTemplate` | `TemplateDeleteEvent` |
| `TEMPLATE_DUPLICATE` | `action.duplicateTemplate` | `TemplateDuplicateEvent` |
| `TEMPLATE_ADD_ATTRIBUTE` | `action.templateAddAttribute` | `TemplateAddAttributeEvent` |
| `TEMPLATE_DELETE_ATTRIBUTE` | `action.templateDeleteAttribute` | `TemplateDeleteAttributeEvent` |
| `TEMPLATE_ADD_FEATURE` | `action.templateAddFeature` | `TemplateAddFeatureEvent` |
| `TEMPLATE_DELETE_FEATURE` | `action.templateDeleteFeature` | `TemplateDeleteFeatureEvent` |
| `TEMPLATE_CHANGE_FEATURE_POSITION` | `action.templateChangeAttributePosition` | `UpdatePositionEvent` |
| `TEMPLATE_CHANGE_ATTRIBUTE_POSITION` | `action.templateChangeFeaturePosition` | `UpdatePositionEvent` |

- `TemplateEvent($template)`: `hasTemplate()`, `getTemplate()`. Deprecated since 2.4
- `TemplateCreateEvent($template)`: `getLocale()`, `getTemplateName()`, plus `TemplateEvent`
- `TemplateUpdateEvent($template_id)`: `getTemplateId()`, `getFeatureList()`, `getAttributeList()`, plus `TemplateCreateEvent`
- `TemplateDeleteEvent($template_id)`: `getTemplateId()`, `getProductCount()`, plus `TemplateEvent`
- `TemplateDuplicateEvent($sourceTemplateId, $locale)`: `getSourceTemplateId()`, `getLocale()`, plus `TemplateEvent`
- `TemplateAddAttributeEvent($template, $attribute_id)`: `getAttributeId()`, plus `TemplateEvent`
- `TemplateDeleteAttributeEvent($template, $attribute_id)`: `getAttributeId()`, plus `TemplateEvent`
- `TemplateAddFeatureEvent($template, $feature_id)`: `getFeatureId()`, plus `TemplateEvent`
- `TemplateDeleteFeatureEvent($template, $feature_id)`: `getFeatureId()`, plus `TemplateEvent`

### Profile

| Constant | Value | Event class |
|---|---|---|
| `PROFILE_CREATE` | `action.createProfile` | `ProfileEvent` |
| `PROFILE_UPDATE` | `action.updateProfile` | `ProfileEvent` |
| `PROFILE_DELETE` | `action.deleteProfile` | `ProfileEvent` |
| `PROFILE_RESOURCE_ACCESS_UPDATE` | `action.updateProfileResourceAccess` | `ProfileEvent` |
| `PROFILE_MODULE_ACCESS_UPDATE` | `action.updateProfileModuleAccess` | `ProfileEvent` |

- `ProfileEvent($profile)`: `hasProfile()`, `getProfile()`, `getId()`, `getCode()`, `getChapo()`, `getDescription()`, `getLocale()`, `getPostscriptum()`, `getTitle()`, `getResourceAccess()`, `getModuleAccess()`

### Purchase lists

| Constant | Value | Event class |
|---|---|---|
| `PURCHASE_LIST_CREATE` | `action.purchaseList.create` | `PurchaseListEvent` |
| `PURCHASE_LIST_UPDATE` | `action.purchaseList.update` | `PurchaseListEvent` |
| `PURCHASE_LIST_DELETE` | `action.purchaseList.delete` | `PurchaseListEvent` |

- `PurchaseListEvent($customer, $customerList, $title, $lines)`: `getCustomer()`, `getCustomerList()`, `getTitle()`, `getLines()`

### Quotes

| Constant | Value | Event class |
|---|---|---|
| `QUOTE_REQUESTED` | `action.quote.requested` | `QuoteRequestedEvent` |
| `QUOTE_CREATED` | `action.quote.created` | `QuoteCreatedEvent` |
| `QUOTE_DRAFT_SAVED` | `action.quote.draft_saved` | `QuoteDraftSavedEvent` |
| `QUOTE_DUPLICATED` | `action.quote.duplicated` | `QuoteDuplicatedEvent` |
| `QUOTE_DELETED` | `action.quote.deleted` | `QuoteDeletedEvent` |
| `QUOTE_SENT` | `action.quote.sent` | `QuoteSentEvent` |
| `QUOTE_COUNTERED` | `action.quote.countered` | `QuoteCounteredEvent` |
| `QUOTE_ACCEPTED` | `action.quote.accepted` | `QuoteAcceptedEvent` |
| `QUOTE_REJECTED` | `action.quote.rejected` | `QuoteRejectedEvent` |
| `QUOTE_EXTENDED` | `action.quote.extended` | `QuoteExtendedEvent` |
| `QUOTE_REMINDED` | `action.quote.reminded` | `QuoteRemindedEvent` |
| `QUOTE_EXPIRED` | `action.quote.expired` | `QuoteExpiredEvent` |
| `QUOTE_ORDERED` | `action.quote.ordered` | `QuoteOrderedEvent` |

- `QuoteEvent($quote, $revisionNumber)`: `getQuote()`, `getRevisionNumber()`
- `QuoteRequestedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteCreatedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteDraftSavedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteDuplicatedEvent($copy, $original, $revisionNumber)`: `getOriginal()`, plus `QuoteEvent`
- `QuoteDeletedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteSentEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteCounteredEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteAcceptedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteRejectedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteExtendedEvent($quote, $revisionNumber, $wasExpired)`: `wasExpired()`, plus `QuoteEvent`
- `QuoteRemindedEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteExpiredEvent($quote, $revisionNumber)`: same as `QuoteEvent`
- `QuoteOrderedEvent($quote, $revisionNumber)`: same as `QuoteEvent`

### Sales

| Constant | Value | Event class | Details |
|---|---|---|---|
| `SALE_CREATE` | `action.createSale` | `SaleCreateEvent` | |
| `SALE_UPDATE` | `action.updateSale` | `SaleUpdateEvent` | |
| `SALE_DELETE` | `action.deleteSale` | `SaleDeleteEvent` | |
| `SALE_TOGGLE_ACTIVITY` | `action.toggleSaleActivity` | `SaleToggleActivityEvent` | |
| `SALE_CLEAR_SALE_STATUS` | `action.clearSaleStatus` | `SaleClearStatusEvent` | |
| `UPDATE_PRODUCT_SALE_STATUS` | `action.updateProductSaleStatus` | `ProductSaleStatusUpdateEvent` | |
| `SALE_PRODUCTS_QUERY` | `action.saleProductsQuery` | `SaleProductsQueryEvent` | The query that selects the products of a sale is built and not read yet. Added in 3.2. |
| `CHECK_SALE_ACTIVATION_EVENT` | `action.checkSaleActivationEvent` | `SaleActiveStatusCheckEvent` | |

`SALE_PRODUCTS_QUERY` is raised by `Thelia\Action\Sale::updateProductsSaleStatus()`. A listener narrows `SaleProductsQueryEvent::getQuery()`, a `SaleProductQuery` already filtered by the sale, in place with an SQL condition to keep products out of the sale. The promo status is still reset on every product of the sale, so an excluded product loses the status it had, unless the listener calls `keepExcludedProductsPromoStatus()`.

- `SaleEvent($sale)`: `getSale()`, `hasSale()`. Deprecated since 2.4
- `SaleCreateEvent($sale)`: `getLocale()`, `getTitle()`, `getSaleLabel()`, `getAudienceMode()`, `getHideProducts()`, `getCountdownMode()`, `getCountdownLeadHours()`, `getCustomerIds()`, `getCustomerGroupIds()`, plus `SaleEvent`
- `SaleUpdateEvent($saleId)`: `getSaleId()`, `getChapo()`, `getDescription()`, `getPostscriptum()`, `getActive()`, `getEndDate()`, `getPriceOffsetType()`, `getStartDate()`, `getDisplayInitialPrice()`, `getPriceOffsets()`, `getProducts()`, `getProductAttributes()`, plus `SaleCreateEvent`
- `SaleDeleteEvent($saleId)`: `getSaleId()`, plus `SaleEvent`
- `SaleToggleActivityEvent($sale)`: same as `SaleEvent`
- `SaleClearStatusEvent($sale)`: same as `SaleEvent`
- `ProductSaleStatusUpdateEvent($sale)`: same as `SaleEvent`
- `SaleProductsQueryEvent($sale, $query)`: `getSale()`, `getQuery()`, `keepExcludedProductsPromoStatus()`, `isExcludedProductsPromoStatusKept()`
- `SaleActiveStatusCheckEvent($sale)`: same as `SaleEvent`

### Search dictionary

| Constant | Value | Event class |
|---|---|---|
| `SEARCH_SYNONYM_CREATE` | `action.search.synonym.create` | `SearchSynonymWriteEvent` |
| `SEARCH_SYNONYM_UPDATE` | `action.search.synonym.update` | `SearchSynonymWriteEvent` |
| `SEARCH_SYNONYM_DELETE` | `action.search.synonym.delete` | `SearchSynonymWriteEvent` |
| `SEARCH_SYNONYM_TOGGLE` | `action.search.synonym.toggle` | `SearchSynonymWriteEvent` |
| `SEARCH_TERM_REDIRECT_CREATE` | `action.search.term_redirect.create` | `SearchTermRedirectWriteEvent` |
| `SEARCH_TERM_REDIRECT_UPDATE` | `action.search.term_redirect.update` | `SearchTermRedirectWriteEvent` |
| `SEARCH_TERM_REDIRECT_DELETE` | `action.search.term_redirect.delete` | `SearchTermRedirectWriteEvent` |
| `SEARCH_TERM_REDIRECT_TOGGLE` | `action.search.term_redirect.toggle` | `SearchTermRedirectWriteEvent` |

- `SearchSynonymWriteEvent()`: `getSynonym()`, `getLangId()`, `getTerm()`, `getSynonyms()`, `isBidirectional()`, `isActive()`
- `SearchTermRedirectWriteEvent()`: `getRedirect()`, `getLangId()`, `getTerm()`, `getTargetType()`, `getTargetId()`, `getUrl()`, `isActive()`, `isCommonTerm()`, `isCommonTermChecked()`

### Shipping zone

| Constant | Value | Event class |
|---|---|---|
| `SHIPPING_ZONE_ADD_AREA` | `action.shippingZone.addArea` | `ShippingZoneAddAreaEvent` |
| `SHIPPING_ZONE_REMOVE_AREA` | `action.shippingZone.removeArea` | `ShippingZoneRemoveAreaEvent` |

- `ShippingZoneAddAreaEvent($area_id, $shipping_zone_id)`: `getAreaId()`, `getShippingZoneId()`
- `ShippingZoneRemoveAreaEvent($area_id, $shipping_zone_id)`: same as `ShippingZoneAddAreaEvent`

### State

| Constant | Value | Event class |
|---|---|---|
| `STATE_CREATE` | `action.createState` | `StateCreateEvent` |
| `STATE_UPDATE` | `action.updateState` | `StateUpdateEvent` |
| `STATE_DELETE` | `action.deleteState` | `StateDeleteEvent` |
| `STATE_TOGGLE_VISIBILITY` | `action.toggleCountryVisibility` | `StateToggleVisibilityEvent` |

- `StateEvent($state)`: `getState()`, `hasState()`. Deprecated since 2.4
- `StateCreateEvent($state)`: `getIsocode()`, `getLocale()`, `getTitle()`, `isVisible()`, `getCountry()`, plus `StateEvent`
- `StateUpdateEvent($state_id)`: `getStateId()`, plus `StateCreateEvent`
- `StateDeleteEvent($state_id)`: `getStateId()`, plus `StateEvent`
- `StateToggleVisibilityEvent($state)`: same as `StateEvent`

### Stock

| Constant | Value | Event class | Details |
|---|---|---|---|
| `PRODUCT_SALE_ELEMENTS_STOCK_CHANGED` | `thelia.pse.stock_changed` | `StockLevelChangedEvent` | The physical stock of sale elements changed. |
| `SALE_UNIT_STOCK_CHANGED` | `thelia.sale_unit.stock_changed` | `SaleUnitStockChangedEvent` | The own stock of sale units changed. |
| `PRODUCT_SALE_ELEMENTS_LOW_STOCK_REACHED` | `thelia.pse.low_stock_reached` | `LowStockReachedEvent` | A stock went from above its low stock threshold to at or under it. |
| `STOCK_RESERVED` | `thelia.pse.stock_reserved` | `StockReservedEvent` | A cart started to hold the stock of some of its lines. |
| `STOCK_RELEASED` | `thelia.pse.stock_released` | `StockReleasedEvent` | A cart stopped holding the stock of some of its lines. |

- `StockLevelChangedEvent($changes)`: `getChanges()`
- `SaleUnitStockChangedEvent($changes)`: same as `StockLevelChangedEvent`
- `LowStockReachedEvent($productSaleElementsId, $quantity, $threshold, $saleUnitId)`: `getSaleUnitId()`, `getProductSaleElementsId()`, `getQuantity()`, `getThreshold()`
- `StockReservationEvent($cartId, $lines)`: `getCartId()`, `getLines()`
- `StockReservedEvent($cartId, $lines)`: same as `StockReservationEvent`
- `StockReleasedEvent($cartId, $lines)`: same as `StockReservationEvent`

`getChanges()` returns `StockLevelChange` objects, which expose `$productSaleElementsId`, `$previousQuantity`, `$newQuantity` and `$saleUnitId`.

`getLines()` returns `StockReservationLine` objects, which expose `$cartItemId`, `$productSaleElementsId` and `$quantity`.

### Subscriptions

| Constant | Value | Event class |
|---|---|---|
| `SUBSCRIPTION_CREATE` | `action.subscription.create` | `SubscriptionEvent` |
| `SUBSCRIPTION_STATUS_CHANGE` | `action.subscription.statusChange` | `SubscriptionStatusChangeEvent` |
| `SUBSCRIPTION_INSTALLMENT_PAID` | `action.subscription.installmentPaid` | `SubscriptionInstallmentEvent` |
| `SUBSCRIPTION_INSTALLMENT_FAILED` | `action.subscription.installmentFailed` | `SubscriptionInstallmentEvent` |

- `SubscriptionEvent($subscription)`: `getSubscription()`
- `SubscriptionStatusChangeEvent($subscription, $previousStatus, $newStatus, $actorType, $actorId, $note)`: `getPreviousStatus()`, `getNewStatus()`, `getActorType()`, `getActorId()`, `getNote()`, plus `SubscriptionEvent`
- `SubscriptionInstallmentEvent($subscription, $installment, $result, $order)`: `getInstallment()`, `getResult()`, `getOrder()`, plus `SubscriptionEvent`

### Tax

| Constant | Value | Event class | Details |
|---|---|---|---|
| `TAX_CREATE` | `action.createTax` | `TaxEvent` | |
| `TAX_UPDATE` | `action.updateTax` | `TaxEvent` | |
| `TAX_DELETE` | `action.deleteTax` | `TaxEvent` | |
| `TAX_GET_TYPE_SERVICE` | `action.getTaxService` | `TaxEvent` | |
| `TAX_GET_CALCULATOR` | `action.getTaxCalculator` | `TaxCalculatorEvent` | Code without a container asks for a tax calculator. |
| `TAX_GET_CART_CALCULATOR` | `action.getCartTaxCalculator` | `CartTaxCalculatorEvent` | Code without a container asks for the tax calculator of one cart. |

- `TaxEvent($tax)`: `hasTax()`, `getTax()`, `getDescription()`, `getId()`, `getTitle()`, `getLocale()`, `getType()`, `getRequirements()`, `getTaxTypeService()`
- `TaxCalculatorEvent()`: `hasTaxCalculator()`, `getTaxCalculator()`
- `CartTaxCalculatorEvent($cart)`: `getCart()`, plus `TaxCalculatorEvent`

### Tax rules

| Constant | Value | Event class |
|---|---|---|
| `TAX_RULE_CREATE` | `action.createTaxRule` | `TaxRuleEvent` |
| `TAX_RULE_UPDATE` | `action.updateTaxRule` | `TaxRuleEvent` |
| `TAX_RULE_DELETE` | `action.deleteTaxRule` | `TaxRuleEvent` |
| `TAX_RULE_SET_DEFAULT` | `action.setDefaultTaxRule` | `TaxRuleEvent` |
| `TAX_RULE_TAXES_UPDATE` | `action.updateTaxesTaxRule` | `TaxRuleEvent` |

- `TaxRuleEvent($taxRule)`: `hasTaxRule()`, `getTaxRule()`, `getDescription()`, `getId()`, `getTitle()`, `getLocale()`, `getCountryList()`, `getCountryDeletedList()`, `getTaxList()`

### Translation

| Constant | Value | Event class |
|---|---|---|
| `TRANSLATION_GET_STRINGS` | `action.translation.get_strings` | `TranslationEvent` |
| `TRANSLATION_WRITE_FILE` | `action.translation.write_file` | `TranslationEvent` |

- `TranslationEvent()`: `getDirectory()`, `getMode()`, `getLocale()`, `getDomain()`, `getTranslatableStrings()`, `getTranslatableStringCount()`, `getTranslationFilePath()`, `getTranslatedStrings()`, `isCreateFileIfNotExists()`, `getCustomFallbackStrings()`, `getGlobalFallbackStrings()`, `isDeveloperMode()`

### URLs and PDF

| Constant | Value | Event class | Details |
|---|---|---|---|
| `GENERATE_REWRITTENURL` | `action.generate_rewritenurl` | `GenerateRewrittenUrlEvent` | Thelia generates a rewritten URL. |
| `GENERATE_PDF` | `thelia.generatePdf` | `PdfEvent` | |

- `GenerateRewrittenUrlEvent($object, $locale)`: `getLocale()`, `getObject()`, `isRewritten()`, `getUrl()`
- `PdfEvent($content, $orientation, $format, $lang, $unicode, $encoding, $marges, $fontName, $templateName, $fileName, $object)`: `getContent()`, `getPdf()`, `hasPdf()`, `getEncoding()`, `getFormat()`, `getLang()`, `getMarges()`, `getOrientation()`, `getUnicode()`, `getFontName()`, `getTemplateName()`, `getFileName()`, `getObject()`

### Webhooks

| Constant | Value | Event class |
|---|---|---|
| `WEBHOOK_SUBSCRIPTION_CREATE` | `action.webhook.subscription.create` | `WebhookSubscriptionEvent` |
| `WEBHOOK_SUBSCRIPTION_UPDATE` | `action.webhook.subscription.update` | `WebhookSubscriptionEvent` |
| `WEBHOOK_SUBSCRIPTION_DELETE` | `action.webhook.subscription.delete` | `WebhookSubscriptionEvent` |
| `WEBHOOK_SUBSCRIPTION_ROTATE_SECRET` | `action.webhook.subscription.rotate_secret` | `WebhookSubscriptionEvent` |
| `WEBHOOK_SUBSCRIPTION_TEST` | `action.webhook.subscription.test` | `WebhookSubscriptionEvent` |
| `WEBHOOK_DELIVERY_REPLAY` | `action.webhook.delivery.replay` | `WebhookDeliveryEvent` |

- `WebhookSubscriptionEvent()`: `getSubscription()`, `getTitle()`, `getUrl()`, `getEvents()`, `getPayloadMode()`, `getStatus()`, `getGeneratedSecret()`, `getTestDelivery()`
- `WebhookDeliveryEvent()`: `getDelivery()`

### Shared event classes

These classes serve the events of several sections. Most event classes extend the abstract `ActionEvent`. `ToggleVisibilityEvent` and `CachedFileEvent` are only raised through the classes that extend them.

- `DefaultActionEvent()`
- `UpdatePositionEvent($objectId, $mode, $position, $referrerId)`: `getMode()`, `getPosition()`, `getObjectId()`, `getReferrerId()`
- `UpdateFilePositionEvent($query, $object_id, $mode, $position)`: `getQuery()`, plus `UpdatePositionEvent`
- `UpdateSeoEvent($object_id, $locale, $url, $meta_title, $meta_description, $meta_keywords)`: `getObjectId()`, `getLocale()`, `getUrl()`, `getMetaTitle()`, `getMetaDescription()`, `getMetaKeywords()`, `getObject()`
- `ViewCheckEvent($view, $view_id)`: `getView()`, `getViewId()`
- `FileCreateOrUpdateEvent($parentId)`: `getModel()`, `getParentId()`, `getUploadedFile()`, `getParentName()`, `getOldModel()`
- `FileDeleteEvent($fileToDelete)`: `getFileToDelete()`
- `FileToggleVisibilityEvent($query, $object_id)`: `getQuery()`, plus `ToggleVisibilityEvent`
- `CachedFileEvent()`: `getFileUrl()`, `getCacheFilepath()`, `getSourceFilepath()`, `getCacheSubdirectory()`
- `ToggleVisibilityEvent($object_id)`: `getObjectId()`, `getObject()`

## Events dispatched under their class name

These events have no constant in `TheliaEvents`, so you subscribe to the class itself, for example `ProductSearchedEvent::class`.

### Product searches

`Thelia\Core\Event\Product\ProductSearchedEvent`, added in 3.2, is raised once per product search a shopper submits, so a module can keep a search log whatever runs the search. Flexy raises it on the first page of results only. The front API also raises it, for the first page of a product collection asked with a `title` filter and `searchSubmitted=true`. Suggestions shown while typing and further pages of the same results are not searches.

PHP resolves `::class` without loading the class, so the same subscriber also loads on a core older than 3.2, where the event does not exist and is never raised.

- `ProductSearchedEvent($term, $locale, $hits)`: `getTerm()`, `getLocale()`, `getHits()`

`getTerm()` is the submitted term, `getLocale()` the locale of the search and `getHits()` the number of products found.

```php
<?php

namespace MyModule\EventListener;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Thelia\Core\Event\Product\ProductSearchedEvent;

class SearchLogListener implements EventSubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return [ProductSearchedEvent::class => 'onProductSearched'];
    }

    public function onProductSearched(ProductSearchedEvent $event): void
    {
        // $event->getTerm(), $event->getLocale(), $event->getHits()
    }
}
```

### Suppliers

| Event class | Dispatched when |
|---|---|
| `SupplierCreatedEvent`, `SupplierUpdatedEvent`, `SupplierDeletedEvent` | A supplier is created, changed (contacts, closures and activation included) or deleted |
| `SupplierLinksChangedEvent` | The suppliers of some product sale elements change |
| `SupplierOrderCreatedEvent`, `SupplierOrderLinesChangedEvent` | A supplier order is created, or a line of an open order changes |
| `SupplierOrderSentEvent` | A supplier order is sent. `isEmailed()` tells whether it went by e-mail |
| `SupplierOrderStateChangedEvent` | A supplier order changes state, from `getFrom()` to `getTo()` |
| `SupplierOrderReceivedEvent`, `SupplierOrderReceptionCancelledEvent` | A reception is recorded or cancelled, available with `getReception()` |

These classes live in `Thelia\Domain\Purchasing\Event`.

- `SupplierEvent($supplier)`: `getSupplier()`
- `SupplierCreatedEvent($supplier)`: same as `SupplierEvent`
- `SupplierUpdatedEvent($supplier)`: same as `SupplierEvent`
- `SupplierDeletedEvent($supplierId)`: `getSupplierId()`
- `SupplierLinksChangedEvent($productSaleElementsIds)`: `getProductSaleElementsIds()`
- `SupplierOrderEvent($supplierOrder)`: `getSupplierOrder()`
- `SupplierOrderCreatedEvent($supplierOrder)`: same as `SupplierOrderEvent`
- `SupplierOrderLinesChangedEvent($supplierOrder)`: same as `SupplierOrderEvent`
- `SupplierOrderSentEvent($supplierOrder, $emailed)`: `isEmailed()`, plus `SupplierOrderEvent`
- `SupplierOrderStateChangedEvent($supplierOrder, $from, $to)`: `getFrom()`, `getTo()`, plus `SupplierOrderEvent`
- `SupplierOrderReceivedEvent($supplierOrder, $reception)`: `getReception()`, plus `SupplierOrderEvent`
- `SupplierOrderReceptionCancelledEvent($supplierOrder, $reception)`: `getReception()`, plus `SupplierOrderEvent`

### Impersonation

| Event class | Dispatched when |
|---|---|
| `ImpersonationStartedEvent`, `ImpersonationEndedEvent` | An administrator starts or stops acting on behalf of a customer |

These classes live in `Thelia\Domain\Sales\Impersonation\Event`.

- `ImpersonationStartedEvent($marker)`: `$marker`
- `ImpersonationEndedEvent($marker, $reason)`: `$marker`, `$reason`

### API resources

| Event class | Dispatched when |
|---|---|
| `ItemProviderQueryEvent` | The query that reads one resource is created and not run yet |
| `CollectionModelsLoadedEvent` | The models of a collection are loaded, before they become resources |
| `ModelToResourceEvent` | A model is about to become a resource, or has just become one |
| `ResourcePersistedEvent` | A resource was written or deleted through the API |

These classes live in `Thelia\Api\Bridge\Propel\Event`. `ModelToResourceEvent` is the exception to the rule above, as you listen to its own constants `ModelToResourceEvent::BEFORE_TRANSFORM` and `AFTER_TRANSFORM`.

- `ItemProviderQueryEvent($query, $operation, $uriVariables, $context, $resourceClass)`: `getQuery()`, `getOperation()`, `getUriVariables()`, `getContext()`, `getResourceClass()`
- `CollectionModelsLoadedEvent($resourceClass, $models, $context)`: `getResourceClass()`, `getModels()`, `getContext()`
- `ModelToResourceEvent($model, $parentModel, $context)`: `getContext()`, `getResource()`, `getModel()`, `getParentModel()`
- `ResourcePersistedEvent($resourceClass, $model, $operation)`: `getResourceClass()`, `getModel()`, `isCreate()`, `isDelete()`

### Other events

| Event class | Dispatched when |
|---|---|
| `IsAdminEnvEvent` | The core has decided whether a request belongs to the back office. `setIsAdminEnv()` changes the answer |
| `PseByProductEvent`, `AttributeAvProductEvent` | The front office reads the combinations of a product, or the attribute values they use |
| `ExpressPaymentNotPlacedEvent` | A module vouched for an express payment that led to no new order. See [Express payment](../features/express-payment.md) |
| `FailedJobRemovedEvent` | A failed background job is deleted from the back office |

`PseByProductEvent` lives in `Thelia\Core\Event\ProductSaleElement`, `AttributeAvProductEvent` in `Thelia\Core\Event\Attribute`, `ExpressPaymentNotPlacedEvent` in `Thelia\Core\Event\Checkout`, `IsAdminEnvEvent` in `Thelia\Core\Event` and `FailedJobRemovedEvent` in `Thelia\Messenger\Event`.

- `IsAdminEnvEvent($request)`: `isAdminEnv()`, `getRequest()`
- `PseByProductEvent($productSaleElements)`: `getProductSaleElements()`
- `AttributeAvProductEvent($attributes)`: `getAttributes()`
- `ExpressPaymentNotPlacedEvent($paymentModuleCode, $cart, $answer, $reason)`: `getPaymentModuleCode()`, `getCart()`, `getAnswer()`, `getReason()`, `wasAlreadyPlaced()`
- `FailedJobRemovedEvent($message)`: `$message`

`AccessoryEvent`, `CategoryAssociatedContentEvent`, `ProductAssociatedContentEvent` and `SessionEvent` still exist in `Thelia\Core\Event`, but the core no longer raises them.
