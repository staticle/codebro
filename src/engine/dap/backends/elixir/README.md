# BEAM (AtomVM) wasm debug backend

Elixir and Erlang debuggers that run entirely in the browser: the adapter, the
AtomVM emulator and the Elixir bundle live in one Web Worker, with no unkernel
guest.

## Why AtomVM has to be instrumented

AtomVM has no dynamic code loading and no compiler application, so OTP's `int`
meta-interpreter (the in-guest debugger) cannot run on it. What AtomVM does
have is the BEAM `Line` chunk, CP-based stack frames, and X/Y registers. This
backend therefore drives a locally rebuilt AtomVM whose line opcodes call into
JavaScript, and reads the stopped process through exported C functions.

`atomvm-debug.patch` is the instrumentation, applied on top of:

- [FissionVM](https://github.com/software-mansion-labs/FissionVM) at
  `6c3208c7b3dbc7dacc35a19f8de1fa80b358ac73` (the AtomVM fork the
  `@live-codes/browser-elixir` runtime is built from), and
- `fissionvm-no-pthread.patch` from `@live-codes/browser-elixir@0.1.0`
  (`runtime/patches/`), which is what makes the runtime single-threaded.

The patch adds `src/libAtomVM/codebro_debugger.{c,h}`:

- `codebro_debug_line()` is called from `OP_LINE` in `opcodesswitch.h`. The
  operand of `line/1` is a line-table index, not a source line, so the source
  line is resolved with `module_find_line()`.
- A JavaScript import (`EM_JS`) receives `(module_index, offset, line, live,
  depth)`. `live` is the live X-register count when the opcode carries it
  (OTP 28 `debug_line/4`; this AtomVM version only has OTP 26 `line/1`, so it
  is `-1`).
- While the hook runs, the stopped process is readable through
  `codebro_debug_frames_json()`, `codebro_debug_locals_json(frame)` and
  `codebro_debug_module_name(index)`. Frames walk the CP chain exactly like
  `stacktrace.c`; locals read x registers and the Y slots between frame
  boundaries.
- Values are serialized with a new `external_term_to_buffer()`
  (`external_term.c`): it mallocs its own ETF buffer instead of using the
  process heap, so inspection can never trigger a GC while the scheduler is
  suspended.

## Building the instrumented runtime

The build needs Emscripten 3.1.74 (the version the shipped runtime uses), CMake,
`gperf`, and MbedTLS. The runtime checked into the fast-engine assets is built
with Docker:

```sh
# Sources
git clone https://github.com/software-mansion-labs/FissionVM.git fission
git -C fission checkout 6c3208c7b3dbc7dacc35a19f8de1fa80b358ac73
git -C fission apply fissionvm-no-pthread.patch
git -C fission apply atomvm-debug.patch
git clone --branch v3.6.3.1 --depth 1 https://github.com/Mbed-TLS/mbedtls.git mbedtls

# Build (emscripten/emsdk:3.1.74 image)
docker run --rm -v "$PWD/fission:/fission" -v "$PWD/mbedtls:/mbedtls" -v "$PWD/out:/out" \
  -w /fission emscripten/emsdk:3.1.74 bash -lc '
    apt-get update -qq && apt-get install -y -qq gperf
    emcmake cmake -S src/platforms/emscripten -B src/platforms/emscripten/build \
      -G "Unix Makefiles" -DCMAKE_BUILD_TYPE=Release \
      -DAVM_EMSCRIPTEN_ENV=web -DAVM_EMSCRIPTEN_NO_PTHREAD=ON \
      -DFETCHCONTENT_SOURCE_DIR_MBEDTLS=/mbedtls
    cmake --build src/platforms/emscripten/build -j"$(nproc)"
    cp src/platforms/emscripten/build/src/AtomVM.mjs /out/
    cp src/platforms/emscripten/build/src/AtomVM.wasm /out/
  '
```

Then place the two files in `public/wasm/beam/runtime/wasm-debug/` (a new
directory; the fetched runtime in `runtime/wasm/` is untouched). `bundle.avm`
is the normal fetched asset from `runtime/wasm/`. The runtime directory is
gitignored like every other fetched wasm asset; `npm run fetch:wasm` does not
produce the instrumented build, so the e2e tests skip when it is missing.

## How a session works

`runtime.ts` boots the bundle like the fast engine does. `beam-backend.ts`
then:

1. **launch** - for problem sessions it compiles the source through the
   bundle's compiler and records the modules it defined (the compile script
   returns base64 JSON as its value: AtomVM's stdout does not reach the host
   reliably, so the marker-line channel the fast runner uses is not used);
   for a plain script it only records the modules named in the source; for
   Erlang it compiles the module. Breakpoints are stored, not installed.
2. **start** - enables the line hook and evaluates the program: the entry
   function with the first case's arguments, or the whole script.
3. On a line in a watched module the hook checks breakpoints and the step
   state. On a stop it calls `host.stopped()`, which blocks the VM while the
   shell serves DAP requests from the mailbox, and turns the resume command
   into the next step state.

Inspection while stopped: `stackTrace` reads the CP frames, `scopes`/
`variables` read the registers of any frame, and `evaluate` resolves register
names (`x0`, `y0`, ...) against the current frame. AtomVM has no debug_info in
the VM, so locals are shown as register slots, not source names.

## Testing

```sh
# with the instrumented runtime in public/wasm/beam/runtime/wasm-debug/
CODEBRO_E2E_PORT=5216 CODEBRO_E2E_OUTPUT=test-results-beam \
  npx playwright test e2e/dap-wasm-beam.spec.ts
```

`e2e/dap-wasm-beam.spec.ts` starts `test-worker.ts` (a test-only adapter entry
that wires the shared `AdapterShell` to these backends, since the shared
registry cannot be edited by a backend) and speaks raw DAP over
`postMessage` plus the stopped-mode mailbox. It asserts, for both Elixir and
Erlang: a breakpoint hit on a source line, a frame with locals, one step, and
continue to termination - and that no `/vm/` asset was requested and only one
Worker was created.

## Limitations

- Locals are register slots (`x0..xN`, `y0..yN`). Names would need `Dbgi`
  parsed on the host side.
- X registers are exposed only up to the current function's arity: OTP 26
  `line/1` carries no live-register count.
- Y slots are the stack words between frame boundaries; an uninitialized slot
  can appear as a stale term.
- Expression evaluation is register lookup only: AtomVM cannot eval arbitrary
  code in a stopped frame.
- `pause` is not supported by the backend.
