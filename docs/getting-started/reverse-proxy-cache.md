---
title: Reverse proxy cache
sidebar_position: 4.6
---

# Reverse proxy cache

A reverse proxy such as Varnish can keep the public pages of your shop and answer anonymous
visitors without running PHP. Thelia decides which pages may be kept, tells the proxy what
each page contains, and asks the proxy to forget a page when the catalogue changes.

:::note Availability
This is part of Thelia 3.3. The settings are on the store configuration screen of the
`default-twig` back office.
:::

This is the third cache of the table on the [application cache](./application-cache.md)
page, the one that holds whole pages. It is off by default, and a shop that does nothing
behaves exactly as before.

## Why a proxy cannot cache a Thelia page by default

A page is not marked as public by default, so a proxy keeps nothing, even for a page that is
the same for everybody.

An anonymous visitor who only reads pages gets no session, no session file and no cookie
(since Thelia 3.4.4). The session opens on the first write: a cart, a login, a language or a
currency other than the one the request gives, a CSRF token kept in the session or a flash
message. The RecentlyViewed module, active on a new shop, keeps the products seen in the session,
so a product page opens one while that module is on.

With the shared cache turned on, Thelia marks a public catalogue page asked by an anonymous
visitor as shareable. Everything else, a visitor with a cookie, the cart, the checkout, the
account, the API, the back office, goes through untouched.

## Turning it on

Two settings, on the store configuration screen of the back office:

| Setting | Default | Meaning |
| --- | --- | --- |
| `shared_cache_mode` | `disabled` | `disabled`: nothing changes. `announce`: adds `Surrogate-Control: max-age=<ttl>` and leaves `Cache-Control` and the cookies alone, for a proxy you configured to strip the cookies itself (see the warning below). Nothing is announced when the answer sets a cookie other than the session and the cleared cart cookie. `enabled`: removes the cookies of a shareable answer and sets `Cache-Control: public, s-maxage=<ttl>`. |
| `shared_cache_ttl` | `300` | How long a proxy may keep a page, in seconds, between 1 and 86400. |

Change them from the back office, not with an SQL `UPDATE`: the shop reads its settings
through a cache that only the application invalidates.

