---
title: Introduction
sidebar_position: 10
---

# Introduction

codebro is an in-browser coding-practice IDE. It pairs a LeetCode-style problem
panel with a CodeMirror 6 editor, resizable panes, multi-language execution and
VSCode-style debugging — and it runs all of it in the browser tab.

## What makes it different

- **No backend.** The production app is static. There are no server calls at
  run time; problem data, runtimes and assets are all shipped as static files.
- **Everything is wasm.** Nineteen languages execute on WebAssembly runtimes in
  Web Workers served from `public/wasm`. Debuggers (DAP adapters) and language
  servers (LSP) run in workers too — nothing is bridged to a host process.
- **Your code never leaves the tab.** Execution, debugging and analysis all
  happen locally.
- **One driver SDK.** A single typed schema (`src/engine/driver/`) generates
  each language's harness, starter template, literals and entry point, so the
  signature a problem shows, locks and calls can never drift apart.

## The screens

Every screen has a shareable URL:

- `/problemset/` — the home screen listing problems (filters by difficulty,
  group, company and tag).
- `/problems/<slug>/<tab>` — one problem: description, editor, test runner,
  debugger dock and knowledge-base side panes.
- `/learning` — the knowledge base: lessons, courses and DSA visualisations
  (`/learning/dsa/<structureId>`).

## How a run works

1. You pick a problem; its chunk (statement, cases, solutions) lazy-loads.
2. The editor shows a starter generated from the problem's `DriverSpec`.
3. Pressing run generates a driver: typed arguments rendered as language
   literals, the harness appended, the whole program compiled and executed on
   the language's wasm runtime in a worker.
4. Results, errors and output stream back through a typed message protocol.

The debugger dock and language servers follow the same pattern: a protocol
client, a transport and a per-language worker.

## Next steps

- [Quick start](quick-start.md) to run it locally.
- [Driver SDK](../sdk/index.md) to understand how languages are handled.
- [Architecture](../developer/architecture.md) for the code map.