/**
 * A language server that runs in a Web Worker.
 *
 * The worker speaks the same JSON-RPC framing as any LSP server, so it plugs
 * into the same JsonRpcTransport and LspClient; only the byte channel changes,
 * from a process's stdio to postMessage. That is what makes the worker path
 * fast: native browser speed, no VM boot and no distro image reads.
 *
 * Workers are pooled. JavaScript and TypeScript share one worker module and
 * its parsed lib files, so switching between them does not pay the module load
 * again; an idle worker is terminated after a short grace period.
 */
import type { LanguageId } from '../../types';
import { LspClient } from './client';
import { PYRIGHT_WORKER } from './python/pyright';
import { JsonRpcTransport, type ByteChannel } from './transport';

export interface WorkerLanguageServerOptions {
  /** LSP language id for didOpen, e.g. 'typescript' or 'javascript'. */
  languageId: string;
  /** The document's text; it is sent in didOpen. */
  code: string;
  /** URI of the open document, e.g. file:///work/solution.ts. */
  documentUri: string;
  /** Workspace root URI, e.g. file:///work. */
  rootUri: string;
  /** Per-request timeout; a worker answers in milliseconds. */
  timeoutMs?: number;
  /** The worker module; defaults to the TypeScript language server. */
  worker?: WorkerServerModule;
  onLog?(line: string): void;
  onClose?(reason: Error): void;
}

/** A worker entry point, pooled by `id`. */
export interface WorkerServerModule {
  /** Stable pool key; workers with the same id are interchangeable. */
  id: string;
  /**
   * Creates the worker. The body must keep Vite's static
   * `new Worker(new URL('./x-worker.ts', import.meta.url))` pattern so the
   * module is bundled as a worker rather than copied as a source asset.
   */
  create(): Worker;
}

/** Worker startup and the first program build are fast, but not instant. */
const DEFAULT_TIMEOUT_MS = 60_000;
/** How long an unused worker is kept for a language switch before it is freed. */
const IDLE_MS = 30_000;

const TS_WORKER: WorkerServerModule = {
  id: 'ts-worker',
  create: () => new Worker(new URL('./ts-worker.ts', import.meta.url), { type: 'module' }),
};

/** The Dart analysis server from the dart-wasm worker.wasm. */
const DART_WORKER: WorkerServerModule = {
  id: 'dart-worker',
  create: () => new Worker(new URL('./dart-worker.ts', import.meta.url), { type: 'module' }),
};

/** The PHP analyzer on the shipped php-wasm. */
export const PHP_WORKER: WorkerServerModule = {
  id: 'php-worker',
  create: () => new Worker(new URL('./php-worker.ts', import.meta.url), { type: 'module' }),
};

/** The Kotlin server: the K2 compiler image in a Web Worker, plus symbol completion. */
const KOTLIN_WORKER: WorkerServerModule = {
  id: 'kotlin-worker',
  create: () => new Worker(new URL('./kotlin-worker.ts', import.meta.url), { type: 'module' }),
};

/** The Scala 3 compiler wasm; diagnostics plus symbol completion. */
const SCALA_WORKER: WorkerServerModule = {
  id: 'scala-worker',
  create: () => new Worker(new URL('./scala-worker.ts', import.meta.url), { type: 'module' }),
};

/** javac (TeaVM WasmGC) in a worker; diagnostics plus symbol completion. */
const JAVA_WORKER: WorkerServerModule = {
  id: 'java-worker',
  create: () => new Worker(new URL('./java-worker.ts', import.meta.url), { type: 'module' }),
};

/** The wasm Swift frontend: diagnostics plus symbol completion. */
const SWIFT_WORKER: WorkerServerModule = {
  id: 'swift-worker',
  create: () => new Worker(new URL('./swift-worker.ts', import.meta.url), { type: 'module' }),
};

