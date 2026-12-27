---
title: Command reference
sidebar_position: 20
---

# Command reference

All commands run from the repository root unless noted. For when to run which
gate, see [Verification](../developer/verification.md).

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | `tsc --noEmit` for the app and e2e configs |
| `npm run build` | typecheck, production build and problem prerender into `dist/` |
| `npm run preview` | serve the production build |
| `npm run hooks` | install the pre-commit fallow hook |

## Verification

| Command | What it does |
| --- | --- |
| `npm run test:e2e` | Playwright suite against the dev server |
| `npm run test:e2e:shards` | the suite as two parallel groups |
| `npm run test:e2e:preview` | the same groups against `vite preview` |
| `npm run test:templates` | compile every generated template+driver natively in Docker |
| `npm run validate:solutions` | static checks on solution entry names and syntax |
| `npm run audit` | fallow audit on changed code (new-only gate) |
| `npm run audit:all` | fallow audit across the whole codebase |

## Problems

| Command | What it does |
| --- | --- |
| `npm run ingest:problems -- problems/` | compile problem JSON into `src/data/problems/` |
| `npm run verify:problems` | record verified solutions |
| `npm run leetcode:extract` | extract the LeetCode problem set |
| `npm run leetcode:verify` | verify extracted solutions |
| `npm run leetcode:ingest` | ingest verified solutions |

## Runtimes and assets

| Command | What it does |
| --- | --- |
| `npm run fetch:wasm` | fetch the wasm runtimes into `public/wasm` |
| `npm run fetch:cpp-debug` | fetch the C/C++ debug runtime assets |
| `npm run build:beam` | cook the Popcorn OTP bundle (Elixir/Erlang) |
| `npm run build:rust-lsp` | build the Rust language server wasm |
| `npm run build:go-lsp` | build the Go language server wasm |
| `npm run fetch:company-icons` | fetch company icons |
| `npm run fetch:media` | fetch content images |

## Docs site

From `docs/`:

```bash
npm install
npm start         # dev server at :3000
npm run build     # static site in docs/build
npm run typecheck
```
