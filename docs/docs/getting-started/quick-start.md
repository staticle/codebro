---
title: Quick start
sidebar_position: 10
---

# Quick start

codebro is a Vite + React + TypeScript app. Everything needed to run it is in
the repository: problem JSON, runtimes and assets are static files served from
the same origin.

## Run locally

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173`. It opens on an empty workspace
until problems are ingested:

```bash
npm run ingest:problems -- problems/   # compile problems/*.json into src/data/problems/
```

The wasm runtimes are committed to `public/wasm`, so a fresh checkout works
offline. `npm run fetch:wasm` only re-downloads or updates them; see
[Wasm runtimes](../deployment/wasm-runtimes.md).

## Build and check

```bash
npm run typecheck   # tsc --noEmit (app + e2e)
npm run build       # typecheck + production build to dist/
npm run preview     # serve the production build
```

Before committing, `npm run typecheck`, `npm run build` and `npx fallow audit`
must pass. `npm run hooks` installs the pre-commit hook that runs the audit.
See [Verification](../developer/verification.md) for the full gate list and the
e2e suite.

## Screens and URLs

Every screen has a shareable URL:

| Route | Contents |
| --- | --- |
| `/problemset/` | Home screen; filters by difficulty, group, company and tag. `/` redirects here. |
| `/problems/<slug>` | Problem statement, editor, test runner, debugger dock and knowledge-base panes. |
| `/learning` | Knowledge base hub: lessons, courses and DSA visualisations (`/learning/dsa/<structureId>`). |

Unknown paths redirect to `/problemset/`.

## How a run works

1. Selecting a problem lazy-loads its chunk (statement, cases, solutions).
2. The editor shows a starter generated from the problem's `DriverSpec`, with
   the entry-point signature locked read-only, and the generated driver as
   read-only text around the solution in every language.
3. Running generates a driver: typed arguments rendered as language literals,
   the harness appended, then compiled and executed on the language's wasm
   runtime in a worker (`src/engine/fast/`).
4. Results, errors and output stream back through a typed message protocol.

See [Architecture](../developer/architecture.md) for the code map and
[Driver SDK](../sdk/index.md) for how drivers are generated.
