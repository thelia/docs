---
title: Catalogue Search
sidebar_position: 6
---

# Catalogue Search

Two modules help a customer find a product, with a search that tolerates typing mistakes and a sort by best sales. Both are active on a fresh install and need no key.

The search of the Flexy theme is deliberately a simple search on product titles. Full-text search
is the job of a search engine module.

| Module | What it does | Default state |
| --- | --- | --- |
| TntSearch | Full-text search tolerant to typos | Active |
| BestSellers | "Best sellers" sort in listings and search | Active |

## Search without a search module

With no search module, Flexy searches the product titles, in the language of the visitor:

- A term matches the beginning of a title or of a word that follows a space, so `lair` does not find
  "Claire", and `Claire` does not find "Marie-Claire".
- Descriptions, references, brand names and category names are not searched.
- A product with no title in the current language is not found, even when a page shows it with
  the title of another language.

From Thelia 3.5, the synonyms and redirects of the search dictionary, managed in the back office,
apply to this search too.

## Typo-tolerant search (TntSearch)

### What it does

When TntSearch is active, the search page of the Flexy theme delegates to it, so a query with a typo
still finds the product. The search terms that returned no product are listed in the back office
in the [conversion report](../../back-office/conversion-report.md).

TntSearch needs no search server, since its indexes are SQLite files written by the application.

