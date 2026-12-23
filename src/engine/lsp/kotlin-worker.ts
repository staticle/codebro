/**
 * The Kotlin language server, running in a Web Worker with no unkernel guest.
 *
 * Diagnostics-only milestone: the K2 compiler image codebro already ships for
 * the fast runner is the analyzer. It reports real compiler diagnostics with
 * located ranges; the image has no Analysis API, so completion, hover and
 * definition have no in-browser provider. `initialize` therefore advertises
 * only document synchronization and those requests answer null. The in-guest
 * kotlin-language-server stays the full-parity fallback.
 *
 * A compile is synchronous inside the compiler worker and cannot be aborted,
 * so changes are debounced and compiles are single-flight: only the latest
 * document is compiled, and a request that is stale before its compile starts
 * (or its result stale after it finishes) is dropped instead of published.
 */
import { errorMessage } from '../vm/util';
import {
  DiagnosticSeverity,
  type Diagnostic,
  type Position,
  type PublishDiagnosticsParams,
  type Range,
} from './protocol';
import {
  createKotlinCompiler,
  type KotlinCompileAnswer,
  type KotlinCompiler,
} from './kotlin/compiler';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** Typing settles for this long before a compile starts. */
const DEBOUNCE_MS = 400;

const transport = workerTransport('kotlin-worker');

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

/** One compile's inputs, snapshotted when it starts. */
interface CompileRequest {
  uri: string;
  version: number;
  text: string;
}

let document: OpenDocument | null = null;
let compilerPromise: Promise<KotlinCompiler> | null = null;
/** The loaded host, kept for the exit notification's synchronous cleanup. */
let compilerInstance: KotlinCompiler | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let compiling = false;
/** A newer document arrived while a compile was running. */
let dirty = false;

function compiler(): Promise<KotlinCompiler> {
  if (!compilerPromise) {
    const load = createKotlinCompiler();
    compilerPromise = load;
    // A failed load must be retried by the next document, not cached forever.
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

function log(message: string): void {
  console.warn(`[kotlin-worker] ${message}`);
  transport.notify('window/logMessage', { type: 2, message });
}

/* ------------------------------ diagnostics ----------------------------- */

function lineStarts(text: string): number[] {
  const starts = [0];
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) === 10) starts.push(index + 1);
  }
  return starts;
}

function positionAt(starts: number[], offset: number): Position {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (starts[middle] <= offset) low = middle;
    else high = middle - 1;
  }
  return { line: low, character: offset - starts[low] };
}

/**
 * The compiler's offsets as an LSP range. A zero-width diagnostic would not
 * underline anything in the editor, so an empty span still covers one
 * character (or the end of the buffer).
 */
function rangeOf(starts: number[], text: string, from: number, to: number): Range {
  const start = Math.max(0, Math.min(from, text.length));
  const end = Math.max(0, Math.min(to, text.length));
  const bounded = end > start ? end : Math.min(start + 1, text.length);
  return { start: positionAt(starts, start), end: positionAt(starts, bounded) };
}

/** K2 severities are strings; LSP wants their numbers. */
const SEVERITIES: Record<string, DiagnosticSeverity> = {
  error: DiagnosticSeverity.Error,
  strong_warning: DiagnosticSeverity.Warning,
  warning: DiagnosticSeverity.Warning,
  weak_warning: DiagnosticSeverity.Warning,
  info: DiagnosticSeverity.Information,
  hint: DiagnosticSeverity.Hint,
};

function severityOf(severity: string | undefined): DiagnosticSeverity {
  return SEVERITIES[(severity ?? 'error').toLowerCase()] ?? DiagnosticSeverity.Error;
}

function toDiagnostics(answer: KotlinCompileAnswer, text: string): Diagnostic[] {
  const starts = lineStarts(text);
  return (answer.diagnostics ?? []).map((diagnostic) => ({
    range: rangeOf(starts, text, diagnostic.from ?? 0, diagnostic.to ?? 0),
    severity: severityOf(diagnostic.severity),
    source: 'kotlin',
    message: diagnostic.message ?? 'Kotlin compiler error',
  }));
}

function publish(request: CompileRequest, answer: KotlinCompileAnswer): void {
  const params: PublishDiagnosticsParams = {
    uri: request.uri,
    version: request.version,
    diagnostics: toDiagnostics(answer, request.text),
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/* -------------------------------- compiles ------------------------------ */

/** Whether the document moved on since `request` was snapshotted. */
function stale(request: CompileRequest): boolean {
  return (
    !document || document.uri !== request.uri || document.version !== request.version
  );
}

async function compile(request: CompileRequest): Promise<void> {
  let host: KotlinCompiler;
  try {
    host = await compiler();
    compilerInstance = host;
  } catch (error) {
    log(`the Kotlin compiler could not load: ${errorMessage(error)}`);
    return;
  }
  // Loading the assets takes long enough that a keystroke usually arrives
  // meanwhile. The host is synchronous once called, so drop the stale request
  // now rather than pay a compile whose result can no longer be shown.
  if (stale(request)) return;
  let answer: KotlinCompileAnswer;
  try {
    answer = await host.compile(request.text);
  } catch (error) {
    log(`the Kotlin compiler failed: ${errorMessage(error)}`);
    return;
  }
  if (answer.error) {
    log(answer.error);
    return;
  }
  // A valid buffer compiles for many seconds (the compiler always runs
  // codegen); edits made during it are compiled next, and this result is old.
  if (stale(request)) return;
  publish(request, answer);
}

/** Starts the latest document's compile unless one is already running. */
function pump(): void {
  if (!document) return;
  if (compiling) {
    dirty = true;
    return;
  }
  const request: CompileRequest = {
    uri: document.uri,
    version: document.version,
    text: document.text,
  };
  compiling = true;
  dirty = false;
  void compile(request).finally(() => {
    compiling = false;
    if (dirty) {
      dirty = false;
      pump();
    }
  });
}

function schedule(): void {
  if (debounceTimer !== null) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    pump();
  }, DEBOUNCE_MS);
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
  // Opening a document is not a keystroke: start its first compile at once.
  pump();
}

function changeDocument(params: unknown): void {
  if (!applyDocumentChange(document, params)) return;
  schedule();
}

function closeDocument(): void {
  document = null;
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

/* -------------------------------- protocol ------------------------------ */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          textDocumentSync: { openClose: true, change: 1 },
        },
        serverInfo: { name: 'Kotlin (worker)', version: '0.1.0' },
      }),
      // No in-browser Analysis API: these are not implemented, so they are not
      // advertised and answer null.
      completion: () => null,
      hover: () => null,
      definition: () => null,
    }),
  onNotification: (method, params) => {
    if (method === 'exit') compilerInstance?.dispose();
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    });
  },
});
