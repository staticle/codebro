# Go wasm debug backend

`backend.ts` is a real `DebugBackend` for Go, hosted in the debug worker next
to the Yaegi interpreter the fast engine uses. It launches the program
document the dock shows (first test case only), sets source-line
breakpoints, serves stops from the DAP mailbox, and runs the program to
termination.

## The runtime

`public/wasm/go/src/yaegi-browser.wasm` is built from the sources in
`runtime/` (the yaegi-wasm entry point plus `debug.go`), linked against Yaegi
v0.16.3 with `scripts/patches/yaegi-setexec.patch`. Its JS surface is:

```js
Object.getOwnPropertyNames(self.yaegi)       // ['eval', 'reset', 'version']
Object.getOwnPropertyNames(self.yaegiDebug)  // compile, run, setBreakpoints, ...
```

`self.yaegi` is unchanged: the fast Go runner (`src/engine/fast/go-worker.ts`)
still compiles and evaluates the harness through it.

`self.yaegiDebug` is the debugger bridge over `interp.Debugger`:

| Member | Behavior |
| --- | --- |
| `compile(source)` | compiles the source into a program and creates its debugger |
| `run()` | applies breakpoints, runs the program, returns when it terminates |
| `setBreakpoints(lines)` | resolves Yaegi line breakpoints (`valid`, `actualLine`) |
| `stack()` | the stopped frames (`name`, `file`, `line`, `column`) |
| `scopes(frame)` / `variables(ref)` / `expand(ref)` | frame scopes and lazily expanded values |
| `evaluate(expression, frame)` | a bare local name in the stopped frame |
| `terminate()` | aborts a stopped or pending program |
| `onStop(reason, threadId)` | installed by the backend; returns the resume command |

`onStop` is synchronous and must block until the page resumes: the backend
calls `host.stopped`, which serves `stackTrace`, `scopes`, `variables`,
`evaluate` and `setBreakpoints` from the shared mailbox. While it is blocked,
those requests re-enter Go through the bridge functions above; they only read
the paused frame and never take a lock or wait on a channel.

Yaegi resolves breakpoints by walking the compiled CFG, which only has exec
closures after the program starts, so line breakpoints requested before the
run are applied on the entry event. The patched `setExec` skips CFG nodes
that have no generator; stock v0.16.3 dereferences a nil function there.

## Limits

- `evaluate` while stopped resolves a bare local name (or reports that
  arbitrary expressions are not supported). Yaegi v0.16 does not expose an
  expression evaluator for a frame scope.
- `pause` is not implemented: the running interpreter has no hook that polls
  the mailbox.
- Breakpoints are matched to the first executable node Yaegi finds on the
  requested line; a line with no executable statement is reported unverified.

## Build

```sh
scripts/build-go-dap-runtime.sh
```

It clones Yaegi v0.16.3, applies `scripts/patches/yaegi-setexec.patch`, builds
with `GOOS=js GOARCH=wasm` (Go 1.27.4) from `runtime/`, writes both
`yaegi-browser.wasm` and the matching `wasm_exec.js` into `public/wasm/go/src`,
and backs up the previous assets under the build directory.

`scripts/wasm-assets.json` still pins the eval-only `yaegi-wasm@1.0.2` npm
package for the Go runtime: `npm run fetch:wasm -- --force` would overwrite
this build. The Go entry has to be removed from that manifest (or repointed at
a published debugger build) for the rebuilt runtime to survive a fetch.
