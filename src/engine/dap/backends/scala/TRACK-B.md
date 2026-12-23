# Track B: GenBCode in the Scala.js-hosted compiler - spike result

Goal: make the shipped Scala compiler wasm emit JVM classfiles so TeaVM can
consume them in-page. Outcome: **wired in and compiled up to nine real
JVM-vs-Scala.js incompatibilities; not yet linkable without porting the
classfile output layer.** This is a blocker report, not a finished feature.

## Baseline

Workspace `/var/tmp/scala3-on-wasm`, a copy of the scala3-on-wasm checkout
(commit `8fdbb99d31`) with sbt 1.11.5 on JDK 21:

```
sbt "scala3-compiler-sjs/compile"
[success] Total time: 455 s
```

The Scala.js compiler project compiles `compiler/src` + `compiler/src-sjs`.
The JVM backend lives in `compiler/src-jvm` and is not part of it, so GenBCode
never reaches the linked wasm (the Scala.js linker also dead-code-eliminates
it, which is why the shipped `main.wasm` has no GenBCode strings).

## Changes tried

1. `compiler/src-sjs/dotty/tools/dotc/PlatformBackendPhases.scala`:

   ```diff
        List(
          List(new backend.sjs.GenSJSIR),
   +      List(new backend.jvm.GenBCode),
        )
   ```

2. `project/Build.scala`, `scala3-compiler-sjs` settings: add
   `compiler/src-jvm` to `unmanagedSourceDirectories`, with an
   `excludeFilter` that drops the files `compiler/src-sjs` already provides
   (browser `dotty.tools.io`, classpath, config, sbt extractors,
   `PlatformBackendPhases`, ...), drops the `src-sjs` `BackendUtils` stub so
   the full JVM implementation is used instead, and drops the unrelated
   `fromtasty/Debug.scala` and `scripting/*Driver.scala`.

## Errors

With `src-jvm` added and the stub `BackendUtils` excluded:

| File | Errors | Cause |
|---|---:|---|
| `backend/jvm/ClassfileWriters.scala` | 5 | The Scala.js `dotty.tools.io` types are not the JVM ones: `JPath` is not `java.nio.file.Path`, `AbstractFile.file` returns the virtual `JFile` (not `java.io.File`), and `AbstractFile.getFile` has no `java.nio.file.Path` overload. `FileOutputStream(file.file)` has no matching constructor. |
| `backend/jvm/CodeGen.java` (`CodeGen.scala`) | 3 | `GeneratedClassHandler` callbacks take `java.nio.file.Path` and `java.io.File` (`clsFile.jpath`, `absfile.file`), which the virtual filesystem does not produce. |
| `backend/jvm/PostProcessorFrontendAccess.scala` | 1 | `CtSymClassPath` exists only in the JVM classpath implementation. |

Representative errors:

```
ClassfileWriters.scala:82: value toPlainFile is not a member of java.nio.file.Path
ClassfileWriters.scala:138: value toPath is not a member of (JFile | Null) & File
ClassfileWriters.scala:157: none of the overloaded alternatives of FileOutputStream
                           match arguments ((file.file: => JFile | Null))
ClassfileWriters.scala:262: none of the overloaded getFile alternatives match
                           ((path: java.nio.file.Path))
CodeGen.scala:141: Found: dotty.tools.io.JPath | Null  Required: java.nio.file.Path
CodeGen.scala:158: Found: dotty.tools.io.JFile | Null  Required: java.io.File
PostProcessorFrontendAccess.scala:189: Not found: type CtSymClassPath
```

Earlier errors that were already resolved by adding the real JVM
`BackendUtils` (84 errors total) were member lookups on the `src-sjs` stub
(`emitVars`, `traitSuperAccessorName`, `LambdaMetaFactoryCall`, ...): the stub
only carries `classfileVersionMap` for settings validation.

## Analysis

The JVM backend's compiler side (ASM code generation, BTypes, post-processing)
is pure Scala and compiles under Scala.js once its sources are in the build.
What does not port is the *file-output* layer: `ClassfileWriters` and
`CodeGen`'s class-callback adapters are written against `java.io.File` /
`java.nio.file.Path`, while the browser compiler uses a virtual filesystem
whose `JPath`/`JFile` are distinct types. `CtSymClassPath` is JDK-only and
only appears in a `isInstanceOf` branch.

## Recommendation

Port the output layer instead of the whole JVM IO stack:

1. Replace `ClassfileWriters`' directory/jar writers with a writer over the
   browser compiler's virtual `AbstractFile` (the toolchain already hands the
   compiler a virtual workspace), and route `GeneratedClassHandler` callbacks
   to in-memory `(className, bytes)` pairs rather than `java.nio.file.Path`.
2. Stub the `CtSymClassPath` branch (the browser compiler has no JDK ct.sym).
3. Expose the collected `.class` bytes from `scala-toolchain-wasm`'s
   `LinkerSession`/`host/toolchain.js` (today only `.sjsir` is returned).
4. Then feed those classfiles to the pinned TeaVM 0.12.3 WASI pipeline and
   re-validate with the debugger e2e.

Until then, in-page Scala debugging stays limited to the prebuilt TeaVM
module proven by `e2e/dap-wasm-scala.spec.ts`, and the in-guest JVM/JDI
adapter remains the fallback.
