/**
 * The Java language server that runs in a Web Worker: javac from the shipped
 * TeaVM WasmGC toolchain, published as LSP diagnostics. No unkernel guest, no
 * JVM download, no licence.
 *
 * Only diagnostics are implemented, and only they are advertised. The
 * in-guest java-language-server stays the fallback (`start.ts` uses it when
 * this worker cannot start) and the source of completion/hover/definition
 * until the compiler facade grows those (M2).
 *
 * One compile is a full javac run and it is synchronous, so changes are
 * debounced and a request whose document moved on while the compiler was
 * loading is dropped instead of compiled.
 */
import {
  DiagnosticSeverity,
  type Diagnostic,
  type PublishDiagnosticsParams,
} from './protocol';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  readEditableRange,
  workerTransport,
} from './worker-server';
import {
  createJavacCompiler,
  type JavacCompiler,
  type JavacDiagnostic,
} from './java/compiler';
import { toLspDiagnostics } from './java/diagnostics';

/** javac resolves a public class by its file name; the driver's entry is Main. */
const SOURCE_NAME = 'Main.java';
/** A keystroke should not pay for a full javac run; the last one wins. */
const DEBOUNCE_MS = 200;
/** LSP MessageType: 1 error, 4 log. */
const ERROR = 1;
const LOG = 4;

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
  /** The learner's writable span, to attribute errors to their code. */
  editable?: { from: number; to: number };
}

const transport = workerTransport('java-worker');

let document: OpenDocument | null = null;
let compilerPromise: Promise<JavacCompiler> | null = null;
let compileTimer: ReturnType<typeof setTimeout> | null = null;
/** The last version compiled; a change only compiles once. */
let compiledVersion = -1;
/** Distinguishes overlapping publishes: only the newest may compile. */
let compileToken = 0;
/** Diagnostics of the compile in flight, filled by the facade's callback. */
let collected: JavacDiagnostic[] = [];

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** A log line the editor's LSP panel shows, for facts worth surfacing. */
function log(type: number, message: string): void {
  transport.notify('window/logMessage', { type, message });
}

function compiler(): Promise<JavacCompiler> {
  if (!compilerPromise) {
    const started = performance.now();
    const load = createJavacCompiler((diagnostic) => collected.push(diagnostic)).then(
      (javac) => {
        log(LOG, `javac (wasm) ready in ${Math.round(performance.now() - started)}ms`);
        return javac;
      },
    );
    compilerPromise = load;
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

/* ------------------------------ diagnostics ----------------------------- */

async function publish(): Promise<void> {
  compileTimer = null;
  const target = document;
  if (!target || target.version === compiledVersion) return;
  const version = target.version;
  const token = ++compileToken;

  let javac: JavacCompiler;
  try {
    javac = await compiler();
  } catch (error) {
    log(ERROR, `javac (wasm) could not start: ${errorMessage(error)}`);
    return;
  }
  // The compiler load took time: a newer change (or publish) owns the buffer
  // now, and its debounce compiles it. Do not run stale javac work.
  if (token !== compileToken || !document || document.version !== version) return;

  compiledVersion = version;
  collected = [];
  javac.clearSourceFiles();
  javac.addSourceFile(SOURCE_NAME, document.text);
  const started = performance.now();
  let diagnostics: Diagnostic[];
  try {
    javac.compile();
    diagnostics = toLspDiagnostics(collected, document.text, document.editable);
  } catch (error) {
    diagnostics = [
      {
        range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
        severity: DiagnosticSeverity.Error,
        source: 'javac',
        message: `javac failed: ${errorMessage(error)}`,
      },
    ];
  }
  console.debug(
    `[java-worker] compiled v${version} in ${Math.round(performance.now() - started)}ms ` +
      `(${diagnostics.length} diagnostics)`,
  );
  const params: PublishDiagnosticsParams = { uri: document.uri, version, diagnostics };
  transport.notify('textDocument/publishDiagnostics', params);
}

function schedulePublish(delayMs = DEBOUNCE_MS): void {
  if (compileTimer !== null) clearTimeout(compileTimer);
  compileTimer = setTimeout(() => {
    void publish();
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
    editable: readEditableRange(params),
  };
  // A new document is a new source even when its version repeats the last
  // one's (the LSP version counter is per document).
  compiledVersion = -1;
  // A newly opened buffer has never been compiled: run it now, not on the
  // first edit.
  schedulePublish(0);
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) schedulePublish();
}

function closeDocument(): void {
  const uri = document?.uri;
  document = null;
  compiledVersion = -1;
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
        serverInfo: { name: 'Java (worker)', version: '0.1.0' },
      }),
      // The facade exposes no semantic queries; null is an honest empty answer.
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
