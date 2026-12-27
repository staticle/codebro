---
title: Netlify
sidebar_position: 30
---

# Netlify

Netlify is the app's primary host: it can send the cross-origin isolation
headers the wasm debug workers need, which GitHub Pages cannot.

- **Live site:** https://codebro-270.netlify.app
- **Config:** `netlify.toml` (build command, publish dir, headers, SPA redirect)
- **Deploy:** `.github/workflows/deploy-netlify.yml` publishes on every merge
  to `main` (and via `workflow_dispatch`).

## What netlify.toml does

- Builds with `npm run build`, publishes `dist/` on Node 24.
- Redirects `/*` to `/index.html` (client-side router).
- Sends `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp` on every response — without
  this pair the page is not cross-origin isolated and the debug workers'
  `SharedArrayBuffer` mailboxes are unavailable.
- Serves `/wasm/*` with `Access-Control-Allow-Origin: *` and
  `Cross-Origin-Resource-Policy: cross-origin` (workers have opaque origins, so
  even same-host runtime requests are cross-origin) plus immutable caching.
- Caches `/assets/*` and `/media/*` immutably.

## Deploying manually

```bash
npm run build
npx netlify deploy --dir=dist --prod
```

The GitHub workflow is the canonical path; manual deploys are for experiments.