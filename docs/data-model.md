# Data model and access patterns

- **Jira:** FLO-15 (part of FLO-14)
- **Status:** agreed 2026-12-22, not built yet
- **Decisions:** ADRs 0012 (shared libraries and personal data), 0013 (sync, clashes and history),
  0014 (archive, trash and erase), 0015 (one table with two local indexes)

This is the data design for Flowbrary: what is stored, who can see it, how devices stay in step, and how each
question the app asks is answered. The first version was agreed in a voice session on 2026-12-19 and reviewed
on 2026-12-20 to 22. The review changed the key (library instead of user), the sync rules, deletion, book
status, personal data and pictures. The reasons for each change are in the ADRs.

## 1. The big picture

```mermaid
flowchart LR
  subgraph Device["Phone, tablet or browser"]
    UI[Screens and search] --> DB[(SQLite cache)]
    UI --> OB[(Outbox)]
  end
  OB -- push changes --> API[Sync API on Lambda]
  API -- changes since n --> DB
  API --> T[(DynamoDB table)]
  API --> S3[(S3 photos)]
  Device -- upload with a pre-signed URL --> S3
  AI[AI gateway] --> T
```

- **The cloud is the source of truth** (ADR 0007). The device holds a copy for showing and searching, plus an
  outbox of changes not yet sent.
- **The device answers screens and search.** The cloud answers sync: "everything" and "what changed since
  version n", plus history on request. The AI gateway (FLO-23) reads the same table; indexes for its questions
  are added when they are known (global indexes can be added at any time).

## 2. Libraries, people and what is shared

Every record belongs to either **a library** (shared with its members) or **one person** (private).

| Library, seen by all members | Personal, private unless shared |
|---|---|
| Rooms and containers | Notes, quotes, bookmarks |
| Books, including who owns each one | Reading status and rating |
| Lending and borrowing | Wish list |
| People you lend to or borrow from | Photos attached to your notes |
| Shelf photos, master images, book photos | Clashes waiting for your decision |
| History of changes | |

### Libraries and members

- Everyone gets their own library at sign-up, so someone living alone never sees any of this. Someone left without
  any library, for example after deleting their only one, gets a new, empty one (decided 2026-12-24).
- A library has a list of **members**, and each person has a list of **their libraries**. One person can be in
  several, for example their own and their parents'.
- **Roles:**

  | Role | Can |
  |---|---|
  | Owner (one or more) | Everything: invite, change roles, erase early, rename or delete the library |
  | Editor | Add, edit, move, lend, archive, move to the trash, restore |
  | Viewer | Look only |

  An admin role between owner and editor can come later without changing any keys.
- **Who owns a book** is an optional field pointing at a person record. Empty means the library owns it. It is
  a label only and does not change who can edit the book.
- **Leaving or deleting an account:**
  - Another owner remains: the library carries on.
  - They are the only member: the library is deleted with the account, after a clear warning.
  - They are the last owner and others use it: they must hand it to another member, or delete it for everyone
    with a double confirmation. If they delete it, any remaining member can take it over within 30 days and
    becomes its owner (decided 2026-12-24).
- **Deleting a library** (decided 2026-12-24, FLO-45): owners only, with a double confirmation. Members are told
  and it disappears from their app. Any owner can bring it back for 30 days; then the daily erase job removes it
  for good, photos and history included. Nobody's own notes, ratings or wish list are deleted.
- **A removed member** keeps their downloaded copy until their device reconnects. Then the app deletes it, and
  the server refuses any changes they had not sent.

### Personal data

- **Private by default.** Each item can be shared with a library or with a person who uses Flowbrary. Others can
  read a shared item but not edit it, and the owner can stop sharing at any time.
- **Stored and synced separately** from the library, so it never reaches other members' devices unless shared.
  A shared item is copied, read-only, into the library or the person it is shared with, and the copy follows
  every edit. Unsharing removes the copy.
