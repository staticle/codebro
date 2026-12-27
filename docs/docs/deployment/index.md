---
title: Deployment
sidebar_position: 10
---

# Deployment

codebro has two deployable artifacts, both static:

1. **The app** — a Vite production bundle in `dist/`, deployed primarily to
   [Netlify](https://codebro-270.netlify.app) and equally servable from GitHub
   Pages or any static host.
2. **The docs** — the Docusaurus site in `docs/`, deployed to GitHub Pages at
   [staticle.github.io/codebro](https://staticle.github.io/codebro/).

Wasm runtimes in `public/wasm` are committed to the repository, so deployments
never fetch a runtime from a CDN. See [Wasm runtimes](wasm-runtimes.md) for how
they are fetched and built.

## Before deploying

- `npm run typecheck`, `npm run build` and `npx fallow audit` pass.
- Problem data is ingested (`npm run ingest:problems -- problems/`).
- Wasm runtimes are present in `public/wasm`.
- Engine/debugger changes passed `npm run test:e2e`.

## Host requirements

| Requirement | Why |
| --- | --- |
| SPA fallback (`/*` → `/index.html`) | Client-side router deep links |
| `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` | Cross-origin isolation for the debug workers' `SharedArrayBuffer` mailboxes |
| `/wasm/*` served with `Access-Control-Allow-Origin: *` and `Cross-Origin-Resource-Policy: cross-origin` | Worker origins are opaque, so even same-host runtime requests are cross-origin |
| `.gz` files served without `Content-Encoding: gzip` | The runtimes decompress those themselves |
| Immutable caching for `/assets/*` and `/media/*` | Hashed bundles and static media |

`netlify.toml` configures all of these for Netlify, which is the app's primary
host because GitHub Pages cannot set the COOP/COEP headers. On hosts without
cross-origin isolation the fast runtimes still work, but the
`SharedArrayBuffer` debug mailboxes are unavailable.

## Deploy targets

### Netlify (app)

`.github/workflows/deploy-netlify.yml` publishes on every merge to `main` (and
via `workflow_dispatch`): `npm run build` then `dist/`. To deploy manually:

```bash
npm run build
npx netlify deploy --dir=dist --prod
```

### GitHub Pages (docs and app)

`.github/workflows/docs.yml` installs `docs/` with `npm ci`, builds with
`DOCS_BASE_URL=/codebro/` and `DOCS_URL=https://staticle.github.io`, then
deploys `docs/build` with `actions/deploy-pages`. Enable Pages once under
**Settings → Pages → Source: GitHub Actions**. `docs/docusaurus.config.ts`
defaults to `url: 'https://codebro.github.io'` and `baseUrl: '/'`, so removing
the env override targets a user site.

The app can also be published to Pages from `dist/`:

```yaml
- run: npm ci
- run: npm run build
- uses: actions/upload-pages-artifact@v3
  with:
    path: dist
- uses: actions/deploy-pages@v4
```

The docs workflow and app build are independent; a docs-only change does not
rebuild the app.
