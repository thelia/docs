---
title: mail:check-messages
---

## Description
List the messages edited in the back office that the store refuses to render. The command comes with the TwigEngine module 1.1.8 and later.

## Usage
```shell
  mail:check-messages
```

The command compiles the subject and the bodies of every message stored in the database, in every language. Nothing is sent and nothing is changed. It exits with `0` when every message passes, and with `1` otherwise.

Run it after an update of TwigEngine, because a message that is refused is not sent. The visitor sees the usual page and only the logs of the store tell that the e-mail did not leave.

The messages are compiled and not rendered, so a refusal that depends on the data does not show here. This is the case of a protected setting. Preview the message in the back office to see it.

See [Messages edited in the back office](../emails-and-pdf.md#messages-edited-in-the-back-office).