- **Notes outlive the books they are about.** A note linked to a book also saves a small **stub**: title,
  authors and ISBN if known.
  - Archive or trash: the note stays linked as normal.
  - The book is erased: the link points at nothing, so the app shows the stub, marked "no longer in your
    library". Each member's device notices the erase when it syncs and says "*Dune* was erased from Home
    library. Your 3 notes are kept."
  - The same book is added again later, in any library: the app matches by ISBN, or title and author, and
    offers to reattach the notes.
  - Erasing a book never deletes anyone's notes. Only the writer can delete a note, and deleting an account
    erases all of that person's notes, stubs included.
- **Readings and ratings** are personal, with the same stub, so they also survive an erase. A person can have
  **many readings of one book** (reading it again adds one, FLO-51), and **one rating per book**.
- **Wish list items are not books.** They live in the person's own space with a stub, until the book is got.
  Then the person picks which library it goes into, a book is created there, and the wish item closes with a
  link to it. Notes on the wish item (for example "Anna recommended it") move to the new book.

## 3. Places: rooms and containers

```mermaid
flowchart TD
  L[Library] --> R1[Room: Living room]
  L --> R2[Room: Storage unit]
  R1 --> S[Container: Shelf A, 5 rows]
  R2 --> B1[Container: Box 3]
  S --> B2[Container: Box on shelf A, row 5]
  S --> BK1[Book]
  B2 --> BK2[Book]
  B1 --> BK3[Book]
  L --> U[Unsorted books: no container yet]
```

- A **room** is any place with a name: a room in a flat, an office, a storage unit, a parent's house.
- A **container** sits in a room, or inside another container **one level deep**: a box on a shelf, a bin in a
  cupboard. A container inside a container cannot hold another one. A nested container has a position in its
  parent, like a book.
- Container types (a small fixed list, for the icon): shelf, box, bin, pile, other.
- **Unsorted** is a view, not a place: paper books with no container. E-book and audiobook-only copies have no
  place and never show up as unsorted.
- **Each physical copy is its own book.** Two copies of the same title are two records with the same ISBN. The
  duplicate check warns, it does not block. This also covers shops or schools with many copies.

### Position of a book

- Each book in a container has a **row** (a whole number, 1 is the top) and a **pos**, a decimal number that
  only orders books within the row. Putting a book between 2 and 3 gives it 2.5; nothing else moves. If two
  devices pick the same number, the app orders by id.
- **Users never see pos.** The app shows "4th from the left" by sorting the row and counting, which is cheap even
  for a thousand books.
- A shelf stores only its **number of rows**. Each row holds as many books as are on it, so rows can differ, which
  is normal on real shelves. A box is one row.
- After many inserts between the same two books, the decimals run out of precision (about 50 halvings). Then
  the app renumbers that row once. This is rare and is one ordinary edit per book.
- **Two sets of coordinates:** row and pos live on the book. The outline of the book on a shelf image (x, y
  points) lives with each master image version, because a new stitch moves everything (section 6).

## 4. Records and fields

Every record has: `id` (made on the device, a random unique id, since books are created offline), `kind`, `v`
(the sync version it was last changed at), `createdAt`, `updatedAt` (server times), and `state`.

`state` is `active`, `archived` or `trashed`, plus the fields for each (section 7). The old `type` and `version`
names are gone: `kind` is the kind of record, `containerType` is shelf or box, `photoVersion` is a picture's
version, and `v` is only ever the sync version.

### Library records

