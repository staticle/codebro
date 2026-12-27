---
title: Engine internals
sidebar_position: 20
---

# Engine internals

## The fast engine

`src/engine/fast/` runs solutions in browser workers:

- `runner.ts` — the registry mapping a `LanguageId` to its worker.
- `protocol.ts` — the message contract between page and worker.
- `<lang>-worker.ts` — loads the wasm runtime, receives a generated program,
  executes it and reports results, errors and output.
- `<lang>-harness.ts` — the generated-code wrapper: decodes typed arguments,
  calls the solution entry point and serializes the result.

Elixir and Erlang are different: they execute a cooked Popcorn OTP bundle. The
Mix eval app in `beam-bundle/` is built by `scripts/build-beam-bundle.sh` into
`public/wasm/beam-otp` and booted through `src/engine/fast/beam-runtime.ts`.

## The driver SDK

`src/engine/driver/` is the single source for everything language-facing; see
the [SDK docs](../sdk/index.md) for the full surface. In one line: a problem's
free-form type text normalizes into a `ValueType`, test cases parse into typed
arguments (stdin wins), and `renderLiteral` + the harness turn those into a
runnable program in any of the 19 languages.

## DAP

`src/engine/dap/` implements the Debug Adapter Protocol client
(`client.ts`), the shared session state machine (`session.ts`), a worker client
with a `SharedArrayBuffer` mailbox (`worker-client.ts`), the backend registry
(`worker/registry.ts`) and one wasm-hosted adapter per language
(`backends/`). The dock only exchanges DAP messages; see
[Debuggers](../debugging/dap.md).

## LSP

`src/engine/lsp/` implements the LSP/JSON-RPC subset (`protocol.ts`),
`Content-Length` framing over a byte channel (`transport.ts`), the client
(`client.ts`), the worker registry (`worker.ts`, `WORKER_SERVERS`) and one
worker entry point per runtime (`*-worker.ts`). See
[Language servers](../debugging/lsp.md).

## State and UI

- `src/state/` — zustand stores persisted to localStorage (editor contents,
  settings, progress).
- `src/components/` — the UI shell: problem panel, editor, resizable panes
  (`react-resizable-panels`), debugger dock, knowledge-base panes.
- `src/codemirror/` — the editor: language modes, the read-only lock driven by
  the `DriverSpec`, LSP glue (diagnostics merging, completion, hover,
  go-to-definition).