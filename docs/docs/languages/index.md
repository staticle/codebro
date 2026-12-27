---
title: Supported languages
sidebar_position: 10
---

# Supported languages

Every language runs on a WebAssembly runtime in a Web Worker, served locally
from `public/wasm`. Rows follow the editor dropdown.

| Language | LSP | Debugger |
| --- | --- | --- |
| C | clangd | ✓ |
| C++ | clangd | ✓ |
| C# | Roslyn | ✓ |
| Dart | Dart analysis server | ✓ |
| Elixir | BEAM analyzer (partial) | ✓ |
| Erlang | BEAM analyzer (partial) | ✓ |
| Go | go/parser + go/types | ✓ |
| Java | javac diagnostics + symbols | ✓ |
| JavaScript | TypeScript service | ✓ |
| Kotlin | K2 diagnostics + symbols | ✓ |
| PHP | php-parser analyzer | ✓ |
| Python | pyright | ✓ |
| Python3 | pyright | ✓ |
| Racket | Racket CS analysis | ✓ |
| Ruby | Sorbet | ✓ |
| Rust | rust-analyzer subset | ✓ |
| Scala | Scala 3 diagnostics + symbols | — |
| Swift | Swift frontend diagnostics + symbols | ✓ |
| TypeScript | TypeScript service | ✓ |

Scala has no debugger backend registered yet (a proof backend over a prebuilt
TeaVM-WASI module exists but is not in `BACKENDS`).

## How a language is wired

A language touches five places, all driven by the [driver SDK](../sdk/index.md):

1. **Metadata** — `LanguageId` (`src/types.ts`) and `LANGUAGES`
   (`src/languages.ts`): the dropdown entry, starter and icon.
2. **SDK tables** — literal renderers (`literals.ts`), type spellings and the
   entry-point convention (`signatures.ts`), and the starter template
   (`templates.ts`).
3. **Runner** — `src/engine/fast/<lang>-worker.ts` plus `<lang>-harness.ts`,
   registered in `runner.ts` and speaking `protocol.ts`.
4. **LSP** — a worker server registered in `WORKER_SERVERS`
   (`src/engine/lsp/worker.ts`) when the language has one.
5. **Debugger** — a `DebugBackend` under `src/engine/dap/backends/` registered
   in `BACKENDS` (`src/engine/dap/worker/registry.ts`) when it has one.

See [Adding a language](adding-a-language.md) for the full checklist.

## Runtimes

Runtimes are committed to `public/wasm` so a checkout runs offline; they are
never referenced from a CDN. Large ones are fetched with `npm run fetch:wasm`
or built locally (`npm run build:beam` for Elixir/Erlang, the `build:*-lsp`
scripts for the Go and Rust servers). See [wasm runtimes](../deployment/wasm-runtimes.md).