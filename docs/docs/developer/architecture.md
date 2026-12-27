---
title: Architecture
sidebar_position: 10
---

# Architecture

codebro is a Vite + React + TypeScript app with MUI (dark theme), zustand state
persisted to localStorage, and TanStack Router. Problem data is compiled from
`problems/*.json` into an eager index plus one lazy chunk per problem.

## Code map

| Path | Role |
| --- | --- |
| `src/engine/fast/` | browser-worker runners. `runner.ts` is the registry, `protocol.ts` the message contract, each language has a `*-worker.ts` plus a `*-harness.ts` |
| `src/engine/driver/` | the shared driver SDK: canonical type schema, stdin codec, value coercion, per-language literals/signatures and the `DriverSpec` entry-point config |
| `src/engine/dap/` | DAP client and the wasm-hosted debug backends (`backends/`, registry in `worker/registry.ts`) used by the debugger dock |
| `src/engine/lsp/` | language servers in Web Workers, registered in `worker.ts` (`WORKER_SERVERS`) and dispatched by `start.ts` |
| `src/components/` | UI shell |
| `src/state/` | zustand store |
| `src/languages.ts` | language metadata and starter templates |
| `src/router.tsx` | the TanStack Router tree |
| `src/learn/` | knowledge-base domain logic: lesson splitting, SM-2 scheduling, streaks, review navigation |
| `problems/` | problem JSON sources |
| `src/data/problems/` | compiled problem data (generated, never edited by hand) |

## Routing

- `/problemset/` is the home screen; a visit to `/` redirects there.
- `/problems/<slug>` opens one problem.
- The knowledge base is `/learning` (hub), `/learning/lessons/<slug>`,
  `/learning/courses/<slug>` and the DSA visualisations at
  `/learning/dsa/<structureId>`.
- A catch-all `/$` redirects unknown paths to `/problemset/`.

## Data flow

1. Problem JSON is validated and normalized by `scripts/ingest-problems.mjs`
   into `src/data/problems/`: an eager index (`index.generated.ts`) and one
   chunk per problem loaded on selection.
2. The editor reads the problem's `DriverSpec` to render a locked starter.
3. Running generates a driver from the SDK and executes it on the language's
   wasm runtime in a worker (`src/engine/fast/`).
4. The debugger dock and LSP panel speak DAP/LSP to per-language workers.

## Invariants

- In-browser compilation only. LiveCodes is a reference for how runtimes are
  hosted, never a dependency to embed.
- Debuggers run in-browser in wasm workers. Never bridge to a host debugger or
  a local process.
- `src/engine/driver/` is the single source for type normalization, stdin
  parsing, value coercion and per-language literals. Extend it instead of
  special-casing a language.
- The solution entry point is a `DriverSpec`; templates and the editor's
  read-only lock consume it instead of hardcoding a signature.
- The app ships with no built-in problems; never hardcode a problem in `src/`
  and never import a problem chunk eagerly.
- Raw stdin on a test case overrides per-parameter fields.
- C matrix arguments use row-pointer arrays plus `int* matrixColSize` and a
  return-size out-param.
- The production app is static: no backend calls.
- Never reference a wasm runtime from a CDN; `public/wasm` is the only source.
- No `fallow-ignore` suppressions and no timers or sleeps used to dodge a
  check.