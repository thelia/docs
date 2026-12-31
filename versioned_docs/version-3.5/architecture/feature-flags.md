---
title: Feature Flags
sidebar_position: 8
---

# Feature Flags

A feature flag lets the core or a module ship a feature before it becomes the normal behaviour. The code is released, and the feature stays off until the flag is switched on. Each flag announces the version it is removed in. On that version the flag goes, along with the branch of code it guarded, and the feature becomes standard.

A flag is not a setting. A setting stays, whereas a flag is temporary. A module still switches its features on and off by being activated or deactivated, and flags are for a feature delivered over several versions.

## Declaring a flag

The core lists its flags in one class, `Thelia\Domain\FeatureFlag\CoreFeatureFlags`. A module declares its own in a class that implements `FeatureFlagProviderInterface`. The interface is autoconfigured, so the class needs no service definition of its own.

```php
namespace MyModule\FeatureFlag;

use Thelia\Domain\FeatureFlag\FeatureFlag;
use Thelia\Domain\FeatureFlag\FeatureFlagProviderInterface;

final readonly class MyModuleFeatureFlags implements FeatureFlagProviderInterface
{
    public function featureFlags(): iterable
    {
        yield new FeatureFlag(
            key: 'my_module_new_label_printing',
            description: 'Print the labels with the new carrier API.',
            introducedIn: '2.1',
            removedIn: '2.3',
            editableByMerchant: true,
            translationDomain: 'mymodule',
        );
    }
}
```

| Argument | Meaning |
| --- | --- |
| `key` | Lower case letters, digits and underscores. Prefix it with the module code so it does not clash with another module. |
| `description` | What the flag switches, in English. The back office translates it in `translationDomain`. |
| `introducedIn`, `removedIn` | Versions of the code that declares the flag (the core version for the core, the module version for a module). `removedIn` is required and must come after `introducedIn`. |
| `defaultValue` | The value when nothing else decides. `false` unless given. |
| `editableByMerchant` | `true` for a flag the merchant may switch from the back office. `false`, the default, for a technical flag. |

A key that is not declared cannot be read: `FeatureFlags::isEnabled()` throws `UnknownFeatureFlagException`. A mistyped key fails loudly instead of reading as off. Two declarations of the same key are refused.

## Reading a flag

In PHP, inject `Thelia\Domain\FeatureFlag\FeatureFlags`:

```php
if ($this->featureFlags->isEnabled('my_module_new_label_printing')) {
    // the new behaviour
}
```

In any template (front office, back office, e-mail, PDF):

```twig
{% if feature_flag('my_module_new_label_printing') %}
    …
{% endif %}
```

Read a flag once and pass the result down, rather than calling it inside a loop. Reading the same flag again in a request costs no query, because the value comes from the configuration snapshot the shop already keeps.

A flag reads the same in a command, a background worker and a page. Before the database can be reached (kernel boot, installation), it reads as its default.

## Where the value comes from

By priority:

1. The environment variable `FEATURE_FLAG_<KEY>`, for example `FEATURE_FLAG_MY_MODULE_NEW_LABEL_PRINTING`.
2. The store setting `feature_flag.<key>`, written by the back office. Only for a flag the merchant may switch.
3. The default of the flag.

Each source holds yes or no: `1`, `true`, `on`, `yes`, or `0`, `false`, `off`, `no`. `0` is a value, so a flag switched off stays off, even when its default is on. An empty or unreadable value leaves the decision to the next source.

The environment variable lets an integrator try a feature without touching the data. The store setting lets the merchant decide when the choice is theirs.

A technical flag ignores the store setting, so only the environment switches it. Use a technical flag for a feature whose security is not finished. A store setting can be written by an administrator or through the admin API, and it must not open such a feature.

A flag never turns off a security check. A path a flag opens carries its own checks, whether the flag is on or off.

## The back-office screen

**Configuration > Feature flags** lists every declared flag: what it switches, whether it is on, what decides (environment variable, store setting or default), and the version it goes in. A flag past its removal version is marked overdue.

Viewing the screen needs the view right on the configuration. Switching a flag needs the update right. Only the flags the merchant may switch have a switch, and only while no environment variable decides. A switch applies from the next request, without a restart, and is written to the administration logs.

## Removing a flag

On the version a flag announced, remove it from its provider, remove the branch of code it guarded, and announce the change in the changelog. For the core, `FeatureFlagRegistryTest` fails once the core reaches the removal version of one of its flags.

The store setting `feature_flag.<key>` a merchant may have written stays in the `config` table. It is harmless, because nothing reads it once the flag is gone.
