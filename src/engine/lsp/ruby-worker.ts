/**
 * The Ruby language server, running in a Web Worker: Sorbet's wasm build with
 * no unkernel guest.
 *
 * The worker speaks the same JSON-RPC messages and Content-Length framing as
 * the in-guest servers, so the page reuses JsonRpcTransport and LspClient
 * unchanged. Sorbet's wasm LSP entry point is a plain C callback ABI
 * (`lsp(respond, message)`), so this worker is the bridge: it loads the pinned
 * artifact, prepends the `# typed: true` sigil Sorbet needs for semantic
 * answers, maps positions both ways around that extra line, and forwards
 * Sorbet's pushed diagnostics and server-initiated requests.
 *
 * The in-guest Solargraph server stays as the fallback in `start.ts`, so a
 * browser where the worker cannot start still gets a Ruby language server.
 */
import type { JsonRpcMessage, RequestMessage, ResponseMessage } from './protocol';
import {
  mapCompletionEdits,
  mapDiagnostics,
  mapHover,
  shiftLocations,
  shiftPositions,
  withSigil,
} from './ruby/positions';
import { startSorbet, type SorbetServer } from './ruby/sorbet';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  readEditableRange,
  workerTransport,
} from './worker-server';

/** A keystroke should not pay for a full typecheck; the last one wins. */
const CHANGE_DELAY_MS = 150;

/** The open document as the editor sees it, plus state of Sorbet's copy. */
interface RubyDocument {
  uri: string;
  text: string;
  version: number;
  editable?: { from: number; to: number };
  /** Sorbet's copy carries the injected sigil line. */
  sigil: boolean;
}

let document: RubyDocument | null = null;
let serverPromise: Promise<SorbetServer> | null = null;
let changeTimer: ReturnType<typeof setTimeout> | null = null;
let nextRequestId = 1;

const transport = workerTransport('ruby-worker');

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** The Sorbet instance, loaded once per worker and shared by pooled clients. */
function server(): Promise<SorbetServer> {
  serverPromise ??= startSorbet((line) => console.warn(`[ruby-worker] ${line}`)).catch(
    (error: unknown) => {
      serverPromise = null;
      throw error;
    },
  );
  return serverPromise;
}

/* -------------------------------- ordering -------------------------------- */

let tail: Promise<unknown> = Promise.resolve();

/**
 * Runs tasks in arrival order. Sorbet is synchronous but the wasm module loads
 * asynchronously, so a request that followed a didOpen must still reach Sorbet
 * after it.
 */
function enqueue<T>(task: () => Promise<T> | T): Promise<T> {
  const next = tail.then(task, task);
  tail = next.catch(() => undefined);
  return next;
}

/** Delivers one message to Sorbet and returns everything it emitted. */
async function exchange(message: JsonRpcMessage): Promise<JsonRpcMessage[]> {
  return (await server()).send(message);
}

/** Queues one message for Sorbet and dispatches whatever it emits. */
function deliver(message: JsonRpcMessage): Promise<void> {
  return enqueue(async () => {
    for (const output of await exchange(message)) dispatch(output);
  });
}

/* -------------------------------- outgoing -------------------------------- */

/**
 * Routes a message Sorbet emitted on its own: notifications go to the page,
 * server-initiated requests are answered through the page's client (which is
 * where workspace/configuration and friends are implemented).
 */
function dispatch(message: JsonRpcMessage): void {
  if (!('method' in message)) return;
  if ('id' in message) {
    forwardServerRequest(message);
    return;
  }
  if (message.method === 'textDocument/publishDiagnostics') {
    if (!document) return;
    const mapped = mapDiagnostics(message.params, document);
    if (mapped) transport.notify(message.method, mapped);
    return;
  }
  transport.notify(message.method, message.params);
}

/** Sends a Sorbet-initiated request to the page and feeds the answer back. */
function forwardServerRequest(request: RequestMessage): void {
  void transport
    .request(request.method, request.params)
    .then((result) => deliver({ jsonrpc: '2.0', id: request.id, result }))
    .catch((error: unknown) =>
      deliver({
        jsonrpc: '2.0',
        id: request.id,
        error: { code: -32603, message: errorMessage(error) },
      }),
    );
}

/** Moves a result's positions back out of Sorbet's sigil-shifted text. */
function mapResult(method: string, result: unknown): unknown {
  if (!document?.sigil) return result;
  switch (method) {
    case 'textDocument/hover':
      return mapHover(result, -1);
    case 'textDocument/completion':
      return mapCompletionEdits(result, -1);
    case 'textDocument/definition':
      return shiftLocations(result, -1, document.uri);
    default:
      return result;
  }
}

