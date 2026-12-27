---
title: Releases
sidebar_position: 10
---

# Releases

codebro ships as a static site; there is no package to install. A "release" is
a tagged commit whose build is deployed — Netlify for the app, GitHub Pages for
the docs. Releases are tagged `vX.Y.Z`; the deploy workflows run on `main`, so
a release is a tag plus a deploy trigger rather than a separate artifact build.

## Release history

### Unreleased

- Docusaurus documentation site deployed to GitHub Pages.
- Hand-written solution coverage for the shipped problem set across
  Scala, Dart, Racket, Elixir and Erlang, verified in CI.

### 0.1.0 — first public build

- In-browser coding-practice IDE: problem panel, CodeMirror 6 editor,
  resizable panes.
- 19 languages executing on wasm runtimes in Web Workers.
- DAP debuggers and LSP language servers, all in-browser.
- Problem pipeline: JSON sources compiled into an eager index plus lazy
  per-problem chunks.
- Knowledge base: lessons, courses and DSA visualisations.

## Cutting a release

1. **Gates pass** on the release commit:

   ```bash
   npm run typecheck
   npm run build
   npx fallow audit
   npm run test:e2e        # required for engine/debugger changes
   ```

2. **Problem data is current** — `npm run ingest:problems -- problems/`
   produces no diff, and `verified.json` reflects the latest verification run.
3. **Update the changelog** below: move the "Unreleased" entries under a new
   version heading.
4. **Tag and push**:

   ```bash
   git tag -a vX.Y.Z -m "codebro vX.Y.Z"
   git push origin main --tags
   ```

5. **Deploy** — `deploy-netlify.yml` runs on every push to `main`; trigger it
   with `workflow_dispatch` if the tag push did not start it. The docs site
   deploys from `docs.yml` on changes under `docs/`.
6. **Publish the release** on GitHub (optional): create a release from the tag
   with the changelog entry as the body, then smoke-test the live app (open a
   problem, run solutions in two languages, start a debug session).

## Versioning

- `MAJOR` — breaking changes to the problem schema, driver SDK surface or
  runtime layout.
- `MINOR` — new languages, debuggers, LSP servers, problem-set expansions or
  significant UI features.
- `PATCH` — fixes, solution coverage and documentation.
