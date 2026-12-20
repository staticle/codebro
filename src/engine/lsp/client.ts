/**
 * A small LSP client: the initialize handshake, full document sync,
 * diagnostics, completion and hover. It sits on a `JsonRpcTransport` and is
 * independent of where the server runs (the in-guest transport is in `vm.ts`).
 */
import type {
  CompletionItem,
  CompletionList,
  DefinitionResponse,
  Diagnostic,
  Hover,
  InitializeParams,
  InitializeResult,
  Location,
  MarkupContent,
  Position,
  PublishDiagnosticsParams,
  ServerCapabilities,
} from './protocol';
import type { JsonRpcTransport } from './transport';

/** The user's writable span inside the editor document. */
export interface EditableRange {
  from: number;
  to: number;
}

/**
 * What the editor needs from a language server. `LspClient` implements it for
 * a single transport; the Python client implements it over a worker analyzer
 * plus a lazily started guest server.
 */
export interface LanguageClient {
  documentUri(): string;
  didChange(code: string, editable?: EditableRange): void;
  /**
   * `explicit` is true for a user-invoked completion (Ctrl+Space), false for
   * one the editor started while typing. A hybrid server uses it to decide
   * whether booting a guest is worth it.
   */
  completion(
    position: Position,
    signal?: AbortSignal,
    explicit?: boolean,
  ): Promise<CompletionItem[]>;
  supportsCompletionResolve(): boolean;
  resolveCompletion(item: CompletionItem, signal?: AbortSignal): Promise<CompletionItem>;
  hover(position: Position, signal?: AbortSignal): Promise<Hover | null>;
  definition(position: Position, signal?: AbortSignal): Promise<Location[]>;
  diagnostics(): Diagnostic[];
  /** Whether the server has published for the open document, even an empty list. */
  diagnosticsPublished(): boolean;
  onDiagnostics(listener: (params: PublishDiagnosticsParams) => void): () => void;
  dispose(): Promise<void>;
}

interface LspClientOptions {
  transport: JsonRpcTransport;
  /** LSP language id for didOpen, e.g. 'c', 'cpp' or 'python'. */
  languageId: string;
  /** URI of the open document, e.g. file:///work/solution.c. */
  documentUri: string;
  /** Workspace root URI, e.g. file:///work. */
  rootUri?: string;
  /** Sent as `initializationOptions` with `initialize`. */
  initializationOptions?: unknown;
  /** Log lines from the server (stderr, window/logMessage) and the transport. */
  onLog?(line: string): void;
  /** Called when the connection ends: server exit, guest exit or dispose. */
  onClose?(reason: Error): void;
  /**
   * Leave the transport's channel open on dispose. A pooled worker outlives
   * the client that used it, so shutdown/exit must not terminate it.
   */
  detach?: boolean;
  /** Called after the transport is torn down, e.g. to release a pooled worker. */
  onDispose?(): void;
  /**
   * Coalesce didChange notifications by this many milliseconds. An in-guest
   * server runs on an emulated CPU, so full-document sync on every keystroke
   * is expensive; 0 sends immediately.
   */
  changeDelayMs?: number;
}

const CLIENT_INFO = { name: 'codebro', version: '0.1.0' } as const;
/** A graceful shutdown is best effort; a hung server must not stall disposal. */
const SHUTDOWN_TIMEOUT_MS = 2_000;

/**
 * What codebro tells servers it can do. Kept conservative: full sync, no
 * snippets, UTF-16 positions, markdown hover.
 */
function clientCapabilities(): InitializeParams['capabilities'] {
  return {
    general: { positionEncodings: ['utf-16'] },
    textDocument: {
      synchronization: { dynamicRegistration: false, didSave: false },
      completion: {
        dynamicRegistration: false,
        completionItem: { snippetSupport: false, documentationFormat: ['plaintext', 'markdown'] },
      },
      hover: { dynamicRegistration: false, contentFormat: ['markdown', 'plaintext'] },
      definition: { dynamicRegistration: false, linkSupport: true },
      publishDiagnostics: { relatedInformation: true, versionSupport: true },
    },
    workspace: { configuration: true, workspaceFolders: true },
    window: { workDoneProgress: false },
  };
}

export class LspClient implements LanguageClient {
  private readonly transport: JsonRpcTransport;
  private readonly languageId: string;
  private readonly uri: string;
  private readonly rootUri?: string;
  private readonly initializationOptions?: unknown;
  private readonly onLog?: (line: string) => void;
  private readonly detach: boolean;
  private readonly onDispose?: () => void;
  private readonly changeDelayMs: number;
  private readonly diagnosticsListeners = new Set<(params: PublishDiagnosticsParams) => void>();
  private readonly diagnosticsByUri = new Map<string, PublishDiagnosticsParams>();
  private capabilities: ServerCapabilities = {};
  private serverName?: string;
  private version = 0;
  private opened = false;
  private disposed = false;
  private pendingChange: string | null = null;
  private changeTimer: ReturnType<typeof setTimeout> | null = null;
  /** The latest writable span, sent beside the document for analyzers that need it. */
  private editable?: EditableRange;

