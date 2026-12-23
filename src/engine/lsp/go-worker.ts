/**
 * The Go language server, running in a Web Worker with no unkernel guest.
 *
 * The server itself is a small Go program (go/parser + go/types, see the
 * `go/runtime` directory) compiled to wasm. This worker is the bridge: it
 * feeds the page's LSP messages into the Go program and forwards what Go
 * writes back, framed exactly like the in-guest gopls it replaces.
 * Diagnostics are the implemented feature; the worker advertises nothing it
 * cannot answer.
 */
import { concatBytes, headerEndOffset } from '../vm/util';
import { startGoLsp, type GoLspBridge } from './go/wasm';
import { handleDocumentNotification, handleWorkerRequest, workerTransport } from './worker-server';

interface PendingRequest {
  resolve(value: unknown): void;
  reject(error: Error): void;
}

/** One JSON-RPC message written by the Go server. */
interface GoMessage {
  id?: number;
  method?: string;
  params?: unknown;
  result?: unknown;
  error?: { message?: string } | null;
}

const transport = workerTransport('go-worker');
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const pending = new Map<number, PendingRequest>();
const queued: Uint8Array[] = [];
let bridge: GoLspBridge | null = null;
let startupError: Error | null = null;
let nextRequestId = 1;
let incoming: Uint8Array<ArrayBufferLike> = new Uint8Array(0);

/**
 * Sends one message to Go, queueing it until the Go runtime is ready: the
 * page sends `initialize` immediately after starting the worker, while the
 * wasm and the export data are still loading.
 */
function forward(message: unknown): void {
  const body = encoder.encode(JSON.stringify(message));
  const header = encoder.encode(`Content-Length: ${body.length}\r\n\r\n`);
  const data = concatBytes(header, body);
  if (bridge) bridge.receive(data);
  else queued.push(data);
}

function forwardNotification(method: string, params: unknown): void {
  forward({ jsonrpc: '2.0', method, params });
}

function forwardRequest(method: string, params: unknown): Promise<unknown> {
  if (startupError) return Promise.reject(startupError);
  const id = nextRequestId;
  nextRequestId += 1;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    forward({ jsonrpc: '2.0', id, method, params });
  });
}

/** Routes one Go message: notifications to the page, responses to their request. */
function dispatch(message: GoMessage): void {
  if (typeof message.method === 'string') {
    transport.notify(message.method, message.params);
    return;
  }
  if (typeof message.id !== 'number') return;
  const request = pending.get(message.id);
  if (!request) return;
  pending.delete(message.id);
  if (message.error) {
    request.reject(new Error(message.error.message ?? 'The Go language server failed'));
  } else {
    request.resolve(message.result ?? null);
  }
}

/** Reassembles Content-Length frames from Go's output and dispatches them. */
function drain(): void {
  for (;;) {
    const end = headerEndOffset(incoming);
    if (end < 0) return;
    const header = decoder.decode(incoming.slice(0, end));
    const length = Number(/Content-Length:\s*(\d+)/i.exec(header)?.[1] ?? NaN);
    if (!Number.isFinite(length)) {
      incoming = incoming.slice(end + 4);
      continue;
    }
    const start = end + 4;
    if (incoming.length < start + length) return;
    const body = decoder.decode(incoming.slice(start, start + length));
    incoming = incoming.slice(start + length);
    try {
      dispatch(JSON.parse(body) as GoMessage);
    } catch {
      // A malformed message from the server is dropped, like the transport does.
    }
  }
}

function onGoOutput(data: Uint8Array): void {
  incoming = concatBytes(incoming, data);
  drain();
}

/** Fails every waiter so the page falls back to the in-guest gopls. */
function fail(error: Error): void {
  startupError = error;
  for (const request of pending.values()) request.reject(error);
  pending.clear();
  queued.length = 0;
}

void startGoLsp({ send: onGoOutput })
  .then((started) => {
    bridge = started;
    for (const data of queued.splice(0)) started.receive(data);
  })
  .catch((error: unknown) => fail(error instanceof Error ? error : new Error(String(error))));

transport.setHandlers({
  onRequest: (method, params) =>
    handleWorkerRequest(method, params, {
      initialize: () => forwardRequest(method, params),
      completion: (document) => forwardRequest(method, document),
      hover: (document) => forwardRequest(method, document),
      definition: (document) => forwardRequest(method, document),
    }),
  onNotification: (method, params) =>
    handleDocumentNotification(method, params, {
      open: (document) => forwardNotification(method, document),
      change: (document) => forwardNotification(method, document),
      close: () => forwardNotification(method, params),
    }),
});
