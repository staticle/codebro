# C/C++ wasm debug backend

Real in-browser C and C++ debugging without the unkernel guest: codebro's
clang-wasm toolchain compiles the program with DWARF, and the wasm-idle LLDB +
WAMR wasm debug runtime executes it under LLDB's control, all inside the debug
adapter Web Worker. One backend serves both languages - the runtime is
language-agnostic - and `create(language)` only decides whether clang compiles
the source as C or C++.

```
WorkerDebugClient (page)
   │ DAP over postMessage (+ SAB mailbox while stopped)
   ▼
AdapterShell (src/engine/dap/worker/shell.ts)
   ▼
ClangDebugBackend (backend.ts, created for one language: c or cpp)
   ├── clang-wasm toolchain  → compileArtifact(..., { debugMode: 'lldb' })
   │     public/wasm/clang/dist/clang-wasm-toolchain.global.js
   └── LldbDebugSession (session.ts)
         ├── lldb worker   (runtime/lldb-worker.ts)   → LLDB 22.1.8 wasm (lldb-dap)
         └── target worker (runtime/target-worker.ts) → WAMR debug interpreter
               └── runs /workspace/program.wasm (the compiled artifact)
         DAP/RSP/stdout/stderr travel over SharedArrayBuffer rings
```

No CDP, no sockets, no guest: the page hosts both runtimes in nested workers
and speaks DAP to LLDB through shared-memory byte rings.

## Runtime assets and provenance

The debug runtime is the wasm-idle 1.8.0 deployment for LLVM 22.1.8:

- Manifest: <https://seorii.page/wasm-idle/wasm-debug/runtime-manifest.v2.json>
  - 2,853 bytes, SHA-256
    `78e65afcf84ed709c6d166f4ef55bf34e5e3b10c61155a3484547cb8b27bd3a1`
    (the hash `wasm-idle@1.8.0` itself pins)

Every file is pinned by the manifest and re-verified by
`scripts/cpp-debug-fetch-assets.mjs` at download time and by `manifest.ts` at
session start:

| Asset | Bytes | SHA-256 |
| --- | ---: | --- |
| `debug/lldb-web-dap.js` | 162,488 | `c6ecfaf08d60af11b003df60435c77a5ed24fc46887d2aa43e19436d5a5eb59d` |
| `debug/lldb-web-dap.wasm` | 42,718,479 | `e7146642a865ffb41cca6635c72f97bfe923be1ce7f0d930e2e59713a3ee5222` |
| `debug/lldb-web-dap.pthread.mjs` | 1,364 | `d40975277aa0c98c6570f9a35d52ab9be475ded4e7a4796fc6d0f8f314c9652d` |
| `debug/wamr-debug.js` | 111,550 | `5071ebb71f077a9ebed15d52897a2ab13b470a44a1e271f44113f3a27d388e0d` |
| `debug/wamr-debug.wasm` | 278,960 | `a1a128771b8fb352725e9b5120bc7448e6cc639b66275c2fa2ef49bd212185e1` |
| `debug/wamr-debug.worker.mjs` | 111,543 | `b02f409a57667da4edf2562fddc1101527bd2ccd6885133c178188e09d2413b8` |

The files live in `public/wasm/clang/debug-cpp/` with the manifest layout
preserved: the manifest at the root and the assets under `debug/`. Install
them with:

```sh
node scripts/cpp-debug-fetch-assets.mjs          # or --force to re-verify all
```

These are 43 MB of binary assets. `public/wasm` runtimes are committed in this
repo so a checkout runs offline; whether the debug runtime is committed or
fetched is a deployment decision, and the script restores it either way.

The deployment serves the two wasm files as `.wasm.gz`; the script inflates
them before hashing and writing them, so the on-disk bytes match the manifest
receipts.

Licenses: the LLDB wasm build is LLVM (Apache-2.0 WITH LLVM-exception) plus
Emscripten (MIT/UIUC); WAMR is Apache-2.0; the `@wasm-idle/llvm-core` host code
this directory ports is MIT AND Apache-2.0 WITH LLVM-exception.

