---
title: Quick start
sidebar_position: 20
---

# Quick start

## Run the app

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173`. It opens on an empty workspace
until problems are ingested (see [Problem format](../problems/index.md)):

```bash
npm run ingest:problems -- problems/   # compile problems/*.json
```

Some runtimes are large and fetched on demand:

```bash
npm run fetch:wasm   # wasm runtimes -> public/wasm
```

The runtimes are committed to the repository, so a fresh checkout runs offline;
`fetch:wasm` only re-downloads or updates them.

## Build and check

```bash
npm run typecheck   # tsc --noEmit (app + e2e)
npm run build       # typecheck + production build + prerender
npm run preview     # serve the production build
```

Before committing, the repo expects `npm run typecheck`, `npm run build` and
`npx fallow audit` to pass (`npm run hooks` installs the pre-commit hook that
runs the audit).

## Test

```bash
npm run test:e2e          # Playwright suite (dev server)
npm run test:e2e:shards   # two parallel groups
npm run test:templates    # compile every generated template+driver in Docker
```

The e2e suite reuses the browser profile in `.e2e/profile`; if it goes stale,
rerun with `CODEBRO_E2E_FRESH=1`. `CODEBRO_E2E_PORT` picks another Vite port.

## Where things live

| Path | Contents |
| --- | --- |
| `src/engine/fast/` | browser-worker runners (one worker + harness per language) |
| `src/engine/driver/` | the shared driver SDK |
| `src/engine/dap/` | DAP client and wasm debug backends |
| `src/engine/lsp/` | language servers in workers |
| `src/components/` | UI shell |
| `problems/` | problem JSON sources |
| `src/data/problems/` | compiled problem data (generated) |
| `public/wasm/` | wasm runtimes (committed) |