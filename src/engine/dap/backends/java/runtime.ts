/**
 * Loads the Java program compiled in this worker and the TeaVM Wasm-GC runtime.
 *
 * `compiler.ts` compiles `Main.java` in-page with the patched TeaVM Wasm-GC
 * backend: every instrumented statement boundary calls the imported host
 * function `teavmDebug.hit(id)`, and the `teavm_hook` custom section maps each
 * id to its Java source location.
 *
 * The generic runtime (TeaVM's Wasm-GC JS runtime, shipped with the Java
 * runtime assets) instantiates the module, installs the JS imports the Java
 * runtime needs and wires the shipped stack deobfuscator, which turns wasm
 * frame addresses into real Java frames via the embedded `.tdbg` section.
 */
import { wasmAsset } from '../../../fast/assets';
import { compileJava } from './compiler';

/** The TeaVM Wasm-GC JS runtime, loaded from the fetched Java runtime. */
interface TeaVMInstance {
  exports: Record<string, unknown>;
  instance: WebAssembly.Instance;
  module: WebAssembly.Module;
}

interface TeaVMLoadOptions {
  stackDeobfuscator?: { enabled?: boolean; infoLocation?: 'auto' | 'embedded' | 'external'; path?: string };
  installImports?: (imports: Record<string, unknown>) => void;
}

interface TeaVMRuntime {
  load(src: string | BufferSource, options?: TeaVMLoadOptions): Promise<TeaVMInstance>;
}

const RUNTIME_URL = `${wasmAsset('java', 'dist')}/teavm/compiler.wasm-runtime.js`;

/** Loads TeaVM's generic Wasm-GC JS runtime shipped with the Java runtime. */
async function loadRuntime(): Promise<TeaVMRuntime> {
  return (await import(/* @vite-ignore */ RUNTIME_URL)) as TeaVMRuntime;
}

/** One deobfuscated Java frame, as the runtime's stack deobfuscator reports it. */
export interface JavaStackFrame {
  className: string;
  method: string;
  file: string | null;
  line: number;
}

/** One local variable passed to a hook, described by the hook table. */
interface HookLocal {
  /** The Java variable name, or null when the compiler has no name for it. */
  name: string | null;
  type: 'int' | 'long' | 'float' | 'double' | 'ref';
}

/** One statement-boundary hook: the id the wasm passes to `teavmDebug.hit`. */
export interface HookEntry {
  id: number;
  file: string;
  className: string;
  method: string;
  line: number;
  locals: HookLocal[];
}

export interface JavaProgram {
  instance: WebAssembly.Instance;
  module: WebAssembly.Module;
  exports: Record<string, unknown>;
  hooks: HookEntry[];
  /** The Java stack at the current point, innermost frame first. */
  captureStack(): JavaStackFrame[];
  /** A printable description of one hook value (a primitive or a Java object). */
  describe(value: unknown): string;
  /** Emits output that is still buffered without a trailing newline. */
  flush(): void;
}

interface JavaProgramOptions {
  /** The Java source under debug. */
  source: string;
  onStdout(text: string): void;
  onStderr(text: string): void;
  /** A hook fired; `values` are the method's AST variables in hook-table order. */
  onHit(hookId: number, values: unknown[]): void;
}

/**
 * The stack deobfuscator wasm shipped with the Java runtime; the same file the
 * fast runner's modules use, so a debug session downloads nothing new.
 */
const DEOBFUSCATOR_URL = `${wasmAsset('java', 'dist')}/teavm/compiler.wasm-deobfuscator.wasm`;

const decoder = new TextDecoder();

interface Cursor {
  offset: number;
}

/** Reads one LEB128 value, signed or unsigned depending on the caller's use. */
function readLeb(bytes: Uint8Array, cursor: Cursor): { value: number; shift: number; last: number } {
  let value = 0;
  let shift = 0;
  let last: number;
  do {
    last = bytes[cursor.offset++];
    value |= (last & 0x7f) << shift;
    shift += 7;
  } while (last & 0x80);
  return { value, shift, last };
}

function readUnsignedLeb(bytes: Uint8Array, cursor: Cursor): number {
  return readLeb(bytes, cursor).value >>> 0;
}

function readSignedLeb(bytes: Uint8Array, cursor: Cursor): number {
  const { value, shift, last } = readLeb(bytes, cursor);
  return shift < 32 && last & 0x40 ? value | (-1 << shift) : value;
}

function readStrings(bytes: Uint8Array): string[] {
  const cursor: Cursor = { offset: 0 };
  const strings: string[] = [];
  while (cursor.offset < bytes.length) {
    const length = readUnsignedLeb(bytes, cursor);
    strings.push(decoder.decode(bytes.subarray(cursor.offset, cursor.offset + length)));
    cursor.offset += length;
  }
  return strings;
}

const LOCAL_TYPES: HookLocal['type'][] = ['int', 'long', 'float', 'double', 'ref'];

/**
 * Reads the `teavm_hook` table: per id, file string, class string, method
 * string, line, then the method's AST locals (name pointer plus one code per
 * local; a zero name pointer means the local has no Java name).
 */
function parseHooks(module: WebAssembly.Module): HookEntry[] {
  const stringSections = WebAssembly.Module.customSections(module, 'teavm_str');
  const hookSections = WebAssembly.Module.customSections(module, 'teavm_hook');
  if (stringSections.length === 0 || hookSections.length === 0) return [];
  const strings = readStrings(new Uint8Array(stringSections[0]));
  const bytes = new Uint8Array(hookSections[0]);
  if (bytes.length === 0) return [];
  // Format 1 prefixes the table with a version and appends the method's
  // locals to each entry; a legacy table starts directly with the file
  // string pointer (0 for the user source), so it is parsed without locals.
  const versionCursor: Cursor = { offset: 0 };
  const withLocals = readUnsignedLeb(bytes, versionCursor) === 1;
  return parseHookTable(bytes, strings, withLocals, withLocals ? versionCursor.offset : 0);
}

