/**
 * The Python language server, hosted in a Web Worker: pyright (the browser
 * build) with typeshed mounted, no unkernel guest.
 *
 * The page side is the same LspClient and formatted JSON-RPC transport as
 * every other server. Pyright's browser build is different in two ways: it is
 * a classic worker that boots with its own `browser/boot` message, and it
 * speaks LSP as plain objects instead of Content-Length framed bytes. This
 * module is the adapter between the two: it frames pyright's messages for the
 * page, decodes the page's frames for pyright, and answers the host requests
 * pyright makes during startup - the typeshed files to mount and the
 * `python.analysis` settings - which the page client's generic answers cannot.
 *
 * JsonRpcTransport is deliberately not reused here. It is a JSON-RPC endpoint:
 * it owns request ids, settles responses and turns incoming requests into
 * handler calls. A relay must pass every message through untouched in both
 * directions, ids included, so only its framing helpers are shared.
 *
 * Pyright runs at its own URL (public/wasm/pyright) because it spawns a
 * background analysis worker from `self.location`; the file is fetched by
 * `npm run fetch:wasm -- pyright` (scripts/wasm-assets.json).
 */
import { wasmAssetUrl } from '../fast/assets';
import { concatBytes, headerEndOffset } from '../vm/util';
import type { JsonRpcMessage, RequestMessage } from './protocol';
import { loadTypeshed } from './python/typeshed';

const PYRIGHT_URL = wasmAssetUrl('pyright', 'dist', 'pyright.worker.js');
const TYPESHED_URL = wasmAssetUrl('pyright', 'assets', 'typeshed-fallback.zip');
/** Mount point of typeshed in pyright's in-memory file system. */
const TYPESHED_ROOT = '/typeshed';
/** LSP MessageType: 1 error. */
const ERROR = 1;

/** The worker's globals, without pulling the WebWorker lib into the page. */
interface WorkerScope {
  postMessage(message: unknown, transfer: Transferable[]): void;
  onmessage: ((event: MessageEvent<Uint8Array>) => void) | null;
}

const scope = self as unknown as WorkerScope;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/* ------------------------------- to the page ----------------------------- */

/** Sends one LSP message to the page in the Content-Length framing it reads. */
function sendToPage(message: JsonRpcMessage): void {
  const body = encoder.encode(JSON.stringify(message));
  const header = encoder.encode(`Content-Length: ${body.length}\r\n\r\n`);
  const frame = concatBytes(header, body);
  scope.postMessage(frame, [frame.buffer]);
}

/** A log line the editor's LSP panel shows, for facts worth surfacing. */
function logToPage(type: number, message: string): void {
  sendToPage({ jsonrpc: '2.0', method: 'window/logMessage', params: { type, message } });
}

/* ------------------------------ to pyright ------------------------------- */

let pyright: Worker | null = null;
/** Whether pyright has served an initialize; a pooled worker gets a fresh one. */
let session = false;
/**
 * Whether the page advertised workspace folders. Pyright then leaves settings
 * to the editor (it expects a `workspace/didChangeConfiguration` push) instead
 * of reading them itself after `initialized`, and the page client never sends
 * that notification - so the adapter does. Without it no analysis service is
 * configured, no typeshed request is made, and no diagnostics are published.
 */
let pushSettings = false;

/**
 * Typeshed is fetched and inflated once per worker. A failure is reported and
 * remembered: the buffer still gets real pyright semantics, only stdlib
 * imports stay unresolved, and retrying on every initialize would not help.
 */
let typeshed: Promise<Record<string, string>> | null = null;

function typeshedFiles(): Promise<Record<string, string>> {
  typeshed ??= loadTypeshed(TYPESHED_URL, TYPESHED_ROOT).catch((error: unknown) => {
    logToPage(ERROR, `typeshed could not be mounted: ${errorMessage(error)}`);
    return {};
  });
  return typeshed;
}

/** Answers pyright's settings request; typeshed paths live in this adapter. */
function answerConfiguration(message: RequestMessage): void {
  const items =
    (message.params as { items?: { section?: unknown }[] } | undefined)?.items ?? [];
  const result = items.map((item) =>
    item?.section === 'python.analysis' ? { typeshedPaths: [TYPESHED_ROOT] } : {},
  );
  pyright?.postMessage({ jsonrpc: '2.0', id: message.id, result });
}

