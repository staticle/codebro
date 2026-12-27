---
title: Supported languages
sidebar_position: 10
---

# Supported languages

Each language runs on a WebAssembly runtime in a Web Worker, served locally from
`public/wasm`. Rows follow the editor dropdown; ✓ marks built-in LSP and DAP
support.

| Language | LSP server | Debugger |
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

Scala has no debugger backend registered yet: a proof backend over a prebuilt
TeaVM-WASI module exists but is not in `BACKENDS`.

To add another language, see [Adding a language](adding-a-language.md). For how
runtimes are fetched and built, see [Wasm runtimes](../deployment/wasm-runtimes.md).