| Record | Fields |
|---|---|
| Library (META) | name, `v` (the library's version counter) |
| Member | userId, role, display name, joinedAt |
| Room | name, order, optional note, photo id, colour |
| Container | name, `containerType`, room id **or** parent container id, row and pos in the parent (if nested), `rows` (shelf), order, optional note, photo id, colour |
| Book | see below |
| Person | name, optional contact, optional userId (when they use Flowbrary) |
| Picture | see section 6 |
| History entry | see section 5; cloud only, loaded on request |

**Book:**

| Group | Fields | Values |
|---|---|---|
| What it is | title, authors (list), isbn13, publisher, year, language, genre, pages | ISBN stored as 13 digits without dashes; a 10-digit ISBN is converted |
| Whose | `holding`, ownerPersonId | owned or borrowed; owner optional |
| Borrowed from | borrowedFrom (person id), borrowedSince | only when borrowed |
| Place (one group) | containerId, row, pos | empty container = unsorted |
| Is it there now | `presence` | inPlace, offShelf, lent |
| Lending (one group) | lentTo (person id), lentSince | a borrowed book can be lent on |
| Form | formats (list), ebookWhere | paper, ebook, audio; ebookWhere is free text such as "Kindle" |
| When it was got | gotOn | optional; seen by every member (FLO-51) |
| Pictures | displayPicId | the picture shown in lists |
| Cover from a lookup | stored as a picture with its source (FLO-34) | |

A lent or off-shelf book keeps its place, so the app knows where it goes back. "Where a book came from" is a
note, not a field.

### Personal records

| Record | Fields |
|---|---|
| Personal META | `v` (this person's own version counter), displayName (what others see when something is shared) |
| Membership | libraryId, role (mirror of the library's member record) |
| Note | category (free text: quote, reading note, bookmark, origin, wish reason, general...), text, page, date, target, shares |
| Reading | target book, startedOn, endedOn, outcome (reading, finished, stopped). One per time the book is read; dates are optional and can be just a year, or a month and a year |
| Rating | target book, rating 0 to 10. One per person per book |
| Wish | stub, priority (optional), closed: link to the book it became |
| Picture | as in section 6, on a note |
| Clash | see section 5 |
| Shared copy | a read-only copy of someone else's shared item |

**Target** (on notes, readings and ratings): `{libraryId, kind: book | room | container | wish, id}` plus the stub
(title, authors, isbn13, or the place's name). A note with no target is in the **Inbox**; there is no Inbox
record. Notes can now belong to a room or container, which the prototype already shows as "Notes here".

## 5. Sync, clashes and history

### Versions

- **Each library has one version counter, and so does each person's private space.** Only the server bumps
  them, once per accepted batch. Every record written in that batch gets the new number as its `v`.
- A device keeps one cursor per library it can open, plus one for its personal data.
- **Device clocks do not decide anything.** The device's time is kept only to show the user when they made a
  change offline.

### Pull: what changed since n

```mermaid
sequenceDiagram
  participant D as Device
  participant A as Sync API
  participant T as DynamoDB
  D->>A: changes since 41 (library L)
  A->>T: GetItem META, strongly consistent
  T-->>A: v = 44
  A->>T: Query "changes" index, v > 41, strongly consistent
  T-->>A: records at 42, 43, 44
  A-->>D: records + new cursor 44
```

- The "changes" index is a **local** secondary index, so it can be read with strong consistency. A global one
  cannot, and a device syncing in the moment between a write and the index catching up would skip that change
  for good (review point P1).
- The API reads META first and returns that number as the new cursor. A change that lands between the two reads
  comes back in this answer and again next time, which is harmless.
- A full sync is the same query with `v > 0`. History entries have no `v`, so they are not in it.

### Push: sending changes

Each change from the outbox says:

- the record id and kind,
- **the version the record had when the user started editing** (`baseV`),
- only the fields that changed, with their new values,
- the device time, and an operation id (sending the same change twice is safe, FLO-24).

```mermaid
flowchart TD
  C[Change arrives] --> Q{Record still at baseV?}
  Q -- yes --> S[Save all fields]
  Q -- no --> H[Read the record's history since baseV]
  H --> F{Was the same field changed since?}
  F -- no, or same value --> S
  F -- yes --> W[Keep the stored value. Hold the incoming value as a clash for this person]
  S --> V[One transaction: bump META, write records, write history entries]
  W --> V
```

- **Different fields merge.** If you rate a book while Anna lends it, both survive.
- **Field groups count as one field:** place (containerId, row, pos), lending (lentTo, lentSince), and borrowed
  from (borrowedFrom, borrowedSince). A shelf from one person and a row from another are never mixed.
- **A change to a record in the trash** is not applied quietly: the app asks whether to restore it first.
- **A change to an erased record** is refused, and the app says so.

### Clashes: the same field, changed by two people

Nothing is overwritten until a person chooses. The stored value stays, and the incoming value is saved on the
server as **waiting for a decision**, in the private space of the person who sent it, so they can answer from
any of their devices.

> **Dune: where is it?**
> When you made your change: Main Shelf
> Anna moved it to **Box 2** on 14 December
> You want to move it to **Office Shelf** (changed offline on 12 December)
> **Keep Anna's** or **Use mine**

- Anna's date is the server's. Yours is your device's, so you can see it is an old edit.
- Everyone keeps seeing Anna's value meanwhile. Only that field waits; the rest of the sync goes through.
- A badge shows how many clashes wait. After a long time offline they appear in one list, with "keep all
  theirs" and "use all mine".
- If someone changes the field again before you answer, you see the newest value.
- If you never answer, the stored value stays.
- Either way, both values and the decision (who, when) go into the history.

**The same person on two devices** (decided 2026-12-24). If you change the same field of your own note on two
devices before they sync, for example on a phone and a tablet that are both offline, the same rule applies:
nothing is lost, and the app asks. The wording says "You changed this on another device", shows both versions
with their dates, and offers **Keep the other one** or **Use this one**. It works the same in a library when
both edits are yours. Changes to different fields merge as usual, and edits made one after the other on one
device never clash.

### History

- **One entry per changed record per batch:** who, which fields, before and after, device time, server time, and
  what kind of change (create, edit, archive, trash, restore, erase, clash decision).
- **Kept for as long as the library exists**, except when an erase also erases the item's history (section 7).
- **Cloud only, loaded on request,** so devices do not download a growing log. Any member can view it; owners and
  editors can restore an older value, which is a normal edit.
- It also gives each book's lending history, which the first design lost.
- **Personal records have history too,** in the person's own space, because finding a clash needs it. Nobody else
  can see it. It goes when the item is erased or the account is deleted.

### Batch size

DynamoDB allows 100 items in one transaction. Each change writes its record and its history entry (2 items),
plus the library META, plus the personal META when a clash is held. So **a batch is at most 49 changes**. A
normal sync is a handful. A big import is split into batches; each is saved on its own, and if one fails the
app retries from there. Repeated edits to the same record are merged on the device before sending, because a
transaction may not touch an item twice.

## 6. Pictures

| Group | Belongs to | Kept |
|---|---|---|
| Shelf shots | a container | always; every original photo is kept |
| Master image | a container | always; each re-stitch is a new version and old versions are kept |
| Book photos | a book: cover, back, inside, barcode, other | until the book is erased |
| Note photos | a note (personal) | until the note is deleted |
| Identification photos | nobody: taken only to work out which book it is | deleted when the action is done, or after 7 days |

Keeping every original and every master is the starting point. A clean-up option comes later if storage grows.

**Picture record:** `picKind`, owner (container, book or note id), S3 key, `photoVersion`, upload state
(`uploading` or `ready`: the record can sync before the file finishes uploading), caption, and for a cover from
a lookup its source name and link.

**Master image versions** also hold:
- the shelf shots it was stitched from,
- an **outline per book** (x, y points on the image),
- a list of books whose spot is **out of date**.

**Moving a book** marks its old spot on the current master as out of date straight away. The user can then add
a photo of the old spot, the new spot, or both, and those are stitched into a new master version. Without the
photos the app still knows where the book is; only the image is behind. Whether patching works well enough is
tested with the stitching spike, FLO-7.

**S3 layout:** `lib/<libraryId>/<pictureId>/<photoVersion>/<size>.jpg` for library pictures,
`user/<userId>/...` for note photos, and `tmp/<userId>/...` for identification photos, which an S3 lifecycle
rule deletes after 7 days. Thumbnail and full size share a key and version (FLO-22).

## 7. Archive, trash and erase

```mermaid
stateDiagram-v2
  [*] --> active
  active --> archived: archive (reason)
  archived --> active: restore
  active --> trashed: delete
  archived --> trashed: delete
  trashed --> active: restore
  trashed --> erased: 30 days, or an owner erases early
  erased --> [*]
```

- **Archive:** no longer part of the live library, kept for good, restorable at any time. Reasons: sold, given
  away, lost, returned (a borrowed book given back), other. The list is open to extend.
- **Delete** moves the item to the **trash** for 30 days. Restoring is one tap.
- **The history question is asked when you press delete:** "Keep its history for the record, or erase that
  too?" Keep is the default, and the message says that history includes old values. The answer waits with the
  item. Owners can change it while the item is in the trash, so an editor cannot wipe history without an owner
  having the chance to stop it.
- **Erase** happens after 30 days, or earlier by an owner. The record becomes a **marker** holding only its id,
  kind, `v` and "erased", so a device that was offline cannot bring it back. Its photos are deleted from S3, and
  its history too if that was the answer. Notes about it survive with their stub (section 2).
- **Who:** editors archive, delete to the trash and restore. Only owners erase before the 30 days are up.

**Deleting a room or container that is not empty** says what is inside ("3 containers and 84 books") and
offers:
1. Move everything somewhere else first.
2. Delete the container and keep the books, which become unsorted.
3. Delete everything in it, with a second confirmation.

Everything deleted together shares a trash group, so restoring the room puts everything back where it was.

**Adding a book to a container someone has just deleted:** the app says so and offers to restore the
container, pick or create another, or keep the book as unsorted. Offline, the book is saved as unsorted and the
app asks once back online. The book is never lost.

**The erase job** runs once a day as a scheduled Lambda. It finds due items through a small global index on
the erase date, added with the erase job (FLO-24).

## 8. The DynamoDB table

One table, `Library`, on-demand capacity (ADR 0015 says why one table, and why transactions rather than a lock).

| Key | Attribute | Type |
|---|---|---|
| Partition key | `pk` | string: `LIB#<libraryId>` or `USER#<userId>` |
| Sort key | `sk` | string, see below |
| Local index "changes" | sort key `v` | number |
| Local index "history" | sort key `hk` | string: `<recordId>#<v, 12 digits>` |

**Library partition** `LIB#<libraryId>`:

| sk | Record |
|---|---|
| `META` | name, version counter; when deleted, also when, by whom and the erase date |
| `MEMBER#<userId>` | role |
| `ROOM#<id>`, `CONT#<id>`, `BOOK#<id>`, `PERSON#<id>`, `PIC#<id>` | the records |
| `SHARED#<userId>#<id>` | read-only copies of personal items shared with this library |
| `HIST#<v, 12 digits>#<recordId>` | history entries (no `v`, so not in "changes"; have `hk`) |

**Personal partition** `USER#<userId>`:

| sk | Record |
|---|---|
| `META` | personal version counter, and the person's display name (from Google or Apple, or asked for at sign-up) |
| `LIB#<libraryId>` | membership: which libraries this person can open, and their role |
| `NOTE#<id>`, `READ#<id>`, `RATE#<id>`, `WISH#<id>`, `PIC#<id>` | personal records |
| `CLASH#<libraryId>#<recordId>#<field>` | values waiting for a decision (`me` in place of the library id for personal records) |
| `HIST#<v, 12 digits>#<recordId>` | history of personal records, as in a library (no `v`; have `hk`) |
| `SHARED#<fromUserId>#<id>` | read-only copies shared with this person |

Both local indexes are **sparse**: an item without the attribute is not in the index. Only syncable records
have `v`, and only history entries have `hk`.

**Limits to know:**
- With local indexes, all items under one partition key (one library, with its history) are capped at **10 GB**.
  Metadata for 1,000 books is about 1.6 MB and a history entry is well under 1 KB, so this is far away.
- **Local indexes can only be created with the table.** That is why both are decided now. Global indexes can be
  added later at any time.
- Query pages are at most 1 MB, so a full sync of a big library is several pages.

### Cloud access patterns

| # | Question | How |
|---|---|---|
| 1 | Which libraries can I open? | Query `USER#me`, sk begins with `LIB#` |
| 2 | Am I a member, and with what role? | GetItem `LIB#id` / `MEMBER#me` (every library request) |
| 3 | Library version | GetItem `LIB#id` / `META`, strongly consistent |
| 4 | Everything in a library (full sync) | Query "changes", `LIB#id`, `v > 0` |
| 5 | Changed since n | Query "changes", `LIB#id`, `v > n`, strongly consistent |
| 6 | My personal data, full or since n | Same as 4 and 5 on `USER#me` |
| 7 | Members of a library | Query `LIB#id`, sk begins with `MEMBER#` |
| 8 | History of one record | Query "history", `LIB#id`, `hk` begins with `<recordId>#` |
| 9 | Recent activity in a library | Query `LIB#id`, sk begins with `HIST#`, newest first |
| 10 | Has a field changed since baseV? (clash check) | Query "history" on `LIB#id` or `USER#me`, `hk` between `<recordId>#<baseV+1>` and `<recordId>#<max>` |
| 11 | My clashes waiting | Query `USER#me`, sk begins with `CLASH#` |
| 12 | One record | GetItem |
| 13 | Items due to be erased | Global index on the erase date, added with FLO-24 |
| 14 | AI gateway questions | Patterns 4 and 12 for now; new global indexes when the questions are known |

## 9. The device (SQLite)

- **One database file per signed-in account** (`flowbrary-<userId>.db`), so two people sharing a tablet never
  see each other's cache or outbox.
- **One table per kind**, mirroring the records, each with a `library_id` column (a device can hold several
  libraries), plus the personal tables.
- **Links are not enforced** with foreign keys: a book can arrive before its container.
- **Erased** records are removed from the cache. **Trashed and archived** ones stay, for the trash and archive
  screens. No index on a deleted flag is needed.
- **The cache needs no migrations.** If the layout changes, the app drops the cache tables, resets the cursors to
  zero and pulls everything again. The outbox is the exception: it is never wiped; it is sent first, or kept
  while the rest is rebuilt.

```sql
CREATE TABLE sync_state (stream TEXT PRIMARY KEY, cursor INTEGER NOT NULL);  -- 'LIB#<id>' or 'USER'
CREATE TABLE outbox (op_id TEXT PRIMARY KEY, stream TEXT, record_id TEXT, kind TEXT, base_v INTEGER,
                     fields_json TEXT, device_time TEXT, attempts INTEGER DEFAULT 0);

CREATE TABLE rooms      (id TEXT PRIMARY KEY, library_id TEXT, name TEXT, sort_order REAL, note TEXT,
                         photo_id TEXT, colour TEXT, state TEXT, v INTEGER);
CREATE TABLE containers (id TEXT PRIMARY KEY, library_id TEXT, room_id TEXT, parent_id TEXT, name TEXT,
                         container_type TEXT, row INTEGER, pos REAL, rows INTEGER, sort_order REAL,
                         note TEXT, photo_id TEXT, colour TEXT, state TEXT, v INTEGER);
CREATE TABLE books      (id TEXT PRIMARY KEY, library_id TEXT, title TEXT, authors TEXT, isbn13 TEXT,
                         publisher TEXT, year INTEGER, language TEXT, genre TEXT, pages INTEGER,
                         holding TEXT, owner_person_id TEXT, borrowed_from TEXT, borrowed_since TEXT,
                         container_id TEXT, row INTEGER, pos REAL, presence TEXT, lent_to TEXT,
                         lent_since TEXT, formats TEXT, ebook_where TEXT, got_on TEXT,
                         display_pic_id TEXT,
                         state TEXT, archive_reason TEXT, search_text TEXT, v INTEGER);
CREATE TABLE people     (id TEXT PRIMARY KEY, library_id TEXT, name TEXT, contact TEXT, user_id TEXT,
                         state TEXT, v INTEGER);
CREATE TABLE pictures   (id TEXT PRIMARY KEY, library_id TEXT, pic_kind TEXT, owner_id TEXT, s3_key TEXT,
                         photo_version TEXT, upload TEXT, caption TEXT, master_json TEXT, state TEXT,
                         v INTEGER);
CREATE TABLE members    (library_id TEXT, user_id TEXT, role TEXT, name TEXT, v INTEGER,
                         PRIMARY KEY (library_id, user_id));
-- personal
CREATE TABLE notes      (id TEXT PRIMARY KEY, category TEXT, text TEXT, page INTEGER, date TEXT,
                         target_library_id TEXT, target_kind TEXT, target_id TEXT, stub_json TEXT,
                         shares_json TEXT, search_text TEXT, state TEXT, v INTEGER);
CREATE TABLE readings   (id TEXT PRIMARY KEY, target_library_id TEXT, target_id TEXT, stub_json TEXT,
                         started_on TEXT, ended_on TEXT, outcome TEXT, v INTEGER);
CREATE TABLE ratings    (id TEXT PRIMARY KEY, target_library_id TEXT, target_id TEXT, stub_json TEXT,
                         rating INTEGER, v INTEGER);
CREATE TABLE wishes     (id TEXT PRIMARY KEY, stub_json TEXT, priority INTEGER, became_book_id TEXT,
                         state TEXT, v INTEGER);
CREATE TABLE clashes    (id TEXT PRIMARY KEY, library_id TEXT, record_id TEXT, field TEXT,
                         mine_json TEXT, theirs_json TEXT, their_user TEXT, their_time TEXT,
                         my_device_time TEXT, v INTEGER);
```

### Device access patterns and indexes

| Screen or question | Index |
|---|---|
| Containers in a room, boxes on a shelf | containers (room_id), containers (parent_id) |
| Books in a container, in order | books (container_id, row, pos) |
| Unsorted books | books (library_id) where container_id is empty and formats include paper |
| Barcode scan, duplicate check | books (isbn13) |
| Lent books, books lent to a person | books (lent_to) |
| Borrowed books, from whom | books (borrowed_from) |
| Archive and trash screens | books (state) |
| Notes for a book, room or container | notes (target_id) |
| Inbox | notes where target_id is empty |
| My reading list: reading now, finished | readings (outcome, ended_on) |
| A book's reading history | readings (target_id) |
| My rating of a book | ratings (target_id) |
| My wish list | wishes (state) |
| Pictures of a book or container | pictures (owner_id) |
| Search books and notes | see below |

### Search

- **A folded `search_text` column** on books (title and authors) and notes (text): lowercase, accents removed,
  and the Polish ł turned into l, which SQLite's own folding misses. The search box text is folded the same way.
- **iOS and Android:** full text search (FTS5) over `search_text`, with prefix matching ("dark" finds
  "Darkness").
- **Web:** the SQLite build for web has no full text search, so it uses a plain contains search
  (`search_text LIKE '%word%'`). That also finds the middle of words. Speed over a few thousand rows is expected
  to be fine; it gets measured with a large test library.
- Web also needs the `wasm` asset extension and two headers on the host (`Cross-Origin-Embedder-Policy:
  credentialless`, `Cross-Origin-Opener-Policy: same-origin`), in development and on Cloudflare.

## 10. What this changes elsewhere

Applied to the Jira tickets on 2026-12-23. The tickets were joined on 2026-12-22, so several rows now point at
the ticket that absorbed the original one (shown in brackets).

| Ticket | Change |
|---|---|
| FLO-16 (CDK data stack, done) | Partition key `pk` (library or user) instead of `userId`. Two local indexes, "changes" (`v`) and "history" (`hk`), instead of the global "changes" index; the table was created again. S3 lifecycle rule deleting `tmp/` after 7 days. |
| FLO-17 (accounts and protected API; was FLO-18 and FLO-19) | Create the person's own library at first sign-in. Check membership and role (pattern 2) on every library request; viewers cannot push. Push carries `baseV`, changed fields only, device time and op id; pull returns records and a cursor per stream. Add clash, history, membership and sharing calls. |
| FLO-20 (device cache and Library screens; was FLO-33 too) | One file per account, the tables in section 9, `library_id` everywhere, folded search, web fallback. Nested containers one level deep, archive and trash, the non-empty delete choices. |
| FLO-22 (photos; took the photo half of FLO-32) | The S3 layout in section 6, upload state on the picture record, `tmp/` for identification photos. |
| FLO-23 (AI gateway) | Reads the library partition; global indexes added as questions appear. Never reads personal data unless it is the asking person's own. |
| FLO-24 (sync; was FLO-21 and the data half of FLO-32) | The push and pull flows in section 5, history entries, clashes, one version per batch, 49 per batch (not 100). Cursor per stream, merge repeated edits before sending, clash badge and list. Several libraries per person, plus the personal stream. The daily erase job and its index. |
| FLO-34 (covers spike) | Unchanged; covers are book pictures with a source. |
| FLO-7 (stitching spike) | Also test patching a master with one or two new photos. |
| FLO-45, FLO-46, FLO-51 (ticketed since) | Members and invitations; sharing a note; reading history, ratings, and wish list to book. |
| New work, not yet ticketed | History screen. |
