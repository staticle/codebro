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
npm run test:e2e   # Playwright end-to-end suite (one unkernel guest)
npm run test:templates # Docker shim: compile every generated template+driver natively
npm run test:e2e:perf # guest performance profile
npm run audit      # fallow audit on changed code (new-only gate)
npm run audit:all  # fallow audit across the whole codebase
npm run hooks      # install the pre-commit fallow hook
npm run fetch:vm   # fetch kernel/distro assets into public/vm
npm run fetch:apt  # fetch the guest's Debian package mirror into public/vm/apt
```

Before committing: `npm run typecheck`, `npm run build` and `npx fallow audit`. The pre-commit
hook runs the audit as well. Engine and debugger changes also run `npm run test:e2e`.

## Architecture

- `src/engine/fast/` - browser-worker runners. `runner.ts` is the registry, `protocol.ts`
  the message contract, and each language has a `*-worker.ts` plus a `*-harness.ts`.
- `src/engine/vm/` - unkernel guest boot and command templates; `debug.ts` holds the
  per-language `DEBUG_ADAPTERS`.
- `src/engine/dap/` - DAP client and the in-guest transport used by the debugger dock.
- `src/engine/driver/` - the shared driver SDK: canonical type schema, stdin codec, value
  coercion, per-language literals/signatures and the `DriverSpec` entry-point config.
- `src/components/` - UI shell; `problems/` - problem JSON sources, compiled into
  `src/data/problems/` by `npm run ingest:problems`; `src/state/` - zustand
  store; `src/languages.ts` - language metadata and starter templates.
- `src/router.tsx` - the TanStack Router tree: `/problemset/` is the home screen
  (a visit to `/` redirects there), `/problems/<slug>` opens one problem, and the
  knowledge base is `/learn`, `/learn/pro/<slug>` and `/learn/ultra/<slug>`.
- `src/learn/` - knowledge-base domain logic: lesson section splitting, SM-2
  scheduling, streaks and the shared review navigation.

## Invariants

- In-browser compilation only. LiveCodes is a reference for how runtimes are hosted, never
  a dependency to embed.
- Debuggers run in-browser inside the unkernel guest. Never bridge to a host debugger or a
  local process.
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
- The production app is static: no backend calls. Wisp is dev-only. Fast-engine runtimes are fetched by `npm run fetch:wasm` into gitignored `public/wasm`; VM assets come from `public/vm`.
- `public/vm` and `public/wasm` assets are fetched, gitignored and never committed.
- No `fallow-ignore` suppressions and no timers or sleeps used to dodge a check. Fix the
  finding or refactor.
- Merge debugger branches one at a time and run the full audit after each merge.

## Guest environment (unkernel)

- aarch64 Debian 13, user `user` with passwordless sudo.
- The apt mirror is a flat repository at `/vm/apt` with `[trusted=yes]` (host side:
  `public/vm/apt`).
- `guest.work` is the host side of the MemoryFs mounted at `/work`; the 9p attribute cache
  means writes can take ~1.2 s to appear in the guest.
- Give the guest ~2 GB RAM (unkernel's desktop default; `VITE_VM_RAM` overrides) and run one
  VM at a time per agent; parallel VMs exhaust the host.
- For parallel work use a git worktree and a unique Vite port; never share the main working
  tree between agents.

## Verification

`npm run test:e2e` runs the Playwright suite in `e2e/`: it boots the guest in headless
Chromium, drives every debug adapter end to end through the same client the dock uses,
exercises the debugger dock through the app UI, and covers DAP client lifecycle
regressions (stop during connect, output without a trailing newline). It runs one VM at a time and reuses the
browser profile in `.e2e/profile`; `CODEBRO_E2E_LANGS=python,ruby` narrows the matrix and
`CODEBRO_E2E_FRESH=1` starts from an empty profile. `npm run test:e2e:shards` runs the same
suite as two parallel groups, each with its own guest, Vite port, browser profile and
output directory. The groups are balanced by measured duration (`scripts/e2e-shards.sh`
lists the language split); tests tagged `@serial` (worker startup budgets, the Python DAP
handshake, Swift's lldb-dap) run after the groups on an idle host with a fresh guest
profile. `npm run test:e2e:preview` runs the same groups against a production build served
by `vite preview` instead of the dev server. `npm run test:e2e:perf` reports the
guest's boot timeline, exec latency, JIT counters and (with `VITE_VM_PROFILE=1`) unkernel's
sampling profile.

Engine changes must pass the suite. For anything it does not cover, prove it in a real
browser against the Vite dev server with a small smoke page and real test cases, then clean
up temporary files and VMs.

`npm run test:templates` is the fast pre-check for templates and drivers: it generates the
same programs the workers compile and compiles them with native toolchains in Docker (see
`docker/README.md`). Use it to iterate, then run the browser suite for the final word on
runtime behavior and value conversion.

## Style

- TypeScript ESM, strict mode, kebab-case filenames, named exports, small focused modules.
- Match the surrounding code; prefer extracting shared logic over duplicating it (fallow
  flags clones).
