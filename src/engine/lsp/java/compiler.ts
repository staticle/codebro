/**
 * Loads the TeaVM WasmGC javac compiler the fast Java engine already ships.
 *
 * The runtime is a plain ES module under public/wasm, imported at run time the
 * same way `fast/java-worker.ts` imports the java-wasm IIFE; the compiler, its
 * SDK archive and the class library are fetched from the same directory. Only
 * the facade the language server drives is declared here, so a change in the
 * shipped runtime surface fails at the call site instead of silently.
 */

/** One diagnostic from the compiler facade (org.teavm.javac.JavaDiagnostic). */
export interface JavacDiagnostic {
  /** Always 'javac' for compiler diagnostics. */
  type: string;
  /** 'error', 'warning' or 'other', from javac's diagnostic kind. */
  severity: string;
  message: string;
  fileName: string;
  /** 1-based line, or -1 when javac has no position. */
  lineNumber: number;
  /** 1-based column, or -1 when javac has no position. */
  columnNumber: number;
  /** UTF-16 offset into the source, or -1 when javac has no position. */
  startPosition: number;
  position: number;
  /** UTF-16 offset just past the diagnostic, or -1 when there is no span. */
  endPosition: number;
}

/** The JS exports of the compiler facade (org.teavm.javac.Compiler). */
export interface JavacCompiler {
  setSdk(sdk: Int8Array): void;
  setTeaVMClasslib(classlib: Int8Array): void;
  onDiagnostic(handler: (diagnostic: JavacDiagnostic) => void): void;
  addSourceFile(name: string, source: string): void;
  clearSourceFiles(): void;
  /** Runs the full javac pipeline synchronously; true when it produced no errors. */
  compile(): boolean;
}

/** What the runtime's `load` resolves to for compiler.wasm. */
interface CompilerProgram {
  exports: { createCompiler(): JavacCompiler };
}

/** The subset of compiler.wasm-runtime.js this loader calls. */
interface CompilerRuntime {
  load(source: string | BufferSource, options?: object): Promise<CompilerProgram>;
}

/** The toolchain directory: compiler.wasm, its runtime and both class libraries. */
const BASE = `${import.meta.env.BASE_URL}wasm/java/dist/teavm/`;

async function fetchAsset(name: string): Promise<Int8Array<ArrayBuffer>> {
  const url = `${BASE}${name}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url}: ${response.status} ${response.statusText}`);
  }
  return new Int8Array(await response.arrayBuffer());
}

/**
 * Creates one compiler with the java.base SDK and the TeaVM class library set.
 * The compiler is a full javac instance: keep it for the worker's lifetime and
 * reuse it across documents (there is no incremental API, every `compile` is a
 * full parse/attribute/codegen).
 */
export async function createJavacCompiler(
  onDiagnostic: (diagnostic: JavacDiagnostic) => void,
): Promise<JavacCompiler> {
  const runtime = (await import(
    /* @vite-ignore */ `${BASE}compiler.wasm-runtime.js`
  )) as CompilerRuntime;
  // Fetch the module ourselves: `load` given a URL compiles with streaming,
  // which needs an application/wasm response, and a static host need not send
  // one for a file under /wasm.
  const [wasm, sdk, classlib] = await Promise.all([
    fetchAsset('compiler.wasm'),
    fetchAsset('compile-classlib-teavm.bin'),
    fetchAsset('runtime-classlib-teavm.bin'),
  ]);
  const program = await runtime.load(wasm);
  const compiler = program.exports.createCompiler();
  compiler.setSdk(sdk);
  compiler.setTeaVMClasslib(classlib);
  compiler.onDiagnostic(onDiagnostic);
  return compiler;
}