| Thelia | TntSearch | How it plugs in |
| --- | --- | --- |
| 3.4 and earlier | 4.x | Through the search interface of the Flexy theme |
| 3.5 | 5.0.0, [not released yet](https://github.com/thelia-modules/TntSearch/pull/40) | Through the [search contract of the core](#plug-in-another-search-engine) |

The rest of this section describes the 4.x line.

### Indexes

The search reads indexes stored on disk. They are built at installation, with the demo data, and
when the module is activated from the back office.

The **update in real time** setting on `/admin/module/TntSearch` is on after a first activation:
the indexes are updated at each change, so a product created or renamed in the back office is found
right away. If the setting was already chosen on the shop, an activation keeps that choice.

When the setting is off, new or changed objects are only found after a rebuild of the indexes, for
instance from a nightly cron job:

```bash
php Thelia tntsearch:indexes
```

Module: [thelia-modules/TntSearch](https://github.com/thelia-modules/TntSearch)

## Elasticsearch (ElasticProduct)

[ElasticProduct](https://github.com/thelia-modules/ElasticProduct) is meant for the same need with
an Elasticsearch server. Its authors label it alpha, and it has **not been ported to Thelia 3**:
it declares Thelia 2.2, asks for Elasticsearch 6, adds its search field through front-office hooks
with its own templates, and does not implement the search contract below. Do not plan a Thelia 3
shop on it as it is.

## Plug in another search engine

From Thelia 3.5, any engine can answer the search by implementing
`Thelia\Domain\Search\Contract\SearchEngineInterface` in a module:

| Method | Role |
| --- | --- |
| `isAvailable(): bool` | When `false`, the database answers instead |
| `index(array $documents): void` | Add or replace `SearchDocument` objects |
| `remove(string $family, array $ids, ?string $locale): void` | Remove documents of one family |
| `purge(string $family): void` | Empty the index of one family |
| `search(SearchQuery $query): SearchResult` | The matching hits, most relevant first |

The core builds the documents for products, categories, contents, folders and brands, and calls
`index()` and `remove()` when the catalogue changes. The module only talks to its engine. In the
example below, `AcmeClient` stands for the client of that engine, which you write:

```php
<?php

declare(strict_types=1);

namespace AcmeSearch\Search;

use AcmeSearch\Client\AcmeClient;
use Thelia\Domain\Search\Contract\SearchEngineInterface;
use Thelia\Domain\Search\Document\SearchDocument;
use Thelia\Domain\Search\Document\SearchHit;
use Thelia\Domain\Search\Document\SearchQuery;
use Thelia\Domain\Search\Document\SearchResult;

final readonly class AcmeSearchEngine implements SearchEngineInterface
{
    public function __construct(private AcmeClient $client)
    {
    }

    public function isAvailable(): bool
    {
        return $this->client->isUp();
    }

    /**
     * @param list<SearchDocument> $documents
     */
    public function index(array $documents): void
    {
        foreach ($documents as $document) {
            // $document->fields is [name => text]; $document->weightOf($name) ranks a field.
            $this->client->save($document);
        }
    }

    /**
     * @param list<int> $ids
     */
    public function remove(string $family, array $ids, ?string $locale): void
    {
        // A null locale stands for a document that has no language.
        $this->client->delete($family, $ids, $locale);
    }

    public function purge(string $family): void
    {
        $this->client->deleteAll($family);
    }

    public function search(SearchQuery $query): SearchResult
    {
        // Apply every criterion of the query: term, alternativeTerms (synonyms), locale,
        // families, scope, visibleOnly, limit and offset.
        $response = $this->client->search($query);

        $hits = array_map(
            static fn (array $row): SearchHit => new SearchHit($row['family'], $row['id'], $row['score']),
            $response['rows'],
        );

        // The total counts every match, not only the returned page.
        return new SearchResult($hits, $response['total']);
    }
}
```

A module that loads its services with `autoconfigure()` needs no tag, because the interface carries it.
Then build the index once:

```bash
php Thelia thelia:search:reindex
```

Run it again after you activate a language, or remove one from the `search_exclude_locales` variable,
because the core does not index the existing catalogue in that language by itself. Until then, the
engine answers with no result for the products that nobody has saved since:

```bash
php Thelia thelia:search:reindex --locale=fr_FR
```

An engine that knows it has no index for a language can throw an exception from `search()`, and the
database then answers instead.

Things to know:

- Only one engine answers, the one with the highest tag priority.
- When the engine is unavailable or throws during a search, the database answers on titles.
- A module written for the Flexy interface (`FlexyBundle\Search\ProductSearchEngineInterface`,
  as TntSearch 4.x is) takes precedence over a core engine in Flexy. Disable it first.
- Flexy asks the engine for 1,000 matching products at most, then applies visibility, sort and
  pagination itself.

### Synonyms and redirects

From Thelia 3.5, the back office keeps a dictionary per language, under **Configuration > Search >
Search synonyms** and **Search redirections**, and each list can be imported from a CSV file. It
belongs to the core, so a shop that changes engine keeps it. A redirect sends the visitor to a
product, a category, a content, a folder, a brand or a path of the shop before any engine is asked.
Synonyms reach the engine in `SearchQuery::$alternativeTerms`, and an engine that ignores them
searches the term alone.

### Other contracts

A module can add to the search without writing an engine. These interfaces, in
`Thelia\Domain\Search\Contract`, are tagged by autoconfiguration:

| Interface | What it adds |
| --- | --- |
| `SearchableDocumentProviderInterface` | A family of documents to index, next to the five of the core. Add `CountableDocumentProviderInterface` for a progress bar |
| `SearchTermRewriterInterface` | Changes the term before the search |
| `SearchTermExpanderInterface` | Gives equivalent terms |
| `SearchRedirectResolverInterface` | Sends a term to a page of the shop |

A rewriter or a redirect resolver that throws is skipped and logged.

`thelia:search:reindex` also takes `--family` to limit the run to some families, `--batch-size`,
`--purge` to empty a family before filling it again, `--queue` to hand the batches to the
`async_heavy` queue and `--restart` to forget where an interrupted run stopped. `--purge` cannot be
combined with `--locale`. See [the console commands](../../reference/cli/index.md).

## Sort by best sales (BestSellers)

### What it does

Product listings and search results get a **Best sellers** sort option (value `best_sellers_sales`
in the sort parameter). The back office lists the best-selling products on `/admin/best-sellers`.

### Settings

By default, sales are counted over the whole history of the shop. To count them over a period
only, set it on `/admin/module/BestSellers`.

Module: [thelia-modules/BestSellers](https://github.com/thelia-modules/BestSellers)