function parseHookTable(
  bytes: Uint8Array,
  strings: string[],
  withLocals: boolean,
  start: number,
): HookEntry[] {
  const cursor: Cursor = { offset: start };
  const hooks: HookEntry[] = [];
  while (cursor.offset < bytes.length) {
    const file = strings[readUnsignedLeb(bytes, cursor)];
    const className = strings[readUnsignedLeb(bytes, cursor)];
    const method = strings[readUnsignedLeb(bytes, cursor)];
    const line = readSignedLeb(bytes, cursor);
    const locals = withLocals ? readLocals(bytes, cursor, strings) : [];
    hooks.push({ id: hooks.length, file, className, method, line, locals });
  }
  return hooks;
}

function readLocals(bytes: Uint8Array, cursor: Cursor, strings: string[]): HookLocal[] {
  const locals: HookLocal[] = [];
  const count = readUnsignedLeb(bytes, cursor);
  for (let i = 0; i < count; i++) {
    const nameIndex = readUnsignedLeb(bytes, cursor);
    const type = LOCAL_TYPES[bytes[cursor.offset++]] ?? 'ref';
    locals.push({ name: nameIndex === 0 ? null : (strings[nameIndex - 1] ?? null), type });
  }
  return locals;
}

/** The `teavm.takeStackTrace` import, bound to the runtime's deobfuscator. */
interface StackTraceImports {
  takeStackTrace(exceptionClassName: string | null): { getStack(): JavaStackFrame[] };
}

/** Loads the instrumented module and returns it ready to run. */
export async function loadJavaProgram(options: JavaProgramOptions): Promise<JavaProgram> {
  const application = await compileJava(options.source);

  // The deobfuscator is loaded by the runtime with compileStreaming(), which
  // requires an application/wasm response. The dev server does not guarantee
  // that content type for a public asset, so serve the bytes from a typed
  // blob URL instead.
  const deobfuscatorResponse = await fetch(DEOBFUSCATOR_URL);
  if (!deobfuscatorResponse.ok) {
    throw new Error(`Could not load the Java stack deobfuscator: ${deobfuscatorResponse.status}`);
  }
  const deobfuscatorUrl = URL.createObjectURL(
    new Blob([await deobfuscatorResponse.arrayBuffer()], { type: 'application/wasm' }),
  );

  let stackImports: StackTraceImports | null = null;
  let stdout = '';
  let stderr = '';
  const flush = (): void => {
    if (stdout) {
      options.onStdout(stdout);
      stdout = '';
    }
    if (stderr) {
      options.onStderr(stderr);
      stderr = '';
    }
  };

  let teavm: TeaVMInstance;
  try {
    const { load } = await loadRuntime();
    teavm = await load(application, {
      stackDeobfuscator: { enabled: true, infoLocation: 'embedded', path: deobfuscatorUrl },
      installImports(imports) {
        const consoleImports = (imports.teavmConsole ?? {}) as {
          readStdin?(): number;
          putcharStdout?(code: number): void;
          putcharStderr?(code: number): void;
        };
        consoleImports.readStdin = () => -1;
        consoleImports.putcharStdout = (code) => {
          stdout += String.fromCharCode(code & 0xffff);
          if ((code & 0xffff) === 10) flush();
        };
        consoleImports.putcharStderr = (code) => {
          stderr += String.fromCharCode(code & 0xffff);
          if ((code & 0xffff) === 10) flush();
        };
        imports.teavmConsole = consoleImports;
        // The compiler emits one hit() import per method signature; every one
        // receives the hook id followed by the method's AST variables.
        imports.teavmDebug = new Proxy(
          {},
          {
            get(_target, name) {
              if (typeof name !== 'string') return undefined;
              return (...args: unknown[]) => options.onHit(args[0] as number, args.slice(1));
            },
          },
        );
        stackImports = imports.teavm as unknown as StackTraceImports;
      },
    });
  } finally {
    URL.revokeObjectURL(deobfuscatorUrl);
  }

  const exports = teavm.exports;
  // The runtime's exports object only re-exposes some names; the raw wasm
  // exports always have the debug helpers.
  const wasmExports = teavm.instance.exports as Record<string, unknown>;
  const debugString = (wasmExports['teavm.debugString'] ?? exports['teavm.debugString']) as
    | ((value: unknown) => unknown)
    | undefined;
  const stringToJs = (wasmExports['teavm.stringToJs'] ?? exports['teavm.stringToJs']) as
    | ((value: unknown) => string)
    | undefined;

  return {
    instance: teavm.instance,
    module: teavm.module,
    exports,
    hooks: parseHooks(teavm.module),
    captureStack() {
      if (!stackImports) return [];
      return stackImports.takeStackTrace(null).getStack();
    },
    describe(value: unknown): string {
      if (value === null || value === undefined) return 'null';
      if (typeof value === 'bigint') return `${value}L`;
      if (typeof value !== 'object') return String(value);
      if (typeof debugString === 'function' && typeof stringToJs === 'function') {
        try {
          const text = debugString(value);
          if (text != null) return stringToJs(text);
        } catch {
          // Fall through to the opaque marker below.
        }
      }
      return '<object>';
    },
    flush,
  };
}
