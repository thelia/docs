---
title: VAT regime and one-stop shop
sidebar_position: 36
---

# VAT regime and one-stop shop

Added in Thelia 3.5.

For a shop of the European Union that sells to consumers of other member states, `vat_regime` in Configuration > Store says how it taxes them.

| Regime | Effect |
| --- | --- |
| `per_country_rules` (default) | the rules of the delivery country, as before |
| `national` | the VAT of the shop's country, below the distance sales threshold |
| `one_stop_shop` | the VAT of the consumer's country |

Before you choose `one_stop_shop`, give each tax rule a rate for every member state you sell to: a state without a row is not taxed. The screen Configuration > One-stop shop follows the yearly threshold (`oss_threshold`, 10,000 by default, in the shop currency) and gives the VAT of a period by country.

## Known limits

- A VAT exemption is decided on the invoice address and the sale is declared in the delivery country. A Belgian business that has its goods sent to France appears under France, with the right amounts and no VAT.
- A credit note is filed in one block in the country of its order.
- A shop outside the euro area enters in `oss_threshold` the equivalent of 10,000 euros.
- A module that replaces the tax calculator does not apply the regime.

The [developer documentation](https://github.com/thelia/thelia/blob/3.5.0/docs/one-stop-shop.md) describes where each line is taxed.