`shared_cache_ttl` is also the upper bound on how stale a page can be when a change raises no
purge (see [what is not purged](#what-is-not-purged)), so choose it with that in mind.

:::warning The `announce` mode trusts your proxy
In `announce` mode an answer that opens a session still carries `Set-Cookie: PHPSESSID` and
still says it is cacheable (`Surrogate-Control`). A proxy that applies `Surrogate-Control` and does not remove
the cookie keeps the session of the first visitor and serves it to everybody who follows.
Use this mode only with a proxy you configured to remove `Set-Cookie` from such an answer, as
the VCL of the [`announce` section](#the-announce-mode-with-varnish) does, and check it with
the requests of [checking that it works](#checking-that-it-works). The second answer must be
a `HIT` and the visitor must receive no `Set-Cookie`. When in doubt, use `enabled`. Thelia then
removes the cookies itself and never marks an answer that sets one as
public.
:::

## What is shared

An answer is shared only when all of these hold:

- it is a `200` to a `GET` or `HEAD` request;
- the request carries no cookie, no `Authorization` header and is not an XHR;
- the page is a home page, a category, a product, a content, a folder or a brand, the sitemap
  of the theme, or a view a module declared (see
  [keys for your own module](#keys-for-your-own-module));
- the answer does not say `Cache-Control: no-store`;
- the first segment of the path is not `admin`, `api`, `open_api`, `_components`, `_profiler`,
  `_wdt`, `account`, `checkout`, `customer`, `order`, `password`, `login`, `logout`,
  `register`, `address`, `cart-reminder` or `back-to-cart`, nor starts with one of them
  followed by `-` or `_`. Only the first segment counts: the list of views above is what
  keeps the other pages out;
- the page is not one of the subscription pages of the account (`/account/subscriptions`, and the
  detail of a subscription under it). They sit under `account`, so the path rule above already keeps
  them out, and they answer `Cache-Control: no-store` as well, since they show a customer's own
  subscriptions, payment method label and installments;
- no price depends on the visitor, which means that no catalogue price rule reserved to a named
  audience and no reserved sale is active, no price list nor catalogue restriction is assigned to
  the default customer group, and no price is hidden on the shop or on a product. Otherwise no page
  is shared;
- the page holds no CSRF token kept in the session of the visitor. A shop that shows a form on
  a shared page lists its token id in `framework.csrf_protection.stateless_token_ids`, or the
  page stays personal. The Flexy theme lists `thelia_cart_add`, `thelia_coupon_code`,
  `thelia_customer_login`, `thelia_product_listing` and `thelia_country_suggestion` (see
  [forms](../reference/forms.md));
- the [visitor country detection](../features/visitor-country.md#caching) is off;
- every resource the page read through `resources()` is one that does not depend on the
  visitor. A page that read an account, a cart, or more than 200 distinct keys stays personal. A list counts for one key.

A page that sets a cookie is never public. In `enabled` mode the cookies are removed first,
and if one cannot be removed the answer is left as it was.

A shared answer carries `Vary: X-Forwarded-Proto, X-Forwarded-Port, X-Forwarded-Host`, plus
`X-Forwarded-Prefix` and `Forwarded` when the shop trusts proxies and those headers
(`framework.trusted_headers`), because the absolute URLs of the page are built from them when
Thelia sits behind a trusted proxy. Varnish honours `Vary` on its own.

:::warning Do not let a visitor choose these headers
A page is kept for everybody. A visitor who sends `X-Forwarded-Prefix: //evil.example` to a
proxy that passes it on would get links and script addresses pointing to that host in the
page every other visitor is then served. The proxy must drop the forwarded headers a visitor
sent and set its own, which the VCL below does for `X-Forwarded-Prefix` and `Forwarded`. If
your proxy does not honour `Vary`, overwrite those headers, and vary on the host when one
installation serves several hosts.
:::

## Telling the proxy what a page contains

When the mode is not `disabled`, a catalogue page lists the objects it read in a header the
proxy can search by:

| Proxy | Header | Separator |
| --- | --- | --- |
| Varnish (xkey) | `xkey` | a space |
| Souin and other proxies that read surrogate keys | `Surrogate-Key` | `, ` |

Which header is sent follows `SHARED_CACHE_PURGER`, described below. While it is empty, both are
sent.

The keys are:

| Key | A page carries it when it read |
| --- | --- |
| `thelia` | any tagged page |
| `product-42`, `category-7`, `brand-3`, `content-9`, `folder-2` | that object |
| `products`, `categories`, `brands`, `contents`, `folders` | the list of that kind |
| `product_sale_elements`, `product_images`, `product_sale_elements_product_image`, `product_videos`, `product_sale_elements_product_video`, `product_associations`, `product_association_types`, `product_bundle_items`, `tfilters` | the list of what hangs under a product |
| `features`, `feature_values`, `attributes`, `attribute_values`, `languages`, `sales`, `countries`, `currencies`, `taxes` | the list of that resource, which a change of that resource purges with every other page |

A resource that is not one of the five first kinds is tagged by its list only, never by one
of its items, because a change can only purge a list.

### Keys for your own module

A page is shared only if everything it read through `resources()` is on the list in the
parameter `thelia.shared_cache.readable_prefixes`, or declared by a module. A path that is
not on the list makes the page personal, which is safe and costs only the gain.

A module declares what it adds by implementing
`Thelia\Core\SharedCache\SharedCacheContributorInterface` on a service the container
autoconfigures:

```php
final readonly class MyModuleSharedCache implements SharedCacheContributorInterface
{
    public function readableResources(): array
    {
        // A resource every visitor reads the same, and the keys of the pages that read it.
        return ['/api/my-module/banners' => ['my_module_banners']];
    }

    public function shareableViews(): array
    {
        // The views the module renders, shared on the same terms as those of the core.
        return ['my_module_page'];
    }
}
```

A page the module renders without `resources()` names what it shows with
`SharedCacheKeyCollector::tag('my_module_page-12')`. The module then purges its keys when
the merchant changes what they show, with `SharedCacheInvalidator::purge(['my_module_banners'])`:
the keys are sent to the proxy when the request ends. A resource or a view that nothing
purges must not be declared. HeaderHighlights declares `/api/header-highlights`, and TheliaCMS
declares its `cmspage` view, the home page it takes over included. TheliaCMS files every page
under `cms` and `cms-menu`, since its menus and settings can show on any page. Publishing a
CMS page or saving a menu purges every page. The loops, Propel queries and
Live components that read data without `resources()` are invisible to the keys, so
`shared_cache_ttl` is their only bound.

## Purging when something changes

The purge is sent when the request that changed the data ends, so the proxy is never asked
before the database is written.

| Change | Purged |
| --- | --- |
| A product, a feature value of a product, a clone, the hiding or the deletion of a combination | `product-<id>` and the lists that can show it |
| A category or a brand, the move of a category in the tree included, except the deletion of a category | the object, its list, `products` and `tfilters` |
| An image, a document or a video saved, updated, moved, hidden or deleted, the quick edit of its title included | the product, category, content, folder or brand it belongs to, as above. The medium of a module, which belongs to none of them, purges every page |
| The reorder of the media of a product, the association of an image, a document or a video with a combination | the product, as above |
| The filters of a category or of a template saved or emptied | `tfilters`, and the category when the filters are its own |
| A content | the object and the lists of contents |
| A folder | the object, `folders` and the lists of contents |
| A product, category, content, folder or brand written through the admin API | the same as its back-office edit |
| Any other catalogue model written through the API | every page |
| The save of the store configuration screen, or any write of a shop setting | every page, the setting `shared_cache_mode` included, so switching to `disabled` empties what a proxy kept |
| The deletion of a category, a customer group, a price list, a catalogue restriction, a sale, a catalogue price rule, a feature, an attribute, a product association type, a tax or a tax rule, a currency, a template, a setting, a language, a hook, a module activation, meta data, an import (from the moment it begins, so one that stops half way purges too), a change of position of contents, accessories, associations or combinations, a country, a state or a delivery area, a module updated, moved or deleted, a hook deactivated, a feature or an attribute added to or removed from every template, a translation file written, a cache clear | every page (`thelia`) |

While the mode is not `disabled`, every purge also flushes the data access cache pool, so a
page rebuilt right after a purge cannot read a stale answer. In `disabled` mode the pool is
left to its own invalidation, as before.

Nothing is sent until you configure it:

```bash
# .env.local, or the environment of the hosting

# varnish (xkey), souin or surrogate-key. Empty or "none": no purge is sent.
SHARED_CACHE_PURGER=varnish

# The proxies to purge, separated by commas. Each one is purged on its own.
# A login in an address (http://login:password@varnish:6081) is sent as basic
# authentication and never kept in the address; percent encode its reserved characters.
# An address that cannot be read is reported by its position in the list, never by its text.
SHARED_CACHE_PURGE_URLS=http://varnish:6081

# Sent in the X-Thelia-Purge-Secret header, so the proxy can refuse a purge it did not expect.
SHARED_CACHE_PURGE_SECRET=a-long-random-string
```

Thelia sends an HTTP `PURGE` to each URL, with the keys in the `xkey` header (Varnish) or the
`Surrogate-Key` header (the others). The secret is a shared password, not a signature, so keep
it in `.env.local` or the secret store of the hosting, and restrict `PURGE` to the addresses
of your web servers in the proxy as well.

A proxy that does not answer, or a wrong setting, is logged and never breaks the action of
the administrator. A proxy that is down does not keep the others from being purged. Redirects
are not followed, so the secret never leaves the host it was meant for.

A module can replace the proxy by providing its own implementation of
`Thelia\Core\SharedCache\SharedCachePurgerInterface`.

## A Varnish configuration

This configuration needs the `xkey` module of `varnish-modules`, which the official `varnish`
Docker image carries. It was tried against Varnish 7.6.

```vcl
vcl 4.1;

import xkey;

backend default {
    .host = "127.0.0.1";   // the web server running Thelia
    .port = "8080";
}

// The addresses allowed to purge: the web servers running Thelia.
acl purgers {
    "127.0.0.1";
}

sub vcl_recv {
    // A visitor must not choose the headers Thelia builds the links of a kept page from.
    // Remove X-Forwarded-Prefix too only if no component of yours sets it on purpose.
    unset req.http.X-Forwarded-Prefix;
    unset req.http.Forwarded;

    if (req.method == "PURGE") {
        if (!client.ip ~ purgers) {
            return (synth(405, "Not allowed"));
        }
        // Must be the value of SHARED_CACHE_PURGE_SECRET.
        if (req.http.X-Thelia-Purge-Secret != "a-long-random-string") {
            return (synth(403, "Wrong secret"));
        }
        if (!req.http.xkey) {
            return (synth(400, "No key"));
        }
        set req.http.n-gone = xkey.purge(req.http.xkey);
        return (synth(200, "Purged " + req.http.n-gone));
    }
}

// Optional: tells you at a glance whether a page came from the cache.
sub vcl_deliver {
    if (obj.hits > 0) {
        set resp.http.X-Cache = "HIT";
    } else {
        set resp.http.X-Cache = "MISS";
    }
}
```

In `enabled` mode nothing else is needed. The default behaviour of Varnish already does the
rest: it does not look up a request that carries a cookie, it does not store an answer that
sets one, it reads `s-maxage` and it honours `Vary`.

If TLS ends in front of Varnish, the component that ends it must set `X-Forwarded-Proto`, and
Thelia must trust the proxies that forward to it (`TRUSTED_PROXIES`, see
[rate limiting](../api/rate-limiting.md)), otherwise the absolute URLs of a cached page are
built with the wrong scheme.

### The `announce` mode with Varnish

In `announce` mode the answer keeps its cookies and its `Cache-Control: private`, so
Varnish stores nothing until you tell it to trust `Surrogate-Control`, and the VCL below is
what keeps the session cookie out of the cache. Without its `unset beresp.http.Set-Cookie`,
a proxy that stores the answer would serve one visitor's session to the others. Add this to the VCL
and keep the `PURGE` and `vcl_deliver` parts above. This addition was tried against Varnish 7.6:

```vcl
import std;

sub vcl_backend_response {
    if (beresp.http.Surrogate-Control ~ "max-age=[0-9]+") {
        set beresp.ttl = std.duration(regsub(beresp.http.Surrogate-Control, ".*max-age=([0-9]+).*", "\1") + "s", 0s);
        unset beresp.http.Set-Cookie;
    }
}
```

A page without `Surrogate-Control`, and every request that carries a cookie, still goes
through to Thelia. Use this mode when you want the cookie removal to be yours to control.
Otherwise `enabled` does the same with less to configure.

### Souin and other surrogate key proxies

Use `SHARED_CACHE_PURGER=souin` or `surrogate-key`. The keys are sent in `Surrogate-Key`,
separated by `, `, and the purge is a `PURGE` with that header.

What was tried: the standalone `darkweak/souin` image, with a minimal configuration in front of
a shop, stored the pages, served them back (`Cache-Status: Souin; hit`) and kept their
`Surrogate-Key` header. The purge was not demonstrated: that image passed Thelia's `PURGE /`
on to the web server, which refused it, and its `/souin-api` route was not active in that
configuration. The `surrogate-key` driver was not tried against any proxy. Find the purge route
of your proxy in its documentation and check it with the requests of
[checking that it works](#checking-that-it-works) before relying on it.

## Checking that it works

Check with `APP_ENV=prod`. In `dev`, the profiler sets a cookie of its own on every answer, so no
page is shared.

1. Turn the mode to `enabled`, then request a product page twice without a cookie:

   ```bash
   curl -s -D - -o /dev/null https://shop.example.org/product-slug | grep -i -E "^(x-cache|cache-control|set-cookie|xkey|age)"
   curl -s -D - -o /dev/null https://shop.example.org/product-slug | grep -i -E "^(x-cache|age)"
   ```

   The first answer is a `MISS`, has `Cache-Control: public, s-maxage=...`, an `xkey`
   header and no `Set-Cookie`. The second is a `HIT`.

2. Request the same page with a cookie (`-H 'Cookie: PHPSESSID=x'`): it must be a `MISS`
   every time and must never be shared with the visitor without a cookie.

3. Edit that product in the back office, then request the page again: a `MISS` with the new
   content, then a `HIT`. If the page stays a `HIT` with the old content, read the log of the
   shop for a purge failure and check `SHARED_CACHE_PURGE_URLS` and the secret.

## What is not purged

These changes purge nothing, so a shared page can be out of date by up to
`shared_cache_ttl`:

- the stock sold by an order;
- a page that read data through a loop or a Live component that is not in `resources()`.

The countdown of a running sale is computed when the page is built, so it can be late by up
to `shared_cache_ttl`, and a sale that starts or ends is only noticed when the sale status
is next updated.

## Limits

- The proxy must ignore, for lookup, the requests that carry a cookie, because those are never
  shared. Varnish does so by default.
- A module that sets its own cache headers on a response of the views above can have them
  replaced when the mode is `enabled`. TheliaCMS steps aside, because once it declares its view, the
  core writes the headers of its pages.
- A module or a theme that reads a resource through `resources()` that is not on the list of
  visitor independent ones keeps every page personal, on purpose. An older release of
  HeaderHighlights reads `/api/header-highlights` on every page without declaring it, so no
  page of the shop is shared. When a page stays `private` with the mode `enabled`, look first
  at the modules that add something to every page.
- A module that personalises a page without a cookie, by IP address or by a request header,
  is invisible to the policy and would be served to everyone. Do not install it behind a
  shared cache, or have it set `Cache-Control: no-store` on its answers. `private` is not
  enough: Symfony sets it on every answer that touched the session, so it cannot be told
  apart, and Thelia replaces it on a page it shares.
- The purge is synchronous, at the end of the request. A proxy that does not answer holds the
  request for up to 5 seconds, on a server that cannot close the connection to the browser
  first (mod_php, the development server).
- Measure before concluding. Compare `curl -w '%{time_starttransfer}'` three times on a page
  without and with the cache, and read the number of SQL queries with
  `SHOW GLOBAL STATUS LIKE 'Questions'` before and after a request. The gain depends on the
  shop, its theme and its hosting, so measure it on yours.
