/**
 * DAP client over a debug adapter worker.
 *
 * The adapter and the wasm runtime it debugs live in one Web Worker, so DAP
 * traffic is postMessage JSON instead of stdio framing. While the debuggee is
 * stopped the worker's event loop is blocked inside the runtime; requests then
 * travel through a SharedArrayBuffer mailbox that the stopping hook serves.
 */
import type { Breakpoint } from '../../types';
import type { DapClientOptions } from './client';
import { DapSessionClient, toMessage } from './session';
import { createMailbox, MailboxWriter } from './worker/control';
import type { AdapterInbound, AdapterOutbound } from './worker/protocol';
import type { DapRequest, DapResponse } from './protocol';

/** The runtime may be tens of megabytes, so starting one is generous. */
const RESPONSE_TIMEOUT_MS = 120_000;

export class WorkerDebugClient extends DapSessionClient {
  protected readonly logPrefix = 'debug';

  private worker: Worker | null = null;
  /** Set when the worker's transport failed, so a retry starts a fresh one. */
  private workerBroken = false;
  private mailbox: MailboxWriter | null = null;
  /** Serializes mailbox writes: the payload area holds one request. */
  private mailboxChain: Promise<void> = Promise.resolve();
  /** Resolves the write slot when its response comes back. */
  private readonly mailboxDone = new Map<number, () => void>();

  constructor(options: DapClientOptions) {
    super(options, { responseTimeoutMs: RESPONSE_TIMEOUT_MS });
  }

  /* ------------------------------- lifecycle ------------------------------ */

  /**
   * Starts the adapter worker and hands it the mailbox. Idempotent: a worker
   * that prewarm already started is reused by `connect`, and one whose
   * transport failed is replaced.
   */
  private ensureWorker(): Worker {
    if (this.worker && !this.workerBroken) return this.worker;
    this.worker?.terminate();
    this.worker = null;
    this.workerBroken = false;
    const { control, data } = createMailbox();
    this.mailbox = new MailboxWriter(new Int32Array(control), new Uint8Array(data));
    const worker = new Worker(new URL('./worker/entry.ts', import.meta.url), { type: 'module' });
    this.worker = worker;
    worker.onmessage = (event: MessageEvent<AdapterOutbound>) => this.handleWorkerMessage(event.data);
    worker.onerror = (event) => {
      this.workerBroken = true;
      this.failTransport(event.message || 'The wasm debugger worker failed');
    };
    worker.onmessageerror = () => {
      this.workerBroken = true;
      this.failTransport('The wasm debugger worker sent an unreadable message');
    };
    worker.postMessage({
      type: 'init',
      language: this.options.language,
      control,
      data,
    } satisfies AdapterInbound);
    return worker;
  }

  /**
   * Starts loading this language's runtime while the dock is open but not yet
   * connected. The adapter keeps the result, so `connect` only waits for what
   * is left. Failures stay quiet until `connect` reports them.
   */
  prewarm(): void {
    try {
      this.ensureWorker().postMessage({
        type: 'prewarm',
        code: this.source(),
      } satisfies AdapterInbound);
    } catch {
      // connect() owns the error state; a prewarm is never fatal on its own.
    }
  }

  protected async doConnect(): Promise<void> {
    this.intentionalClose = false;
    this.ready = false;
    this.patch({ status: 'connecting', error: undefined, frames: [], variables: [] });

    let worker: Worker | null = null;
    try {
      worker = this.ensureWorker();

      await this.handshake(this.launchArguments(), `${this.options.language}-wasm`);
      if (this.intentionalClose) return;
      this.patch({ status: this.current.status === 'paused' ? 'paused' : 'running' });
    } catch (error) {
      // A stop pressed while the session was starting is not a failure.
      if (this.intentionalClose) {
        worker?.terminate();
        this.worker = null;
        return;
      }
      const message = toMessage(error);
      worker?.terminate();
      this.worker = null;
      this.appendConsole([`[debug] ${message}`]);
      this.patch({ status: 'error', error: message });
      throw error instanceof Error ? error : new Error(message);
    }
  }

