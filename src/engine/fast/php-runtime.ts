/**
 * Shared php-wasm runtime loading and output plumbing.
 *
 * The fast PHP runner and the wasm debug backend both embed the vendored
 * php-wasm build (PHP compiled to WebAssembly with the embed SAPI) in a
 * worker, so the loader, the DOM stubs the web build expects, and the output
 * line buffering live here instead of being copied into each worker.
 */
import { wasmAsset } from './assets';

/** php-wasm output events carry the produced text in `detail`. */
interface PhpOutputEvent {
  detail?: unknown;
}

/** The php-wasm surface the workers use. */
export interface PhpRuntime {
  run(code: string): Promise<unknown>;
  tokenize(code: string): Promise<string>;
  /** Values shared with PHP's vrzno extension (`vrzno_shared`). */
  shared: Record<string, unknown>;
  onoutput: ((event: PhpOutputEvent) => void) | null;
  onerror: ((event: PhpOutputEvent) => void) | null;
}

interface PhpWebModule {
  PhpWeb: new (args: { version: string; autoTransaction?: boolean }) => PhpRuntime;
}

/** URL of the vendored php-wasm module, also used in load-error messages. */
export const PHP_WASM_MODULE = wasmAsset('php', 'PhpWeb.mjs');
const PHP_VERSION = '8.4';

let runtimePromise: Promise<PhpRuntime> | null = null;

/**
 * php-wasm's web build assumes a DOM even inside a worker (the package's
 * dedicated worker build is not published on npm), so provide the globals its
 * Emscripten startup touches. The SDL/canvas paths that use them are never hit
 * by the embed SAPI used here.
 */
function installDomStubs(): void {
  const target = globalThis as unknown as Record<string, unknown>;
  target.window ??= globalThis;
  target.document ??= {
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    createElement: () => ({}),
  };
}

/** Loads (once per worker) the php-wasm runtime. */
export function loadPhpRuntime(): Promise<PhpRuntime> {
  if (!runtimePromise) {
    const load = (async () => {
      installDomStubs();
      const module = (await import(/* @vite-ignore */ PHP_WASM_MODULE)) as PhpWebModule;
      return new module.PhpWeb({ version: PHP_VERSION, autoTransaction: false });
    })();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

/** Splits arbitrary output chunks into complete lines. */
export interface LineBuffer {
  push(text: string): void;
  flush(): void;
}

/** A line buffer that drops the carriage return of CRLF output. */
export function createLineBuffer(onLine: (line: string) => void): LineBuffer {
  const clean = (line: string): string => (line.endsWith('\r') ? line.slice(0, -1) : line);
  let pending = '';
  return {
    push(text) {
      const lines = (pending + text).split('\n');
      pending = lines.pop() ?? '';
      lines.forEach((line) => onLine(clean(line)));
    },
    flush() {
      if (pending) onLine(clean(pending));
      pending = '';
    },
  };
}

/** php-wasm reports output as an array of text chunks in the event detail. */
export function outputText(event: PhpOutputEvent): string {
  const detail = event.detail;
  if (Array.isArray(detail)) return detail.map(String).join('');
  return detail === undefined || detail === null ? '' : String(detail);
}
