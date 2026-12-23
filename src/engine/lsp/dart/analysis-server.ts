/**
 * The Dart analysis server, booted from the dart-wasm assets the fast Dart
 * runner already ships (@live-codes/dart-wasm `worker.wasm` + `sdk.tar`).
 *
 * `worker.js` boots a dart2wasm worker that runs the Dart SDK's LSP analysis
 * server against an in-memory workspace. The worker talks JSON-RPC over a
 * MessagePort; this module owns that port, creates the workspace and sandbox,
 * starts the language server and relays LSP messages between it and the
 * editor-facing bridge in `dart-worker.ts`.
 *
 * Nothing here touches a host filesystem: documents are written into the
 * sandbox workspace (`file:///workspace/pad_N/`) with
 * `workspace/writeFileFromText`, and the SDK comes from `sdk.tar`.
 */
import type { JsonRpcMessage } from '../protocol';
import { installGzipFetch } from './gzip-fetch';

/** The `worker.js` module the dart-wasm assets expose. */
interface DartWasmWorkerModule {
  Worker: {
    create(options: Record<string, unknown>): Promise<DartWasmWorkerSession>;
  };
}

/** A booted wasm worker; `session` hands it one end of the RPC channel. */
interface DartWasmWorkerSession {
  session(port: MessagePort): void;
}

/** The envelope the dart-wasm worker speaks over a MessagePort. */
interface DartPortMessage {
  payload: string;
  port?: MessagePort;
  bytes?: Uint8Array;
}

/** A JSON-RPC message as the wasm worker shapes it (LSP or its own RPC). */
interface RpcMessage {
  jsonrpc?: string;
  id?: number;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: { code?: number; message?: string };
}

interface Pending {
  resolve(value: unknown): void;
  reject(error: Error): void;
}

/**
 * JSON-RPC over a MessagePort, the protocol `worker.js` and the analysis
 * server speak: a `{ payload }` envelope with MessagePorts (and byte arrays)
 * carried outside the JSON and transferred.
 */
class DartWorkerRpc {
  private readonly port: MessagePort;
  private nextId = 1;
  private readonly pending = new Map<number, Pending>();
  private readonly requests = new Map<string, (params: unknown) => unknown>();
  private readonly notifications = new Map<string, (params: unknown) => void>();

  constructor(port: MessagePort) {
    this.port = port;
    port.onmessage = (event: MessageEvent<DartPortMessage>) => this.receive(event.data);
    port.start();
  }

  /** Sends a request and resolves with its result. */
  request<T>(method: string, params?: unknown): Promise<T> {
    const id = this.nextId;
    this.nextId += 1;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, { resolve: resolve as (value: unknown) => void, reject });
      this.send({ jsonrpc: '2.0', id, method, params });
    });
  }

  notify(method: string, params?: unknown): void {
    this.send({ jsonrpc: '2.0', method, params });
  }

  /** Answers requests the other end sends (the analysis server's). */
  handle(method: string, handler: (params: unknown) => unknown): void {
    this.requests.set(method, handler);
  }

  /** Receives notifications the other end sends. */
  on(method: string, handler: (params: unknown) => void): void {
    this.notifications.set(method, handler);
  }

  dispose(): void {
    this.port.onmessage = null;
    for (const entry of this.pending.values()) {
      entry.reject(new Error('The Dart wasm worker was disposed'));
    }
    this.pending.clear();
    this.port.close();
  }

  private send(message: RpcMessage): void {
    const transfer: Transferable[] = [];
    let port: MessagePort | undefined;
    for (const key of ['params', 'result'] as const) {
      const value = message[key];
      if (value && typeof value === 'object' && (value as { port?: unknown }).port instanceof MessagePort) {
        port = (value as { port: MessagePort }).port;
        delete (value as { port?: MessagePort }).port;
        transfer.push(port);
      }
    }
    const envelope: DartPortMessage = { payload: JSON.stringify(message) };
    if (port) envelope.port = port;
    this.port.postMessage(envelope, transfer);
  }

  private receive(data: DartPortMessage): void {
    const message = parsePortMessage(data);
    if (!message) return;
    if (typeof message.method === 'string') {
      this.dispatch(message, message.method);
      return;
    }
    this.settle(message);
  }

  /** Routes a message from the other end to a request or notification handler. */
  private dispatch(message: RpcMessage, method: string): void {
    const handler = this.requests.get(method);
    if (!handler || message.id === undefined) {
      this.notifications.get(method)?.(message.params);
      return;
    }
    Promise.resolve(handler(message.params))
      .then((result) => this.send({ jsonrpc: '2.0', id: message.id, result: result ?? {} }))
      .catch((error: unknown) =>
        this.send({
          jsonrpc: '2.0',
          id: message.id,
          error: {
            code: -32000,
            message: error instanceof Error ? error.message : String(error),
          },
        }),
      );
  }

  /** Resolves the pending request a response belongs to. */
  private settle(message: RpcMessage): void {
    if (typeof message.id !== 'number') return;
    const entry = this.pending.get(message.id);
    if (!entry) return;
    this.pending.delete(message.id);
    if (message.error) entry.reject(new Error(message.error.message ?? 'The Dart worker request failed'));
    else entry.resolve(message.result);
  }
}

