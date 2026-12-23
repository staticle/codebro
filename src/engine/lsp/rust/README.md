# Rust worker language server

A rust-analyzer subset built from the published `ra_ap_*` crates and compiled
to `wasm32-wasip1`, hosted in a Web Worker by `../rust-worker.ts` with no
unkernel guest. `server/` is the Rust crate; `host.ts` loads and drives it.

## What it is

- `Analysis::from_single_file` - rust-analyzer's own single-file entry point:
  no cargo, no sysroot, no process spawning. The guest's rust-analyzer has no
  Rust standard-library sources either, so this matches its effective surface
  for one buffer.
- Semantic diagnostics, hover, completion and definition from `ra_ap_ide`.
  Nothing else is advertised: no completion resolve, no assists, no signature
  help.
- The wasm is a WASI preview1 *reactor*, not a command: it exports
  `cb_create`/`cb_alloc`/`cb_open`/`cb_hover`/... and keeps the buffer's
  analysis in a state object. A Web Worker cannot serve a blocking stdin read,
  which is why the command-style server from the research does not fit here.
- The WASI imports are served by the shim the Rust debugger already uses
  (`src/engine/dap/backends/rust/wasi.ts`), unchanged.

## Build

```bash
node scripts/rust-lsp-build.mjs    # needs the wasm32-wasip1 target
```

The script builds `server/` with `ra_ap_*` pinned to 0.0.373 and
`--cfg no_salsa_async_drops` (mandatory: without it `ra_ap_syntax`'s parse drop
spawns a thread, which wasm32-wasip1 cannot do, and the wasm traps at runtime),
then writes `public/wasm/rust-lsp/rust-lsp.wasm` plus `build.json` (size and
sha256). The cargo target directory defaults to
`~/.cache/codebro-rust-lsp-target` (a RA build is several GB);
`RUST_LSP_TARGET_DIR` overrides it.

## Wiring (shared files)

`src/engine/lsp/worker.ts` registers the worker in `WORKER_SERVERS`
(the Rust worker server), and `src/engine/vm/lsp.ts` marks the Rust spec
`runtime: 'worker'`. `start.ts` already selects the worker through
`workerFor(spec.languageId)`; the in-guest rust-analyzer stays the fallback.
