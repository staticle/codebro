/**
 * The Racket language server, running in a Web Worker: codebro's own analysis
 * loop (`racket-lsp.rkt`) on the Racket CS wasm runtime the runner and the
 * debugger already ship.
 *
 * The runtime hosts a long-lived Racket process. This worker speaks the
 * editor's JSON-RPC framing on one side and a line protocol to that process on
 * the other: requests are serialized (the Racket loop serves one at a time),
 * and document text travels in acknowledged chunks because a buffer can be
 * larger than the runtime's 64 KiB stdin ring. Diagnostics are pushed;
 * completion, hover and definition are answered by the same analysis.
 *
 * The shipped bundle has no racket-langserver nor DrRacket's Check Syntax, so
 * the capabilities are deliberately modest and honest: read and macro
 * expansion errors, a conservative unbound-identifier pass, namespace and
 * document completions, and document definitions for hover and definition.
 */
import { spawnRacket, type RacketRuntime } from '../dap/backends/racket/runtime';
import {
  DiagnosticSeverity,
  type Diagnostic,
  type PublishDiagnosticsParams,
} from './protocol';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';
import RACKET_LSP_SOURCE from './racket-lsp.rkt?raw';

/** A keystroke should not pay for an analysis; the last one wins. */
const CHANGE_DELAY_MS = 400;
/**
 * Text chunk size. The runtime's stdin ring is 64 KiB and JSON escaping
 * inflates, so a chunk stays far below it.
 */
const TEXT_CHUNK_CHARS = 8_000;
/** One analysis at a time; a hung one is torn down instead of wedging the worker. */
const REQUEST_TIMEOUT_MS = 60_000;
/** Caps for what is published; the Racket side bounds its own lists too. */
const MAX_COMPLETIONS = 250;
const MAX_DIAGNOSTICS = 200;

/** The marker racket-lsp.rkt prefixes its responses with (not the runtime's). */
const RESULT_MARKER = '\u0001CODEBRO-LSP ';

interface OpenDocument {
  uri: string;
  text: string;
  version: number;
}

interface PendingRequest {
  resolve(value: unknown): void;
  reject(error: Error): void;
  timer: ReturnType<typeof setTimeout>;
}

/** One line the Racket loop wrote: an acknowledgement or a request result. */
interface RacketResponse {
  ack?: number;
  id?: number | null;
  result?: unknown;
  error?: string;
}

const transport = workerTransport('racket-worker');
const pending = new Map<number, PendingRequest>();
/** Chunk acknowledgements, by chunk index; one request is in flight at a time. */
const acks = new Map<number, (error?: Error) => void>();
let document: OpenDocument | null = null;
let runtimePromise: Promise<RacketRuntime> | null = null;
let changeTimer: ReturnType<typeof setTimeout> | null = null;
let nextRequestId = 1;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function log(line: string): void {
  console.warn(`[racket-worker] ${line}`);
}

/* -------------------------------- runtime -------------------------------- */

/** Rejects every in-flight request and chunk write after the runtime is gone. */
function failAll(error: Error): void {
  for (const request of pending.values()) {
    clearTimeout(request.timer);
    request.reject(error);
  }
  pending.clear();
  for (const settle of acks.values()) settle(error);
  acks.clear();
}

/** Boots the Racket runtime once; pooled clients share the warm process. */
function runtime(): Promise<RacketRuntime> {
  if (!runtimePromise) {
    const attempt = spawnRacket({
      argv: ['-u', '/work/racket-lsp.rkt'],
      files: { '/work/racket-lsp.rkt': RACKET_LSP_SOURCE },
      onOutput: handleOutput,
      // The analysis only reads and expands: it never runs user code, so no
      // hit point can fire.
      onHit: () => undefined,
      onExit: (error) => {
        if (runtimePromise !== attempt) return;
        runtimePromise = null;
        failAll(error ?? new Error('The Racket runtime exited.'));
      },
    });
    runtimePromise = attempt;
    attempt.catch(() => {
      if (runtimePromise === attempt) runtimePromise = null;
    });
  }
  return runtimePromise;
}

/* -------------------------------- outgoing -------------------------------- */

