# 0016 - Two stages, dev and prod: a dev branch, and releases by tag on main

- **Date:** 2026-12-23
- **Status:** accepted (changes the deploy triggers in 0003)
- **Jira:** FLO-25

## Context
Until now every push to `main` deployed both sites straight to the only Cloudflare Workers there were (ADR 0003),
and the AWS data stack was deployed by hand under a name with no stage in it (FLO-16). That was fine while nothing
was live, but it means a merged change goes straight to what people see, with no place to try it first. The
backend is about to grow (sign-in, sync, photos), and with it the cost of a bad change reaching real data.

The project is run by one person and is meant to stay cheap and small, so the setup should be the least that
keeps prod safe, not a full release process.

## Decision
- **Two stages: dev and prod.** No qa stage for now; one can be added later without changing the branch flow.
- **Branches:** feature branches (`FLO-<n>-slug`) are cut from and merged into a long-lived `dev` branch, which is
  GitHub's default branch. A merge into `dev` deploys the dev stage. `main` is prod: `dev` is merged into `main`
  when a larger piece of work is ready, and a version tag on `main` (for example `v1.0.3`) deploys prod. A tag that
  is not on `main` is refused.
- **`main` keeps its name** rather than being renamed `prod`: the deploys, links and history already use it.
- **Cloudflare:** one app Worker per stage. The existing `flowbrary-app` is prod and `flowbrary-app-dev` is dev
  (a `dev` environment in `apps/app/wrangler.jsonc`). Both are deployed by GitHub Actions; Cloudflare is not
  connected to the repo.
- **The portfolio has no dev copy.** It is one page and the build log, not worked on like the app, so
  `flowbrary-portfolio` keeps deploying on every push to `main`.
- **AWS:** one account (ADR 0011) with a separate set of CDK stacks per stage, the stage name in every stack and
  resource name. Both stages get fresh stacks; the unstaged `FlowbraryData` stack from FLO-16 was deployed before
  this was decided, is empty, and is removed once both stages exist.
- **Shared:** one Firebase project for both stages (FLO-17); data stays apart because each stage has its own AWS
  stacks. The dev app gets its own name, and on phones its own icon and bundle id (FLO-36), so the two can't be
  mixed up.

## Alternatives considered
- **Deploy on every push to `main`, one stage** (what 0003 set up) - simplest, but every merge is a release, and
  there is nowhere to try a backend change against a real AWS stack without touching prod data.
- **dev, qa and prod** - the first proposal. A third stage costs a third set of stacks and Workers to keep in step,
  with one person and no testers to use it.
- **Rename `main` to `prod`** - clearer name, but it breaks the existing workflow triggers and links for no change
  in behaviour.
- **Deploy prod on every merge into `main`, not on a tag** - one step fewer, but a tag makes each release a
  deliberate act and shows in GitHub which version is live.
- **A separate AWS account per stage** - the strongest isolation, but more accounts, logins and bills than a
  one-person project needs; stage names in every resource keep the two apart in one account.

## Consequences
- Pull requests target `dev` by default. A change reaches prod only when Marek merges `dev` into `main` and tags it.
- Until `dev` is first merged into `main`, `main` still has the old workflow and a push to it still deploys the app
  to prod. Branch protection (FLO-2) closes direct pushes to `main` for good.
- The rest of FLO-25 follows from this: per-stage CDK stacks, OIDC for GitHub Actions to reach AWS, `cdk diff` in
  each deploy, and an approval before the prod data stack changes.
- Each stage of the app will need to know its own API address once the API exists (FLO-17).
