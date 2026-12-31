---
title: Security Policy
sidebar_position: 1
---

# Security Policy

Thelia is free and open source software stewarded by [OpenStudio](https://www.openstudio.fr). This
page describes how vulnerabilities are reported, how fixes are developed and released, and how you
are informed.

The reference for the contact, the scope, the response targets and the supported versions is the
disclosure policy of the repository,
[SECURITY.md](https://github.com/thelia/thelia/blob/main/SECURITY.md).

For what a version number means and how long a series is supported, see
[Release cycle and support](./release-cycle.md).

## Reporting a vulnerability

Never use a public issue, discussion or pull request for a security problem. Report it
privately:

- Preferred: open a private report from the
  [Security tab](https://github.com/thelia/thelia/security/advisories/new) of the
  affected repository ("Report a vulnerability").
- Or email [contact@thelia.net](mailto:contact@thelia.net) with `[SECURITY]` in the
  subject line.

We acknowledge reports within 72 hours, triage within 7 days, and aim to release a fix for a
confirmed vulnerability within 90 days. Disclosure is coordinated with the reporter, and details
stay confidential until a fixed release is available.

## How a fix is developed

1. The maintainers triage the report privately, to know its impact and the components and series it
   affects.
2. The fix is developed in a private workspace (GitHub draft security advisory and its
   temporary private fork), so nothing leaks before the release.
3. Like any change to Thelia, the fix is reviewed by a maintainer and must pass the
   full test suites and static analysis before it is merged.
4. The fix is applied to the latest series, and to the one before it when it is critical (see
   [Supported versions](#supported-versions)).

## How a fix is released

Security fixes ship as regular patch releases on each supported series. There is no separate hotfix
channel. Each release is:

- tagged on GitHub with a GitHub release, which makes it available through
  [Packagist](https://packagist.org/packages/thelia/thelia) immediately,
- accompanied by a CycloneDX SBOM (software bill of materials) generated from
  `composer.lock` and attached to the GitHub release.

## Supported versions

| Series | Branch | Supported | End of support |
| --- | --- | --- | --- |
| 3.5 | `3.5` | Yes, security fixes | None yet |
| 3.4 | `3.4` | Critical security fixes only: update to 3.5 | With the 3.6.0 release |
| 3.3 | `3.3` | No: update to 3.5 | 31 December 2026, with the 3.5.0 release |
| 3.2 | `3.2` | No: update to 3.5 | 19 November 2026, with the 3.4.0 release |
| 3.1 | `3.1` | No: update to 3.5 | 29 October 2026, with the 3.3.0 release |
| 3.0 | None | No: update to 3.5 | 16 September 2026, with the 3.1.0 release |
| 2.6 | `2.6` | No: update to 3.5 | 6 October 2026, with the 3.2.1 release |
| 2.5 and older | None | No | Ended |

Support for Thelia 2.6 ended on 6 October 2026, and it gets no further security fix. To move a 2.6
shop to Thelia 3, follow [Migrating from Thelia 2](../upgrading/migrate.md).

## How you are informed

- A **GitHub Security Advisory** is published on the affected repository once the fixed
  release is available, with a CVE identifier requested through GitHub for
  vulnerabilities affecting released versions.
- The **release notes** of the fixed version reference the advisory.

To stay informed, watch the [thelia/thelia](https://github.com/thelia/thelia)
repository (Watch → Custom → Security alerts) and enable
[Dependabot alerts](https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts)
on your own project so GitHub warns you when a Thelia package you depend on is affected
by a published advisory.

## Regulatory reporting

Thelia is stewarded by OpenStudio as an open source software steward within the meaning of article
24 of the EU Cyber Resilience Act (regulation 2024/2847) and not as a manufacturer, so no CE marking
and no conformity assessment apply. The duties of a steward are a coordinated vulnerability
disclosure policy, cooperation with market surveillance authorities, and the notification of actively
exploited vulnerabilities and severe incidents. These duties apply from 11 December 2027, with the
rest of the regulation.

Two situations trigger a notification. The first is a vulnerability under **active exploitation**,
observed in the wild. The second is a **severe incident** affecting the development or distribution
infrastructure, such as a compromise of the GitHub organizations, of the release pipeline, or of the
published packages.

Notifications go to the [ENISA single reporting platform](https://www.enisa.europa.eu/),
which routes them to the coordinating CSIRT of the member state (CERT-FR for France),
on the article 14 timeline:

| Deadline | Notification |
| --- | --- |
| 24 hours from awareness | Early warning |
| 72 hours from awareness | Vulnerability or incident notification, with severity, impact and mitigations |
| 14 days after a fix or mitigation is available | Final report on an exploited vulnerability |
| One month after the incident notification | Final report on a severe incident |

Manufacturers have had to report on this timeline since 11 September 2026. The obligation of a
steward starts on 11 December 2027. The full process, including the internal checklist, lives in
[`docs/security/cra-incident-response.md`](https://github.com/thelia/thelia/blob/main/docs/security/cra-incident-response.md)
in the main repository.

:::note
Notification duties sit with the steward. They never delay the fix, because the remediation work
runs in parallel, and a release is not held back waiting for a notification.
:::

## Keeping your installation secure

- Stay on the most recent release of your series, because security fixes only target the latest
  release of each supported series. The 3.4 series gets critical fixes only, so plan the move to
  3.5. The [release cycle](./release-cycle.md) page explains how long a series is supported.
- Run [`composer audit`](https://getcomposer.org/doc/03-cli.md#audit) regularly or in your CI. It
  checks every installed package, Thelia included, against known security advisories.
- Report anything suspicious privately, as described above.

## See also

- [Personal data](./personal-data.md): export, anonymization and retention of customer data.