function dispatchResponse(response: RacketResponse): void {
  if (typeof response.ack === 'number') {
    const settle = acks.get(response.ack);
    acks.delete(response.ack);
    settle?.();
    return;
  }
  if (typeof response.id !== 'number') {
    if (response.error) log(`Racket analysis error: ${response.error}`);
    return;
  }
  const request = pending.get(response.id);
  if (!request) return;
  pending.delete(response.id);
  clearTimeout(request.timer);
  if (response.error) request.reject(new Error(response.error));
  else request.resolve(response.result ?? null);
}

/** Splits the Racket loop's output into log lines and marker responses. */
function handleOutput(text: string): void {
  for (const line of text.split('\n')) {
    if (!line) continue;
    if (!line.startsWith(RESULT_MARKER)) {
      log(line);
      continue;
    }
    const payload = line.slice(RESULT_MARKER.length);
    try {
      dispatchResponse(JSON.parse(payload) as RacketResponse);
    } catch {
      log(`unreadable Racket response: ${payload.slice(0, 200)}`);
    }
  }
}

/**
 * Writes the document text in chunks; the Racket loop acknowledges each one,
 * so the next chunk is only written after the previous was consumed.
 */
async function writeText(instance: RacketRuntime, text: string): Promise<void> {
  for (let start = 0, index = 0; start < text.length; index += 1) {
    let end = Math.min(start + TEXT_CHUNK_CHARS, text.length);
    // Never split a surrogate pair: JSON would carry a lone half.
    if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1])) end -= 1;
    const data = text.slice(start, end);
    start = end;
    await new Promise<void>((resolve, reject) => {
      acks.set(index, (error) => (error ? reject(error) : resolve()));
      instance.write(`${JSON.stringify({ text: index, data })}\n`);
    });
  }
}

/** Requests run in arrival order: one Racket request at a time. */
let tail: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = tail.then(task, task);
  tail = next.catch(() => undefined);
  return next;
}

/** Sends one request with its text and resolves with the Racket answer. */
function request(method: string, params: Record<string, unknown>, text: string): Promise<unknown> {
  return enqueue(async () => {
    const instance = await runtime();
    await writeText(instance, text);
    const id = nextRequestId;
    nextRequestId += 1;
    return await new Promise<unknown>((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        const reason = new Error(
          `Racket '${method}' timed out after ${REQUEST_TIMEOUT_MS / 1000}s`,
        );
        // The loop is still busy with this request; a later write would race
        // its stdin ring. Drop this runtime; the next request boots a fresh one.
        instance.dispose();
        if (runtimePromise !== null) runtimePromise = null;
        failAll(reason);
        reject(reason);
      }, REQUEST_TIMEOUT_MS);
      pending.set(id, { resolve, reject, timer });
      instance.write(`${JSON.stringify({ id, method, params })}\n`);
    });
  });
}

/* ------------------------------- documents ------------------------------- */

function publish(uri: string, version: number | undefined, diagnostics: Diagnostic[]): void {
  const params: PublishDiagnosticsParams = {
    uri,
    ...(version !== undefined ? { version } : {}),
    diagnostics: diagnostics.slice(0, MAX_DIAGNOSTICS),
  };
  transport.notify('textDocument/publishDiagnostics', params);
}

/** Keeps only well-formed diagnostics (the Racket side sends LSP shapes). */
function readDiagnostics(value: unknown): Diagnostic[] {
  if (!Array.isArray(value)) return [];
  const diagnostics: Diagnostic[] = [];
  for (const item of value) {
    const raw = item as
      | {
          range?: {
            start?: { line?: unknown; character?: unknown };
            end?: { line?: unknown; character?: unknown };
          };
          message?: unknown;
        }
      | undefined;
    const start = raw?.range?.start;
    const end = raw?.range?.end;
    if (
      typeof start?.line !== 'number' ||
      typeof start.character !== 'number' ||
      typeof end?.line !== 'number' ||
      typeof end.character !== 'number' ||
      typeof raw?.message !== 'string'
    ) {
      continue;
    }
    diagnostics.push({
      range: {
        start: { line: start.line, character: start.character },
        end: { line: end.line, character: end.character },
      },
      severity: DiagnosticSeverity.Error,
      source: 'racket',
      message: raw.message,
    });
  }
  return diagnostics;
}

