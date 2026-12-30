---
title: Feed
---

The feed loop reads the items of an Atom or RSS feed.  
`{loop type="feed" name="the-loop-name" [argument="value"], [...]}`

## Arguments {#feed-arguments}

| Argument | Description                                     | Default | Example                                |
|----------|:------------------------------------------------|:-------:|:---------------------------------------|
| timeout  | How long the feed items are cached, in minutes. | 10      | timeout="60"                           |
| url *    | An Atom or RSS feed URL.                        | null    | url="https://www.example.com/feed.xml" |

Plus the [global arguments](./global_arguments)

## Outputs

| Variable     | Value                                   |
|:-------------|:----------------------------------------|
| $AUTHOR      | The feed item author                    |
| $DATE        | the feed item date, as a Unix timestamp |
| $DESCRIPTION | the feed item description               |
| $TITLE       | The feed item title                     |
| $URL         | the feed item URL                       |

Plus the [global outputs](./global_outputs)
