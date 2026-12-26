# AGENTS.md

Instructions for AI agents working in this repo. Follow them; they outrank generic defaults.

## Project

codebro is an in-browser coding-practice IDE: a LeetCode-style problem panel, a CodeMirror 6
editor, resizable panes, multi-language in-browser execution and VSCode-style DAP debugging.
It is a Vite + React + TypeScript app using MUI (dark theme), zustand state persisted to
localStorage and problem data compiled from `problems/*.json` into an eager index plus one lazy chunk per problem.

## Commands

```bash
npm run dev        # Vite dev server
npm run typecheck  # tsc --noEmit (app + e2e)
npm run build      # typecheck + production build
npm run test:e2e   # Playwright end-to-end suite
npm run test:templates # Docker shim: compile every generated template+driver natively
npm run audit      # fallow audit on changed code (new-only gate)
npm run audit:all  # fallow audit across the whole codebase
npm run hooks      # install the pre-commit fallow hook
npm run fetch:wasm # fetch the wasm runtimes into public/wasm
npm run build:beam # cook the Popcorn OTP bundle (elixir/erlang) into public/wasm/beam-otp
```

Before committing: `npm run typecheck`, `npm run build` and `npx fallow audit`. The pre-commit
hook runs the audit as well. Engine and debugger changes also run `npm run test:e2e`.

## Architecture

- `src/engine/fast/` - browser-worker runners. `runner.ts` is the registry, `protocol.ts`
  the message contract, and each language has a `*-worker.ts` plus a `*-harness.ts`.
  Elixir and Erlang execute a cooked Popcorn OTP bundle: the Mix eval app in `beam-bundle/`
  is built by `scripts/build-beam-bundle.sh` into `public/wasm/beam-otp` and booted through
  `src/engine/fast/beam-runtime.ts`.
- `src/engine/dap/` - DAP client and the wasm-hosted debug backends (`backends/`,
  registry in `worker/registry.ts`) used by the debugger dock.
- `src/engine/lsp/` - language servers in Web Workers, registered in `worker.ts`
  (`WORKER_SERVERS`) and dispatched by `start.ts`.
- `src/engine/driver/` - the shared driver SDK: canonical type schema, stdin codec, value
  coercion, per-language literals/signatures and the `DriverSpec` entry-point config.
- `src/components/` - UI shell; `problems/` - problem JSON sources, compiled into
  `src/data/problems/` by `npm run ingest:problems`; `src/state/` - zustand
  store; `src/languages.ts` - language metadata and starter templates.
- `src/router.tsx` - the TanStack Router tree: `/problemset/` is the home screen
  (a visit to `/` redirects there), `/problems/<slug>` opens one problem, and the
  knowledge base is `/learning` (hub), `/learning/lessons/<slug>`, `/learning/courses/<slug>`
  and the DSA visualisations at `/learning/dsa/<structureId>`.
- `src/learn/` - knowledge-base domain logic: lesson section splitting, SM-2
  scheduling, streaks and the shared review navigation.

## Invariants

- In-browser compilation only. LiveCodes is a reference for how runtimes are hosted, never
  a dependency to embed.
- Debuggers run in-browser in wasm workers. Never bridge to a host debugger or a local
  process.
- `src/engine/driver/` is the single source for type normalization, stdin parsing, value
  coercion and per-language literals. Extend it instead of special-casing a language.
- The solution entry point (method/function name plus argument shapes) is a `DriverSpec`
  from `src/engine/driver/`; templates and the editor's read-only lock consume it instead
  of hardcoding a signature.
- The app ships with no built-in problems. Problem data lives in `problems/*.json` and is
  compiled by `npm run ingest:problems` into `src/data/problems/`: an eager index
  (`index.generated.ts`) and one chunk per problem loaded on selection. Never hardcode a
  problem in `src/`, and never import a problem chunk eagerly.
- Raw stdin on a test case overrides per-parameter fields; argument parsing happens on the
  host so every language shares it.
- C matrix arguments use row-pointer arrays plus `int* matrixColSize` and a return-size
  out-param.
- The production app is static: no backend calls. Wasm runtimes are fetched by
  `npm run fetch:wasm` or built locally (`npm run build:beam`, the `build:*-lsp`
  scripts) into `public/wasm`, and committed so a checkout runs offline.
- Never reference a wasm runtime from a CDN; `public/wasm` is the only source.
- No `fallow-ignore` suppressions and no timers or sleeps used to dodge a check. Fix the
  finding or refactor.
- Merge debugger branches one at a time and run the full audit after each merge.

## Verification

`npm run test:e2e` runs the Playwright suite in `e2e/`: it drives every wasm debug backend
and language server end to end through the same clients the app uses, exercises the
debugger dock through the app UI, and covers DAP lifecycle regressions. It reuses the
browser profile in `.e2e/profile` and runs one spec at a time; `CODEBRO_E2E_PORT` picks
another Vite port. `npm run test:e2e:shards` runs the suite as two parallel groups, each
with its own Vite port, browser profile and output directory; tests tagged `@serial`
(worker startup budgets) run after the groups on an idle host. `npm run test:e2e:preview`
runs the same groups against a production build served by `vite preview` instead of the
dev server.

For parallel work use a git worktree and a unique Vite port; never share the main working
tree between agents.

Engine changes must pass the suite. For anything it does not cover, prove it in a real
browser against the Vite dev server with a small smoke page and real test cases, then clean
up temporary files.

`npm run test:templates` is the fast pre-check for templates and drivers: it generates the
same programs the workers compile and compiles them with native toolchains in Docker (see
`docker/README.md`). Use it to iterate, then run the browser suite for the final word on
runtime behavior and value conversion.

## Style

- TypeScript ESM, strict mode, kebab-case filenames, named exports, small focused modules.
- Match the surrounding code; prefer extracting shared logic over duplicating it (fallow
  flags clones).
