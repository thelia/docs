---
title: module:activate
---

## Description
Activate a module

## Usage
```shell
module:activate [options] [--] <module>
```

## Arguments
- `module`                    module to activate

## Options
- `--with-dependencies`  activate module recursively
- `--no-throw`             Don't throw an exception on error


## Example
To activate the TheliaLibrary module without failing on an error:
```shell
php Thelia module:activate --no-throw TheliaLibrary
```