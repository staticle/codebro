/**
 * The Scala language server that runs in a Web Worker: the Scala 3 compiler
 * already shipped as wasm in this repo, published as LSP diagnostics. No
 * unkernel guest, no JVM, no Metals.
 *
 * The compiler is loaded lazily on the first document and a full compile is
 * what produces diagnostics: `ScalaToolchain.compile` runs the compiler
 * without the Scala.js linker, so the runtime IR is never fetched. A cold
 * first compile takes tens of seconds in this sandbox, so changes are
 * debounced, only one compile runs at a time, and a buffer that moved on is
 * recompiled once the running compile finishes. Results for a version that is
 * no longer open are discarded by version.
 *
 * Only diagnostics are implemented, and only they are advertised. Completion,
 * hover and definition answer honestly empty until the presentation compiler
 * is exported from the wasm.
 */
import { wasmAssetUrl } from '../fast/assets';
import {
  DiagnosticSeverity,
  type Diagnostic,
  type PublishDiagnosticsParams,
} from './protocol';
import { toLspDiagnostics, type ScalaCompilerDiagnostic } from './scala/diagnostics';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** The compiler's virtual path for the buffer; diagnostics are mapped from it. */
const SOURCE_NAME = 'Main.scala';
/** A keystroke should not pay for a full compile; the last one wins. */
const DEBOUNCE_MS = 400;
/** A cold compile is tens of seconds; say it is alive while it runs. */
const PROGRESS_MS = 10_000;
/** LSP MessageType: 1 error, 4 log. */
const ERROR = 1;
const LOG = 4;

const HOST_URL = wasmAssetUrl('scala', 'dist', 'toolchain', 'host', 'index.js');
const MANIFEST_URL = wasmAssetUrl('scala', 'dist', 'toolchain', 'manifest.json');

/** The compile result fields this server reads (see the toolchain host). */
interface ScalaCompilation {
  ok: boolean;
  diagnostics: ScalaCompilerDiagnostic[];
  errorCount?: number;
  warningCount?: number;
  durationMs?: number;
}

/** The part of the toolchain host this worker uses. */
interface ScalaToolchain {
  compile(files: Record<string, string>, config?: { options?: string[] }): Promise<ScalaCompilation>;
}

interface ScalaToolchainHost {
  ScalaToolchain: {
    load(options: {
      manifestUrl: string;
      onProgress?: (stage: string, detail?: Record<string, unknown>) => void;
    }): Promise<ScalaToolchain>;
  };
}

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

const transport = workerTransport('scala-worker');

let document: OpenDocument | null = null;
let toolchainPromise: Promise<ScalaToolchain> | null = null;
/**
 * A start failure here is deterministic - missing wasm assets or a browser
 * without JSPI - so it is reported once and never retried per keystroke.
 */
let toolchainFailure: string | null = null;
let compileTimer: ReturnType<typeof setTimeout> | null = null;
/** The version whose diagnostics were published; a later version recompiles. */
let publishedVersion = -1;
/** One compile at a time: the compiler owns one virtual workspace. */
let running = false;
/** A newer buffer arrived while compiling; compile it when this one ends. */
let rerun = false;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** A log line the editor's LSP panel shows, for facts worth surfacing. */
function log(type: number, message: string): void {
  transport.notify('window/logMessage', { type, message });
}

/** The compiler host, loaded once; concurrent callers share the load. */
function toolchain(): Promise<ScalaToolchain> {
  if (toolchainFailure) return Promise.reject(new Error(toolchainFailure));
  if (!toolchainPromise) {
    const started = performance.now();
    const load = (async () => {
      const host = (await import(/* @vite-ignore */ HOST_URL)) as ScalaToolchainHost;
      const loaded = await host.ScalaToolchain.load({
        manifestUrl: MANIFEST_URL,
        onProgress: (stage, detail) =>
          log(LOG, `Scala toolchain: ${stage}${detail ? ` ${JSON.stringify(detail)}` : ''}`),
      });
      log(LOG, `Scala 3 compiler ready in ${Math.round(performance.now() - started)}ms`);
      return loaded;
    })();
    toolchainPromise = load;
    load.catch((error: unknown) => {
      toolchainFailure = errorMessage(error);
      log(ERROR, `The Scala compiler could not start: ${toolchainFailure}`);
      if (toolchainPromise === load) toolchainPromise = null;
    });
  }
  return toolchainPromise;
}

