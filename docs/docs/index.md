---
title: Overview
sidebar_position: 1
sidebar_label: Overview
---

# codebro documentation

codebro is an in-browser coding-practice IDE: a LeetCode-style problem panel, a
CodeMirror 6 editor, resizable panes, multi-language execution and VSCode-style
DAP debugging.

Everything runs inside the browser tab. Language runtimes, debuggers and language
servers are WebAssembly in Web Workers, problem data is shipped as static files,
and the production app makes no backend calls — your code never leaves the tab.

## Key capabilities

- **19 languages** running on locally hosted wasm runtimes, with no CDN dependency.
- **One driver SDK**: a typed schema generates each language's starter, entry
  point, argument literals and test harness, so they cannot drift apart.
- **In-browser debugging and editor intelligence**: DAP adapters and LSP servers
  run in workers alongside the fast execution engine.
- **Problems as data**: JSON sources compile into an eager index plus one lazy
  chunk per problem; the app ships with no hardcoded problems.
- **Knowledge base**: lessons, courses, spaced repetition and DSA visualisations
  under `/learning`.

## Where to go

| Task | Guide |
| --- | --- |
| Run the app locally | [Quick start](getting-started/quick-start.md) |
| Look up a command | [Command reference](getting-started/commands.md) |
| Understand the code | [Architecture](developer/architecture.md) |
| Run and audit changes | [Verification](developer/verification.md) |
| Work with types, stdin and entry points | [Driver SDK](sdk/index.md) |
| Add a language, LSP server or debugger | [Adding a language](languages/adding-a-language.md) |
| Author or ingest problems | [Problem format](problems/index.md), [Adding a problem](problems/adding-a-problem.md) |
| Host the app and docs | [Deployment](deployment/index.md) |