  constructor(options: LspClientOptions) {
    this.transport = options.transport;
    this.languageId = options.languageId;
    this.uri = options.documentUri;
    this.rootUri = options.rootUri;
    this.initializationOptions = options.initializationOptions;
    this.onLog = options.onLog;
    this.detach = options.detach ?? false;
    this.onDispose = options.onDispose;
    this.changeDelayMs = options.changeDelayMs ?? 0;
    this.transport.setHandlers({
      onRequest: (method, params) => this.handleServerRequest(method, params),
      onNotification: (method, params) => this.handleNotification(method, params),
      onLog: (line) => this.log(line),
      onClose: options.onClose,
    });
  }

  documentUri(): string {
    return this.uri;
  }

  /** Runs the initialize handshake; safe to await once. */
  async initialize(): Promise<InitializeResult> {
    const params: InitializeParams = {
      processId: null,
      clientInfo: { ...CLIENT_INFO },
      rootUri: this.rootUri ?? null,
      capabilities: clientCapabilities(),
      initializationOptions: this.initializationOptions,
      workspaceFolders: this.rootUri ? [{ uri: this.rootUri, name: 'work' }] : null,
      trace: 'off',
    };
    const result = await this.transport.request<InitializeResult>('initialize', params);
    this.capabilities = result?.capabilities ?? {};
    this.serverName = result?.serverInfo?.name;
    // The notification's parameter is optional; send an empty object.
    this.transport.notify('initialized', {});
    this.log(
      `initialized ${this.serverName ?? 'language server'} (${this.capabilities.positionEncoding ?? 'utf-16'} positions)`,
    );
    return result;
  }

  /** Announces the document to the server. */
  didOpen(code: string): void {
    if (this.disposed) return;
    this.version = 1;
    this.opened = true;
    this.transport.notify('textDocument/didOpen', {
      textDocument: {
        uri: this.uri,
        languageId: this.languageId,
        version: this.version,
        text: code,
      },
      ...(this.editable ? { codebroEditable: this.editable } : {}),
    });
  }

  /**
   * Sends the whole document (full sync) with a new version. With a change
   * delay, keystrokes coalesce; feature requests flush the pending text first.
   */
  didChange(code: string, editable?: EditableRange): void {
    if (this.disposed) return;
    if (editable) this.editable = editable;
    if (this.changeDelayMs <= 0) {
      this.sendChange(code);
      return;
    }
    this.pendingChange = code;
    if (this.changeTimer === null) {
      this.changeTimer = setTimeout(() => this.flushChange(), this.changeDelayMs);
    }
  }

