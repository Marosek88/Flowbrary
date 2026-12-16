# CLAUDE.md - Flowbrary

> Auto-loaded by Claude Code. Keep it short and current; history goes in the devlog, decisions in ADRs.

## What this is

**Flowbrary** is a portfolio project with two deliverables:

1. **The app** (`apps/app`) - an AI librarian for a personal book collection: catalog books from photos, track
   where each one physically is (room > shelf > box), track lending, keep a wish list with notes, and save quotes
   by page. One codebase for **web, iOS and Android**.
2. **The portfolio site** (`apps/portfolio`) - premise, architecture/implementation details, the public build log,
   and links (live app, GitHub, LinkedIn).

The project is shown off two ways at once: as a working product, and as a transparent record of how it was built.
That makes the build log a deliverable, not an afterthought.

**Pivot note (2026-12-16):** the premise above replaces an earlier notes/home-item organizer concept. The code
in this repo still reflects the earlier premise - nothing below in Stack/Layout/Commands has been rewritten for
books yet. See `devlog/daily/2026-12-16.md` for the new MVP shape (shelf photo capture, spine segmentation,
confidence-scored identification, barcode fallback) before starting new feature work.

## Stack (see `docs/decisions/` for the why)

| Area | Choice |
|---|---|
| App | Expo SDK 58 + Expo Router (React Native 0.88, React 19, TypeScript), web via react-native-web |
| Portfolio | Next.js 16 (App Router, static export), Tailwind CSS 4, Motion; reads `devlog/daily/*.md` at build time |
| Backend (planned) | AWS serverless: API Gateway + Lambda, infra as code with AWS CDK (TypeScript) in `infra/` |
| AI (planned) | Amazon Bedrock |
| Repo | npm workspaces monorepo, GitHub `Marosek88/Flowbrary` |
| Tracking | Jira project `FLO`, Confluence space `FLO` (site sweettownstudios.atlassian.net) |

## Layout

```
apps/app/          Expo app (routes in src/app/) - read apps/app/AGENTS.md before touching Expo APIs
apps/portfolio/    Next.js site - read apps/portfolio/AGENTS.md before touching Next.js APIs
infra/             AWS CDK (not yet scaffolded)
devlog/raw/        prompts and replies from sessions on this computer (gitignored, not used by /devlog)
devlog/daily/      condensed daily entries, published on the portfolio
docs/decisions/    ADRs, numbered: 0001-short-title.md
.claude/           hooks (logging) and skills (/devlog)
```

## Working rules

- **Next.js changes fast too.** In `apps/portfolio`, read the docs in `node_modules/next/dist/docs/` before
  using a Next.js API; the site is a static export, so no server-only features.
- **Expo changes every SDK.** Do not trust memory for Expo/RN APIs: follow `apps/app/AGENTS.md`, use
  `npx expo install <pkg>` (never plain `npm install`) inside `apps/app`.
- **Jira first.** Each piece of work has a `FLO-<n>` ticket. Branch `FLO-<n>-short-slug`, and put the key at the
  start of each commit subject: `FLO-12: add notes list screen`.
- **Decisions get an ADR.** Any choice a reviewer might ask "why?" about (a library, a service, a trade-off) gets
  a short file in `docs/decisions/` using `docs/decisions/0000-template.md`. Then mirror the one-line outcome on the
  Confluence page **Architecture & Decisions** (id `5767169`).
- **The log is built from actions.** At the end of a work day, **`/devlog`** collects what changed in GitHub, Jira and
  Confluence, from any device, and writes `devlog/daily/YYYY-MM-DD.md`. So leave a trace there: push work, keep the
  ticket up to date, and say why in the commit, PR, ADR or Jira comment. Anything else worth keeping goes in a note on
  the day's page under **Build Log** in Confluence (id `5734401`). If a day has actions but no daily entry, mention it.
- **Secrets never enter the repo or the logs.** Config via env vars / AWS SSM; `.env*` is gitignored. Do not paste
  keys into prompts - the hook redacts common formats but is a safety net, not a guarantee.
- **Done means verified.** Typecheck + lint before calling app work done (`npm run check`). Say plainly what was
  and was not run.
- **Writing:** no em dashes, use " - ". Public-facing text (portfolio, daily logs) is for recruiters and engineers:
  specific, plain, no hype.
- Commit often; never run destructive git commands (reset --hard, checkout of files, force push) without asking.

## Commands (from the repo root)

```bash
npm install                 # all workspaces
npm run app                 # Expo dev server (press w / i / a)
npm run app:web             # app in the browser
npm run portfolio           # portfolio dev server
npm run build:portfolio     # static build to apps/portfolio/out
npm run check               # typecheck app, typecheck + lint portfolio
```

## Status

Skeleton only (2026-12-10): default Expo template, minimal Next.js site (ported from Astro, ADR 0002) with Home /
Build log pages, logging hooks, `/devlog` skill. Nothing deployed. Renamed to Flowbrary (2026-12-16); product premise
pivoted to a personal-library app, code not yet rewritten for it. Next: settle the shelf-scanning MVP decisions in
`devlog/daily/2026-12-16.md` (location model, confidence thresholds) before touching `apps/app`, then see
`docs/decisions/0001-monorepo-and-stack.md` "Open questions".
