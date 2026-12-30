---
title: hook:clean
---

## Description
Delete the module hooks so that they are recreated from the module declarations on the next container build. The positions and the active states set in the back office are restored on the recreated hooks, and the hooks removed in the back office do not come back.

## Usage
```shell 
hook:clean [options] [--] [<module>]
```

## Arguments
- `module`                   The module code to clean up

## Options
- `-y`, `--assume-yes`      Assume to answer yes to all questions


## Example
To clean the hooks of Carousel without asking for confirmation
```shell
php Thelia hook:clean -y Carousel
```