function startPyright(): Worker {
  const worker = new Worker(PYRIGHT_URL);
  worker.onmessage = (event: MessageEvent<JsonRpcMessage>) => {
    const message = event.data;
    if (!message || typeof message !== 'object') return;
    if ('method' in message && message.method === 'workspace/configuration' && 'id' in message) {
      answerConfiguration(message);
      return;
    }
    sendToPage(message);
  };
  worker.onerror = (event) => {
    logToPage(ERROR, `pyright worker failed: ${event.message || 'unknown error'}`);
    if (pyright === worker) {
      pyright = null;
      session = false;
    }
  };
  worker.onmessageerror = () => {
    logToPage(ERROR, 'pyright worker sent an unreadable message');
    if (pyright === worker) {
      pyright = null;
      session = false;
    }
  };
  // Boot after the handlers exist: pyright starts its analysis worker and
  // could answer before a handler set after the message was posted.
  worker.postMessage({ type: 'browser/boot', mode: 'foreground' });
  return worker;
}

/**
 * Serializes page messages: initialize waits for typeshed, and nothing may
 * overtake it, so each message is delivered after the previous one settled.
 */
let queue: Promise<void> = Promise.resolve();

function forwardToPyright(message: JsonRpcMessage): void {
  queue = queue.then(() => deliver(message)).catch((error: unknown) => {
    logToPage(ERROR, `could not forward to pyright: ${errorMessage(error)}`);
  });
}

interface InitializeParameters {
  capabilities?: { workspace?: { workspaceFolders?: boolean } };
  initializationOptions?: Record<string, unknown>;
}

/**
 * Prepares one initialize: a pooled worker outlives the client that used it
 * and LSP allows one initialize per server, so a second client gets a fresh
 * pyright; the page's workspace-folder capability decides the settings push;
 * and typeshed is mounted as initialization options, the only way files reach
 * pyright's in-memory file system before analysis.
 */
async function prepareInitialize(message: RequestMessage): Promise<void> {
  if (session) {
    pyright?.terminate();
    pyright = null;
  }
  session = true;
  const params = (message.params ?? {}) as InitializeParameters;
  pushSettings = Boolean(params.capabilities?.workspace?.workspaceFolders);
  const files = await typeshedFiles();
  if (Object.keys(files).length > 0) {
    message.params = {
      ...params,
      initializationOptions: { ...params.initializationOptions, files },
    };
  }
}

/**
 * Pushes the settings pass pyright skips when the client advertises workspace
 * folders: it expects the editor to send this notification, and the page
 * client never does.
 */
function pushSettingsToPyright(): void {
  pyright?.postMessage({
    jsonrpc: '2.0',
    method: 'workspace/didChangeConfiguration',
    params: { settings: {} },
  });
}

async function deliver(message: JsonRpcMessage): Promise<void> {
  if ('method' in message && message.method === 'initialize' && 'id' in message) {
    await prepareInitialize(message);
  }
  if (!pyright) pyright = startPyright();
  pyright.postMessage(message);
  if ('method' in message && message.method === 'initialized' && pushSettings) {
    pushSettingsToPyright();
  }
}

/* ------------------------------- from the page ---------------------------- */

let buffer: Uint8Array<ArrayBufferLike> = new Uint8Array(0);

/** Splits the page's byte stream into framed messages and relays each one. */
function drain(): void {
  for (;;) {
    const end = headerEndOffset(buffer);
    if (end < 0) return;
    const length = Number(
      /Content-Length:\s*(\d+)/i.exec(decoder.decode(buffer.subarray(0, end)))?.[1] ?? NaN,
    );
    if (!Number.isFinite(length)) {
      logToPage(ERROR, 'dropped a frame without a Content-Length header');
      buffer = buffer.subarray(end + 4);
      continue;
    }
    const start = end + 4;
    if (buffer.length < start + length) return;
    const body = decoder.decode(buffer.subarray(start, start + length));
    buffer = buffer.subarray(start + length);
    try {
      forwardToPyright(JSON.parse(body) as JsonRpcMessage);
    } catch {
      logToPage(ERROR, 'dropped an unparseable LSP message from the page');
    }
  }
}

scope.onmessage = (event) => {
  if (!(event.data instanceof Uint8Array)) return;
  buffer = concatBytes(buffer, event.data);
  drain();
};
