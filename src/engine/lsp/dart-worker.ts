/**
 * The Dart language server, running in a Web Worker with no unkernel guest:
 * the Dart SDK's analysis server is already compiled into the dart-wasm
 * `worker.wasm` that the fast Dart runner ships, so the same assets answer
 * diagnostics, hover, completion and definition at native browser speed.
 *
 * The worker speaks the same JSON-RPC framing as every other LSP server, so
 * the page reuses JsonRpcTransport and LspClient unchanged. The analysis
 * server works on a sandbox workspace (`file:///workspace/pad_N/`), while the
 * editor's document is `file:///work/solution.dart`; this bridge translates
 * URIs both ways and mirrors the buffer into the sandbox, because analysis
 * outside the server's workspace root publishes no diagnostics.
 *
 * Only what is proved is advertised: full-text document sync, published
 * diagnostics, completion (with resolve), hover and definition.
 */
import { wasmAsset } from '../fast/assets';
import type {
  InitializeResult,
  JsonRpcMessage,
  PublishDiagnosticsParams,
} from './protocol';
import { createDartAnalysisServer, type DartAnalysisServer } from './dart/analysis-server';
import {
  applyDocumentChange,
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';

/** The dart-wasm directory that contains worker.js, worker.wasm and sdk.tar. */
const ASSET_BASE = `${wasmAsset('dart', 'dist', 'dart')}/`;

/** What the reported capabilities are: only the features this bridge serves. */
const CAPABILITIES: InitializeResult = {
  capabilities: {
    positionEncoding: 'utf-16',
    textDocumentSync: { openClose: true, change: 1 },
    completionProvider: { resolveProvider: true, triggerCharacters: ['.'] },
    hoverProvider: true,
    definitionProvider: true,
  },
  serverInfo: { name: 'Dart (worker)', version: '0.1.0' },
};

interface OpenDocument {
  /** The editor's URI, e.g. file:///work/solution.dart. */
  uri: string;
  /** The analysis server's URI inside its sandbox workspace. */
  analysisUri: string;
  text: string;
  version: number;
}

const transport = workerTransport('dart-worker');

let analysisPromise: Promise<DartAnalysisServer> | null = null;
let analysis: DartAnalysisServer | null = null;
let initialized: InitializeResult | null = null;
/** The analysis server lives across pooled clients; its handshake is sent once. */
let handshakeForwarded = false;
let document: OpenDocument | null = null;
/** The editor's workspace root; document URIs are relative to it. */
let editorRoot = 'file:///work';
/** Document writes and notifications must reach the server in order. */
let queue: Promise<void> = Promise.resolve();

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function log(message: string): void {
  transport.notify('window/logMessage', { type: 4, message });
}

/** Boots the analysis server once; a failed boot is retried by the next call. */
function boot(): Promise<DartAnalysisServer> {
  if (!analysisPromise) {
    const started = performance.now();
    analysisPromise = createDartAnalysisServer({
      assetBaseUrl: ASSET_BASE,
      onMessage: handleAnalysisMessage,
      onLog: log,
    }).then((server) => {
      analysis = server;
      log(`Dart analysis server ready in ${Math.round(performance.now() - started)}ms`);
      return server;
    });
    analysisPromise.catch((error: unknown) => {
      analysisPromise = null;
      log(`The Dart analysis server failed to start: ${errorMessage(error)}`);
    });
  }
  return analysisPromise;
}

/** Serializes sandbox writes and didOpen/didChange/didClose notifications. */
function enqueue(operation: () => Promise<void>): void {
  queue = queue.then(operation).catch((error: unknown) => {
    log(`Dart document sync failed: ${errorMessage(error)}`);
  });
}

function withSlash(uri: string): string {
  return uri.endsWith('/') ? uri : `${uri}/`;
}

/** The editor's URI as a URI inside the analysis server's sandbox workspace. */
function toAnalysisUri(uri: string): string {
  if (!analysis) return uri;
  const folder = withSlash(analysis.workspaceFolder);
  if (uri.startsWith(folder)) return uri;
  const root = withSlash(editorRoot);
  const relative = uri.startsWith(root)
    ? uri.slice(root.length)
    : uri.slice(uri.lastIndexOf('/') + 1);
  return new URL(relative, folder).href;
}

/** A sandbox URI back as the editor's URI; SDK URIs pass through unchanged. */
function toEditorUri(uri: string): string {
  if (!analysis) return uri;
  const folder = withSlash(analysis.workspaceFolder);
  if (!uri.startsWith(folder)) return uri;
  return new URL(uri.slice(folder.length), withSlash(editorRoot)).href;
}

/** Rewrites the document URI of a request's params, keeping everything else. */
function mapDocumentParams(params: unknown, map: (uri: string) => string): unknown {
  const record = params as { textDocument?: { uri?: unknown } } | undefined;
  const uri = record?.textDocument?.uri;
  if (typeof uri !== 'string') return params;
  return {
    ...(params as Record<string, unknown>),
    textDocument: { ...record?.textDocument, uri: map(uri) },
  };
}

/** Rewrites the URIs of definition locations back to the editor's. */
function mapLocations(result: unknown): unknown {
  if (!result || typeof result !== 'object') return result;
  const entries = Array.isArray(result) ? result : [result];
  return entries.map((entry) => {
    if (!entry || typeof entry !== 'object') return entry;
    const record = entry as Record<string, unknown>;
    if (typeof record.targetUri === 'string') {
      return { ...record, targetUri: toEditorUri(record.targetUri) };
    }
    if (typeof record.uri === 'string') return { ...record, uri: toEditorUri(record.uri) };
    return entry;
  });
}

/* ------------------------------- documents ------------------------------- */

function openDocument(params: unknown): void {
  const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
    ?.textDocument;
  if (!textDocument || typeof textDocument.uri !== 'string') return;
  const uri = textDocument.uri;
  const text = typeof textDocument.text === 'string' ? textDocument.text : '';
  const version = typeof textDocument.version === 'number' ? textDocument.version : 1;
  const analysisUri = toAnalysisUri(uri);
  document = { uri, analysisUri, text, version };
  enqueue(async () => {
    const server = analysis;
    if (!server) return;
    await server.writeFile(analysisUri, text);
    server.notify('textDocument/didOpen', {
      textDocument: { ...textDocument, uri: analysisUri, text, version },
    });
  });
}

function changeDocument(params: unknown): void {
  const target = document;
  if (!target || !applyDocumentChange(target, params)) return;
  const { analysisUri, text, version } = target;
  enqueue(async () => {
    const server = analysis;
    if (!server) return;
    await server.writeFile(analysisUri, text);
    server.notify('textDocument/didChange', {
      textDocument: { uri: analysisUri, version },
      contentChanges: [{ text }],
    });
  });
}

function closeDocument(): void {
  const closed = document;
  document = null;
  if (!closed) return;
  enqueue(async () => {
    analysis?.notify('textDocument/didClose', { textDocument: { uri: closed.analysisUri } });
  });
}

/* ------------------------------- features -------------------------------- */

async function requestAnalysis<T>(method: string, params: unknown): Promise<T> {
  const server = await boot();
  // The request must see the document text the editor already sent.
  await queue;
  return server.request<T>(method, mapDocumentParams(params, toAnalysisUri));
}

async function definition(params: unknown): Promise<unknown> {
  return mapLocations(await requestAnalysis<unknown>('textDocument/definition', params));
}

/* ------------------------------ server -> client ------------------------- */

function handleAnalysisMessage(message: JsonRpcMessage): void {
  if (!('method' in message)) return;
  if (message.method === 'textDocument/publishDiagnostics') {
    const params = message.params as PublishDiagnosticsParams;
    if (!params?.uri) return;
    transport.notify('textDocument/publishDiagnostics', {
      ...params,
      uri: toEditorUri(params.uri),
    });
    return;
  }
  if (message.method === 'window/logMessage' || message.method === 'window/showMessage') {
    transport.notify(message.method, message.params);
  }
}

/* -------------------------------- protocol ------------------------------- */

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => initialize(params),
      completion: (request) => requestAnalysis('textDocument/completion', request),
      resolve: (request) => requestAnalysis('completionItem/resolve', request),
      hover: (request) => requestAnalysis('textDocument/hover', request),
      definition,
    }),
  onNotification: (method, params) => {
    if (method === 'initialized') {
      // A pooled worker outlives the client that initialized it; the server
      // rejects the handshake a second time.
      if (handshakeForwarded) return;
      handshakeForwarded = true;
      analysis?.notify(method, params);
      return;
    }
    handleDocumentNotification(method, params, {
      open: openDocument,
      change: changeDocument,
      close: closeDocument,
    });
  },
});

/**
 * Forwards the editor's initialize to the analysis server (once per booted
 * server) and answers with the capabilities this bridge implements.
 */
async function initialize(params: unknown): Promise<InitializeResult> {
  const server = await boot();
  const request = params as { rootUri?: unknown } | undefined;
  if (typeof request?.rootUri === 'string') editorRoot = request.rootUri;
  if (!initialized) {
    const folder = withSlash(server.workspaceFolder);
    // The analysis server only analyzes documents under its own workspace
    // root, so the editor's root is presented as the sandbox workspace.
    await server.request('initialize', {
      ...(params as Record<string, unknown>),
      rootUri: folder,
      rootPath: null,
      workspaceFolders: [{ uri: folder, name: 'work' }],
    });
    initialized = CAPABILITIES;
  }
  return initialized;
}
