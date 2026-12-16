# Flowbrary

An AI librarian for your home book collection: catalog books from photos, track where each one physically is,
track lending, keep a wish list, and save quotes by page. Runs on web, iOS and Android. Built in the open: every
working day is logged.

Pivoting (Dec 2026) from an earlier notes/home-item organizer concept - the code below still reflects that
earlier premise until the rewrite lands; see `devlog/daily/2026-12-16.md` for the new direction.

| Part | Path | Tech |
|---|---|---|
| App | `apps/app` | Expo + React Native (web, iOS, Android) |
| Portfolio site | `apps/portfolio` | Next.js (static export), Tailwind CSS, Motion |
| Infrastructure | `infra/` (planned) | AWS CDK, Lambda, API Gateway, Bedrock |
| Build log | `devlog/daily/` | Markdown, published on the portfolio |
| Decisions | `docs/decisions/` | ADRs |

## Getting started

```bash
npm install
npm run app          # Expo dev server
npm run portfolio    # portfolio at http://localhost:3000
```

Requires Node 22+.

## How the build log works

At the end of a day, the `/devlog` skill collects what changed in GitHub, Jira and Confluence, plus any notes made in
Confluence, and writes it up in `devlog/daily/YYYY-MM-DD.md`, which the portfolio publishes. It works the same
whichever device the work was done on.
