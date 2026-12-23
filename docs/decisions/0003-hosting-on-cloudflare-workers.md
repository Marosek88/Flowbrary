# 0003 - Host the portfolio and web app on Cloudflare Workers

- **Date:** 2026-12-17
- **Status:** accepted (answers the hosting open question from 0001; supersedes the "S3 + CloudFront planned"
  note in 0002). The deploy triggers changed in 0016: the app now has a dev and a prod Worker, and prod deploys
  on a version tag on `main`, not on every push.
- **Jira:** FLO-2

## Context
Both deployable surfaces are fully static builds: the portfolio is a Next.js static export (`output: "export"`,
ADR 0002) and the app's web build is an Expo Router static export (`web.output: "static"`, `app.json`). Neither
needs a server today - the planned backend (AWS serverless + Bedrock, see CLAUDE.md) is a separate concern reached
over HTTP from the client, not something these two static sites host themselves.

ADR 0001 left hosting open, proposing S3 + CloudFront via CDK as the AWS-showcase option. Marek has a Cloudflare
account already in use for other projects (Hibernia, Clever Puffling) and asked to use it here too, with both
deliverables reachable online for testing as soon as possible and redeployed automatically on every push to `main`.

## Decision
- **Cloudflare Workers Static Assets**, one Worker per deliverable:
  - `flowbrary-portfolio` serves `apps/portfolio/out` (Next.js static export)
  - `flowbrary-app` serves `apps/app/dist` (Expo web static export)
- Each app gets its own `wrangler.jsonc` (assets-only - no `main`, no Worker code) and is reachable at
  `<name>.marek-kubiak88.workers.dev` until a custom domain is attached.
- **GitHub Actions** (`.github/workflows/deploy-cloudflare.yml`) builds and deploys both on every push to `main`,
  via `cloudflare/wrangler-action`. This needs two repo secrets that only an account owner can create
  (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) - CI stays disabled until Marek adds them once.
- Until that first CI run, both Workers serve a small placeholder page deployed directly via the Cloudflare API,
  so the URLs exist and are reachable today.
- `not_found_handling: "404-page"` on both (Expo's build writes `+not-found.html`; `build:web` copies it to
  `404.html` so Workers can find it).

## Alternatives considered
- **S3 + CloudFront via CDK** (ADR 0001's original proposal) - fits the "AWS showcase" angle, but means standing
  up a second cloud account's static hosting purely for two static builds, with more IaC to write and maintain,
  when the account already used for other personal projects does the same job in two API calls.
- **Cloudflare Pages** - the older product for exactly this (static sites with a Git integration); still supported,
  but Cloudflare's current guidance and tooling (automatic framework config, the Vite plugin) point at Workers
  Static Assets as the default for new static sites, and keeping portfolio, app and any future edge logic on one
  product (Workers) avoids mixing two deployment models later.

## Consequences
- The planned AWS CDK work in `infra/` is only for the backend (API Gateway + Lambda + Bedrock) now, not for
  static hosting - `infra/` stays empty until that starts.
- A custom domain, if wanted later, is a Cloudflare DNS + Workers custom-domain change, not a Route 53 + ACM one.
- CI cannot deploy until Marek creates a Cloudflare API token (template: "Edit Cloudflare Workers") and adds it
  plus the account ID as repo secrets. Until then, `main` pushes to `apps/portfolio` or `apps/app` do not go live
  automatically - redeploy manually with `npx wrangler deploy` from each app directory, or finish the one-time
  secrets setup.
- `apps/portfolio/src/lib/site.ts` `links.app` now points at `flowbrary-app`'s workers.dev URL.
