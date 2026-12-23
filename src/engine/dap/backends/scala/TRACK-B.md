# Track B: GenBCode in the Scala.js-hosted compiler - status

Goal: make the shipped Scala compiler wasm emit JVM classfiles so a wasm
backend can consume them in-page. Outcome: **GenBCode is wired in and the
compiler compiles cleanly, but it cannot be linked**: ASM (the JVM backend's
bytecode library) has no Scala.js IR. This is a blocker report, not a finished
feature.

## Baseline

Workspace `/var/tmp/scala3-on-wasm`, a copy of the scala3-on-wasm checkout
(commit `8fdbb99d31`) with sbt 1.11.5 on JDK 21.

Before this round GenBCode was merely added to the phase list and `src-jvm` to
the source dirs, and the build failed with nine errors in the file-output layer.

## Changes in the workspace

1. `compiler/src-sjs/dotty/tools/dotc/PlatformBackendPhases.scala`:

   ```diff
        List(
          List(new backend.sjs.GenSJSIR),
   +      List(new backend.jvm.GenBCode),
        )
   ```

2. `project/Build.scala`, `scala3-compiler-sjs` settings: `compiler/src-jvm`
   is on the source path, with an `excludeFilter` that drops the files
   `compiler/src-sjs` already provides (browser `dotty.tools.io`, classpath,
   config, sbt extractors, `PlatformBackendPhases`, ...), the `src-sjs`
   `BackendUtils` stub (the full JVM implementation is used), and the JVM
   `IncrementalCallback`/`ProgressCallback` Java interfaces (src-sjs has
   JS-safe Scala versions).

3. The classfile output layer was ported to the browser's virtual filesystem:
   - `compiler/src-sjs/dotty/tools/backend/jvm/ClassfileWriters.scala`: the
     directory writer creates directories and files through
     `AbstractFile.subdirectoryNamed`/`fileNamed` and writes with
     `bufferedOutput`; the jar writer uses `AbstractFile.output`; no
     `java.nio.file.Path`, `FileChannel` or `FileOutputStream`.
   - `compiler/src-sjs/dotty/tools/backend/jvm/CodeGen.scala`: a copy of the
     JVM file whose `interfaces.AbstractFile.jfile` is `Optional.empty` (the
     browser has no `java.io.File`; the virtual path is reported through
     `path`). The incremental callback is read from `ctx.incCallback` instead
     of the inline `withIncCallback`, so this source stays typed against the
     JS-side callback rather than an inlined JVM signature.
   - `compiler/src-sjs/dotty/tools/dotc/classpath/CtSymClassPath.scala`: an
     abstract stub. The browser classpath never contains `ct.sym`; the type
     exists only so the shared frontend-access type test compiles (and is
     always false).

## Results

```
sbt "scala3-compiler-sjs/clean" "scala3-compiler-sjs/compile"
[success] ... Total time: ~2 min (647 Scala sources + Java sources)
```

Linking fails:

```
sbt "scala3-compiler-sjs/fullLinkJS"
[error] Referring to non-existent class scala.tools.asm.tree.MethodNode
[error] Referring to non-existent class scala.tools.asm.tree.InsnList
[error] Referring to non-existent class scala.tools.asm.Label
[error] Referring to non-existent class scala.tools.asm.Handle
[error] Referring to non-existent class scala.tools.asm.tree.MethodInsnNode
[error] Referring to non-existent class dotty.tools.backend.jvm.MethodNode1
[error] Not showing 2176 more linking errors
[error] There were linking errors
```

Why: `scala-asm` is a JVM artifact with no `.sjsir`, and no Scala.js build of
it is published (`org.scala-lang.modules:scala-asm` has no `_sjs` variant on
Maven Central). ASM and the backend's `ClassNode1`/`MethodNode1`/`LabelNode1`
helper classes are Java sources, which this build compiles with `javac` into
JVM `.class` files only - the Scala.js linker cannot consume those.

## What still blocks the full path

- **Linking GenBCode**: ASM must be ported to Scala.js, or GenBCode's ASM
  surface reimplemented in Scala. That is a separate project; without it no
  classfile can be produced by the in-page compiler.
- **Exposing classfiles**: `host/toolchain.js` in the shipped toolchain now
  returns `.class` files from `compile()` alongside `.sjsir` (the local copy
  was patched and `CHECKSUMS.json` updated), but nothing emits classfiles yet,
  so this is unverified plumbing, not a working feature.
- **In-page wasm generation**: not feasible with what ships today. The
  debugger half is proven only for TeaVM 0.12.3 classic WASI output (MVP wasm
  + embedded DWARF v5), which the LLDB + WAMR stack can debug. In-page there
  is no TeaVM WASI backend: `public/wasm/java/debug/compiler.wasm` contains
  only the Wasm-GC backend (`org.teavm.backend.wasm.WasmGCTarget`; no WASI
  target or libc imports). The other in-page wasm emitter, the Scala.js wasm
  backend used by the toolchain, writes a `sourceMappingURL` custom section,
  not DWARF, and its output is a WasmGC module with JS imports, which
  WAMR/LLDB cannot run. TeaVM 0.12.3 itself is a JVM application with no wasm
  build in the tree.

## Recommendation

In-page Scala debugging of real user source is blocked on a Scala.js ASM port
(link) and then a classfile-to-debug-wasm pipeline. Until both exist, the
prebuilt-module proof stands and the in-guest JVM/JDI adapter remains Scala's
debugger.
