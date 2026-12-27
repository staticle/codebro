---
title: Verification
sidebar_position: 20
---

# Verification

For the full list of commands, see the [Command reference](../getting-started/commands.md).

## Gates before committing

```bash
npm run typecheck   # tsc --noEmit (app + e2e)
npm run build       # typecheck + production build + prerender
npx fallow audit    # new-only gate; the pre-commit hook runs it too
```

Engine and debugger changes also run `npm run test:e2e`. The fallow audit
enforces no `fallow-ignore` suppressions, no timers or sleeps used to dodge a
check, and no clones (prefer extracting shared logic over duplicating it).

## Browser suite

`npm run test:e2e` runs the Playwright suite in `e2e/`:

- drives every wasm debug backend and language server end to end through the
  same clients the app uses,
- exercises the debugger dock through the app UI,
- covers DAP lifecycle regressions.

It reuses the browser profile in `.e2e/profile` and runs one spec at a time;
`CODEBRO_E2E_PORT` picks another Vite port. Variants:

- `npm run test:e2e:shards` — two parallel groups, each with its own Vite port,
  browser profile and output directory; `@serial`-tagged tests (worker startup
  budgets) run after the groups on an idle host.
- `npm run test:e2e:preview` — the same groups against a production build served
  by `vite preview`.

If the profile goes stale it can fake regressions; rerun with
`CODEBRO_E2E_FRESH=1`. Narrow the LSP hover matrix with
`CODEBRO_E2E_LSP=javascript,typescript`.

## Templates and drivers

`npm run test:templates` is the fast pre-check for templates and drivers: it
generates the same programs the workers compile and compiles them with native
toolchains in Docker (see `docker/README.md`). Use it to iterate, then run the
browser suite for the final word on runtime behavior and value conversion.

For anything the suite does not cover, prove it in a real browser against the
Vite dev server with a small smoke page and real test cases, then clean up
temporary files.

## Working rules

- For parallel work use a git worktree and a unique Vite port; never share the
  main working tree between agents.
- Never run two builds at once, and do not edit `src/` while e2e runs (HMR).
- Merge debugger branches one at a time and run the full audit after each merge.

## CI

GitHub Actions runs typecheck/build/audit on push, the e2e suite, and the
sharded **Problems pipeline** (`problems.yml`) for on-demand solution ingestion
and verification. Solution verification runs in Docker on CI, not locally.
