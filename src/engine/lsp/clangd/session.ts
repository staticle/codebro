/**
 * The bridge between the editor's LSP client and the wasm clangd process.
 *
 * Both sides speak the same JSON-RPC framing, so the worker is a small
 * proxy: the outer transport carries messages to the page, the inner one to
 * clangd's stdin/stdout. Document changes are debounced (the latest text
 * wins) and feature requests are serialized, because clangd runs
 * synchronously inside this worker: one request at a time keeps positions and
 * responses in order.
 */
import type { InitializeResult } from '../protocol';
import { JsonRpcTransport } from '../transport';
import { applyDocumentChange } from '../worker-server';
import { startClangd, type ClangdProcess } from './runtime';

/** Typing settles for this long before clangd sees the new text. */
const CHANGE_DEBOUNCE_MS = 150;
/** clangd's first completion builds a preamble; it is not instant. */
const REQUEST_TIMEOUT_MS = 300_000;

/** The open document, mirrored in MEMFS and in clangd's LSP state. */
interface OpenDocument {
  uri: string;
  path: string;
  languageId: string;
  text: string;
  version: number;
}

interface ClangdSessionOptions {
  /** Forwards a clangd notification (diagnostics, logs) to the page. */
  onNotification(method: string, params: unknown): void;
  onLog(line: string): void;
}

export class ClangdSession {
  private readonly process: ClangdProcess;
  private readonly transport: JsonRpcTransport;
  private document: OpenDocument | null = null;
  private initialized: InitializeResult | null = null;
  private sentInitialized = false;
  private pendingText: string | null = null;
  private pendingVersion = 0;
  private changeTimer: ReturnType<typeof setTimeout> | null = null;
  /** Serializes feature requests so clangd answers them one at a time. */
  private chain: Promise<unknown> = Promise.resolve();

  private constructor(process: ClangdProcess, options: ClangdSessionOptions) {
    this.process = process;
    this.transport = new JsonRpcTransport(
      {
        write: async (data) => process.write(data),
      },
      {
        onRequest: (method, params) => answerServerRequest(method, params),
        onNotification: (method, params) => {
          // A publish for a document that is closed (or never opened here) is
          // stale: clangd clears diagnostics on didClose, and that empty list
          // must not reach the next client that reuses this pooled worker.
          if (method === 'textDocument/publishDiagnostics') {
            const uri = (params as { uri?: string } | undefined)?.uri;
            if (!this.document || uri !== this.document.uri) return;
          }
          options.onNotification(method, params);
        },
        onLog: options.onLog,
      },
      REQUEST_TIMEOUT_MS,
    );
  }

  static async start(options: ClangdSessionOptions): Promise<ClangdSession> {
    const process = await startClangd({ onLog: options.onLog });
    const session = new ClangdSession(process, options);
    process.onOutput((bytes) => session.transport.push(bytes));
    return session;
  }

  /** The initialize handshake; a reused worker answers from the first result. */
  async initialize(params: unknown): Promise<InitializeResult> {
    if (this.initialized) return this.initialized;
    const result = await this.transport.request<InitializeResult>('initialize', params);
    // Only the features the worker really proxies are advertised: clangd
    // offers more (rename, formatting, symbols), but the bridge forwards just
    // the document lifecycle and the four requests below.
    const {
      positionEncoding,
      textDocumentSync,
      completionProvider,
      hoverProvider,
      definitionProvider,
    } = result.capabilities;
    this.initialized = {
      serverInfo: result.serverInfo,
      capabilities: {
        positionEncoding,
        textDocumentSync,
        completionProvider,
        hoverProvider,
        definitionProvider,
      },
    };
    return this.initialized;
  }

  /** The `initialized` notification, forwarded once per clangd process. */
  initializedNotification(): void {
    if (this.sentInitialized) return;
    this.sentInitialized = true;
    this.transport.notify('initialized', {});
  }

  open(params: unknown): void {
    const textDocument = (params as { textDocument?: Record<string, unknown> } | undefined)
      ?.textDocument;
    if (!textDocument || typeof textDocument.uri !== 'string') return;
    const uri = textDocument.uri;
    const document: OpenDocument = {
      uri,
      path: uriPath(uri),
      languageId: typeof textDocument.languageId === 'string' ? textDocument.languageId : 'c',
      text: typeof textDocument.text === 'string' ? textDocument.text : '',
      version: typeof textDocument.version === 'number' ? textDocument.version : 1,
    };
    this.document = document;
    this.process.openDocument({ path: document.path, text: document.text });
    this.transport.notify('textDocument/didOpen', {
      textDocument: {
        uri: document.uri,
        languageId: document.languageId,
        version: document.version,
        text: document.text,
      },
    });
  }

  change(params: unknown): void {
    if (!this.document || !applyDocumentChange(this.document, params)) return;
    this.pendingText = this.document.text;
    this.pendingVersion = this.document.version;
    if (this.changeTimer !== null) clearTimeout(this.changeTimer);
    this.changeTimer = setTimeout(() => this.flush(), CHANGE_DEBOUNCE_MS);
  }

  close(): void {
    if (!this.document) return;
    this.cancelPendingChange();
    this.transport.notify('textDocument/didClose', {
      textDocument: { uri: this.document.uri },
    });
    this.process.closeDocument();
    this.document = null;
  }

  /** Sends the debounced text immediately; requests must see the newest text. */
  private flush(): void {
    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }
    const text = this.pendingText;
    if (text === null || !this.document) return;
    this.pendingText = null;
    this.process.openDocument({ path: this.document.path, text });
    this.transport.notify('textDocument/didChange', {
      textDocument: { uri: this.document.uri, version: this.pendingVersion },
      contentChanges: [{ text }],
    });
  }

  private cancelPendingChange(): void {
    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }
    this.pendingText = null;
  }

  /** A feature request, after the newest text and behind earlier requests. */
  request<T>(method: string, params: unknown): Promise<T> {
    this.flush();
    const next = this.chain.then(
      () => this.transport.request<T>(method, params),
      () => this.transport.request<T>(method, params),
    );
    this.chain = next.catch(() => undefined);
    return next;
  }
}

/** MEMFS path of a `file://` document URI. */
function uriPath(uri: string): string {
  try {
    return decodeURIComponent(new URL(uri).pathname);
  } catch {
    return '/work/solution.c';
  }
}

/**
 * Answers clangd's requests to its client. A server that gets no answer can
 * hang during startup, so every request gets a valid reply.
 */
const SERVER_REQUEST_ANSWERS: Record<string, (params: unknown) => unknown> = {
  'workspace/configuration': (params) =>
    ((params as { items?: unknown[] } | undefined)?.items ?? []).map(() => ({})),
  'workspace/workspaceFolders': () => [{ uri: 'file:///work', name: 'work' }],
  'workspace/applyEdit': () => ({ applied: false }),
};

function answerServerRequest(method: string, params: unknown): unknown {
  return SERVER_REQUEST_ANSWERS[method]?.(params) ?? null;
}

