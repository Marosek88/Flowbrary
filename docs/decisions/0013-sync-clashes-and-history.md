# 0013 - Sync by server order, merge by field, and hold clashes for a person to decide

- **Date:** 2026-12-22
- **Status:** accepted (replaces "the last edit wins" in 0007)
- **Jira:** FLO-15

## Context
ADR 0007 settled conflicts with "the last edit wins", and the first FLO-15 design judged that by each device's
change time. Device clocks drift, and whole-record overwrites lose data: rate a book offline while someone else
lends it, and one of the two edits is gone. With shared libraries (ADR 0012) this becomes common, and a week-old
offline edit could silently replace a newer one.

## Decision
- **The server decides by the order changes arrive.** Device times are kept only to show the user.
- **One version counter per library, and one per person's own data.** The server bumps it once per accepted
  batch.
- **Each change says which version the record had when editing started**, and carries only the changed fields.
- **Different fields merge.** Field groups (place, lending, borrowed from) count as one field.
- **The same field changed by two people is a clash.** The stored value stays; the incoming one is held on the
  server, in the sender's private space, until they choose "keep theirs" or "use mine". They see the other
  value, who set it and when (server time), and their own value with its device time.
- **The same rule holds for one person on two devices** (added 2026-12-24): both versions are kept, and the app
  asks which one to use. Personal records therefore have a history too, private to that person.
- **History:** one entry per changed record, with who, before and after, device and server time. Kept for as
  long as the library exists, in the cloud only, loaded on request. Any member can view it; owners and editors
  can restore an older value.

## Alternatives considered
- **Last edit wins by device time** (the first design) - clock drift decides arguments, and whole records
  overwrite each other.
- **Last to sync wins straight away, then offer the other value** - nothing waits, but a stale edit is live
  until someone notices.
- **Sync service or CRDTs** (Automerge, PowerSync) - solve merging generally, but add a vendor or a lot of
  machinery for a personal library (see 0007).

## Consequences
- Each change writes two items (record and history), so a transaction holds at most 49 changes, not 100.
- The push Lambda reads a record's history since its base version to tell a clash from a merge.
- The app needs a clash badge and a list with "keep all theirs" and "use all mine".
- Lending history per book comes for free.
- Details: `docs/data-model.md`, section 5.
