# 0010 - One JavaScript bundle on web

- **Date:** 2026-12-18
- **Status:** accepted
- **Jira:** FLO-11

## Context
In Expo SDK 58, expo-router splits the web build into one file per route by default ("async routes"),
and fetches a page's file the first time you open it. The app now animates between pages: the welcome
screen's logo flies into the header corner, then the chosen page fades in, and tabs cross-fade. On the
first visit to each page the screen stayed blank for about 0.3 s while that page's file loaded (measured
on a local server; longer over a real connection), in the middle of the animation.

Prefetching the tabs with `router.prefetch` did not load their code ahead of time in a tabs navigator.

## Decision
Turn async routes off on web (`"asyncRoutes": { "web": false }` in the expo-router plugin in
`apps/app/app.json`), so the whole app is one bundle loaded up front.

## Alternatives considered
- **Keep split bundles and accept the gap** - the first trip to each page looks broken.
- **Hold the animation until the page's file arrives** - the page fade already waits for the page to be
  on screen, but the gap itself stays; it only moves.
- **Prefetch routes** - tried; it did not load the code in this navigator.

## Consequences
- Page transitions are seamless on web from the first visit.
- The total download is the same (about 2.0 MB either way today), but all of it comes before the first
  screen instead of in pieces. Worth revisiting if the app grows large enough for that to slow the first
  load; the switch is one line.
- Native builds are unaffected: async routes are off there by default.
