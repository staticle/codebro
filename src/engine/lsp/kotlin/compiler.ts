/**
 * The Kotlin compiler host, loaded once from the wasm assets the fast engine's
 * Kotlin runner already ships.
 *
 * `@live-codes/kotlin-wasm`'s public `compile()` keeps the diagnostics' messages
 * but drops their `from`/`to` offsets (it formats them into
 * `Main.kt:line:col: severity: message` strings), and a language server needs
 * the offsets to publish real ranges. So this module starts the same compiler
 * wrapper worker the package starts in the page - reusing the package's own
 * exported rewrite helpers - and talks to the compiler host's `compile`
 * operation directly: its answers carry `{ severity, message, from, to }` for
 * every diagnostic. Offsets are UTF-16 code units into the source, exactly the
 * unit LSP positions use.
 *
 * The wrapper worker is a classic worker started from a `data:` URL, so its
 * origin is opaque and its fetches of the compiler wasm and stdlib are
 * cross-origin. The host must send `Access-Control-Allow-Origin` for `/wasm`
 * (vite.config.ts's wasmPublicImports does in dev; a static production host
 * must do the same). The LSP worker fetches the two small loader scripts
 * itself, same-origin, so that part needs no CORS.
 */

/** One compiler diagnostic, as the Kotlin host serializes it. */
interface KotlinDiagnostic {
  severity?: string;
  message?: string;
  /** UTF-16 offset into the compiled source. */
  from?: number;
  to?: number;
}

/** The compiler host's answer to one `compile` call. */
export interface KotlinCompileAnswer {
  ok?: boolean;
  /** A host-level failure (init failed, compiler crashed), not a source error. */
  error?: string;
  milliseconds?: number;
  diagnostics?: KotlinDiagnostic[];
}

/** The parts of the package's browser module the loader reuses. */
interface KotlinBrowserModule {
  resolveBaseUrl(options: { baseUrl: string; target: 'js' }): string;
  rewriteWrapper(text: string, baseUrl: string, imageUrl: string): string;
  rewriteImage(text: string, baseUrl: string): string;
}

/** The parts of the package's data-url module the loader reuses. */
interface KotlinDataUrlModule {
  scriptDataUrl(text: string): string;
}

/**
 * Root of the vendored runtime. Same tree as `src/engine/fast/kotlin-worker.ts`;
 * the one-line URL helper there comes with the fast harness, which this chunk
 * does not otherwise need.
 */
const KOTLIN_WASM_BASE = `${import.meta.env.BASE_URL}wasm/kotlin/`;

interface PendingRequest {
  resolve(answer: KotlinCompileAnswer): void;
  reject(error: Error): void;
}

/**
 * Drives the compiler host inside the wrapper worker over its
 * `{ id, operation, text, argument }` message protocol. The host is
 * synchronous inside that worker, so requests it receives are serialized;
 * callers still keep one compile in flight (see kotlin-worker.ts).
 */
export class KotlinCompiler {
  private readonly worker: Worker;
  private readonly pending = new Map<number, PendingRequest>();
  private nextId = 1;
  private failure: Error | null = null;

  constructor(worker: Worker) {
    this.worker = worker;
    worker.onmessage = ({ data }: MessageEvent<{ id?: number; answer?: string }>) => {
      // asset-progress/asset-error messages have no id.
      if (!data || typeof data !== 'object' || typeof data.id !== 'number') return;
      const request = this.pending.get(data.id);
      if (!request) return;
      this.pending.delete(data.id);
      try {
        request.resolve(JSON.parse(data.answer ?? '{}') as KotlinCompileAnswer);
      } catch {
        request.reject(new Error('The Kotlin compiler sent an invalid answer.'));
      }
    };
    const fail = (message: string): void => {
      this.failure = new Error(message);
      for (const request of this.pending.values()) request.reject(this.failure);
      this.pending.clear();
    };
    worker.onerror = (event) => fail(event.message || 'The Kotlin compiler worker failed');
    worker.onmessageerror = () => fail('The Kotlin compiler worker sent an unreadable message');
  }

  /** Compiles one source file and returns the raw host answer. */
  compile(source: string): Promise<KotlinCompileAnswer> {
    if (this.failure) return Promise.reject(this.failure);
    const id = this.nextId;
    this.nextId += 1;
    return new Promise<KotlinCompileAnswer>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, operation: 'compile', text: source, argument: '' });
    });
  }

  /** Terminates the compiler worker and its wasm instance. */
  dispose(): void {
    this.worker.terminate();
  }
}

async function loadModule<T>(url: string): Promise<T> {
  return (await import(/* @vite-ignore */ url)) as T;
}

async function fetchText(url: URL): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url.href}: ${response.status} ${response.statusText}`);
  }
  return response.text();
}

/** Starts the compiler wrapper worker; the host inits the stdlib itself. */
export async function createKotlinCompiler(): Promise<KotlinCompiler> {
  const [browser, data] = await Promise.all([
    loadModule<KotlinBrowserModule>(`${KOTLIN_WASM_BASE}src/browser.js`),
    loadModule<KotlinDataUrlModule>(`${KOTLIN_WASM_BASE}src/data-url.js`),
  ]);
  // The package appends 'js/' for the JS-target image.
  const baseUrl = browser.resolveBaseUrl({ baseUrl: `${KOTLIN_WASM_BASE}assets/`, target: 'js' });
  const [wrapperText, imageText] = await Promise.all([
    fetchText(new URL('kotlin-compiler-worker.js', baseUrl)),
    fetchText(new URL('kotlin-compiler-image.js', baseUrl)),
  ]);
  // The wrapper patches fetch for the gzipped wasm/stdlib parts and imports the
  // image; the image URLs are rewritten absolute because a data: worker has no
  // base URL of its own to resolve them against.
  const imageUrl = data.scriptDataUrl(browser.rewriteImage(imageText, baseUrl));
  const wrapperUrl = data.scriptDataUrl(browser.rewriteWrapper(wrapperText, baseUrl, imageUrl));
  return new KotlinCompiler(new Worker(wrapperUrl));
}
