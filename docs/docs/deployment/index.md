---
title: Deployment overview
sidebar_position: 10
---

# Deployment overview

codebro has two deployable artifacts:

1. **The app** — a fully static site (no backend). It is deployed to Netlify
   and can equally be served from GitHub Pages or any static host.
2. **The docs** — a Docusaurus site in `docs/`, deployed to GitHub Pages at
   [codebro.github.io](https://codebro.github.io).

Both ship their assets statically. The wasm runtimes in `public/wasm` are
committed to the repository, so a deployment never fetches a runtime from a CDN
at build or run time.

## What must be true before deploying

- `npm run typecheck`, `npm run build` and `npx fallow audit` pass.
- Problem data is ingested (`npm run ingest:problems -- problems/`).
- Wasm runtimes are present in `public/wasm` (committed; see
  [wasm runtimes](wasm-runtimes.md)).
- Engine/debugger changes passed `npm run test:e2e`.

## Pages

- [GitHub Pages](github-pages.md) — docs site and app on Pages.
- [Netlify](netlify.md) — the app's primary host.
- [wasm runtimes](wasm-runtimes.md) — fetching, building and committing them.