# CLAUDE.md - Flowbrary

> Auto-loaded by Claude Code. Keep it short and current; history goes in the devlog, decisions in ADRs.

## What this is

**Flowbrary** is a portfolio project with two deliverables:

1. **The app** (`apps/app`) - an AI librarian for a personal book collection: catalog books from photos, track
   where each one physically is (room > shelf > box), track lending, keep a wish list with notes, and save quotes
   by page. One codebase for **web, iOS and Android**.
2. **The portfolio site** (`apps/portfolio`) - premise, architecture/implementation details, the public build log,
   and links (live app, LinkedIn). The source code is private: the site explains how things were built in plain
   words, without code, links to the repo, or full decision documents.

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
| Backend (planned) | AWS serverless: Lambda (Python), DynamoDB, S3; infra as code with AWS CDK (Python) in `infra/` (ADRs 0005-0009), in Stockholm `eu-north-1` (ADR 0011) |
| AI (planned) | Amazon Bedrock, through one AI gateway Lambda |
| Sign-in (planned) | Firebase Authentication: Google, Apple, email (ADR 0006) |
| Device data (planned) | `expo-sqlite` as a cache and outbox; the AWS database is the source of truth (ADR 0007) |
| Repo | npm workspaces monorepo, GitHub `Marosek88/Flowbrary` |
| Tracking | Jira project `FLO`, Confluence space `FLO` (site sweettownstudios.atlassian.net) |

## Layout

```
apps/app/          Expo app (routes in src/app/) - read apps/app/AGENTS.md before touching Expo APIs
apps/portfolio/    Next.js site - read apps/portfolio/AGENTS.md before touching Next.js APIs
infra/             AWS CDK in Python: data stack and (empty) app stack - see infra/README.md
devlog/raw/        prompts and replies from sessions on this computer (gitignored, not used by /devlog)
devlog/daily/      daily summaries, published on the portfolio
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
- **Branch from `dev`, merge into `dev`** (FLO-25). `dev` is GitHub's default branch and deploys the dev stage.
  `main` is prod: it only changes when Marek releases, by merging `dev` into `main` and tagging `main` (`v1.0.3`).
- **Decisions get an ADR.** Any choice a reviewer might ask "why?" about (a library, a service, a trade-off) gets
  a short file in `docs/decisions/` using `docs/decisions/0000-template.md`. Then mirror the one-line outcome on the
  Confluence page **Architecture & Decisions** (id `5767169`).
- **Log every action** - see "Log every action" below. It applies to each action there, every time, without asking.
- **Summaries come later.** **`/devlog`** summarizes every earlier day that has a log and no summary. Never today.
- **Secrets never enter the repo or the logs.** Config via env vars / AWS SSM; `.env*` is gitignored. Do not paste
  keys into prompts - the hook redacts common formats but is a safety net, not a guarantee.
- **Done means verified.** Typecheck + lint before calling app work done (`npm run check`). Say plainly what was
  and was not run.
- **Writing:** no em dashes, use " - ". Public-facing text (portfolio, daily logs) is for recruiters and engineers:
  specific, plain, no hype.
- Commit often; never run destructive git commands (reset --hard, checkout of files, force push) without asking.

## Log every action

An action in this table is not finished until its log entry is added. The entry is a footer comment on today's page
(`YYYY-MM-DD`, Europe/Warsaw) under **Build Log** in Confluence (id `5734401`).

| When you... | With | Then log |
|---|---|---|
| create a Jira ticket | `createJiraIssue` | `**HH:MM Jira** - Created FLO-n: title, and why` |
| edit a Jira ticket | `editJiraIssue` | `**HH:MM Jira** - Edited FLO-n: what changed` |
| move a Jira ticket | `transitionJiraIssue` | `**HH:MM Jira** - Moved FLO-n from X to Y` |
| comment on or link a Jira ticket | the Jira comment and link tools | `**HH:MM Jira** - Commented on FLO-n: the point` |
| create a Confluence page | `createConfluenceContent` or `createConfluencePage` | `**HH:MM Confluence** - Created "title": what it is for` |
| edit, move or delete a Confluence page | `updateConfluenceContent` or `updateConfluencePage` | `**HH:MM Confluence** - Edited "title": what changed` |
| merge or push to `main` | `gh pr merge`, `git push`, or the GitHub tools | `**HH:MM GitHub** - Merged PR n into main (FLO-n): what changed` |
| are asked to note something | - | `**HH:MM Note** - the note` |

Link the ticket, page or pull request. Do not log changes to Build Log or the pages under it. To add the entry, use
`createConfluenceComment` (through `executeWrite`) or `createConfluenceFooterComment`, whichever the Atlassian connector
has. Steps: `.claude/skills/devlog/SKILL.md`.

A hook (`.claude/hooks/log-reminder.mjs`) reminds you after these actions and checks again before you finish. It is a
safety net: log the action even if no reminder appears.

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

FLO-5 (per-action build log) moved to In Progress (2026-12-17): the logging rule now applies on every device and in
every chat, typed or voice, not just this repo's hooks. Still open before it can be called done: confirming entries
from all devices land on the same day's page, and summarizing 2026-12-16.

Hosting is Cloudflare Workers Static Assets (ADR 0003), deployed by `.github/workflows/deploy-cloudflare.yml`.
Since FLO-25 (2026-12-23): a push to `dev` deploys the app to `flowbrary-app-dev`; a version tag on `main` deploys
it to `flowbrary-app` (prod); a push to `main` deploys the portfolio, `flowbrary-portfolio`, which has no dev copy.
FLO-2 is now only PR checks and branch protection; FLO-36 is the mobile release builds.

FLO-16 (CDK app and data stack) moved to In Progress (2026-12-19): the data stack (DynamoDB table and photo bucket) is
deployed by hand to the studio's AWS account in Stockholm, AWS profile `flowbrary`. Still open: merging the branch, which
is also the first run of the Python CI check.