/** The C# analyzer: Roslyn from the .NET wasm runtime. */
const CSHARP_WORKER: WorkerServerModule = {
  id: 'csharp-worker',
  create: () => new Worker(new URL('./csharp-worker.ts', import.meta.url), { type: 'module' }),
};

/** The Rust analyzer: a rust-analyzer subset compiled to wasm32-wasip1. */
const RUST_WORKER: WorkerServerModule = {
  id: 'rust-worker',
  create: () => new Worker(new URL('./rust-worker.ts', import.meta.url), { type: 'module' }),
};

/** Sorbet's wasm LSP build. */
const RUBY_WORKER: WorkerServerModule = {
  id: 'ruby-worker',
  create: () => new Worker(new URL('./ruby-worker.ts', import.meta.url), { type: 'module' }),
};

/** Racket's analysis loop on the Racket CS wasm runtime the runner ships. */
const RACKET_WORKER: WorkerServerModule = {
  id: 'racket-worker',
  create: () => new Worker(new URL('./racket-worker.ts', import.meta.url), { type: 'module' }),
};

/** The wasm clangd shared by C and C++. */
const CLANGD_WORKER: WorkerServerModule = {
  id: 'clangd-worker',
  create: () => new Worker(new URL('./clangd-worker.ts', import.meta.url), { type: 'module' }),
};

/** The Go front end (go/parser + go/types) compiled to wasm. */
const GO_WORKER: WorkerServerModule = {
  id: 'go-worker',
  create: () => new Worker(new URL('./go-worker.ts', import.meta.url), { type: 'module' }),
};

/** The BEAM (AtomVM) server: Elixir and Erlang, partial LSP. */
const BEAM_WORKER: WorkerServerModule = {
  id: 'beam-worker',
  create: () => new Worker(new URL('./beam-worker.ts', import.meta.url), { type: 'module' }),
};

/** Worker servers that are not the default TypeScript language service. */
export const WORKER_SERVERS: Partial<Record<LanguageId, WorkerServerModule>> = {
  c: CLANGD_WORKER,
  cpp: CLANGD_WORKER,
  csharp: CSHARP_WORKER,
  dart: DART_WORKER,
  elixir: BEAM_WORKER,
  erlang: BEAM_WORKER,
  go: GO_WORKER,
  java: JAVA_WORKER,
  javascript: TS_WORKER,
  kotlin: KOTLIN_WORKER,
  php: PHP_WORKER,
  python: PYRIGHT_WORKER,
  // Both editor entries are CPython; the same server serves each.
  python3: PYRIGHT_WORKER,
  racket: RACKET_WORKER,
  ruby: RUBY_WORKER,
  rust: RUST_WORKER,
  scala: SCALA_WORKER,
  swift: SWIFT_WORKER,
  typescript: TS_WORKER,
};

/** LSP language id for didOpen when it differs from the editor language. */
const LANGUAGE_IDS: Partial<Record<LanguageId, string>> = { python3: 'python' };

/** Documents a server expects somewhere other than /work/solution.<ext>. */
const DOCUMENT_FILES: Partial<Record<LanguageId, string>> = {
  java: '/work/Main.java',
  elixir: '/work/lib/solution.ex',
};

/** The LSP language id of a language's didOpen notification. */
export function languageIdFor(language: LanguageId): string {
  return LANGUAGE_IDS[language] ?? language;
}

/** The document path a server expects, when it is not the default one. */
export function documentFileFor(language: LanguageId): string | undefined {
  return DOCUMENT_FILES[language];
}

interface PooledWorker {
  readonly worker: Worker;
  readonly key: string;
  /** A client is attached; the worker must not be handed to a second one. */
  leased: boolean;
  /** The worker died or the pool is shutting down; terminate when released. */
  retired: boolean;
  idleTimer: ReturnType<typeof setTimeout> | null;
}

const pools = new Map<string, PooledWorker[]>();

function poolFor(key: string): PooledWorker[] {
  let pool = pools.get(key);
  if (!pool) {
    pool = [];
    pools.set(key, pool);
  }
  return pool;
}

