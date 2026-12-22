# 0007 - SQLite on the device as a cache and outbox, AWS as the source of truth

- **Date:** 2026-12-18
- **Status:** accepted; conflict rule replaced by 0013
- **Jira:** FLO-14

## Context
The app has to work in places with poor signal (an attic, a storage room), so it needs data on the device. It
also runs on several clients at once - the iPhone and Android apps and the web app in a phone or laptop
browser - and a change made on one has to show up on the others. Copies kept on each device go out of date as
soon as something changes elsewhere, and browser storage can be cleared by the browser itself.

The backend is AWS (ADR 0005), and everything database-related should live there.

## Decision
- **The cloud database on AWS is the source of truth.** The data on a device is never trusted on its own.
- **SQLite on the device, used as a cache and an outbox.** The cache holds the last synced copy for showing and
  working offline; the outbox holds changes and photos not yet uploaded. On iOS and Android this is `expo-sqlite`.
  On web the same package runs in the browser on WebAssembly.
- **Frequent sync:** on every sign-in, every app open, every page open, and about once a minute while the app is
  running. When online, a change is written to the outbox and uploaded straight away.
- **Sync goes through our own API on Lambda**, with a simple change log: no third-party sync service.
- **Conflicts:** the last edit wins.

## Alternatives considered
- **WatermelonDB** - sits on SQLite and has a sync protocol built for offline-then-sync, but it is more machinery
  than a cache with an outbox needs. Worth revisiting if hand-written sync gets painful.
- **Firestore with offline persistence** - easiest to start, and Marek knows Firebase, but it is a document
  database (a weaker fit for linked rooms, shelves and books) and would move the data out of AWS.
- **PowerSync or a similar sync service** - solves sync, but adds a vendor in the data path.

## Consequences
- **Data loss is limited to the outbox:** only changes and photos captured offline and not yet uploaded can be
  lost. The app has to show what is waiting (for example "3 photos waiting to be scanned") and warn before
  signing out or clearing data while the outbox is not empty.
- **Web:** each browser keeps its own local copy, and a wiped browser loses only what was not yet synced. Web
  support in `expo-sqlite` was marked experimental; confirm its current state in the Expo docs before building
  on it. Offline capture is mainly a phone-app feature.
- **Local-first processing is unchanged** (FLO-14): work like stitching shelf photos can still run on the device.
  It is only the data's home that is the cloud.
- **Still open:** the cloud database and photo storage on AWS (DynamoDB and S3 are the likely fit).