## Where the code comes from

The transport, worker loaders and session orchestration are a reduced,
typed port of `@wasm-idle/llvm-core` 1.8.0 (MIT AND Apache-2.0 WITH
LLVM-exception), because the package is not a dependency of this repo:

- `ring.ts` ← `dist/debug/src/shared-byte-queue.js` (the `shared-ring-v1`
  control layout, unchanged: the runtime glue reads it directly)
- `dap.ts` ← `dist/debug/src/dap-client.js`, plus the blocking `requestSync`
  path codebro's synchronous stopped-mode shell needs
- `runtime/module-loader.ts` ← `dist/debug/src/worker/module-loader.js`
- `runtime/lldb-worker.ts` ← `dist/debug/src/worker/lldb-worker.js`
- `runtime/target-worker.ts` ← `dist/debug/src/worker/target-worker.js`
- `session.ts`/`manifest.ts` ← `dist/debug/src/session.js`/`manifest.js`,
  reduced to the shared-ring transport, codebro's DAP subset and the
  manifest fields the LLDB path reads

Compilation reuses the already-vendored clang-wasm IIFE
(`public/wasm/clang/dist/clang-wasm-toolchain.global.js`), whose
`runtime.compileArtifact` is the same `@wasm-idle/llvm-core/clang` entry the
fast C and C++ engines drive; the backend passes `language: 'c'` or `'CPP'`
according to the session.

## How a session runs

1. `launch` compiles the dock source as `/workspace/<name>` (the dock file's
   own name and extension) with `debugMode: 'lldb'` (DWARF v4, `-O0`, comp dir
   `/workspace`) and downloads the hash-checked runtime in parallel.
2. `start` creates the DAP/RSP/stdout/stderr rings and the two nested workers,
   then runs LLDB's handshake: `initialize`, `attach` (with
   `process connect --plugin wasm wasm-messageport://<generation>`),
   `initialized`, breakpoints, `configurationDone`.
3. When LLDB reports a stop, the backend calls `host.stopped`, which blocks the
   worker. The page's inspection requests arrive through codebro's SAB
   mailbox; each one becomes a blocking DAP request on the ring
   (`requestSync`) and is answered from LLDB's live state.
4. `continue`/`next`/`stepIn`/`stepOut` from the mailbox are sent to LLDB
   before the stop hook returns; the next stop repeats the loop.
5. The target exit closes the output rings, the readers drain stdout/stderr,
   and `start` resolves so the shell emits `terminated`.

## Integration notes

The C/C++ backend is registered with one line per language in
`src/engine/dap/worker/registry.ts` (a shared file this directory does not
own):

```diff
 const BACKENDS: Partial<Record<LanguageId, () => Promise<BackendModule>>> = {
+  c: () => import('../backends/cpp/backend'),
+  cpp: () => import('../backends/cpp/backend'),
   go: () => import('../backends/go/backend'),
```

No shell change is required: the LLDB session's asynchronous read loop calls
the backend's stop handler from its dispatch, and the blocking ring request
path serves the synchronous mailbox loop the shell already implements.

## Limits

- `evaluate` is best effort. The runtime manifest advertises
  `evaluateExpressions: false` (wasm has no JIT for LLDB's expression
  evaluator), though identifiers, arithmetic and subscripts work.
  Locals/globals/registers and child expansion (e.g. `std::vector`) are real
  LLDB DWARF inspection.
- One source file per session; breakpoints for the dock's file map to
  `/workspace/<basename>`.
- Breakpoints requested before the session starts are answered
  `verified: false`; LLDB resolves them during `configurationDone` and its
  `breakpoint` events are forwarded to the console.
- The dock has no stdin channel for this backend yet, so the program's stdin
  is EOF.
- The WAMR module preflight is delegated to WAMR itself; the backend only
  feeds it `lldb`-mode artifacts (no SIMD), which the runtime accepts.
- Nested workers work in Chromium. Production Vite worker bundling for the
  nested worker graph is exercised by the e2e's dev server; a preview-build
  run is still worth doing on Safari/mobile and in production.