/** Takes an idle worker for `module`, or starts a new one when all are in use. */
function acquireWorker(module: WorkerServerModule): PooledWorker {
  const pool = poolFor(module.id);
  let entry = pool.find((candidate) => !candidate.leased && !candidate.retired);
  if (!entry) {
    entry = {
      worker: module.create(),
      key: module.id,
      leased: false,
      retired: false,
      idleTimer: null,
    };
    pool.push(entry);
  }
  if (entry.idleTimer !== null) {
    clearTimeout(entry.idleTimer);
    entry.idleTimer = null;
  }
  entry.leased = true;
  return entry;
}

function removeFromPool(entry: PooledWorker): void {
  const pool = pools.get(entry.key);
  if (!pool) return;
  const index = pool.indexOf(entry);
  if (index >= 0) pool.splice(index, 1);
  if (pool.length === 0) pools.delete(entry.key);
}

function terminate(entry: PooledWorker): void {
  entry.retired = true;
  // A leased worker is terminated when its client lets go: killing it here
  // would tear the transport out from under a live client.
  if (entry.leased) return;
  if (entry.idleTimer !== null) {
    clearTimeout(entry.idleTimer);
    entry.idleTimer = null;
  }
  entry.worker.terminate();
  removeFromPool(entry);
}

function releaseWorker(entry: PooledWorker): void {
  if (!entry.leased) return;
  entry.leased = false;
  if (entry.retired) {
    terminate(entry);
    return;
  }
  if (entry.idleTimer !== null) clearTimeout(entry.idleTimer);
  entry.idleTimer = setTimeout(() => {
    entry.idleTimer = null;
    if (!entry.leased) terminate(entry);
  }, IDLE_MS);
}

/**
 * Terminates every pooled worker. A worker with a live client is retired and
 * terminated as soon as that client disposes.
 */
export function releaseWorkerServers(): void {
  for (const pool of [...pools.values()]) {
    for (const entry of [...pool]) terminate(entry);
  }
}

/**
 * Starts the worker-hosted server for `languageId` and opens the document.
 * Disposing the returned client detaches it from the pooled worker; the
 * worker stays warm for the next language that uses it.
 */
export async function startWorkerLanguageServer(
  options: WorkerLanguageServerOptions,
): Promise<LspClient> {
  const entry = acquireWorker(options.worker ?? TS_WORKER);
  const worker = entry.worker;
  let dead = false;
  const transport = new JsonRpcTransport(
    {
      write: async (data) => {
        if (dead || entry.retired) throw new Error('The language server worker is gone');
        worker.postMessage(data, [data.buffer]);
      },
      // Pooled: a disposed client detaches instead of closing the channel.
      close: async () => undefined,
    } satisfies ByteChannel,
    { onLog: options.onLog },
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );
  const release = (): void => releaseWorker(entry);
  const fail = (reason: Error): void => {
    if (dead) return;
    dead = true;
    terminate(entry);
    void transport.dispose(reason);
  };
  worker.onmessage = (event: MessageEvent<Uint8Array>) => {
    if (event.data instanceof Uint8Array) transport.push(event.data);
  };
  worker.onerror = (event) =>
    fail(new Error(event.message || 'The language server worker failed'));
  worker.onmessageerror = () =>
    fail(new Error('The language server worker sent an unreadable message'));

  const client = new LspClient({
    transport,
    languageId: options.languageId,
    documentUri: options.documentUri,
    rootUri: options.rootUri,
    detach: true,
    onLog: options.onLog,
    onClose: (reason) => {
      release();
      options.onClose?.(reason);
    },
    onDispose: release,
  });
  try {
    await client.initialize();
    // didChange opens the document when it is not open yet.
    client.didChange(options.code);
    return client;
  } catch (error) {
    await client.dispose().catch(() => undefined);
    throw error;
  }
}
