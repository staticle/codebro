---
title: Adding a language
sidebar_position: 20
---

# Adding a language

Adding a language touches the SDK tables, the fast runner, and optionally the
LSP and DAP layers. The rule from the repo: **extend the driver SDK instead of
special-casing a language.**

## 1. Register the language

- Add the id to `LanguageId` (`src/types.ts`).
- Add an entry to `LANGUAGES` (`src/languages.ts`): dropdown label, starter
  template key and icon.

## 2. Extend the driver SDK

- `src/engine/driver/literals.ts` — a literal renderer for the language and
  register it in `RENDERERS`. This is the single place a typed value becomes
  source code; handle scalars, arrays, `ListNode`/`TreeNode` and dynamic
  (`any`/`object`) values.
- `src/engine/driver/signatures.ts` — spell the type schema in the language
  (`int[]` vs `List<Int>` vs `[Int]`), the entry-name convention
  (`entryName`), and `entryPointFor`.
- `src/engine/driver/templates.ts` — the starter template (`STARTERS` is
  exhaustive over `LanguageId`).

## 3. Add the runner

- `src/engine/fast/<lang>-worker.ts` — loads the wasm runtime, receives a
  generated program, runs it and reports results.
- `src/engine/fast/<lang>-harness.ts` — the generated-code wrapper: decodes
  arguments, calls the solution, serializes the result.
- Register the worker in `src/engine/fast/runner.ts`; messages follow
  `src/engine/fast/protocol.ts`.
- Elixir and Erlang execute a cooked Popcorn OTP bundle instead — see
  `npm run build:beam` and `src/engine/fast/beam-runtime.ts`.

## 4. Language server (optional)

- Add `src/engine/lsp/<lang>-worker.ts` and register it in `WORKER_SERVERS`
  (`src/engine/lsp/worker.ts`). Workers are pooled by `id`; languages that
  share a runtime (JavaScript/TypeScript) share one module.

## 5. Debugger (optional)

- Add a backend under `src/engine/dap/backends/<lang>/` implementing
  `DebugBackend`, and register it in `BACKENDS`
  (`src/engine/dap/worker/registry.ts`) with a lazy import.
- The backend loads the wasm runtime, installs the runtime's debug hooks and
  answers DAP requests; the worker shell owns sequencing.

## 6. Prove it

- `npm run test:templates` generates the same programs the workers compile and
  compiles them with native toolchains in Docker — the fast pre-check.
- Add/extend an `e2e/dap-wasm-<lang>.spec.ts` for the debugger and run
  `npm run test:e2e`.
- For anything the suite does not cover, prove it in a real browser against
  the Vite dev server with a small smoke page and real test cases.

## Conventions encoded in the SDK

- **Entry names** follow each ecosystem: `snake_case` (Rust, Ruby, Python,
  Elixir, Erlang), `PascalCase` (C#), `kebab-case` (Racket), `camelCase`
  (JavaScript, TypeScript, Java, Kotlin, Swift, Scala, Dart, Go, C, C++, PHP).
- **C arrays** follow LeetCode: an array parameter is followed by its
  `int <name>Size` companion, a matrix by `int* <name>ColSize`, and an array
  return adds `int* returnSize`.
- **Erlang** variables are capitalized (`nums` → `Nums`).
- The Python and Ruby harnesses accept the canonical camelCase name as a
  fallback, so a pasted LeetCode solution keeps working.