---
title: Search Log
sidebar_position: 18
---

# Search Log

Added in Thelia 3.5.

The shop keeps a log of what its shoppers search for, so the back office can show which terms are
searched, which find nothing, and which lead to a cart. The log is written by the core, whatever
runs the search: the search of the theme, a search module such as TntSearch, or a storefront that
searches through the API.

## What is written

One row of the `search_log` table per search the shopper submits:

| Column | Content |
| --- | --- |
| `term` | The term as the search dictionary compares it: lower case, without accents, single spaced, cut to 255 characters |
| `lang_id` | The language of the search |
| `result_count` | The number of products found |
| `converted` | `1` when the next cart addition of the visit followed this search |
| `search_key` | A random key drawn for this search, used only to mark the conversion |
| `created_at` | The date of the search |

No address, session or customer identifier is written. The key is kept in the session, which a
logged search starts when the visit has none yet, so the first search of a new visitor counts too.
A search left out of the log starts no session, and neither does a search made through the API,
where only a session the client already holds keeps the key. A search the per-client limit turns
away is not the last search of the visit, and a cart addition that follows credits nothing.

A term is left out of the log when it holds an e-mail address, a phone number (international, or
French, ten digits starting with 0), a card number or an IBAN, when it is longer than 1,000
characters, or when it is not valid UTF-8. Phone numbers in other national formats, written
without their country code, are not recognised.

## Which searches count

A front theme announces each search the shopper submits by dispatching
`Thelia\Core\Event\Product\ProductSearchedEvent`. Flexy does it once per submitted search, on the
first page of results: the suggestions shown while typing, the further pages and the reloads of
the same results are not counted.

A storefront that searches through the API announces a search by reading the first page of the
products with the `title` filter and `searchSubmitted=1`:

```http
GET /api/front/products?title=red%20shoes&searchSubmitted=1&locale=fr_FR
```

The core then logs the term, the language of `locale` (the shop language when it is absent or not
active) and the total of the collection. Without `searchSubmitted`, with a `page` other than `1`,
or with an empty `title`, nothing is logged, so the suggestions shown while typing stay out of
the log as long as they leave the parameter out.

The next cart addition of the visit marks the last search as converted, except for a product a
promotion offers. A later search ends the previous one, so an addition is never credited to an
older search.

## Settings

| Configuration variable | Default | Meaning |
| --- | --- | --- |
| `search_log_enabled` | `1` | `0` turns the log off |
| `search_log_sample_rate` | `100` | Share of the searches written, in percent, chosen at random |
| `search_log_retention_days` | `90` | Days a search stays in the log |

A client address logs 30 searches a minute at most. Behind a reverse proxy or a CDN, the address
is the shopper's only once the proxy is declared in `trusted_proxies`. Otherwise every shopper
shares the same limit. The address is never written in the table.

With sampling, the screens count the searches sampled, not all the searches of the shop.

## Retention

The log holds what shoppers type, which may be personal data typed by mistake that the filter did
not recognise. `maintenance:purge` deletes the rows older than `search_log_retention_days`, by
batches of 1,000, and reports the count on its `Search log` line:

```shell
php Thelia maintenance:purge --dry-run
php Thelia maintenance:purge
```

Record this retention in the GDPR register. See
[Personal data](../security/personal-data.md#retention-not-keeping-what-is-no-longer-needed).

## Writing in the background

Nothing is written while the page is served. The rows leave at the end of the request as
`RecordSearch` and `MarkSearchConverted` messages on the `async` transport. When
`MESSENGER_TRANSPORT_DSN` is empty they are handled at the end of the request. Otherwise a worker
writes them. A message the transport refuses is written at once instead, and the search is served
as usual.

The search and its conversion may be handled in either order, with several workers or a message
retried. A conversion handled first waits in a row with an empty term, which the search fills when
it is written. Such a row is left out of every figure. When its search never comes, the purge
removes it with the rest.

## Back-office screens

The default-twig back office shows the log under **Statistics**, in **Customer searches** and **Searches without results**:

- **Searched terms** (`/admin/reports/search/terms`): each term of the period with its searches,
  average results, conversions, conversion rate and the searches of the previous period of the
  same length, sortable by trend.
- **Searches without results** (`/admin/reports/search/without-results`): the terms whose searches
  found nothing, from the most frequent. A term leaves the list when its last search of the period
  found products, or when a redirection answers it since.

Both screens export to CSV and filter by language and by part of the term. From a term, a shortcut
opens the synonym or redirection form of the search dictionary, prefilled. The dashboard shows the
number of searches without results of the last seven days: the searches of the terms the
**Searches without results** screen lists for the same period.

Reading the screens takes the `admin.search.log` right. The update to 3.5 gives it, read only, to
every profile that could read the products.

## For developers

`Thelia\Domain\Search\Log\Statistics\SearchLogStatistics` computes what the screens show, in the
database and paged:

- `terms()` returns the searched terms of a period, sorted by `SearchLogTermOrder` and filtered by
  `SearchLogFilter`.
- `termsWithoutResults()` returns the terms whose searches found nothing.
- `searchesWithoutResults()` returns the number of searches of those terms, which the dashboard
  card shows.

Both paged methods return a `SearchLogPage`.

A term is counted per language. The index `idx_search_log_lang_term` covers these reads: on 500,000
rows over 90 days, a page of terms answers in about 0.5 s.