/* ------------------------------ request path ------------------------------ */

/** Forwards one request to Sorbet and returns its result, mapped back. */
function sendRequest(method: string, params: unknown): Promise<unknown> {
  // A request must see the latest text, not the one before the debounce.
  flushChange();
  return enqueue(async () => {
    const id = nextRequestId;
    nextRequestId += 1;
    const shifted = document?.sigil ? shiftPositions(params, 1) : params;
    let result: unknown = null;
    for (const output of await exchange({ jsonrpc: '2.0', id, method, params: shifted })) {
      if ('method' in output) {
        dispatch(output);
        continue;
      }
      const response = output as ResponseMessage;
      if (response.id !== id) continue;
      if (response.error) throw new Error(response.error.message);
      result = response.result ?? null;
    }
    return mapResult(method, result);
  });
}

/**
 * Keeps only the capabilities the Ruby LSP spec proves, and names the server.
 * Sorbet advertises more (rename, code actions, references, symbols) than this
 * bridge is tested for, and advertising an untested feature makes the editor
 * offer it.
 */
function initializeResult(result: unknown): unknown {
  const capabilities =
    (result as { capabilities?: Record<string, unknown> } | null)?.capabilities ?? {};
  return {
    capabilities: {
      textDocumentSync: capabilities.textDocumentSync,
      hoverProvider: capabilities.hoverProvider,
      completionProvider: capabilities.completionProvider,
      definitionProvider: capabilities.definitionProvider,
    },
    serverInfo: { name: 'Sorbet (Ruby, worker)', version: '0.1.0' },
  };
}

function initialize(params: unknown): Promise<unknown> {
  // A pooled worker outlives one client, and Sorbet's LSP state machine takes
  // a single initialize: a new session gets a fresh wasm instance.
  serverPromise = null;
  return sendRequest('initialize', params).then(initializeResult);
}

/* ----------------------------- document path ----------------------------- */

/**
 * Sends the current document to Sorbet. The sigil state is recorded before the
 * exchange so the diagnostics emitted during it are mapped with the same text
 * Sorbet analyzed.
 */
function sendDocument(method: 'textDocument/didOpen' | 'textDocument/didChange'): Promise<void> {
  return enqueue(async () => {
    if (!document) return;
    const { text, injected } = withSigil(document.text);
    document.sigil = injected;
    const message: JsonRpcMessage =
      method === 'textDocument/didOpen'
        ? {
            jsonrpc: '2.0',
            method,
            params: {
              textDocument: {
                uri: document.uri,
                languageId: 'ruby',
                version: document.version,
                text,
              },
            },
          }
        : {
            jsonrpc: '2.0',
            method,
            params: {
              textDocument: { uri: document.uri, version: document.version },
              contentChanges: [{ text }],
            },
          };
    for (const output of await exchange(message)) dispatch(output);
  });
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
    editable: readEditableRange(params),
    sigil: false,
  };
  void sendDocument('textDocument/didOpen');
}

function changeDocument(params: unknown): void {
  if (applyDocumentChange(document, params)) scheduleChange();
}

function scheduleChange(): void {
  if (changeTimer !== null) clearTimeout(changeTimer);
  changeTimer = setTimeout(() => {
    changeTimer = null;
    void sendDocument('textDocument/didChange');
  }, CHANGE_DELAY_MS);
}

function cancelChange(): void {
  if (changeTimer === null) return;
  clearTimeout(changeTimer);
  changeTimer = null;
}

/** Sends a coalesced change now, before a request needs the new text. */
function flushChange(): void {
  if (changeTimer === null) return;
  clearTimeout(changeTimer);
  changeTimer = null;
  void sendDocument('textDocument/didChange');
}

function closeDocument(): void {
  cancelChange();
  const current = document;
  if (!current) return;
  void enqueue(async () => {
    const outputs = await exchange({
      jsonrpc: '2.0',
      method: 'textDocument/didClose',
      params: { textDocument: { uri: current.uri } },
    });
    for (const output of outputs) dispatch(output);
    if (document === current) document = null;
  });
}

/* -------------------------------- protocol -------------------------------- */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => initialize(params),
      completion: (request) => sendRequest('textDocument/completion', request),
      hover: (request) => sendRequest('textDocument/hover', request),
      definition: (request) => sendRequest('textDocument/definition', request),
    }),
  onNotification: (method, params) => {
    if (method === 'initialized') {
      void deliver({ jsonrpc: '2.0', method, params });
      return;
    }
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    });
  },
});
