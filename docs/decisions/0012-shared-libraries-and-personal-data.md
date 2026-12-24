# 0012 - Shared libraries, with a private space for each person

- **Date:** 2026-12-22
- **Status:** accepted (changes "every item belongs to one user" in 0008)
- **Jira:** FLO-15

## Context
The first data design keyed every record by the Firebase user id (ADRs 0006 and 0008). In the review of FLO-15,
sharing one library between people came up as very important: a couple at home, or a family. Keying by user
would mean rewriting every key later. Sharing also showed that some data is not the library's at all: two
people can read the same copy of a book and rate it differently, and notes can be private.

## Decision
- **Records belong to a library**, not a person. A library has members; a person has a list of libraries.
  Everyone gets their own library at sign-up.
- **Roles:** owner (one or more), editor, viewer. Admin can come later without changing keys.
- **Books have an optional owner**, a person record. Empty means the library owns it.
- **The last owner** of a library others use must hand it over or delete it for everyone, with a double
  confirmation and 30 days to undo. If they delete it along with their account, any remaining member can take it
  over in those 30 days (added 2026-12-24).
- **Personal data lives in each person's own space**, private by default: notes, quotes, bookmarks, reading
  status, ratings, wish list, and photos on notes. Each item can be shared, read-only, with a library or a
  person.
- **Notes keep a stub** (title, authors, ISBN) of what they are about, so they survive the book being erased.
  Erasing a book never deletes anyone's notes.
- **Wish list items are not books** until the book is got; then the person picks the library.

## Alternatives considered
- **Keep the user id as the key** - simplest, but sharing would mean a rewrite of every record.
- **Notes shared with all members by default** - simpler to sync, but notes are often personal, and a library
  owner should not be able to read or erase another member's private writing.
- **Delete notes with the book** - leaves no trace, but destroys other people's data. Account deletion is the
  "no trace" path instead, under each person's own control.

## Consequences
- Every library request checks membership and role: one extra read per request (FLO-17).
- Two sync streams per device: each library, and the person's own data.
- Sharing a personal item writes a read-only copy into the target library or person, kept in step on each edit.
- Removed members keep their offline copy until the device reconnects; then it is deleted and unsent changes
  are refused.
- Details: `docs/data-model.md`, section 2.