/* ------------------------------ diagnostics ----------------------------- */

function publish(target: OpenDocument, diagnostics: Diagnostic[]): void {
  const params: PublishDiagnosticsParams = {
    uri: target.uri,
    version: target.version,
    diagnostics,
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** A failure the editor should see, anchored at the top of the buffer. */
function failureDiagnostics(message: string): Diagnostic[] {
  return [
    {
      range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } },
      severity: DiagnosticSeverity.Error,
      source: 'scala',
      message,
    },
  ];
}

async function compileOnce(target: OpenDocument): Promise<void> {
  const started = performance.now();
  const progress = setInterval(
    () =>
      log(
        LOG,
        `Scala compile still running (${Math.round((performance.now() - started) / 1000)}s)`,
      ),
    PROGRESS_MS,
  );
  try {
    const compiler = await toolchain();
    // Loading the toolchain can take a minute; a newer buffer owns the editor.
    if (document !== target || document.version !== target.version) {
      log(LOG, `Scala compile of v${target.version} skipped: the buffer moved on`);
      return;
    }
    const compilation = await compiler.compile({ [SOURCE_NAME]: target.text });
    log(
      LOG,
      `Scala compiled v${target.version} in ${Math.round(
        compilation.durationMs ?? performance.now() - started,
      )}ms: ${compilation.errorCount ?? 0} errors, ${compilation.warningCount ?? 0} warnings`,
    );
    if (!document || document.version !== target.version) {
      log(LOG, `Scala diagnostics for v${target.version} dropped: the buffer moved on`);
      return;
    }
    publishedVersion = target.version;
    publish(target, toLspDiagnostics(compilation.diagnostics, target.text));
  } catch (error) {
    if (document && document.version === target.version) {
      // Do not retry the same version forever; the next change tries again
      // (a cached start failure rejects at once).
      publishedVersion = target.version;
      publish(target, failureDiagnostics(`The Scala compiler failed: ${errorMessage(error)}`));
    }
    log(ERROR, `Scala compile failed: ${errorMessage(error)}`);
  } finally {
    clearInterval(progress);
  }
}

async function drain(): Promise<void> {
  if (running) {
    rerun = true;
    return;
  }
  running = true;
  try {
    for (;;) {
      rerun = false;
      const target = document;
      if (!target || target.version === publishedVersion) return;
      await compileOnce(target);
      if (!rerun) return;
    }
  } finally {
    running = false;
  }
}

function scheduleCompile(delayMs = DEBOUNCE_MS): void {
  if (compileTimer !== null) clearTimeout(compileTimer);
  compileTimer = setTimeout(() => {
    compileTimer = null;
    void drain();
  }, delayMs);
}

/* ------------------------------- documents ------------------------------ */

function openDocument(params: unknown): void {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  document = {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
  // A newly opened buffer has never been compiled: run it now, not on the
  // first edit.
  scheduleCompile(0);
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) scheduleCompile();
}

function closeDocument(): void {
  const uri = document?.uri;
  document = null;
  publishedVersion = -1;
  if (compileTimer !== null) {
    clearTimeout(compileTimer);
    compileTimer = null;
  }
  // LSP: a closed document's diagnostics are cleared by an empty publish.
  if (uri) transport.notify('textDocument/publishDiagnostics', { uri, diagnostics: [] });
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          // Full document sync; diagnostics are pushed, nothing else is served.
          textDocumentSync: { openClose: true, change: 1 },
        },
        serverInfo: { name: 'Scala (worker)', version: '0.1.0' },
      }),
      // No semantic query is implemented yet, so none is advertised and each
      // request gets an honest empty answer.
      completion: () => null,
      hover: () => null,
      definition: () => [],
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    }),
});
