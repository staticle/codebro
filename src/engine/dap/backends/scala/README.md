# Scala wasm debug backend

In-page Scala debugging through TeaVM-WASI wasm, the wasm-idle LLDB 22 wasm
adapter and the WAMR debug interpreter, hosted in codebro's adapter worker.

This is the debugger half of the Scala DAP work. The compiler half is blocked:
`@live-codes/scala-wasm` is a Scala.js-hosted compiler that emits `.sjsir`
only (`GenSJSIR`), and TeaVM consumes JVM classfiles, so user Scala source
cannot be compiled to a debuggable wasm module in the page yet. The backend
therefore debugs a prebuilt TeaVM-WASI module and rejects source that does not
match the program baked into it, instead of pretending to compile.

## How it works

```
WorkerDebugClient (page)
   │ DAP over postMessage (+ SAB mailbox while stopped)
   ▼
AdapterShell (src/engine/dap/worker/shell.ts)
   ▼
ScalaDebugBackend (backend.ts)
   ├── fixtures/Main.wasm (TeaVM 0.12.3 classic WASI, MVP wasm + DWARF v5)
   │     └── wasm-dwarf.ts / wasm-code.ts: DWARF address calibration
   └── LldbDebugSession (reused from ../cpp/session.ts)
         ├── lldb worker   → LLDB 22.1.8 wasm (lldb-dap)
         └── target worker → WAMR debug interpreter
   DAP/RSP/stdout/stderr travel over SharedArrayBuffer rings
```

No guest, no sockets: the same nested-worker runtime the C/C++ backend uses.
Breakpoint stops block in `host.stopped`; inspection requests arrive through
the page's shared-memory mailbox and are answered synchronously from LLDB.

## DWARF calibration

TeaVM 0.12.3 writes two address conventions into one module that disagree with
LLDB's wasm mapping:

- `.debug_info` addresses are code-section-relative, which is what LLDB
  assumes (the code section is mapped at file address 0 and loaded at its file
  offset; WAMR reports PCs as module-file offsets).
- `.debug_line` addresses are module-absolute: every sequence resets to 0 and
  its first address operation advances by the code section's file offset plus
  the real instruction offset. Breakpoints resolve through the line table, so
  without calibration they land `codeOffset` bytes late and silently miss.
- Line rows can also point a byte or two *before* the instruction they
  describe, so patching the raw address would overwrite an instruction
  immediate and trap.

`calibrateTeavmDwarf` fixes both at load: it decodes the wasm code section into
every instruction start (`wasm-code.ts`, a self-checking decoder that must
reach each function body's exact end), subtracts the code offset from each
sequence base, and snaps every row forward onto a real instruction boundary.
The module is returned unchanged when the table is already relative, and every
calibrated address is validated against the code section.

## Files

| File | Purpose |
|---|---|
| `backend.ts` | `DebugBackend`: source check, fixture module, LLDB session, sync inspection. |
| `wasm-dwarf.ts` | Wasm layout parsing, line-table calibration and module rebuild. |
| `wasm-code.ts` | Wasm instruction decoder used to find real instruction starts. |
| `fixtures/Main.scala` | The program compiled into the fixture module. |
| `fixtures/Main.wasm` | `Main.scala` compiled by TeaVM 0.12.3 classic WASI with DWARF v5. |
| `test-entry.ts` | Test-only worker entry; injects this backend into the shared shell. |

The debug runtime (LLDB + WAMR, hash-pinned by `../cpp/manifest.ts`) is the
same language-agnostic deployment the C/C++ backend fetches into
`public/wasm/clang/debug-cpp`.

## Regenerating the fixture

Host toolchain used: JDK 21, Scala 3.8.3 compiler jars from Maven Central,
TeaVM 0.12.3 jars and sources from Maven Central. `scala-library-3.8.3.jar` is
the whole Scala 3.8 standard library.

```sh
# 1. Compile the Scala program to JVM classfiles (major 61 with -java-output-version 17).
java -cp "<scala3 compiler + library jars>" dotty.tools.dotc.Main \
  -classpath "<scala3 compiler + library jars>" -d out -java-output-version 17 Main.scala

# 2. TeaVM classlib patches (Scala 3.8 needs all four):
#    - MethodHandles.lookup().findVarHandle plus a VarHandle
#    - CountDownLatch
#    - Class.initializeImpl
#    - TMath.ceil as pure Java (otherwise the module imports teavmMath, which
#      WAMR rejects)
javac -cp "<teavm 0.12.3 jars>" -d patch-classes <the patched classlib sources>

# 3. TeaVM core patch: DwarfFunctionGenerator always appends DW_OP_stack_value
#    to a local's DW_OP_WASM_location expression. Without it LLDB dereferences
#    primitive locals as if the expression produced an address (target = 9
#    reads memory at 9 and shows 0).
javac -cp "<teavm 0.12.3 jars>" -d patch-core \
  org/teavm/backend/wasm/generate/DwarfFunctionGenerator.java

# 4. TeaVM 0.12.3 classic WASI output with full embedded DWARF. The driver is a
#    small TeaVMTool invocation: target WEBASSEMBLY_WASI, optimization SIMPLE,
#    wasmDebugInfoLevel FULL, wasmDebugInfoLocation EMBEDDED.
java -cp "patch-classes:patch-core:<teavm 0.12.3 jars>:<driver classes>" RunTeaVM12 \
  WEBASSEMBLY_WASI Main wasm out scala-library-3.8.3.jar
```

The `VarHandle.compareAndSet` stub is not semantically correct for lazy vals
under contention - a production path needs a real implementation or a Scala
library built for TeaVM. TeaVM 0.12.3 is also old: its classic WASI backend
was removed in 0.14, so the toolchain must be pinned or forked.

## Integration notes

The registry entry is **not** applied: the wasm path is a proof, not a
shipped debugger, until the classfile blocker is solved. For the proof copy the
one-line diff is:

```diff
 const BACKENDS: Partial<Record<LanguageId, () => Promise<BackendModule>>> = {
   ...
   ruby: () => import('../backends/ruby/backend'),
   rust: () => import('../backends/rust/backend'),
+  scala: () => import('../backends/scala/backend'),
   swift: () => import('../backends/swift/backend'),
```

`test-entry.ts` is only reachable from the e2e spec through a worker URL, so a
dead-code gate needs it as a support entry:

```diff
   "supportEntry": [
     "e2e/harness/main.ts",
+    "src/engine/dap/backends/scala/test-entry.ts",
```

The in-guest JVM/JDI adapter stays the fallback for Scala users.

## Limits

- No in-page compilation: only the bundled program can be debugged. Track B
  (adding `GenBCode` to the Scala.js-hosted compiler) is what unblocks it.
- One source file per session; breakpoints map to `/workspace/Main.scala`.
- 77 of the 6148 line rows in the fixture's line table (library code, none in
  `Main.scala`) still fall between instructions: no boundary exists ahead of
  them inside their statement span, so they are left untouched rather than
  moved backwards.
- `evaluate` is best effort: the LLDB wasm manifest advertises
  `evaluateExpressions: false`, though identifiers, arithmetic and subscripts
  work. Locals come from real DWARF variable DIEs.
- The fixture's `VarHandle`/`CountDownLatch`/`Class.initializeImpl` patches are
  incomplete stand-ins (see above).
