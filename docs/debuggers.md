# Debuggers

The debugger dock speaks the [Debug Adapter Protocol](https://microsoft.github.io/debug-adapter-protocol/).
Every adapter and every debuggee runs **inside the unkernel guest**; the page only
exchanges DAP messages. There is no host debugger and no host bridge.

## Architecture

| Layer | File | Role |
| --- | --- | --- |
| DAP client | `src/engine/dap/client.ts` | Message framing, request/response matching, session state used by the dock. |
| In-guest transport | `src/engine/dap/vm.ts` | Writes the source to `/work`, installs packages, runs the prepare step, spawns the adapter and bridges DAP over its stdin/stdout. |
| Adapter registry | `src/engine/vm/debug.ts` | `DEBUG_ADAPTERS`: per-language `DebugAdapterSpec`. |
| Shipped adapters | `src/engine/vm/adapters/` | Small adapters written in the project and sent into the guest as source. |
| Guest | `src/engine/vm/` | unkernel boot, provisioning and command templates. |

A `DebugAdapterSpec` declares:

- `packages`: Debian packages the adapter and runtime need (installed from the
  local apt mirror).
- `command` / `args`: the program that speaks DAP on stdin/stdout.
- `prepare(file, source)`: optional in-guest step before the adapter starts
  (compile the debuggee, write adapter source, build a jar, ...).
- `launch(file)`: the arguments of the DAP `launch` request.
- `evaluateContext`: context for the expression box (defaults to `repl`).

## Current adapters

| Language | Adapter |
| --- | --- |
| C | gdb (`--interpreter=dap`) |
| C++ | gdb (`--interpreter=dap`) |
| C# | Mono soft debugger (shipped adapter) |
| Dart | Dart VM service (shipped adapter) |
| Erlang | OTP interpreter (`int`) with a shipped DAP adapter |
| Elixir | OTP's `:int` interpreter (shipped adapter) |
| Go | delve |
| Java | JDI adapter (shipped) |
| JavaScript | node inspector (shipped adapter) |
| Kotlin | JDI adapter (shipped) |
| PHP | Xdebug (shipped DBGp adapter) |
| Python | debugpy |
| Racket | Instrumented source with a shipped DAP adapter |
| Ruby | rdbg (DAP server) |
| Rust | gdb (`--interpreter=dap`) |
| Scala | JDI adapter (shipped, launcher calls the solution) |
| TypeScript | node inspector (shipped adapter, source maps) |

## Shared adapters

- `adapters/dap-transport.cjs`: DAP framing, request dispatch and the stdin
  reader used by the JavaScript, TypeScript, PHP, Dart and Racket adapters.
- `adapters/ws-transport.cjs`: the minimal text WebSocket client shared by the
  JavaScript/TypeScript inspector bridge and the Dart VM service bridge.
- `adapters/jvm-dap/`: `JvmDap.java`, a language-neutral JDI adapter, plus
  `index.ts` exporting `jvmDebugAdapter({ packages, compile, mainClass, classPath? })`.
  Java, Kotlin and Scala differ only in their compile step and main class.
- `adapters/javascript-dap.cjs`: node inspector bridge with source-map support
  for TypeScript.
- `adapters/dart-dap.cjs`: DAP <-> Dart VM service bridge (breakpoints, stack,
  scopes, variables, evaluation, stepping).
- `adapters/php-dap.cjs`: DAP <-> DBGp bridge for Xdebug.
- `adapters/erlang-dap/ErlangDap.erl`: DAP server driving OTP's `int` interpreter.
- `adapters/racket-dap.cjs`: DAP adapter for Racket. It runs `racket-instrument.rkt`
  on the source, starts the instrumented file and controls it through the runtime
  prelude (`racket-runtime.rkt`) over a loopback socket.

## Guest packages

Adapters install Debian packages from the flat apt mirror mounted at `/vm/apt`
(`[trusted=yes]`), so nothing is fetched from the network at debug time. The
mirror is a gitignored local asset:

```bash
npm run fetch:apt -- <packages>   # add a package closure to public/vm/apt
npm run build:vm                 # optional: bake the whole mirror into one image
```

When an adapter needs new packages, extend the mirror in the same commit and
mention it in the README. The adapters whose packages are not obvious:

```bash
npm run fetch:apt -- g++ libc6-dev          # C++ (headers and the C++ compiler)
npm run fetch:apt -- mono-runtime mono-mcs libmono-debugger-soft4.0a-cil   # C#
npm run fetch:apt -- erlang-src             # Erlang (the interpreter sources)
npm run fetch:apt -- racket                 # Racket (the runtime and its standard library)
npm run fetch:dart                          # Dart (codebro-dart-sdk)
```

Dart is not available in the guest's Debian suite: its `dart` source package
is the DART robotics library, not the language. `npm run fetch:dart`
downloads the official linux-arm64 Dart SDK pinned in `scripts/dart-sdk.json`,
keeps the VM, kernel service and VM service snapshots, and adds them to the
mirror as `codebro-dart-sdk` (installed under `/opt/dart-sdk`).

## Adding a debugger

1. Add a `DebugAdapterSpec` to `DEBUG_ADAPTERS` in `src/engine/vm/debug.ts`.
2. If nothing packaged speaks DAP, ship a small adapter in
   `src/engine/vm/adapters/` (written to the guest through the prepare step).
   Reuse `dap-transport.cjs` for framing rather than duplicating it.
3. Add the packages with `npm run fetch:apt -- ...`.
4. Prove it end-to-end in the guest: breakpoint, step, locals and evaluate.
5. Add the language row to the README table.

## Verification

`npm run test:e2e` boots the guest in headless Chromium and drives every adapter end to end
through the same `VmDebugClient` the dock uses: breakpoint hit at the expected line, locals,
expression evaluation, a step, continue to termination and, where the adapter forwards it,
the debuggee's output. `e2e/app.spec.ts` covers the debugger dock through the app UI.

```bash
npm run test:e2e                                 # every spec
CODEBRO_E2E_LANGS=python,ruby npm run test:e2e   # a subset of the language matrix
CODEBRO_E2E_FRESH=1 npm run test:e2e             # empty browser profile
npm run test:e2e:perf                            # boot, exec and JIT numbers
```

The guest is aarch64 Debian 13 with user `user` and passwordless sudo; package
installs and JVM compiles are slow under emulation, so allow minutes, not
seconds. The suite runs one VM at a time and keeps the guest's installed packages
in the browser profile (`.e2e/profile`).
