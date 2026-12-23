# Java wasm debug backend

In-browser Java debugging on the TeaVM Wasm-GC runtime (`@live-codes/java-wasm`),
hosted in the same worker as the program. The user's source is compiled in that
worker by the wasm-hosted Java compiler, so no unkernel guest, host JVM or
precompiled fixture is involved.

What it supports:

- line breakpoints in user code,
- a stop served through the shared DAP mailbox,
- Java stack frames from the runtime's stack deobfuscator,
- locals for the top frame (scopes/variables),
- a restricted evaluate: a captured local's name,
- continue, pause and hook-based stepping (next/step in/step out),
- run to termination.

## How it works

The TeaVM Wasm-GC backend is patched (see
`scripts/patches/teavm-javac-debug-hooks.patch` and
`scripts/build-java-debug-compiler.sh`) to emit a call to an imported host
function at statement boundaries of the user's source files, plus a
`teavm_hook` custom section mapping each hook id to
`file, class, method, line` and to the method's AST locals (name and type).

At runtime:

- `compiler.ts` loads the debug compiler from `public/wasm/java/debug`,
  compiles `Main.java`, and reads the generated `app.wasm` bytes.
- `runtime.ts` loads that module with TeaVM's generic Wasm-GC JS runtime
  (shipped with the Java runtime assets), installs the hook imports, and
  parses `teavm_hook`.
- A hit that a breakpoint, step or pause wants calls `host.stopped`, which
  blocks the worker on the mailbox while DAP requests are served from the
  captured stack and hook values.
- Stack frames: V8 reports wasm frame addresses, the deobfuscator maps them to
  Java frames through the embedded `.tdbg` section (the same shipped path that
  makes `Throwable.getStackTrace()` work).
- Locals: the hook import receives the method's AST variables as arguments;
  the adapter shows them with the names javac recorded. Java objects are
  rendered through the generated `teavm.debugString` export (`Object.toString`).

## Files

| File | Purpose |
|---|---|
| `backend.ts` | `DebugBackend`: breakpoints, stop/step state machine, frames, locals, evaluate, mailbox stop. |
| `compiler.ts` | Loads the wasm-hosted Java compiler and compiles `Main.java` with debug hooks. |
| `runtime.ts` | Loads the generated module in the worker, parses `teavm_hook`, installs host imports. |

## Building the debug compiler

`public/wasm/java/debug` is gitignored and not part of `npm run fetch:wasm`:
the compiler has to be built from the fork with JDK 25, `wasm-opt` and network
access.

```sh
sh scripts/build-java-debug-compiler.sh
```

The script clones the pinned `teavm-javac` revision, applies the debug-hook
patch, runs `:compiler:createDist`, backs up the previous artifacts and
unpacks the new distribution. `e2e/dap-wasm-java.spec.ts` is skipped when the
directory is missing.

## Shared-file integration (not applied here)

`src/engine/dap/worker/registry.ts` needs one entry so the app routes Java
debug sessions to this backend instead of the in-guest JDI adapter:

```diff
 const BACKENDS: Partial<Record<LanguageId, () => Promise<BackendModule>>> = {
   c: () => import('../backends/cpp/backend'),
   cpp: () => import('../backends/cpp/backend'),
   csharp: () => import('../backends/csharp/backend'),
   dart: () => import('../backends/dart/backend'),
   elixir: () => import('../backends/elixir/backend'),
   erlang: () => import('../backends/erlang/backend'),
   go: () => import('../backends/go/backend'),
+  java: () => import('../backends/java/backend'),
   javascript: () => import('../backends/javascript/backend'),
```

Until that entry exists, `e2e/dap-wasm-java.spec.ts` drives the backend through
`test-entry.ts` (`CODEBRO_JAVA_DAP_ENTRY`), which injects it into the shared
`AdapterShell`.

## Known gaps

- Locals are only captured for the top frame: the hook passes one frame's
  values, and outer frames are shown from the stack without variables.
- Non-nullable reference locals are not passed to the hook (reading one before
  its first assignment is invalid wasm), so they do not appear in Locals.
- Unnamed compiler temporaries appear as `localN`.
- `evaluate` only resolves captured locals by name; it does not parse Java
  expressions, read fields or index arrays.
- No exception breakpoints (`generateThrow` hook), no conditional breakpoints.
- A `while` condition line has no hook of its own: hooks exist at
  location-bearing AST statements.
