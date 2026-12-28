---
title: Debuggers (DAP)
sidebar_position: 10
---

# Debuggers

The debugger dock speaks the [Debug Adapter Protocol](https://microsoft.github.io/debug-adapter-protocol/).
Every adapter and debuggee runs **in a WebAssembly runtime inside a Web Worker**;
the page only exchanges DAP messages. There is no host debugger and no host
bridge.

## Architecture

| Layer | File | Role |
| --- | --- | --- |
| DAP client | `src/engine/dap/client.ts` | Message framing, request/response matching, session state used by the dock (also speaks to an external debugium bridge when configured) |
| Session state | `src/engine/dap/session.ts` | Shared state machine: breakpoints, stopped-state inspection, console buffering |
| Worker client | `src/engine/dap/worker-client.ts` | DAP over `postMessage`, with a `SharedArrayBuffer` mailbox for requests made while the worker is stopped |
| Backend registry | `src/engine/dap/worker/registry.ts` | `BACKENDS`: one lazy import per language |
| Backends | `src/engine/dap/backends/` | One wasm-hosted adapter per language (or family), reusing the same runtimes as the fast engine |
| Dispatcher | `src/engine/dap/index.ts` | Chooses the bridge, the worker backend, or reports that the language has no registered debugger |

A `DebugBackend` owns one language's runtime: it loads the wasm runtime,
installs the debug hooks the runtime offers (trace functions, interpreter
debugger APIs, …) and answers DAP requests. It never speaks DAP framing itself;
`worker/shell.ts` owns sequencing, stop-state blocking and the mailbox loop,
while `worker/control.ts` provides the `SharedArrayBuffer` mailbox used when the
runtime is blocked inside a stop hook.

## Backends

| Language | Runtime and hook |
| --- | --- |
| C, C++ | clang-wasm compiles with DWARF; the wasm-idle LLDB + WAMR runtime executes it under LLDB |
| C# | .NET/Blazor wasm runtime with the Mono soft debugger agent |
| Dart | dart-wasm runtime driving the Dart VM service |
| Elixir, Erlang | instrumented AtomVM (BEAM in wasm) |
| Go | Yaegi wasm interpreter with its debugger bridge |
| Java | TeaVM Wasm-GC runtime with the patched javac compiler in the same worker |
| JavaScript, TypeScript | CodeMirror/probe instrumentation over the JS runtime |
| Kotlin | Kotlin/JS transpiled by the K2 wasm compiler, then the JavaScript debug core |
| PHP | php-wasm with same-line probes through vrzno |
| Python, Python3 | Pyodide with the debugger hooks |
| Racket | Racket CS wasm with source instrumentation over stdin/stdout rings |
| Ruby | ruby.wasm with trace-point based stopping |
| Rust | Miri wasm with DWARF-driven probes |
| Swift | Swift wasm toolchain under the LLDB debug runtime |
| Scala | proof backend over a prebuilt TeaVM-WASI module (not registered in `BACKENDS` yet) |

Shared building blocks: `backends/javascript/` (instrumenter and probe runtime,
reused by Kotlin), `backends/cpp/` (LLDB/WAMR transport, also used by the Scala
proof) and `backends/rust/` / `backends/swift/` (WASI file-system hosts).

## Debuggee source

For most languages the debuggee is the editor document itself - the generated
driver included - so a breakpoint can sit on a driver line. Elixir, Erlang and
Racket are the exception: their debuggee is the user's code alone (the editor
document is a read-only preview composed from the same harness scripts), and
the dock translates stored editor lines through the driver prefix offset when
sending breakpoints and translates stopped lines back. Because the debuggee
never runs the preview driver, breakpoint dots on its lines are not set for
those languages.

## Adding a debugger

1. Add a backend under `src/engine/dap/backends/<language>/` implementing
   `DebugBackend`.
2. Register it in `BACKENDS` (`src/engine/dap/worker/registry.ts`) with a lazy
   import.
3. Fetch the wasm runtime it needs (`npm run fetch:wasm`, `npm run fetch:cpp-debug`,
   …; see [Wasm runtimes](../deployment/wasm-runtimes.md)).
4. Prove it end to end with an `e2e/dap-wasm-<lang>.spec.ts` covering
   breakpoint, step, locals, evaluate and continue.

## Verification

`e2e/dap-wasm-*.spec.ts` drives each backend through the same `createDebugClient`
the dock uses: breakpoint hit at the expected line, locals, expression
evaluation, a step, continue to termination and, where the adapter forwards it,
debuggee output. Every spec also asserts that no VM asset was fetched and that
the boot timeline stayed empty. `e2e/app.spec.ts` covers the debugger dock
through the app UI.

```bash
npm run test:e2e -- e2e/dap-wasm-python.spec.ts    # one backend
```

Wasm runtimes are heavy, so a full session takes seconds to minutes. See
[Verification](../developer/verification.md) for the full suite and variants.