/** Parses the envelope, attaching a transferred port to the message params. */
function parsePortMessage(data: DartPortMessage): RpcMessage | null {
  if (!data || typeof data.payload !== 'string') return null;
  let message: RpcMessage;
  try {
    message = JSON.parse(data.payload) as RpcMessage;
  } catch {
    return null;
  }
  if (data.port !== undefined && message.params && typeof message.params === 'object') {
    (message.params as Record<string, unknown>).port = data.port;
  }
  return message;
}

interface DartAnalysisServerOptions {
  /** The dart-wasm asset directory URL, ending in '/'. */
  assetBaseUrl: string;
  /** Every LSP notification the analysis server sends (requests are answered here). */
  onMessage(message: JsonRpcMessage): void;
  /** Log lines from the wasm worker, for the editor's LSP log. */
  onLog?(line: string): void;
}

/** The analysis server the bridge drives, with its sandbox workspace. */
export interface DartAnalysisServer {
  /** The in-memory workspace root, e.g. file:///workspace/pad_1/. */
  workspaceFolder: string;
  /** Writes a document into the sandbox workspace. */
  writeFile(uri: string, text: string): Promise<void>;
  /** Sends an LSP request to the analysis server and resolves with its result. */
  request<T>(method: string, params?: unknown): Promise<T>;
  /** Sends an LSP notification to the analysis server. */
  notify(method: string, params?: unknown): void;
  /** Stops the language server and closes every port. */
  dispose(): Promise<void>;
}

/**
 * What the analysis server asks its execution host (the sandbox RPC): an
 * empty module loader and run stub are enough because nothing is executed -
 * the language server only analyzes.
 */
const SANDBOX_REPLIES: Record<string, unknown> = {
  loadModule: {},
  run: { status: 'running' },
  hotRestart: { generation: 0 },
  hotReload: { generation: 0 },
  getHotRestartGeneration: { generation: 0 },
  getHotReloadGeneration: { generation: 0 },
  appMetrics: {},
  invokeExtension: { result: '' },
  close: {},
};

/**
 * Answers the requests the analysis server sends the client. The page's
 * LspClient answers the same set; here they are answered locally so the
 * server's startup never waits on a round trip through the editor.
 */
function answerServerRequest(method: string, params: unknown, workspaceFolder: string): unknown {
  if (method === 'workspace/configuration') {
    const items = (params as { items?: unknown[] } | undefined)?.items ?? [];
    return items.map(() => ({}));
  }
  if (method === 'workspace/workspaceFolders') return [{ uri: workspaceFolder, name: 'work' }];
  if (method === 'workspace/applyEdit') return { applied: false };
  return null;
}

