/**
 * Loads and drives the Rust analyzer wasm.
 *
 * The wasm is a WASI preview1 *reactor*, not a command: it never reads stdin or
 * runs a `_start` loop. Instead it exports `create`/`alloc`/`open`/`hover`/...,
 * and this module calls them one LSP feature at a time, holding the state
 * pointer the Rust side returned. That is what makes it usable in a Web Worker,
 * where a blocking stdin read would freeze the worker's message loop.
 *
 * The WASI imports are served by the shim the Rust debugger already uses
 * (`dap/backends/rust/wasi.ts`): one in-memory directory tree and stdio. The
 * analyzer writes nothing to disk - it analyzes one in-memory buffer - so the
 * preopen is empty and any file access simply resolves to ENOENT.
 */
import { WasiShim, directory } from '../../dap/backends/rust/wasi';

/** Root of the built artifact, under the app's base URL. */
const WASM_URL = `${import.meta.env.BASE_URL}wasm/rust-lsp/rust-lsp.wasm`;

/** One LSP diagnostic, already shaped by the Rust side. */
export interface RustDiagnostic {
  range: {
    start: { line: number; character: number };
    end: { line: number; character: number };
  };
  severity?: number;
  source?: string;
  message: string;
}

/** One completion item; the Rust side maps rust-analyzer's own fields. */
interface RustCompletionItem {
  label: string;
  detail?: string;
  documentation?: string;
}

/** The reactor's exports, as the Rust crate defines them. */
interface ReactorExports {
  memory: WebAssembly.Memory;
  /** wasi-libc's reactor entry point (constructors and TLS), when exported. */
  _initialize?: () => void;
  cb_create(): number;
  cb_destroy(state: number): void;
  cb_alloc(len: number): number;
  cb_open(state: number, ptr: number, len: number): number;
  cb_change(state: number, ptr: number, len: number): number;
  cb_close(state: number): void;
  cb_hover(state: number, line: number, character: number): number;
  cb_completion(state: number, line: number, character: number): number;
  cb_definition(state: number, line: number, character: number): number;
  cb_result_ptr(): number;
}

/** The analyzer's answer for one feature call, read from wasm memory. */
function readResult(exports: ReactorExports, length: number): unknown {
  if (length === 0) return null;
  const bytes = new Uint8Array(exports.memory.buffer, exports.cb_result_ptr(), length);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export class RustAnalyzer {
  private readonly exports: ReactorExports;
  private readonly state: number;
  private readonly encoder = new TextEncoder();
  private open = false;
  /** The last wasm call's stderr, for logs (the shim forwards it here). */
  readonly stderr: string[] = [];

  private constructor(exports: ReactorExports) {
    this.exports = exports;
    this.state = exports.cb_create();
  }

  /** Fetches, instantiates and initializes the reactor. */
  static async load(): Promise<RustAnalyzer> {
    const response = await fetch(WASM_URL);
    if (!response.ok) {
      throw new Error(`Could not load ${WASM_URL}: ${response.status} ${response.statusText}`);
    }
    const module = await WebAssembly.compile(await response.arrayBuffer());
    const stderr: string[] = [];
    const shim = new WasiShim({
      args: ['rust-lsp'],
      preopens: [{ path: '/', tree: directory() }],
      onStdout: () => undefined,
      onStderr: (text) => stderr.push(text),
      // The reactor never reads stdin; an empty read is EOF if it ever does.
      readStdin: () => '',
    });
    const instance = await WebAssembly.instantiate(module, shim.imports);
    shim.attach(instance);
    const exports = instance.exports as unknown as ReactorExports;
    // wasi-libc's reactor initializer runs constructors and sets up TLS; a
    // module without it needs nothing before the first export call.
    exports._initialize?.();
    const analyzer = new RustAnalyzer(exports);
    for (const line of stderr) analyzer.stderr.push(line);
    return analyzer;
  }

  /** Copies `text` into wasm memory and runs one export on it. */
  private call(text: string, run: (ptr: number, len: number) => number): unknown {
    const bytes = this.encoder.encode(text);
    const ptr = this.exports.cb_alloc(bytes.length);
    new Uint8Array(this.exports.memory.buffer, ptr, bytes.length).set(bytes);
    return readResult(this.exports, run(ptr, bytes.length));
  }

  /** Opens or updates the buffer; returns the published diagnostics. */
  update(text: string): RustDiagnostic[] {
    const run = this.open
      ? (ptr: number, len: number) => this.exports.cb_change(this.state, ptr, len)
      : (ptr: number, len: number) => this.exports.cb_open(this.state, ptr, len);
    this.open = true;
    return (this.call(text, run) as RustDiagnostic[] | null) ?? [];
  }

  /** Drops the buffer's analysis (the worker may be reused for another one). */
  close(): void {
    this.open = false;
    this.exports.cb_close(this.state);
  }

  hover(line: number, character: number): unknown {
    return readResult(this.exports, this.exports.cb_hover(this.state, line, character));
  }

  completion(line: number, character: number): RustCompletionItem[] {
    const list = readResult(
      this.exports,
      this.exports.cb_completion(this.state, line, character),
    ) as { items?: RustCompletionItem[] } | null;
    return list?.items ?? [];
  }

  definition(line: number, character: number): unknown[] {
    return (
      (readResult(this.exports, this.exports.cb_definition(this.state, line, character)) as
        | unknown[]
        | null) ?? []
    );
  }
}
