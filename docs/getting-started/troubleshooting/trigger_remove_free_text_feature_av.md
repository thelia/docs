---
title: Trigger Creation Fails
sidebar_position: 1
---

When installing Thelia on a shared hosting environment, the creation of the trigger
`remove_free_text_feature_av` can fail, and `bin/install` then stops.

### Error Details

The following error message may appear:

```sql
Error: #1142 - The 'TRIGGER' command is denied to user 'db_user'@'db_host' on table 'feature_product'
```

### Cause

The database user does not have the right to create triggers. Shared hosting environments often
restrict it.

### Solution

1. Ask your hosting provider to grant the `TRIGGER` right to your database user, then run the
   installation again.
2. If it cannot be granted, use a database where you control the permissions, on a VPS or a
   dedicated server for instance.

An update goes on instead: a trigger the update script cannot create is reported in a warning,
with the statement to hand to whoever administers the database.

### What the trigger does

When a `feature_product` row holding a free text value is deleted, the trigger deletes the
matching `feature_av` row. A shop whose database has lost this trigger, after a restore for
instance, keeps working: the unused values stay in `feature_av`.
