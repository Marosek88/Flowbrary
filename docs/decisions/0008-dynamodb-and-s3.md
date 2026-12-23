# 0008 - DynamoDB for data, S3 for photos

- **Date:** 2026-12-18
- **Status:** accepted; keys refined by 0012 and 0015
- **Jira:** FLO-14

## Context
ADR 0007 made the AWS database the source of truth, with each device syncing "what changed since last time"
through our own Lambda API. Most reads are one person's own data: their rooms, the containers in a room, the
books in a container, the notes for a book, the books lent to someone. Photos of shelves can be large and must
not pass through a Lambda.

The data is linked (rooms hold containers, containers hold books, books have notes and loans), which would
normally point to a relational database. But the app is going to change a lot, and Marek wants to avoid the
rigidity of a fixed schema and migrations.

## Decision
- **DynamoDB** for all app data, on-demand capacity.
- **S3** for photos. The phone uploads straight to S3 with short-lived pre-signed URLs from a Lambda; the
  database stores only the photo's key.

## Alternatives considered
- **Aurora Serverless (Postgres)** - natural for linked data and ad hoc queries, but costs more when idle, adds
  schema migrations, and is heavier to run for a personal library.
- **Photos through the API** - simpler permissions, but large uploads would hit Lambda's payload limits and cost.

## Consequences
- **Flexible items:** new fields need no migration, which suits a fast-changing app.
- **Keys decided up front:** DynamoDB is queried by its keys, so the access patterns (all containers in a room,
  books in a container, notes for a book, loans to a person, changes since a time for sync) have to be listed
  before the table is designed. Adding fields later is easy; changing keys is the painful part. The key design
  gets its own story in FLO-14.
- **Every item belongs to one user** (the Firebase user id from ADR 0006), which keeps each person's data together
  and scoped.
- **No free-text search:** DynamoDB can't search inside titles or notes. That belongs to the Search epic and may
  bring in another service (for example OpenSearch) later.
