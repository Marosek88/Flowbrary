# 0014 - Archive, a 30-day trash, and erase that leaves only a marker

- **Date:** 2026-12-22
- **Status:** accepted
- **Jira:** FLO-15

## Context
The first design marked deleted records with a flag and never erased them. That left open what happens to a
room's contents, whether deleted text stays in the database forever, how people get rid of something for good,
and how books that are sold or given away are kept on record.

## Decision
- **Archive:** out of the live library, kept for good, restorable. Reasons: sold, given away, lost, returned,
  other (open to extend). This replaces a "gone" book status.
- **Delete** moves an item to the **trash for 30 days**; then it is **erased**, with its photos. Owners can
  erase earlier.
- **History question at delete time:** keep the item's history for the record (default) or erase it with the
  item. The answer waits with the item; owners can change it while it is in the trash.
- **Erase leaves a marker** with only the id, kind and version, so an offline device cannot bring it back.
- **Non-empty rooms and containers:** move the contents first, keep the books as unsorted, or delete everything
  with a second confirmation. Items deleted together restore together.
- **Editors** archive, delete and restore; only **owners** erase early.

## Alternatives considered
- **Soft delete only, never erase** - simple, but deleted text and photos stay forever and nobody can remove
  something for good.
- **Erase immediately** - no way back from a mistake, and offline devices could re-create the item.
- **Always erase history with the item** - loses the record of what happened; always keeping it would keep text
  the person wanted gone. Asking covers both.

## Consequences
- A daily scheduled Lambda erases due items, found through a small global index on the erase date (FLO-24).
- Notes about an erased book survive with their stub (ADR 0012).
- Adding a book to a container someone just deleted offers restore, another container, or unsorted; offline it
  is saved as unsorted and the app asks later.
- Details: `docs/data-model.md`, section 7.
