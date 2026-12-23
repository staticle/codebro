# C# wasm debug backend

`backend.ts` is a real `DebugBackend` for C#, hosted in the debug worker next
to the same .NET/Blazor WebAssembly runtime the fast runner uses
(`@live-codes/blazor-wasm`, pinned in `scripts/wasm-assets.json`). It drives the
Mono soft debugger agent that is already compiled into the shipped
`dotnet.native.*.wasm`; there is no unkernel guest, no CDP and no debug proxy.

## Architecture

```
WorkerDebugClient (DAP over postMessage + SAB mailbox)
  -> AdapterShell -> CSharpDebugBackend
       |  MDBG commands (synchronous, base64 in/out)
       v
     INTERNAL.mono_wasm_send_dbg_command  (dotnet.runtime.*.js)
       ^
     Mono debugger agent (inside dotnet.native.*.wasm)
       |
     patched pause callback -> CSharpDebugBackend.handleMonoEvent
       |
     host.stopped() (serves DAP requests from the mailbox while blocked)
```

One session runs two generated programs through `BlazorRunner.RunCode`
(`wrapper.ts`):

1. **compile** - reflects over the Roslyn assemblies already loaded in the
   runtime, compiles the editor document with a portable PDB
   (`EmitOptions.DebugInformationFormat = PortablePdb`, syntax-tree path = the
   DAP source path), loads it with `Assembly.Load(pe, pdb)` and lists its types.
   Loading runs no user code. This happens in `launch`, so a subsequent
   `setBreakpoints` can resolve lines immediately.
2. **run** - finds the loaded assembly and invokes its entry point (`Main` of
   `__CodebroHarness`, else `Solution`, else any `Main`, else `EntryPoint`).

A breakpoint is a sequence point found through `VM_GET_TYPES(type)` ->
`TYPE_GET_METHODS` -> `METHOD_GET_DEBUG_INFO`, installed with
`EVENT_REQUEST_SET(Breakpoint, SuspendPolicy.None, LocationOnly, method, IL)`.
The pause callback blocks inside `host.stopped`, so the DAP requests that
arrive while stopped are served synchronously from the runtime.

Steps use `EVENT_REQUEST_SET(Step, thread, StepSize.LineColumn, depth,
StepFilter.StaticCtor)`. Mono step requests keep firing until cleared, so each
step event clears its own request before serving the stop.

`evaluate` compiles the expression at the stop: `__CodebroDebugState.CompileEval`
receives the expression plus the frame's parameter/local types (from
`METHOD_GET_PARAM_INFO` / `METHOD_GET_LOCALS_INFO`, named through
`TYPE_GET_INFO`), compiles a static `Eval` method with those typed parameters,
and the backend invokes it with `VM_INVOKE_METHOD` using the raw argument bytes
`FRAME_GET_VALUES` returned. The result is the invoked method's return value.

## Startup

`launch` boots the shared .NET/Blazor runtime and then compiles the document.
The first compile in a fresh runtime dominates connect: Roslyn's lazy
initialization runs under the Mono interpreter, so the warm cost is a fraction
of it. `prewarm` (sent by the dock when it opens, through the worker) boots the
runtime and runs a throwaway compile up front; `connect` then only compiles the
document. The warmup program uses `__CodebroWarmup*` type names and never loads
what it compiles, so a session's type lookups stay unambiguous.

## MDBG surface used

| Set / command | Use |
| --- | --- |
| VM_VERSION (1/1), VM_SET_PROTOCOL_VERSION (1/8) | negotiate protocol 2.67 |
| VM_ALL_THREADS (1/2) | initial thread id |
| VM_GET_TYPES (1/12) | resolve type names for breakpoints and eval |
| EVENT_REQUEST_SET/CLEAR (15/1, 15/2) | breakpoints, steps, user breaks |
| THREAD_GET_FRAME_INFO (11/1) | stack frames |
| METHOD_GET_NAME/DECLARING_TYPE/DEBUG_INFO/PARAM_INFO/LOCALS_INFO (22/1-5) | names, line tables, variables |
| TYPE_GET_INFO/METHODS/METHODS_BY_NAME_FLAGS (23/1, 23/2, 23/15) | type names, methods |
| FRAME_GET_VALUES (16/1) | parameter/local values |
| APP_DOMAIN_GET_ROOT_DOMAIN/CREATE_STRING (20/1, 20/5) | strings for invoke arguments |
| VM_INVOKE_METHOD (1/7) | evaluate |

Values are decoded per the runtime's `buffer_add_value_full` encoding:
primitives, strings/objects/arrays by object id, value types as their field
list, and null with its static type.

## Runtime patches

The shipped runtime JS needs two text replacements, applied at load time in
`runtime.ts` (the vendored files in `public/wasm` are never modified; Blazor
receives a patched blob URL through `loadBootResource`):

1. the pause callback (`..._to_pause(e){console.assert(...);debugger}`) becomes
   a call into `globalThis.__codebroPause`;
2. the guard that zeroes the debug level when the app ships no `.pdb` resources
   (`...isDebuggingSupported()&&(resources.corePdb||resources.pdb)||(a=0)`)
   becomes `false`, so `withDebugging(-1)` sticks.

Both replacements fail loudly when the minified text changes, which is the
signal to re-check them after a `@live-codes/blazor-wasm` upgrade. Verified
against `dotnet.runtime.zbexyp8zrs.js`
(sha256 `319320bb291ef42ae849097e2ff4872061643d30fe2ed6065e45e302fc16c78d`)
with `dotnet.native.nxw7lo0lh5.wasm`
(sha256 `8588a0461219287c825f15d6a8bff2477656cd9855da84a2fb6377fd43dea319`).

## Limits

- `pause` is not implemented: the interpreter only calls the debug hook on
  debugger events, so a running program has nowhere to poll the mailbox.
- Variables are shown for primitives, strings and value types; object and
  array values are displayed by type but not expanded (`variablesReference`
  0).
- Conditional breakpoints and logpoints are reported unverified instead of
  being silently ignored.
- One source file per session (the file the dock debugs); a breakpoint for a
  different path is reported unverified.
- `stopOnEntry` stops on a `Debugger.Break()` in the run wrapper; it is not
  used by the dock.
- A request sent by postMessage in the tiny window between a resume and the
  next stop is queued behind the blocked runtime; the DAP client times out
  instead of the request being replayed. Requests made after the `stopped`
  event are served from the mailbox.

## Registry

`src/engine/dap/worker/registry.ts` routes the language here:

```ts
csharp: () => import('../backends/csharp/backend'),
```

The e2e proof is `e2e/dap-wasm-csharp.spec.ts`.
