---
title: Release Policy
sidebar_position: 4
---

# Release Policy

This page describes how Thelia 3 releases are numbered and branched, and what a shop or a
module can expect from one release to the next. It applies from 3.1.0 onwards.

## One trunk

Every change lands on `main`, and `main` is always taggable. There is no long-lived development
branch waiting for a release, and no branch per upcoming version. What is on `main` is what the next
tag will carry.

## The number is read from the content, at tag time

The version number is not decided by a calendar or announced in advance. When a release is
cut, its content decides:

- the tag carries a feature, a new setting or a schema change, so it is a minor release
  (3.1.0, 3.2.0, and so on);
- the tag carries only fixes, performance work and tests, so it is a patch release (3.1.1).

Merging a feature therefore means *the next tag will be a minor release*, never *a minor
release has to be published now*. Several features can accumulate on `main` and ship in the
same minor.

## A feature ships switched off

Any feature that touches a customer path or the database schema arrives disabled by default.
A shop that updates keeps the behaviour it had, and turns the feature on when it wants it,
from a setting or an environment variable.

There are two exceptions, and the upgrade page of the version names each of them. A default that
protects accounts or personal data applies to every shop, as the password rules of 3.5 do. A
screen or a log that changes nothing for the customer can also start on, provided a setting or a
right turns it off.

This keeps `main` publishable at all times. It also limits the risk of an update to a minor release,
because the shop behaves as before until somebody turns a feature on.

## Maintenance branches

A maintenance branch is created the day a fix has to ship without shipping what is on
`main`, and not before. Cutting `3.1` from the `3.1.0` tag works just as well six months
later as on the day of the release, because a tag is a fixed point.

Until then, a fix ships from the trunk, in the next patch or minor release.

The `3.1`, `3.2`, `3.3` and `3.4` branches exist for this reason. 3.1.2 and 3.2.1, for instance,
shipped from the first two without what `main` held at the time. Which series still receive fixes is listed in the
[security policy](../security/security-policy.md#supported-versions).

## Compatibility promise

Within the 3.x line:

- an API, a service, an event or a method that has to go is **deprecated in a minor
  release**, keeping its behaviour, and documented as such in the release notes;
- it is **removed in a major release**, never in a minor or a patch one.

The full rules are in the core's
[backward compatibility promise](https://github.com/thelia/thelia/blob/main/BC-PROMISE.md). It was
written down in October 2026, during the 3.2 line. Two earlier minor releases removed code before
that, and their release notes list these removals under breaking changes:

- 3.1.0 removed the product price filter
  `Thelia\Api\Bridge\Propel\Filter\CustomFilters\Filters\PriceFilter`, which nothing called. See
  the [3.1.0 release notes](https://github.com/thelia/thelia/releases/tag/3.1.0).
- 3.2.0 stopped requiring the Smarty back office, `thelia/backoffice-default-template`, and with it
  the classes of `Thelia\Controller\Admin` and `Thelia\Form` that came with that package.
  `Thelia\Form\Lang\LangUrlEvent` now ships with the core, under the same name. See
  [The Smarty back-office is gone](./from-3.1-to-3.2.md#the-smarty-back-office-is-gone) and the
  [3.2.0 release notes](https://github.com/thelia/thelia/releases/tag/3.2.0).

The 3.4 and 3.5 releases also depart from the promise. [Breaking changes](./breaking-changes.md) says
what to do for each entry.

The promise leaves out the PHP classes of the `Purchasing`, `OrderApproval`, `Quote`, `Credit` and
`Company` domains, under `Thelia\Domain`. They are new in 3.5 and their signatures can still change
in 3.6. The tables, events, routes and API resources of these features are covered.

The version a module requires in its `Config/module.xml` is a minimum, compared with `>=`
against the running core:

```xml
<thelia>3.0.0</thelia>
```

A module that declares `3.0.0` keeps activating on a 3.1 or a 3.2 shop. Raise the constraint
only when the module starts using something a later release added.

## PHP versions

Thelia 3.5 runs on PHP 8.3, 8.4 and 8.5. It is the last minor version that supports PHP 8.3, and the
next one will require PHP 8.4 or later. PHP 8.5 is the recommended version.

## Reading the release notes

Each release ships its notes on the
[GitHub release](https://github.com/thelia/thelia/releases) of `thelia/thelia`, with three
sections worth reading before an update: the security fixes, the behaviour changes that
apply without being asked for, and the breaking changes. The update procedure itself is on
[Update](./update.md).
