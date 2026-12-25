/**
 * The plumbing shared by the worker-hosted language servers.
 *
 * Every worker speaks LSP over postMessage with the same JSON-RPC framing and
 * the same document lifecycle, so the transport, its message listener and the
 * notification dispatch live here instead of being copied into each server.
 */
import { JsonRpcTransport, type ByteChannel } from './transport';
import { symbolCompletionHandler, type SymbolSpec } from './symbol-completion';

/** The worker's globals, without pulling the WebWorker lib into the page. */
interface WorkerScope {
  postMessage(message: unknown, transfer: Transferable[]): void;
  close(): void;
  onmessage: ((event: MessageEvent<Uint8Array>) => void) | null;
}

const scope = self as unknown as WorkerScope;

/** A transport over this worker's postMessage channel, with its listener. */
export function workerTransport(name: string): JsonRpcTransport {
  const transport = new JsonRpcTransport(
    {
      write: async (data) => scope.postMessage(data, [data.buffer]),
      close: async () => scope.close(),
    } satisfies ByteChannel,
    { onLog: (line) => console.warn(`[${name}] ${line}`) },
  );
  scope.onmessage = (event) => {
    if (event.data instanceof Uint8Array) transport.push(event.data);
  };
  return transport;
}

interface DocumentChange {
  text?: string;
  version?: number;
  editable?: { from: number; to: number };
}

/**
 * The learner's writable span, sent beside the document. It does not restrict
 * analysis: servers still see and answer for the whole editor, generated code
 * included. It only lets an analyzer attribute a construct (e.g. a star import)
 * to the user's text or to the generated driver.
 */
export function readEditableRange(params: unknown): { from: number; to: number } | undefined {
  const editable = (params as { codebroEditable?: { from?: unknown; to?: unknown } } | undefined)
    ?.codebroEditable;
  return typeof editable?.from === 'number' && typeof editable?.to === 'number'
    ? { from: editable.from, to: editable.to }
    : undefined;
}

/** Reads the full-document change the editor sends. */
function readDocumentChange(params: unknown): DocumentChange {
  const change = params as
    | { textDocument?: { version?: number }; contentChanges?: { text?: string }[] }
    | undefined;
  const text = change?.contentChanges?.[0]?.text;
  const version = change?.textDocument?.version;
  return {
    text: typeof text === 'string' ? text : undefined,
    version: typeof version === 'number' ? version : undefined,
    editable: readEditableRange(params),
  };
}

/** The fields a full-document change updates. */
export interface SyncedDocument {
  text: string;
  version: number;
  editable?: { from: number; to: number };
}

/** Applies a full-document change; false when no document is open. */
export function applyDocumentChange(
  document: SyncedDocument | null,
  params: unknown,
): boolean {
  if (!document) return false;
  const change = readDocumentChange(params);
  if (change.text !== undefined) document.text = change.text;
  if (change.version !== undefined) document.version = change.version;
  if (change.editable) document.editable = change.editable;
  return true;
}

/** The text of an open notification's document, or null when absent. */
export function readOpenDocument(
  params: unknown,
): { uri: string; text: string; version: number } | null {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return null;
  return {
    uri: textDocument.uri,
    text: typeof textDocument.text === 'string' ? textDocument.text : '',
    version: typeof textDocument.version === 'number' ? textDocument.version : 1,
  };
}

/** A log line the editor's LSP panel shows. */
export function logMessage(transport: JsonRpcTransport, type: number, message: string): void {
  transport.notify('window/logMessage', { type, message });
}

/** LSP: a closed document's diagnostics are cleared by an empty publish. */
export function publishEmptyDiagnostics(
  transport: JsonRpcTransport,
  uri: string,
): void {
  transport.notify('textDocument/publishDiagnostics', { uri, diagnostics: [] });
}

export interface DocumentHandlers {
  open(params: unknown): void;
  change(params: unknown): void;
  close(): void;
}

/** Handles the document lifecycle notifications every worker server accepts. */
export function handleDocumentNotification(
  method: string,
  params: unknown,
  handlers: DocumentHandlers,
): void {
  switch (method) {
    case 'textDocument/didOpen':
      handlers.open(params);
      return;
    case 'textDocument/didChange':
      handlers.change(params);
      return;
    case 'textDocument/didClose':
      handlers.close();
      return;
    case 'exit':
      scope.close();
      return;
    default:
      return;
  }
}

export interface RequestHandlers {
  initialize(): unknown;
  completion(params: unknown): unknown;
  resolve?(params: unknown): unknown;
  hover(params: unknown): unknown;
  definition(params: unknown): unknown;
}

/** Dispatches the LSP requests every worker server answers. */
export function handleWorkerRequest(
  method: string,
  params: unknown,
  handlers: RequestHandlers,
): unknown {
  switch (method) {
    case 'initialize':
      return handlers.initialize();
    case 'textDocument/completion':
      return handlers.completion(params);
    case 'completionItem/resolve':
      return handlers.resolve?.(params) ?? null;
    case 'textDocument/hover':
      return handlers.hover(params);
    case 'textDocument/definition':
      return handlers.definition(params);
    case 'shutdown':
      return null;
    default:
      return null;
  }
}

/**
 * The request handler for the symbol-completion workers: the initialize
 * handshake, buffer-symbol completion, and honest empty hover/definition.
 * Their toolchains export no Analysis API, so completion never waits for the
 * compiler and the other two features are not advertised.
 */
export function symbolWorkerRequest(
  serverName: string,
  getDocument: () => { text: string } | null,
  spec: SymbolSpec,
): (method: string, params: unknown) => unknown {
  return (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => ({
        capabilities: {
          positionEncoding: 'utf-16',
          // Full document sync; diagnostics are pushed, completion is served.
          textDocumentSync: { openClose: true, change: 1 },
          completionProvider: {},
        },
        serverInfo: { name: serverName, version: '0.1.0' },
      }),
      completion: symbolCompletionHandler(getDocument, spec),
      hover: () => null,
      definition: () => [],
    });
}

/** The document-notification handler for a worker's three lifecycle functions. */
export function documentNotifications(handlers: DocumentHandlers): (
  method: string,
  params: unknown,
) => void {
  return (method, params) => handleDocumentNotification(method, params, handlers);
}
