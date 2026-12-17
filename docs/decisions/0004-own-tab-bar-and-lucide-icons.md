# 0004 - Our own tab bar and Lucide icons on every platform

- **Date:** 2026-12-17
- **Status:** accepted
- **Jira:** FLO-13

## Context
The app's bottom bar needs a raised button in the middle that opens an action panel instead of a page. It also
needs to sit under a welcome screen at `/` with no tab selected. Expo Router's `NativeTabs` renders the system bar on
iOS and Android: every item is a route, one is always selected, and a route without a visible tab cannot be opened.
On web we already had a separate hand-styled bar. Each tab's icon is repeated next to its page title, so the same
icon has to look the same in both places and on all platforms.

## Decision
- One bar for web, iOS and Android, built with the headless tabs in `expo-router/ui` (`src/components/app-tabs.tsx`).
- Icons from Lucide (`lucide-react-native`), drawn with `react-native-svg`. `src/constants/tabs.ts` holds each tab's
  name and icon once, for both the bar and the page header.

## Alternatives considered
- **Keep `NativeTabs` on iOS and Android** - free system look and behavior, but no raised button, an extra Home tab
  only there, and two bars to maintain.
- **`expo-symbols`** - already installed, but it draws SF Symbols on iOS and Material Symbols elsewhere, so the icons
  would differ by platform.

## Consequences
- We give up system tab bar behavior (the iOS 26 glass effect, minimizing on scroll) and have to provide
  accessibility roles and safe area spacing ourselves.
- `expo-router/ui` is marked experimental in the Expo docs, so check it on each SDK upgrade.
- Two new dependencies. Icons are imported one by one so the bundle only holds the ones in use.
