/**
 * In-page Java compiler for the wasm debugger.
 *
 * The compiler is the TeaVM Wasm-GC build of the patched `teavm-javac` fork
 * (`public/wasm/java/debug`, produced by
 * `scripts/build-java-debug-compiler.sh`). It runs in the same worker as the
 * program it compiles, so no host JVM is involved.
 *
 * The fork's Wasm-GC backend emits statement-boundary `teavmDebug.hit(id)`
 * calls for the user's source files when the compilation options carry
 * `debug: true`; the generated module's `teavm_hook` custom section describes
 * each id (see `runtime.ts`).
 */
import { wasmAssetUrl } from '../../../fast/assets';

/** The raw Java compiler object exported by `compiler.wasm`. */
interface RawCompiler {
  clearSourceFiles(): void;
  addSourceFile(path: string, content: string): void;
  compile(): boolean;
  detectMainClasses(): ArrayLike<string>;
  generateWebAssembly(options: {
    outputName: string;
    mainClass: string;
    optimizationLevel: string;
    fastGlobalAnalysis: boolean;
    debug: boolean;
  }): boolean;
  getWebAssemblyOutputFile(path: string): Int8Array | null;
}

interface Diagnostic {
  severity?: string;
  message?: string;
  lineNumber?: number;
}

interface DiagnosticRegistration {
  dispose(): void;
}

interface JavaCompiler {
  raw: RawCompiler;
  onDiagnostic(listener: (diagnostic: Diagnostic) => void): DiagnosticRegistration;
}

interface JavaCompilerModule {
  createCompiler(options?: {
    javacClasslibUrl?: string;
    runtimeClasslibUrl?: string;
  }): Promise<JavaCompiler>;
}

/** The source file name the in-browser Java compiler always compiles user code as. */
export const USER_SOURCE = 'Main.java';

let compilerPromise: Promise<JavaCompiler> | null = null;

/** Loads (once per worker) the wasm-hosted Java compiler. */
function loadCompiler(): Promise<JavaCompiler> {
  compilerPromise ??= (async () => {
    const url = wasmAssetUrl('java', 'debug', 'teavm-javac.js');
    const module = (await import(/* @vite-ignore */ url)) as JavaCompilerModule;
    // Compile against the classlib of the runtime that executes the module
    // (dist/teavm), not the one bundled with the debug compiler: the bundled
    // copy is an older TeaVM build that is missing members the generated
    // driver uses (Map.Entry, Throwable.getMessage, Object.getClass).
    return module.createCompiler({
      javacClasslibUrl: wasmAssetUrl('java', 'dist', 'teavm', 'compile-classlib-teavm.bin'),
      runtimeClasslibUrl: wasmAssetUrl('java', 'dist', 'teavm', 'runtime-classlib-teavm.bin'),
    });
  })();
  return compilerPromise;
}

/** Compiles one Java source file with debug hooks and returns the wasm module. */
export async function compileJava(source: string): Promise<Uint8Array<ArrayBuffer>> {
  const compiler = await loadCompiler();
  const diagnostics: string[] = [];
  const registration = compiler.onDiagnostic((diagnostic) => {
    // javac reports 'error' / 'warning' (lowercase); accept either spelling so
    // a runtime that capitalizes them does not hide the message.
    const severity = (diagnostic.severity ?? '').toLowerCase();
    if (severity === 'error' || severity === 'warning') {
      const line = diagnostic.lineNumber != null ? ` (line ${diagnostic.lineNumber + 1})` : '';
      diagnostics.push(`${severity}: ${diagnostic.message ?? ''}${line}`);
    }
  });

  try {
    compiler.raw.clearSourceFiles();
    compiler.raw.addSourceFile(USER_SOURCE, source);
    if (!compiler.raw.compile()) {
      throw new Error(
        `The Java program did not compile${diagnostics.length > 0 ? `:\n${diagnostics.join('\n')}` : ''}`,
      );
    }
    const mainClasses = Array.from(compiler.raw.detectMainClasses());
    if (mainClasses.length === 0) throw new Error('The Java program has no main method');
    if (mainClasses.length > 1) {
      throw new Error(`The Java program has more than one main method: ${mainClasses.join(', ')}`);
    }
    const mainClass = mainClasses[0];
    const generated = compiler.raw.generateWebAssembly({
      outputName: 'app',
      mainClass,
      optimizationLevel: 'SIMPLE',
      fastGlobalAnalysis: false,
      debug: true,
    });
    if (!generated) throw new Error(`TeaVM could not generate the program module:\n${diagnostics.join('\n')}`);
    const wasm = compiler.raw.getWebAssemblyOutputFile('app.wasm');
    if (!wasm) throw new Error('TeaVM generated no app.wasm');
    // Copy into a plain ArrayBuffer-backed view: the runtime's type wants
    // BufferSource, and the compiler's export is a shared-memory-compatible view.
    const bytes = new Uint8Array(wasm.length);
    bytes.set(wasm);
    return bytes;
  } finally {
    registration.dispose();
  }
}
