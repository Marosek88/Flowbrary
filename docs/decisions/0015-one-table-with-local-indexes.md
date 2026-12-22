# 0015 - One DynamoDB table, keyed by library or person, with two local indexes

- **Date:** 2026-12-22
- **Status:** accepted (refines 0008)
- **Jira:** FLO-15, FLO-16

## Context
ADR 0008 chose DynamoDB, and FLO-16 created a table keyed by user id with a global "changes" index for "what
changed since version n". The FLO-15 review found that global indexes are only eventually consistent: a device
syncing just after a write could record that it is up to date while the index has not caught up, and miss that
change until a full sync. Shared libraries (ADR 0012) and history (ADR 0013) also change the keys.

## Decision
- **One table.** Partition key `pk` is `LIB#<libraryId>` or `USER#<userId>`; sort key `sk` is a kind prefix and
  id (`BOOK#id`, `NOTE#id`...), `META` for the version counter, `MEMBER#`, `HIST#`, `CLASH#` and so on.
- **Local index "changes"** sorted by `v`, read with strong consistency. The API reads META first and returns
  its number as the new cursor. A full sync is "changes since 0".
- **Local index "history"** sorted by `hk` (`<recordId>#<version>`), for one record's history and the clash
  check.
- **Transactions, not a library lock:** the counter, the records and their history entries are written in one
  transaction, at most 49 changes per batch.
- Field names: `v` is only the sync version; `photoVersion` and `containerType` replace the reused `version`
  and `type`; `kind` names the record type.

## Alternatives considered
- **Keep the global index** - can be added later, but its lag can skip a change for good.
- **Separate tables per kind** - easier to browse by eye, and a Lambda could read them all, but a full sync or
  "changed since" becomes one query per table and cannot be one consistent read.
- **A lock on the library during a write** - simple in theory, but a crash halfway leaves the library locked
  and half-changed, blocking everyone; a transaction is all or nothing.

## Consequences
- **Local indexes can only be created with the table**, so FLO-16's table must be created again before any
  data goes in. Global indexes (erase job, AI questions) can still be added at any time.
- Local indexes cap each library, history included, at 10 GB; 1,000 books are about 1.6 MB.
- Every library request first reads the member record.
- Details: `docs/data-model.md`, section 8.
