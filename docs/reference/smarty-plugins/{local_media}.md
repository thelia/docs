---
title: "{local_media}"
---

This block gives the URL of the logo, the favicon or the banner of the store.

## Parameters

| Parameter name | Description                                                                                          |
|:---------------|:-----------------------------------------------------------------------------------------------------|
| `type`         | (mandatory) `logo`, `favicon` or `banner`                                                            |
| `width`        | A width in pixels, to resize the image                                                               |
| `height`       | A height in pixels, to resize the image                                                              |
| `resize_mode`  | `crop`, `borders` or `none`, as in the [image loop](../loops/Image.md). By default, `none` |
| `rotation`     | A rotation angle in degrees                                                                          |

A favicon in the `.ico` format is never transformed.

## Outputs

| Variable           | Description                                                    |
|:-------------------|:---------------------------------------------------------------|
| `$MEDIA_URL`       | The absolute URL of the image, empty if it cannot be processed |
| `$MEDIA_MIME_TYPE` | The MIME type of the image, only for the `favicon` type        |

## Example

```smarty
{local_media type="logo" width="200"}
    <img src="{$MEDIA_URL}" alt="{config key="store_name"}">
{/local_media}
```