  private failTransport(message: string): void {
    if (this.intentionalClose) return;
    this.releaseMailbox();
    this.failPending(new Error(message));
    this.failEventWaiters(new Error(message));
    this.flushOutput();
    this.patch({ status: 'error', error: message });
  }

  protected async closeTransport(): Promise<void> {
    this.releaseMailbox();
    this.worker?.terminate();
    this.worker = null;
  }

  private releaseMailbox(): void {
    for (const done of this.mailboxDone.values()) done();
    this.mailboxDone.clear();
  }

  private handleWorkerMessage(message: AdapterOutbound): void {
    if (message.type === 'log') {
      this.appendConsole([`[debug] ${message.line}`]);
      return;
    }
    const dap = message.message;
    if (dap.type === 'response') {
      this.handleResponse(dap);
      return;
    }
    this.handleEvent(dap);
  }

  /* ------------------------------- transport ------------------------------ */

  protected sendRequest(
    seq: number,
    command: string,
    args: Record<string, unknown> | undefined,
  ): void {
    const request: DapRequest = { seq, type: 'request', command, arguments: args };
    // While stopped, the worker cannot process postMessage: the mailbox is the
    // only channel the runtime hook is listening on.
    if (this.mailbox?.stopped) {
      this.writeMailbox(request);
      return;
    }
    this.postToWorker(request);
  }

  private postToWorker(request: DapRequest): void {
    if (!this.worker) throw new Error(`Cannot send '${request.command}': the debugger is not connected`);
    this.worker.postMessage({ type: 'dap', message: request } satisfies AdapterInbound);
  }

  private writeMailbox(request: DapRequest): void {
    this.mailboxChain = this.mailboxChain.then(
      () =>
        new Promise<void>((resolve) => {
          const mailbox = this.mailbox;
          if (!mailbox?.stopped) {
            // The runtime resumed while the request waited: the worker's
            // event loop can take it again.
            try {
              this.postToWorker(request);
            } catch {
              // The connection is gone; the request times out on its own.
            }
            resolve();
            return;
          }
          const timer = setTimeout(() => {
            this.mailboxDone.delete(request.seq);
            resolve();
          }, RESPONSE_TIMEOUT_MS);
          this.mailboxDone.set(request.seq, () => {
            clearTimeout(timer);
            resolve();
          });
          mailbox.write(request);
        }),
    );
  }

  protected handleResponse(response: DapResponse): void {
    super.handleResponse(response);
    const done = this.mailboxDone.get(response.request_seq);
    if (done) {
      this.mailboxDone.delete(response.request_seq);
      done();
    }
  }

  /* -------------------------------- commands ------------------------------ */

  private source(): string {
    return this.options.getSource?.() ?? this.options.code ?? '';
  }

  private file(): string {
    return this.options.file ?? '/work/solution.txt';
  }

  private launchArguments(): Record<string, unknown> {
    const problem = this.options.problem;
    return {
      language: this.options.language,
      file: this.file(),
      program: this.file(),
      source: this.file(),
      code: this.source(),
      stopOnEntry: false,
      // The whole problem, not a summary: a backend that runs the entry point
      // needs the typed params and the first case's arguments, and the launch
      // arguments are typed as a `Problem` for exactly that reason.
      ...(problem ? { problem } : {}),
    };
  }

  /**
   * A pause request cannot travel as a message while the worker is busy
   * inside the runtime: the hook polls the mailbox flag instead. Once
   * stopped, the request is served through the mailbox like any other.
   */
  override async pause(): Promise<void> {
    const mailbox = this.mailbox;
    if (mailbox && !mailbox.stopped) {
      mailbox.requestPause();
      return;
    }
    await super.pause();
  }

  async runToCursor(file: string, line: number): Promise<void> {
    const existing = this.breakpointsByFile.get(file) ?? [];
    const temporary: Breakpoint = { file, line };
    await this.setBreakpoints(file, [...existing, temporary]);
    try {
      await this.continue();
    } catch (error) {
      await this.setBreakpoints(file, existing);
      throw error;
    }
    const restore = (): void => {
      if (this.current.status !== 'paused') return;
      void this.setBreakpoints(file, existing).catch(() => undefined);
    };
    const unsubscribe = this.subscribe(() => {
      restore();
      unsubscribe();
    });
  }
}