/** Boots the wasm worker and starts the analysis server inside it. */
export async function createDartAnalysisServer(
  options: DartAnalysisServerOptions,
): Promise<DartAnalysisServer> {
  const log = options.onLog ?? (() => undefined);
  const assetBase = new URL(options.assetBaseUrl, self.location.href).href;
  installGzipFetch(assetBase);
  const moduleUrl = new URL('worker.js', assetBase).href;
  log(`loading the Dart wasm worker from ${moduleUrl}`);
  const module = (await import(/* @vite-ignore */ moduleUrl)) as DartWasmWorkerModule;
  const wasm = await module.Worker.create({});
  const session = new MessageChannel();
  wasm.session(session.port1);
  const rpc = new DartWorkerRpc(session.port2);

  const { workspaceId, workspaceFolder } = await rpc.request<{
    workspaceId: string;
    workspaceFolder: string;
  }>('createWorkspace', {});

  // The sandbox is the execution host the worker connects back to; the
  // analysis server shares the workspace file system with it.
  const sandboxChannel = new MessageChannel();
  const sandbox = new DartWorkerRpc(sandboxChannel.port1);
  for (const [method, reply] of Object.entries(SANDBOX_REPLIES)) {
    sandbox.handle(method, () => reply);
  }
  await rpc.request('workspace/connectSandbox', {
    workspaceId,
    port: sandboxChannel.port2,
  });

  const { languageServerId } = await rpc.request<{ languageServerId: string }>(
    'workspace/startLanguageServer',
    { workspaceId },
  );

  let nextLspId = 1;
  const pending = new Map<number, Pending>();
  const sendLsp = (message: RpcMessage): void => {
    rpc.notify('workspace/languageServer/message', { workspaceId, languageServerId, message });
  };

  // The wasm worker may deliver LSP traffic as a request or a notification;
  // both are handled, and the request form is answered so it never waits.
  const relay = (params: unknown): Record<string, never> => {
    const envelope = params as { languageServerId?: string; message?: RpcMessage } | undefined;
    if (envelope?.languageServerId !== languageServerId || !envelope.message) return {};
    const message = envelope.message;
    if (typeof message.method === 'string' && message.id !== undefined) {
      // A server-initiated request: answer it so the server never waits.
      sendLsp({
        jsonrpc: '2.0',
        id: message.id,
        result: answerServerRequest(message.method, message.params, workspaceFolder),
      });
      return {};
    }
    if (typeof message.method === 'string') {
      options.onMessage(message as JsonRpcMessage);
      return {};
    }
    if (typeof message.id !== 'number') return {};
    const entry = pending.get(message.id);
    if (entry) {
      pending.delete(message.id);
      if (message.error) entry.reject(new Error(message.error.message ?? 'The Dart request failed'));
      else entry.resolve(message.result);
    }
    return {};
  };
  rpc.handle('workspace/languageServer/message', relay);
  rpc.on('workspace/languageServer/message', relay);

  rpc.handle('workspace/languageServer/exited', (params) => {
    const exited = params as { languageServerId?: string } | undefined;
    if (exited?.languageServerId === languageServerId) {
      for (const entry of pending.values()) {
        entry.reject(new Error('The Dart analysis server exited'));
      }
      pending.clear();
    }
    return {};
  });

  const request = <T>(method: string, params?: unknown): Promise<T> => {
    const id = nextLspId;
    nextLspId += 1;
    return new Promise<T>((resolve, reject) => {
      pending.set(id, { resolve: resolve as (value: unknown) => void, reject });
      sendLsp({ jsonrpc: '2.0', id, method, params });
    });
  };
  const notify = (method: string, params?: unknown): void => {
    sendLsp({ jsonrpc: '2.0', method, params });
  };

  return {
    workspaceFolder,
    writeFile: async (uri, text) => {
      await rpc.request('workspace/writeFileFromText', { workspaceId, uri, text });
    },
    request,
    notify,
    dispose: async () => {
      try {
        await request('shutdown', null);
        notify('exit', null);
      } catch {
        // The server may already be gone; stopping it below is what matters.
      }
      try {
        await rpc.request('workspace/languageServer/stop', { workspaceId, languageServerId });
      } catch {
        // Already stopped.
      }
      for (const entry of pending.values()) entry.reject(new Error('The Dart analysis server was disposed'));
      pending.clear();
      rpc.dispose();
      sandbox.dispose();
    },
  };
}
