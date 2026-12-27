---
title: GitHub Pages
sidebar_position: 20
---

# GitHub Pages

## The docs site

The Docusaurus site in `docs/` is built and deployed by
`.github/workflows/docs.yml` on every push to `main` that touches `docs/` (or
manually via `workflow_dispatch`). The workflow:

1. installs `docs/` dependencies with `npm ci`,
2. runs `npm run build` in `docs/` (output: `docs/build`),
3. uploads `docs/build` as a Pages artifact and deploys it with
   `actions/deploy-pages`.

The site is configured for **https://codebro.github.io** (`url` in
`docs/docusaurus.config.ts`, `baseUrl: '/'`). To publish it there, the Pages
site must be served from a repository named `codebro.github.io` under the
`codebro` account — push `docs/` (with its workflow) to that repository, or
enable Pages on this repository and use the `staticle.github.io/codebro`
address instead, adjusting `url`/`baseUrl` accordingly.

Enable Pages once: **Settings → Pages → Source: GitHub Actions**.

## The app on Pages

The app is static, so it deploys to Pages the same way:

```yaml
- run: npm ci
- run: npm run build
- uses: actions/upload-pages-artifact@v3
  with:
    path: dist
- uses: actions/deploy-pages@v4
```

`npm run build` writes the production bundle to `dist/` (Vite's default) after
prerendering the problem pages. Serve it from any static host; the router is
client-side with a catch-all redirect, so no server rewrites are required.

## Notes

- Never reference a wasm runtime from a CDN; `public/wasm` is the only source
  and it is committed, so Pages deployments work offline-of-CDN by design.
- The docs workflow and the app build are independent; a docs-only change does
  not rebuild the app.