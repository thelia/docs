---
title: Trigger Creation Fails
sidebar_position: 1
---

When installing Thelia on a shared hosting environment, the creation of the trigger
`remove_free_text_feature_av` can fail. `bin/install` and `thelia:install`
report it in a warning and go on.

### Error Details

The warning holds the answer of the database, for instance:

```sql
Error: #1142 - The 'TRIGGER' command is denied to user 'db_user'@'db_host' on table 'feature_product'
```

### Cause

The database user does not have the right to create triggers. Shared hosting environments often
restrict it.

### Solution

The shop works without the trigger. To create it, give the statement printed in the warning to
whoever administers the database.

An update does the same: a trigger the update script cannot create is reported in a warning, with
its statement.

### What the trigger does

When a `feature_product` row holding a free text value is deleted, the trigger deletes the
matching `feature_av` row. A shop whose database has lost this trigger, after a restore for
instance, keeps working: the unused values stay in `feature_av`.
