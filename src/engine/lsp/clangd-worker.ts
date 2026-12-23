/**
 * The C/C++ language server, running in a Web Worker with no unkernel guest.
 *
 * It hosts the prebuilt wasm clangd (`clangd/runtime.ts`) and proxies LSP
 * between the editor's client and clangd's stdin/stdout. The document is
 * mounted in clangd's in-memory file system together with compile_flags.txt
 * and the clang-wasm sysroot, so a standalone buffer compiles exactly as it
 * does in the guest. The in-guest clangd stays the fallback in `start.ts`
 * when the worker cannot start.
 *
 * The worker speaks the same JSON-RPC framing as every other server, so it
 * plugs into the shared `workerTransport` / `handleDocumentNotification` /
 * `handleWorkerRequest` plumbing unchanged.
 */
import {
  handleDocumentNotification,
  handleWorkerRequest,
  workerTransport,
} from './worker-server';
import { ClangdSession } from './clangd/session';

const transport = workerTransport('clangd-worker');

let sessionPromise: Promise<ClangdSession> | null = null;
/** The page's initialize params, forwarded to clangd on the first handshake. */
let initializeParams: unknown;

function session(): Promise<ClangdSession> {
  if (!sessionPromise) {
    const load = ClangdSession.start({
      onNotification: (method, params) => transport.notify(method, params),
      onLog: (line) => console.warn(`[clangd-worker] ${line}`),
    });
    sessionPromise = load;
    // A failed load must be retried by the next request, not cached forever.
    load.catch(() => {
      if (sessionPromise === load) sessionPromise = null;
    });
  }
  return sessionPromise;
}

transport.setHandlers({
  onRequest: (method, params) => {
    if (method === 'initialize') initializeParams = params;
    return handleWorkerRequest(method, params, {
      initialize: () => session().then((server) => server.initialize(initializeParams)),
      completion: (request) =>
        session().then((server) => server.request('textDocument/completion', request)),
      resolve: (item) =>
        session().then((server) => server.request('completionItem/resolve', item)),
      hover: (request) =>
        session().then((server) => server.request('textDocument/hover', request)),
      definition: (request) =>
        session().then((server) => server.request('textDocument/definition', request)),
    });
  },
  onNotification: (method, params) => {
    if (method === 'initialized') {
      void session().then((server) => server.initializedNotification());
      return;
    }
    handleDocumentNotification(method, params, {
      open: (request) => {
        void session().then((server) => server.open(request));
      },
      change: (request) => {
        void session().then((server) => server.change(request));
      },
      close: () => {
        void session().then((server) => server.close());
      },
    });
  },
});
