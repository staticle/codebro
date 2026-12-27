---
title: Overview
sidebar_position: 1
sidebar_label: Overview
---

# codebro documentation

codebro is an in-browser coding-practice IDE: a LeetCode-style problem panel, a
CodeMirror 6 editor, resizable panes, multi-language in-browser execution and
VSCode-style DAP debugging. Everything runs in the browser — every language
runtime, language server and debugger is WebAssembly inside the tab, and your
code never leaves it.

## Where to start

- [Introduction](getting-started/introduction.md) — what codebro is and how it works.
- [Quick start](getting-started/quick-start.md) — run it locally in two commands.
- [Supported languages](languages/index.md) — the 19 languages and how each is wired.
- [Problem format](problems/index.md) — authoring problems and test cases.
- [Adding a problem](problems/adding-a-problem.md) — format, constraints, test cases and solutions.
- [Driver SDK](sdk/index.md) — the shared schema behind all 19 languages.
- [Debugging](debugging/dap.md) — DAP debuggers and LSP servers in workers.
- [Developer guide](developer/architecture.md) — architecture and verification.
- [Deployment](deployment/index.md) — GitHub Pages, Netlify and wasm runtimes.

## The one-paragraph architecture

Problems are JSON (`problems/*.json`), compiled by `npm run ingest:problems`
into an eager index plus one lazy chunk per problem. The editor is CodeMirror 6
locked to a `DriverSpec` entry point. Running a solution generates a driver from
the SDK and executes it on a wasm runtime in a Web Worker
(`src/engine/fast/`). Debugging speaks DAP to a wasm-hosted adapter
(`src/engine/dap/`); editor intelligence speaks LSP to a wasm-hosted server
(`src/engine/lsp/`). The production app is fully static: no backend calls.