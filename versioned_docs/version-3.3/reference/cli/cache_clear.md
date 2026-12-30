---
title: thelia:cache:clear
---

## Description
Invalidate the application, assets, image and document caches. Symfony's own `cache:clear` is a different command, which only empties the container cache: see [Application cache](../../getting-started/application-cache.md).

## Usage
```shell
thelia:cache:clear [options]
```

## Options
- `--without-assets`    Do not clear the assets cache in the web space
- `--with-images`       Clear images generated in `image_cache_dir_from_web_root` or `web/cache/images` directory
- `--with-documents`    Clear documents generated in `document_cache_dir_from_web_root` or `web/cache/documents` directory


## Example
```shell
php Thelia thelia:cache:clear
```
