---
title: Architecture
sidebar_position: 10
---

# Architecture

codebro is a Vite + React + TypeScript app with MUI (dark theme), zustand state
persisted to localStorage, and TanStack Router. Problem data is compiled from
`problems/*.json` into an eager index plus one lazy chunk per problem. The
production build is fully static.

## Code map

| Path | Role |
| --- | --- |
| `src/engine/fast/` | browser-worker runners: `runner.ts` registry, `protocol.ts` message contract, one `<lang>-worker.ts` + `<lang>-harness.ts` per language |
| `src/engine/driver/` | the shared [driver SDK](../sdk/index.md): type schema, stdin codec, value coercion, literals, signatures and `DriverSpec` |
| `src/engine/dap/` | [DAP](../debugging/dap.md) client and wasm-hosted debug backends (`backends/`, registry in `worker/registry.ts`) |
| `src/engine/lsp/` | [LSP](../debugging/lsp.md) servers in Web Workers, registered in `worker.ts` (`WORKER_SERVERS`) and dispatched by `start.ts` |
| `src/codemirror/` | editor modes, the `DriverSpec`-driven read-only lock (content lines and every gutter tinted from one range set), LSP glue (diagnostics, completion, hover, go-to-definition) |
| `src/components/` | UI shell: problem panel, editor, resizable panes, debugger dock, knowledge-base panes |
| `src/state/` | zustand stores persisted to localStorage (editor contents, settings, progress) |
| `src/languages.ts` | language metadata and starter templates |
| `src/router.tsx` | the TanStack Router tree |
| `src/learn/` | knowledge-base domain logic: lesson splitting, SM-2 scheduling, streaks, review navigation |
| `problems/` | problem JSON sources |
| `src/data/problems/` | compiled problem data (generated, never edited by hand) |

## Data flow

1. `scripts/ingest-problems.mjs` validates and normalizes `problems/*.json` into
   `src/data/problems/`: an eager index (`index.generated.ts`) and one chunk per
   problem loaded on selection.
2. The editor reads the problem's `DriverSpec` to render and lock the starter
   and to show the generated driver as read-only text around the solution.
3. Running generates a driver from the SDK and executes it on the language's
   wasm runtime in a worker (`src/engine/fast/`).
4. The debugger dock and LSP panel speak DAP/LSP to per-language workers.

Elixir and Erlang are the one special case in the fast engine: they execute a
cooked Popcorn OTP bundle. The Mix eval app in `beam-bundle/` is built by
`scripts/build-beam-bundle.sh` into `public/wasm/beam-otp` and booted through
`src/engine/fast/beam-runtime.ts`.

## Driver preview and code-only debuggees

The editor's driver preview (`driverSectionsFor`) is built from the same
harness builders the workers compile, so what it shows is exactly what runs.
Languages whose generated program does not embed the user's code verbatim -
the BEAM runtimes eval harness scripts against the module, and Racket splices
the code into a module without its `#lang` line - get a preview composed around
the code from those real scripts. For them the debugger and the workers run
the code alone (`debugsCodeAlone` in `src/engine/driver-source.ts`): the editor
document is display-only, the dock maps editor lines through the driver prefix
offset (`driverLineOffset`), and breakpoint dots on preview driver lines are
not set there.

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
- No `fallow-ignore` suppressions and no timers or sleeps used to dodge a check.
