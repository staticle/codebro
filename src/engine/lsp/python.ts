/**
 * The Python language server: a fast worker analyzer now, pylsp on demand.
 *
 * The worker (`python-worker.ts`) provides diagnostics, completion, hover and
 * definition from the editor's Lezer tree without booting the guest. The full
 * pylsp server still has the features the analyzer does not (stdlib and
 * package completion, precise types), so an explicit completion request
 * (Ctrl+Space) starts it in the background; until it is ready completions are
 * answered by the worker, and its diagnostics replace the worker's once it
 * publishes. Hover and definition never start the guest on their own, so
 * merely moving the pointer or typing a letter cannot boot a 2 GiB VM.
 */
import type {
  CompletionItem,
  Diagnostic,
  Hover,
  Location,
  Position,
  PublishDiagnosticsParams,
} from './protocol';
import type { EditableRange, LanguageClient, LspClient } from './client';
import { isRetryableStartError } from './errors';
import { fileUri, sourceFile } from './paths';
import type { VmLanguageServerOptions } from './vm';
import { PYTHON_WORKER, startWorkerLanguageServer } from './worker';

/** Do not hammer a guest that just failed to start. */
const GUEST_RETRY_MS = 10_000;

class PythonLanguageClient implements LanguageClient {
  private readonly worker: LspClient;
  private readonly options: VmLanguageServerOptions;
  private readonly listeners = new Set<(params: PublishDiagnosticsParams) => void>();
  private readonly unsubscribeWorker: () => void;
  private guest: LspClient | null = null;
  private guestStart: Promise<void> | null = null;
  private guestDiagnostics = false;
  private guestUnavailable = false;
  private guestFailedAt = 0;
  private latestCode: string;
  private disposed = false;

  constructor(worker: LspClient, options: VmLanguageServerOptions) {
    this.worker = worker;
    this.options = options;
    this.latestCode = options.code;
    this.unsubscribeWorker = worker.onDiagnostics((params) => {
      if (params.uri !== worker.documentUri() || this.guestDiagnostics) return;
      this.forward(params);
    });
  }

  documentUri(): string {
    return this.worker.documentUri();
  }

  didChange(code: string, editable?: EditableRange): void {
    this.latestCode = code;
    this.worker.didChange(code, editable);
    this.guest?.didChange(code);
  }

  diagnostics(): Diagnostic[] {
    if (this.guestDiagnostics && this.guest) return this.guest.diagnostics();
    return this.worker.diagnostics();
  }

  diagnosticsPublished(): boolean {
    if (this.guestDiagnostics && this.guest) return this.guest.diagnosticsPublished();
    return this.worker.diagnosticsPublished();
  }

  onDiagnostics(listener: (params: PublishDiagnosticsParams) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  supportsCompletionResolve(): boolean {
    return this.guest?.supportsCompletionResolve() ?? false;
  }

  completion(
    position: Position,
    signal?: AbortSignal,
    explicit?: boolean,
  ): Promise<CompletionItem[]> {
    if (this.guest) return this.guest.completion(position, signal);
    // Only a user-invoked completion justifies booting the guest; typing
    // (automatic completion) is answered by the worker alone.
    if (explicit) this.startGuest();
    return this.worker.completion(position, signal);
  }

  resolveCompletion(item: CompletionItem, signal?: AbortSignal): Promise<CompletionItem> {
    // Only the guest resolves items; a worker item has nothing to resolve.
    if (this.guest) return this.guest.resolveCompletion(item, signal);
    return Promise.resolve(item);
  }

  hover(position: Position, signal?: AbortSignal): Promise<Hover | null> {
    // No guest start here: hover fires on pointer movement, and a 2 GiB boot
    // for a tooltip is not a trade the editor should make on its own.
    if (this.guest) return this.guest.hover(position, signal);
    return this.worker.hover(position, signal);
  }

  definition(position: Position, signal?: AbortSignal): Promise<Location[]> {
    if (this.guest) return this.guest.definition(position, signal);
    return this.worker.definition(position, signal);
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    this.listeners.clear();
    this.unsubscribeWorker();
    if (this.guestStart) await this.guestStart.catch(() => undefined);
    const guest = this.guest;
    this.guest = null;
    if (guest) await guest.dispose().catch(() => undefined);
    await this.worker.dispose().catch(() => undefined);
  }

  private forward(params: PublishDiagnosticsParams): void {
    for (const listener of this.listeners) listener(params);
  }

  private startGuest(): void {
    if (this.guest || this.guestStart || this.disposed || this.guestUnavailable) return;
    if (this.guestFailedAt && Date.now() - this.guestFailedAt < GUEST_RETRY_MS) return;
    this.guestStart = this.startGuestOnce();
  }

  private async startGuestOnce(): Promise<void> {
    try {
      // The analyzer answers without the guest; only this path loads it.
      const { startVmLanguageServer } = await import('./vm');
      const guest = await startVmLanguageServer({
        ...this.options,
        code: this.latestCode,
        onClose: (reason) => this.guestClosed(reason),
      });
      if (this.disposed) {
        await guest.dispose().catch(() => undefined);
        return;
      }
      this.guest = guest;
      guest.onDiagnostics((params) => {
        if (params.uri !== guest.documentUri()) return;
        this.guestDiagnostics = true;
        this.forward(params);
      });
      // The server may have opened the buffer as it was when the start began.
      guest.didChange(this.latestCode);
      this.options.onLog?.('[lsp] the Python guest server is ready');
    } catch (error) {
      this.guestFailedAt = Date.now();
      if (!isRetryableStartError(error)) this.guestUnavailable = true;
      const message = error instanceof Error ? error.message : String(error);
      this.options.onLog?.(`[lsp] the Python guest server is unavailable: ${message}`);
    } finally {
      this.guestStart = null;
    }
  }

  private guestClosed(reason: Error): void {
    if (this.disposed) return;
    this.options.onLog?.(`[lsp] the Python guest server closed: ${reason.message}`);
    this.guest = null;
    this.guestDiagnostics = false;
    this.guestFailedAt = Date.now();
    // The worker's analysis is still valid; put it back immediately.
    this.forward({ uri: this.worker.documentUri(), diagnostics: this.worker.diagnostics() });
  }
}

/**
 * Starts the Python worker and returns the hybrid client. The guest starts
 * only on an explicit completion request.
 */
export async function startPythonLanguageServer(
  options: VmLanguageServerOptions,
): Promise<LanguageClient> {
  const file = options.file ?? sourceFile(options.language);
  let composite: PythonLanguageClient | null = null;
  const worker = await startWorkerLanguageServer({
    languageId: 'python',
    code: options.code,
    documentUri: fileUri(file),
    rootUri: 'file:///work',
    timeoutMs: options.timeoutMs,
    worker: PYTHON_WORKER,
    onLog: options.onLog,
    onClose: (reason) => {
      // The worker is the primary server: its death restarts the hybrid. Take
      // the lazily started guest down with it so a restart does not leave two.
      if (composite) void composite.dispose().catch(() => undefined);
      options.onClose?.(reason);
    },
  });
  composite = new PythonLanguageClient(worker, options);
  return composite;
}
