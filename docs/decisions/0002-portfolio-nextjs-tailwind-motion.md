# 0002 - Portfolio on Next.js with Tailwind CSS and Motion

- **Date:** 2026-12-10
- **Status:** accepted (supersedes the portfolio part of 0001)
- **Jira:** MSB-3

## Context
ADR 0001 picked Astro for the portfolio because it is content-first and ships almost no JavaScript. Two goals
changed the trade-off:

- The portfolio should be visually ambitious: scroll reveals, page transitions, animated diagrams. That means a lot
  of interactive client code, which Astro supports only as opt-in "islands" around otherwise static templates.
- The project is also a learning vehicle. The app uses React Native, so the portfolio is the place to practise
  React for the web (DOM, CSS, a mainstream React framework) rather than a separate templating language.

The site still has to be static: a handful of pages, Markdown build-log entries from `devlog/daily/`, hosted as
plain files (S3 + CloudFront planned, see 0001 open questions).

## Decision
- **Next.js (App Router) with static export** (`output: "export"`). Pages are React Server Components that read
  the build log from disk at build time; `next build` writes plain HTML/CSS/JS to `apps/portfolio/out/`.
- **Tailwind CSS** for styling, with light/dark colours as CSS variables in `src/app/globals.css`.
- **Motion** (formerly Framer Motion) for animation, used only inside small `"use client"` components so pages
  stay server-rendered. Every animation respects `prefers-reduced-motion`.
- Build-log Markdown is parsed with `gray-matter`, its frontmatter validated with `zod` (an invalid entry fails
  the build), and rendered with `react-markdown` + `remark-gfm`.

## Alternatives considered
- **Keep Astro, write components in React** - the best fit for a static content site, but most of the code would
  be `.astro` templates, and heavy animation fights its no-JS default.
- **Vite + React single-page app** - plain React, but the HTML is empty until JavaScript runs (bad for search and
  link previews), and routing and Markdown loading would be hand-built.
- **Plain CSS / CSS Modules instead of Tailwind** - teaches raw CSS more directly, but slower to iterate and keep
  consistent; Tailwind is also widely used in React teams.
- **GSAP for all animation** - stronger for long scroll-driven timelines, less idiomatic in React. Kept as an
  option for one scroll-driven showpiece later, not the default.
- **Mermaid for diagrams** - decided against for now: hand-written SVG animates with Motion and themes with CSS
  variables without a client-side renderer.

## Consequences
- More JavaScript ships than with Astro; animation wrappers stay small and pages stay server components to limit it.
- Next.js 16.5 does not support Cache Components (`cacheComponents`, `partialPrefetching`) with static export, so
  both are off. A fully static site does not need them; revisit if the portfolio ever needs a server.
- Static export rules apply: no API routes that read the request, no redirects/rewrites/headers in config, and
  dynamic routes must list their pages in `generateStaticParams`.
- Next.js changes quickly: `apps/portfolio/AGENTS.md` points agents to the docs bundled in
  `node_modules/next/dist/docs/` instead of memory.