  /** Sends any coalesced document change immediately. */
  private flushChange(): void {
    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }
    const code = this.pendingChange;
    this.pendingChange = null;
    if (code !== null) this.sendChange(code);
  }

  private sendChange(code: string): void {
    if (!this.opened) {
      this.didOpen(code);
      return;
    }
    this.version += 1;
    this.transport.notify('textDocument/didChange', {
      textDocument: { uri: this.uri, version: this.version },
      contentChanges: [{ text: code }],
      ...(this.editable ? { codebroEditable: this.editable } : {}),
    });
  }

  private cancelPendingChange(): void {
    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }
    this.pendingChange = null;
  }

  didClose(): void {
    if (this.disposed || !this.opened) return;
    this.opened = false;
    this.cancelPendingChange();
    this.transport.notify('textDocument/didClose', { textDocument: { uri: this.uri } });
  }

  async completion(
    position: Position,
    signal?: AbortSignal,
  ): Promise<CompletionItem[]> {
    if (this.disposed) return [];
    this.flushChange();
    const result = await this.transport.request<CompletionList | CompletionItem[] | null>(
      'textDocument/completion',
      {
        textDocument: { uri: this.uri },
        position,
        context: { triggerKind: 1 },
      },
      undefined,
      signal,
    );
    if (!result) return [];
    return Array.isArray(result) ? result : result.items;
  }

  /** Whether the server can fill in documentation on demand. */
  supportsCompletionResolve(): boolean {
    return this.capabilities.completionProvider?.resolveProvider === true;
  }

  /** Asks the server for the full completion item (documentation, detail). */
  async resolveCompletion(item: CompletionItem, signal?: AbortSignal): Promise<CompletionItem> {
    if (this.disposed || !this.supportsCompletionResolve()) return item;
    return this.transport.request<CompletionItem>(
      'completionItem/resolve',
      item,
      undefined,
      signal,
    );
  }

  async hover(
    position: Position,
    signal?: AbortSignal,
  ): Promise<Hover | null> {
    if (this.disposed) return null;
    this.flushChange();
    return this.transport.request<Hover | null>(
      'textDocument/hover',
      {
        textDocument: { uri: this.uri },
        position,
      },
      undefined,
      signal,
    );
  }

  /**
   * Definitions at a position. Servers answer with Location, Location[] or
   * LocationLink[]; links are flattened to their target selection range.
   */
  async definition(
    position: Position,
    signal?: AbortSignal,
  ): Promise<Location[]> {
    if (this.disposed) return [];
    this.flushChange();
    const result = await this.transport.request<DefinitionResponse>(
      'textDocument/definition',
      {
        textDocument: { uri: this.uri },
        position,
      },
      undefined,
      signal,
    );
    if (!result) return [];
    const entries = Array.isArray(result) ? result : [result];
    return entries.map((entry) =>
      'targetUri' in entry
        ? { uri: entry.targetUri, range: entry.targetSelectionRange ?? entry.targetRange }
        : entry,
    );
  }

  /** The latest diagnostics for the open document. */
  diagnostics(): Diagnostic[] {
    return this.diagnosticsByUri.get(this.uri)?.diagnostics ?? [];
  }

  /**
   * Whether the server has published for the open document. An empty list is a
   * publish too: a valid file answers with no diagnostics, and a server that
   * only publishes on change never repeats it.
   */
  diagnosticsPublished(): boolean {
    return this.diagnosticsByUri.has(this.uri);
  }

  /** Subscribes to publishDiagnostics for every URI; returns an unsubscribe. */
  onDiagnostics(listener: (params: PublishDiagnosticsParams) => void): () => void {
    this.diagnosticsListeners.add(listener);
    return () => {
      this.diagnosticsListeners.delete(listener);
    };
  }

  /** Graceful shutdown: didClose, shutdown request, exit notification, transport. */
  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.cancelPendingChange();
    this.didClose();
    this.disposed = true;
    if (!this.detach) {
      try {
        await this.transport.request('shutdown', null, SHUTDOWN_TIMEOUT_MS);
        this.transport.notify('exit', null);
      } catch {
        // The server may already be gone; closing the transport is final.
      }
    }
    this.diagnosticsListeners.clear();
    await this.transport.dispose();
    this.onDispose?.();
  }

  /* ------------------------------ incoming -------------------------------- */

  private handleNotification(method: string, params: unknown): void {
    switch (method) {
      case 'textDocument/publishDiagnostics':
        this.publishDiagnostics(params as PublishDiagnosticsParams);
        return;
      case 'window/logMessage':
      case 'window/showMessage':
        this.logServerMessage(params);
        return;
      default:
        // Unknown notifications are optional by LSP's rules; ignore them.
        return;
    }
  }

  private publishDiagnostics(published: PublishDiagnosticsParams): void {
    if (!published?.uri) return;
    this.diagnosticsByUri.set(published.uri, published);
    for (const listener of this.diagnosticsListeners) listener(published);
  }

  private logServerMessage(params: unknown): void {
    const message = (params as { message?: unknown } | undefined)?.message;
    if (typeof message === 'string' && message.trim()) this.log(message.trim());
  }

  /**
   * Answers server-initiated requests. A server that gets no answer can hang
   * during startup, so every request gets a valid (if empty) reply.
   */
  private handleServerRequest(method: string, params: unknown): unknown {
    if (method === 'workspace/configuration') {
      const items = (params as { items?: unknown[] } | undefined)?.items ?? [];
      return items.map(() => ({}));
    }
    if (method === 'workspace/workspaceFolders') {
      return this.rootUri ? [{ uri: this.rootUri, name: 'work' }] : null;
    }
    if (method === 'workspace/applyEdit') return { applied: false };
    // registerCapability, workDoneProgress/create, showMessageRequest, ...
    return null;
  }

  private log(line: string): void {
    this.onLog?.(line);
  }
}

/** A piece of markup from a server, with the kind needed to render it. */
interface Markup {
  value: string;
  kind: 'markdown' | 'plaintext';
}

/** Formats hover markup (MarkupContent, MarkedString or an array of both). */
export function hoverMarkup(hover: Hover | null | undefined): Markup {
  const contents = hover?.contents;
  if (!contents) return { value: '', kind: 'plaintext' };
  if (typeof contents === 'string') return { value: contents, kind: 'markdown' };
  if (Array.isArray(contents)) {
    return { value: contents.map(markedStringText).join('\n\n'), kind: 'markdown' };
  }
  if ('kind' in contents) return { value: contents.value, kind: contents.kind };
  return { value: markedStringText(contents), kind: 'markdown' };
}

/** Completion documentation in its markup kind. */
export function documentationMarkup(
  documentation: string | MarkupContent | undefined,
): Markup | null {
  if (!documentation) return null;
  return typeof documentation === 'string'
    ? { value: documentation, kind: 'markdown' }
    : { value: documentation.value, kind: documentation.kind };
}

function markedStringText(value: string | { language: string; value: string }): string {
  if (typeof value === 'string') return value;
  return `\`\`\`${value.language}\n${value.value}\n\`\`\``;
}