/** A failure the editor should see, anchored at the top of the buffer. */
function failureDiagnostic(message: string): Diagnostic {
  return {
    range: { start: { line: 0, character: 0 }, end: { line: 0, character: 1 } },
    severity: DiagnosticSeverity.Error,
    source: 'racket',
    message,
  };
}

async function analyze(target: OpenDocument): Promise<void> {
  const { uri, version } = target;
  try {
    const result = (await request('analyze', { uri, version }, target.text)) as
      | { diagnostics?: unknown }
      | null;
    // A newer buffer owns the editor: drop the late publish. The guard is
    // identity, not values: a pooled worker reopens the same uri at version 1,
    // so a value check would let the previous session's analysis through.
    if (document !== target || document.version !== version) return;
    publish(uri, version, readDiagnostics(result?.diagnostics));
  } catch (error) {
    log(`the Racket analysis failed: ${errorMessage(error)}`);
    if (document !== target || document.version !== version) return;
    publish(uri, version, [failureDiagnostic(`The Racket analysis failed: ${errorMessage(error)}`)]);
  }
}

function scheduleAnalysis(delayMs = CHANGE_DELAY_MS): void {
  if (changeTimer !== null) clearTimeout(changeTimer);
  changeTimer = setTimeout(() => {
    changeTimer = null;
    if (document) void analyze(document);
  }, delayMs);
}

function cancelChange(): void {
  if (changeTimer === null) return;
  clearTimeout(changeTimer);
  changeTimer = null;
}

function openDocument(params: unknown): void {
  const textDocument = (
    params as { textDocument?: { uri?: unknown; text?: unknown; version?: unknown } } | undefined
  )?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  cancelChange();
  document = {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
  // A newly opened buffer has never been analyzed: run it now.
  scheduleAnalysis(0);
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) scheduleAnalysis();
}

function closeDocument(): void {
  cancelChange();
  const uri = document?.uri;
  document = null;
  // LSP: a closed document's diagnostics are cleared by an empty publish.
  if (uri) publish(uri, undefined, []);
}

/* -------------------------------- protocol -------------------------------- */

/** The line and character of a textDocument request, when a document is open. */
function positionOf(params: unknown): { line: number; character: number } | null {
  const position = (
    params as { position?: { line?: unknown; character?: unknown } } | undefined
  )?.position;
  if (
    !document ||
    typeof position?.line !== 'number' ||
    typeof position.character !== 'number'
  ) {
    return null;
  }
  return { line: position.line, character: position.character };
}

function initialize(): unknown {
  // Boot in the background: the handshake answers immediately and the first
  // analysis waits for the runtime.
  void runtime().catch((error: unknown) =>
    log(`the Racket runtime failed to start: ${errorMessage(error)}`),
  );
  return {
    capabilities: {
      positionEncoding: 'utf-16',
      // Full document sync; diagnostics are pushed.
      textDocumentSync: { openClose: true, change: 1 },
      completionProvider: { triggerCharacters: ['('] },
      hoverProvider: true,
      definitionProvider: true,
    },
    serverInfo: { name: 'Racket (worker)', version: '0.1.0' },
  };
}

function completion(params: unknown): Promise<unknown[]> {
  const position = positionOf(params);
  if (!document || !position) return Promise.resolve([]);
  return request('completion', { uri: document.uri, ...position }, document.text).then(
    (result) => (Array.isArray(result) ? result.slice(0, MAX_COMPLETIONS) : []),
  );
}

function hover(params: unknown): Promise<unknown> {
  const position = positionOf(params);
  if (!document || !position) return Promise.resolve(null);
  return request('hover', { uri: document.uri, ...position }, document.text);
}

function definition(params: unknown): Promise<unknown[]> {
  const position = positionOf(params);
  if (!document || !position) return Promise.resolve([]);
  return request('definition', { uri: document.uri, ...position }, document.text).then(
    (result) => (Array.isArray(result) ? result : []),
  );
}

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize,
      completion,
      hover,
      definition,
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    }),
});
