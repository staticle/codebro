/**
 * The Swift language server that runs in a Web Worker with no unkernel guest.
 *
 * It is the shipped wasm Swift frontend (`swift-frontend.wasm`) as a
 * diagnostics-only LSP: every change is parsed immediately for syntax errors
 * and type-checked after a debounce for semantic ones. No sourcekitd exists
 * for wasm, so completion, hover and definition are not implemented and not
 * advertised; the in-guest sourcekit-lsp stays the fallback in `start.ts`.
 *
 * The frontend runs synchronously inside this worker, so at most one run is in
 * flight (`pump`), the latest document wins, and a result for a version that
 * has moved on is dropped instead of published.
 *
 * Foundation is missing from the shipped core sysroot: `import Foundation`
 * reports "no such module 'Foundation'" and the frontend then stops reporting
 * later errors. That is a sysroot-profile limitation (see `swift/frontend.ts`),
 * surfaced as a normal diagnostic rather than hidden.
 */
import {
  DiagnosticSeverity,
  type Diagnostic,
  type PublishDiagnosticsParams,
} from './protocol';
import {
  runFrontend,
  SOURCE_PATH,
  type FrontendMode,
  type FrontendResult,
} from './swift/frontend';
import { parseSwiftDiagnostics } from './swift/diagnostics';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** A keystroke should not pay for a typecheck; the last edit wins. */
const TYPECHECK_DEBOUNCE_MS = 350;
/** LSP MessageType: 1 error. */
const ERROR = 1;

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

const transport = workerTransport('swift-worker');

let document: OpenDocument | null = null;
/** A parse of the latest text is owed. */
let parseRequested = false;
/** A typecheck of the latest text is owed (set when its debounce fires). */
let typecheckRequested = false;
let typecheckTimer: ReturnType<typeof setTimeout> | null = null;
/** One frontend run at a time: its wasm instance blocks this worker. */
let running = false;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** A log line the editor's LSP panel shows, for facts worth surfacing. */
function log(type: number, message: string): void {
  transport.notify('window/logMessage', { type, message });
}

/* ------------------------------ diagnostics ----------------------------- */

function publish(mode: FrontendMode, result: FrontendResult): void {
  if (!document) return;
  const diagnostics = parseSwiftDiagnostics(result.stderr, document.text, SOURCE_PATH);
  // A parse publish carries only syntax errors: an empty one would clear the
  // type errors while the debounced typecheck is still pending. The typecheck
  // always publishes, an empty list included, so a fixed buffer does clear.
  if (mode === 'parse' && diagnostics.length === 0) return;
  if (diagnostics.length === 0 && result.exitCode !== 0) {
    diagnostics.push({
      range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
      severity: DiagnosticSeverity.Error,
      source: 'swift',
      message: result.stderr.trim() || `swift-frontend exited with code ${result.exitCode}`,
    });
  }
  const params: PublishDiagnosticsParams = {
    uri: document.uri,
    version: document.version,
    diagnostics,
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

function publishFailure(error: unknown): void {
  if (!document) return;
  log(ERROR, `The Swift frontend could not run: ${errorMessage(error)}`);
  const diagnostic: Diagnostic = {
    range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
    severity: DiagnosticSeverity.Error,
    source: 'swift',
    message: `The Swift frontend could not run: ${errorMessage(error)}`,
  };
  transport.notify('textDocument/publishDiagnostics', {
    uri: document.uri,
    version: document.version,
    diagnostics: [diagnostic],
  } satisfies PublishDiagnosticsParams);
}

/**
 * Runs one queued check against the document. A change that lands while the
 * frontend is loading or running makes this result stale: it is dropped and
 * the newest text is checked again by the loop.
 */
async function analyze(mode: FrontendMode): Promise<void> {
  const target = document;
  if (!target) return;
  const version = target.version;
  let result: FrontendResult;
  try {
    result = await runFrontend(target.text, mode);
  } catch (error) {
    publishFailure(error);
    return;
  }
  // A newer document (an edit, or a didOpen replacing the buffer) owns the
  // editor now; identity catches a close/open pair whose version restarted.
  if (document !== target || document.version !== version) {
    parseRequested = true;
    return;
  }
  console.debug(
    `[swift-worker] ${mode} v${version} in ${Math.round(result.ms)}ms ` +
      `(exit ${result.exitCode})`,
  );
  publish(mode, result);
}

/** Single-flight: drains the queued checks one at a time, parse first. */
async function pump(): Promise<void> {
  if (running) return;
  running = true;
  try {
    while (parseRequested || typecheckRequested) {
      const mode: FrontendMode = parseRequested ? 'parse' : 'typecheck';
      if (mode === 'parse') parseRequested = false;
      else typecheckRequested = false;
      await analyze(mode);
    }
  } finally {
    running = false;
  }
}

/** Immediate syntax feedback for the latest edit. */
function requestParse(): void {
  parseRequested = true;
  void pump();
}

/** Semantic feedback once typing pauses. */
function scheduleTypecheck(): void {
  if (typecheckTimer !== null) clearTimeout(typecheckTimer);
  typecheckTimer = setTimeout(() => {
    typecheckTimer = null;
    typecheckRequested = true;
    void pump();
  }, TYPECHECK_DEBOUNCE_MS);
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
  // A new buffer has never been checked: parse and typecheck it now.
  requestParse();
  scheduleTypecheck();
}

function changeDocument(params: unknown): void {
  if (!applyDocumentChange(document, params)) return;
  requestParse();
  scheduleTypecheck();
}

function closeDocument(): void {
  const uri = document?.uri;
  document = null;
  parseRequested = false;
  typecheckRequested = false;
  if (typecheckTimer !== null) {
    clearTimeout(typecheckTimer);
    typecheckTimer = null;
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
        serverInfo: { name: 'Swift (wasm frontend)', version: '0.1.0' },
      }),
      // The wasm frontend has no completion, hover or definition mode.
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
