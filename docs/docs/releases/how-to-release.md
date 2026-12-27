---
title: How to release
sidebar_position: 20
---

# How to release

A release is a tagged commit on `main` plus the deploy workflows that run from
it. There is no separate artifact pipeline.

## Checklist

1. **Gates pass** on the release commit:

   ```bash
   npm run typecheck
   npm run build
   npx fallow audit
   npm run test:e2e        # required for engine/debugger changes
   ```

2. **Problem data is current** — `npm run ingest:problems -- problems/`
   produces no diff, and `verified.json` reflects the latest verification run.

3. **Update the changelog** — move the "Unreleased" entries in
   [Releases](index.md) under a new version heading.

4. **Tag and push**:

   ```bash
   git tag -a vX.Y.Z -m "codebro vX.Y.Z"
   git push origin main --tags
   ```

5. **Deploy** — `deploy-netlify.yml` runs on every push to `main`; trigger it
   manually with `workflow_dispatch` if the tag push did not start it. The
   docs site deploys from `docs.yml` on changes under `docs/`.

6. **Publish the release** on GitHub (optional): create a release from the
   tag with the changelog entry as the body.

## Versioning

- `MAJOR` — breaking changes to the problem schema, the driver SDK surface or
  the runtime layout.
- `MINOR` — new languages, debuggers, LSP servers, problem-set expansions or
  significant UI features.
- `PATCH` — fixes, solution coverage and documentation.

## Post-release

- Watch the Netlify deploy and the docs Pages deploy.
- Smoke-test the live app: open a problem, run a solution in two languages,
  start a debug session.