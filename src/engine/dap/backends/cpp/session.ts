/**
 * One LLDB + WAMR wasm debug session, hosted inside codebro's adapter worker.
 *
 * The session owns two nested workers (LLDB and the WAMR debug target), the
 * shared-memory rings they speak over, and the DAP conversation with LLDB.
 * codebro's shell is synchronous while the debuggee is stopped, so the DAP
 * client has a blocking request path: the `stopped` event listener serves
 * inspection requests with `requestSync` before the read loop continues.
 *
 * Ported in shape from `@wasm-idle/llvm-core` 1.8.0
 * (`dist/debug/src/session.js`, MIT AND Apache-2.0 WITH LLVM-exception),
 * reduced to the shared-ring transport and codebro's DAP subset. See README.md
 * for provenance.
 */
import { DapRingClient, type DapMessage } from './dap';
import type { LoadedDebugRuntime } from './manifest';
import { createSharedByteQueue, SharedByteQueue, type SharedByteQueueDescriptor } from './ring';
import type { DebugSourceFile } from './worker-protocol';

const QUEUE_CAPACITY = 256 * 1024;
/** LLDB plus WAMR must compile and instantiate before the DAP handshake. */
const READY_TIMEOUT_MS = 120_000;
/** One DAP request/response round trip. LLDB answers stopped-mode requests in ms. */
const REQUEST_TIMEOUT_MS = 30_000;
/** Grace for workers to finish after their dispose message. */
const WORKER_SHUTDOWN_GRACE_MS = 25;

/** Stop details the backend forwards to `host.stopped`. */
export interface StopInfo {
  reason: string;
  threadId?: number;
  description?: string;
  hitBreakpointIds?: number[];
}

interface LldbSessionOptions {
  runtime: LoadedDebugRuntime;
  module: Uint8Array;
  moduleSha256?: string;
  sources: DebugSourceFile[];
  breakpoints: { path: string; lines: number[] }[];
  stopOnEntry?: boolean;
  onOutput(channel: 'stdout' | 'stderr' | 'console', text: string): void;
  /** Called synchronously from the DAP read loop; may block in `host.stopped`. */
  onStop(info: StopInfo): void;
  onDiagnostic(line: string): void;
}

interface WorkerScopeMessage {
  type: string;
  generation: string;
  worker?: 'lldb' | 'target';
  channel?: 'stdout' | 'stderr';
  data?: string;
  exitCode?: number | null;
  message?: string;
}

let nextGeneration = 1;
let nextRingGeneration = 1;

function createGeneration(): string {
  const generation = nextGeneration;
  nextGeneration += 1;
  return `wasm-debug-${Date.now().toString(36)}-${generation.toString(36)}`;
}

function newQueue(): SharedByteQueueDescriptor {
  const generation = nextRingGeneration;
  nextRingGeneration += 1;
  return createSharedByteQueue(QUEUE_CAPACITY, generation);
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function withTimeout<T>(promise: Promise<T>, milliseconds: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), milliseconds);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as BufferSource);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export class LldbDebugSession {
  readonly generation = createGeneration();
  private readonly options: LldbSessionOptions;
  private dap: DapRingClient | undefined;
  private lldbWorker: Worker | undefined;
  private targetWorker: Worker | undefined;
  private readonly queues: SharedByteQueue[] = [];
  private readonly workerDisposers: (() => void)[] = [];
  private readonly outputReaders: Promise<void>[] = [];
  private readonly outputQueues: SharedByteQueue[] = [];
  private readonly outputAbort = new AbortController();
  private targetOutputDraining = false;
  private disposed = false;
  private disconnecting = false;
  private disposePromise: Promise<void> | undefined;
  private initialized = false;
  private resolveInitialized: (() => void) | undefined;
  private terminationSettled = false;
  private resolveTermination: ((exitCode: number | null) => void) | undefined;
  private rejectTermination: ((error: Error) => void) | undefined;
  private readonly termination: Promise<number | null>;

  constructor(options: LldbSessionOptions) {
    this.options = options;
    this.termination = new Promise<number | null>((resolve, reject) => {
      this.resolveTermination = resolve;
      this.rejectTermination = reject;
    });
    // The backend always awaits this; keep a stray rejection from becoming
    // an unhandled rejection when initialize fails first.
    void this.termination.catch(() => undefined);
  }

  /* --------------------------------- setup -------------------------------- */

  async initialize(): Promise<Record<string, unknown>> {
    if (this.disposed) throw new Error('LLDB debug session is disposed');
    const { runtime, module, moduleSha256, sources } = this.options;
    if (moduleSha256 !== undefined) {
      const actual = await sha256Hex(module);
      if (actual !== moduleSha256) {
        throw new Error(`debug module SHA-256 mismatch: expected ${moduleSha256}, received ${actual}`);
      }
    }

    const dapInput = newQueue();
    const dapOutput = newQueue();
    const lldbToTarget = newQueue();
    const targetToLldb = newQueue();
    const stdin = newQueue();
    const stdout = newQueue();
    const stderr = newQueue();

    const lldbWorker = new Worker(new URL('./runtime/lldb-worker.ts', import.meta.url), {
      type: 'module',
      name: 'wasm-lldb-debugger',
    });
    this.lldbWorker = lldbWorker;
    const targetWorker = new Worker(new URL('./runtime/target-worker.ts', import.meta.url), {
      type: 'module',
      name: 'wasm-target-debugger',
    });
    this.targetWorker = targetWorker;
    this.attachWorkerEvents(lldbWorker, 'lldb');
    this.attachWorkerEvents(targetWorker, 'target');

    const lldbReady = this.waitForReady(lldbWorker, 'lldb');
    const targetReady = this.waitForReady(targetWorker, 'target');

    const stdinQueue = new SharedByteQueue(stdin);
    const stdoutQueue = new SharedByteQueue(stdout);
    const stderrQueue = new SharedByteQueue(stderr);
    this.queues.push(
      new SharedByteQueue(dapInput),
      new SharedByteQueue(dapOutput),
      new SharedByteQueue(lldbToTarget),
      new SharedByteQueue(targetToLldb),
      stdinQueue,
      stdoutQueue,
      stderrQueue,
    );

    targetWorker.postMessage(
      {
        type: 'initialize-target',
        generation: this.generation,
        module,
        args: [],
        env: {},
        cwd: '/workspace',
        workspaceFiles: sources,
        rspInput: lldbToTarget,
        rspOutput: targetToLldb,
        stdin,
        stdout,
        stderr,
        assets: runtime.targetRuntime,
      },
      [runtime.targetRuntime.js, runtime.targetRuntime.wasm, runtime.targetRuntime.worker],
    );
    lldbWorker.postMessage(
      {
        type: 'initialize-lldb',
        generation: this.generation,
        module,
        sources,
        dapInput,
        dapOutput,
        rspInput: targetToLldb,
        rspOutput: lldbToTarget,
        assets: runtime.lldb,
      },
      [runtime.lldb.js, runtime.lldb.wasm, runtime.lldb.worker],
    );

    this.startOutputReaders(stdoutQueue, stderrQueue);
    // The dock has no stdin channel yet: an immediately closed ring reads as EOF.
    stdinQueue.close();

    await Promise.all([lldbReady, targetReady]);
    if (this.disposed) throw new Error('LLDB debug session is disposed');

    this.dap = new DapRingClient({
      input: new SharedByteQueue(dapInput),
      output: new SharedByteQueue(dapOutput),
      requestTimeoutMs: REQUEST_TIMEOUT_MS,
      onEventError: (error) => this.options.onDiagnostic(`lldb event failed: ${errorText(error)}`),
    });
    this.dap.onEvent((event) => this.handleDapEvent(event));

    const capabilities = await this.handshake();
    this.initialized = true;
    return capabilities;
  }

  private async handshake(): Promise<Record<string, unknown>> {
    const dap = this.requireDap();
    const initialized = new Promise<void>((resolve) => {
      this.resolveInitialized = resolve;
    });
    dap.start();
    const capabilities = await dap.request(
      'initialize',
      {
        clientID: 'codebro',
        clientName: 'codebro debug dock',
        adapterID: 'lldb',
        pathFormat: 'path',
        linesStartAt1: true,
        columnsStartAt1: true,
        supportsVariableType: true,
        supportsVariablePaging: true,
        supportsMemoryReferences: true,
        locale: 'en-US',
      },
      { timeoutMs: READY_TIMEOUT_MS },
    );
    const attach = dap.request(
      'attach',
      {
        program: '/workspace/program.wasm',
        stopOnEntry: this.options.stopOnEntry ?? false,
        args: [],
        env: {},
        cwd: '/workspace',
        attachCommands: [`process connect --plugin wasm wasm-messageport://${this.generation}`],
      },
      { timeoutMs: null },
    );
    // The attach response only completes after configurationDone; its failure
    // is surfaced there, but it must not be an unhandled rejection meanwhile.
    void attach.catch(() => undefined);
    await withTimeout(
      initialized,
      READY_TIMEOUT_MS,
      'LLDB did not send the DAP initialized event',
    );
    for (const breakpoint of this.options.breakpoints) {
      await this.setBreakpoints(breakpoint.path, breakpoint.lines);
    }
    await dap.request('configurationDone', {}, { timeoutMs: READY_TIMEOUT_MS });
    await attach;
    if (typeof capabilities !== 'object' || capabilities === null) return {};
    return capabilities as Record<string, unknown>;
  }

  /* ------------------------------- DAP events ----------------------------- */

  private handleDapEvent(event: DapMessage): void {
    switch (event.event) {
      case 'initialized':
        this.resolveInitialized?.();
        this.resolveInitialized = undefined;
        return;
      case 'stopped':
        this.handleStopped(event);
        return;
      case 'output':
        this.forwardAdapterOutput(event);
        return;
      case 'terminated':
      case 'exited':
        // The target worker's exit message carries the exit code and drains
        // output; LLDB's event is only a fallback for a target that never
        // reports (e.g. it was killed).
        this.scheduleTerminationFallback();
        return;
      case 'breakpoint':
        this.reportBreakpointEvent(event);
        return;
      default:
        return;
    }
  }

  private forwardAdapterOutput(event: DapMessage): void {
    const body = event.body as { output?: unknown } | undefined;
    if (typeof body?.output === 'string' && body.output.length > 0) {
      this.options.onOutput('console', body.output);
    }
  }

  private reportBreakpointEvent(event: DapMessage): void {
    const body = event.body as { breakpoint?: { line?: number; message?: string } } | undefined;
    if (body?.breakpoint?.message) {
      this.options.onDiagnostic(
        `lldb breakpoint ${body.breakpoint.line ?? '?'}: ${body.breakpoint.message}`,
      );
    }
  }

  private handleStopped(event: DapMessage): void {
    const body = (event.body ?? {}) as {
      reason?: unknown;
      threadId?: unknown;
      description?: unknown;
      hitBreakpointIds?: unknown;
    };
    const info: StopInfo = {
      reason: typeof body.reason === 'string' ? body.reason : 'breakpoint',
      ...(typeof body.threadId === 'number' ? { threadId: body.threadId } : {}),
      ...(typeof body.description === 'string' ? { description: body.description } : {}),
      ...(Array.isArray(body.hitBreakpointIds)
        ? { hitBreakpointIds: body.hitBreakpointIds.filter((id): id is number => typeof id === 'number') }
        : {}),
    };
    try {
      this.options.onStop(info);
    } finally {
      // Lifecycle events that arrived during the blocking stop are replayed
      // once this listener returns to the read loop.
      queueMicrotask(() => this.dap?.flushDeferredEvents());
    }
  }

  /* -------------------------- sync inspection API ------------------------- */

  /** Applies breakpoints from the stopped hook. */
  setBreakpointsSync(path: string, lines: number[]): { verified: boolean; line?: number; id?: number }[] {
    const body = this.requireDap().requestSync('setBreakpoints', {
      source: { path },
      breakpoints: lines.map((line) => ({ line })),
      lines,
      sourceModified: false,
    }) as { breakpoints?: { verified: boolean; line?: number; id?: number }[] };
    return body?.breakpoints ?? [];
  }

  /** Applies breakpoints from the running phase. */
  async setBreakpoints(
    path: string,
    lines: number[],
  ): Promise<{ verified: boolean; line?: number; id?: number }[]> {
    const body = (await this.requireDap().request('setBreakpoints', {
      source: { path },
      breakpoints: lines.map((line) => ({ line })),
      lines,
      sourceModified: false,
    })) as { breakpoints?: { verified: boolean; line?: number; id?: number }[] };
    return body?.breakpoints ?? [];
  }

  /** Resumes the target from the stopped hook. */
  resume(command: 'continue' | 'next' | 'stepIn' | 'stepOut', threadId?: number): void {
    this.requireDap().requestSync(command, {
      ...(threadId === undefined ? {} : { threadId }),
      singleThread: false,
    });
  }

  /**
   * Interrupts the running target (the DAP `pause` request). LLDB's pause
   * handler stops the thread it is given, so resolve one from `threads` first.
   */
  async requestPause(): Promise<void> {
    const dap = this.requireDap();
    const body = (await dap.request('threads')) as { threads?: { id?: unknown }[] } | undefined;
    const threadId = body?.threads?.find((thread) => typeof thread.id === 'number')?.id;
    await dap.request(
      'pause',
      typeof threadId === 'number' ? { threadId } : {},
      { timeoutMs: REQUEST_TIMEOUT_MS },
    );
  }

  requestThreadsSync(): unknown {
    return this.requireDap().requestSync('threads');
  }

  requestStackTraceSync(threadId: number, levels = 20): unknown {
    return this.requireDap().requestSync('stackTrace', {
      threadId,
      startFrame: 0,
      levels,
    });
  }

  requestScopesSync(frameId: number): unknown {
    return this.requireDap().requestSync('scopes', { frameId });
  }

  requestVariablesSync(variablesReference: number): unknown {
    return this.requireDap().requestSync('variables', { variablesReference });
  }

  requestEvaluateSync(expression: string, frameId?: number): unknown {
    return this.requireDap().requestSync('evaluate', {
      expression,
      ...(frameId === undefined ? {} : { frameId }),
      context: 'repl',
    });
  }

  /* ------------------------------- lifecycle ------------------------------ */

  /** Resolves when the target exits (or the session is torn down). */
  waitForTermination(): Promise<number | null> {
    return this.termination;
  }

  async disconnect(): Promise<void> {
    if (this.disposePromise) return this.disposePromise;
    this.disposed = true;
    this.disconnecting = true;
    const dap = this.dap;
    this.disposePromise = (async () => {
      try {
        if (this.initialized && dap) {
          await Promise.race([
            dap.request('disconnect', { restart: false, terminateDebuggee: true }).catch(() => undefined),
            delay(WORKER_SHUTDOWN_GRACE_MS),
          ]);
        }
      } finally {
        try {
          dap?.close();
        } catch {
          // Closing an already-failed transport is fine.
        }
        for (const queue of this.queues.splice(0)) {
          try {
            if (!queue.closed) queue.close();
          } catch {
            // Corrupt queue metadata must not prevent worker termination.
          }
        }
        this.outputAbort.abort();
        const workers = [this.lldbWorker, this.targetWorker].filter(
          (worker): worker is Worker => worker !== undefined,
        );
        for (const worker of workers) {
          try {
            worker.postMessage({ type: 'dispose', generation: this.generation });
          } catch {
            // A worker that already exited is terminated below.
          }
        }
        await Promise.race([
          Promise.allSettled(this.outputReaders),
          delay(WORKER_SHUTDOWN_GRACE_MS),
        ]);
        for (const worker of workers) worker.terminate();
        for (const dispose of this.workerDisposers.splice(0)) dispose();
        this.lldbWorker = undefined;
        this.targetWorker = undefined;
        this.dap = undefined;
        this.settleTermination(null);
      }
    })();
    return this.disposePromise;
  }

  get isDisconnecting(): boolean {
    return this.disconnecting;
  }

  /* -------------------------------- helpers ------------------------------- */

  private requireDap(): DapRingClient {
    if (!this.dap) throw new Error('LLDB debug session is not initialized');
    return this.dap;
  }

  private attachWorkerEvents(worker: Worker, kind: 'lldb' | 'target'): void {
    const listener = (event: MessageEvent<WorkerScopeMessage>): void => {
      if (this.disposed) return;
      const message = event.data;
      if (!message || typeof message !== 'object' || message.generation !== this.generation) return;
      this.handleWorkerMessage(kind, message);
    };
    const errorListener = (event: ErrorEvent): void => {
      if (this.disposed) return;
      this.options.onDiagnostic(`${kind} debug worker failed: ${event.message || 'load error'}`);
    };
    worker.addEventListener('message', listener);
    worker.addEventListener('error', errorListener);
    this.workerDisposers.push(() => {
      worker.removeEventListener('message', listener);
      worker.removeEventListener('error', errorListener);
    });
  }

  private handleWorkerMessage(kind: 'lldb' | 'target', message: WorkerScopeMessage): void {
    switch (message.type) {
      case 'output':
        if (kind === 'lldb' && typeof message.data === 'string') {
          this.options.onOutput('console', message.data);
        }
        return;
      case 'exit':
        if (kind === 'target') this.handleTargetExit(message.exitCode);
        return;
      case 'error': {
        const error = new Error(message.message || `${kind} debug worker failed`);
        if (kind === 'target') {
          this.afterTargetOutputDrained(() => this.failTermination(error));
        } else {
          this.options.onDiagnostic(error.message);
        }
        return;
      }
      default:
        return;
    }
  }

  private handleTargetExit(exitCode: number | null | undefined): void {
    this.afterTargetOutputDrained(() =>
      this.settleTermination(typeof exitCode === 'number' ? exitCode : null),
    );
  }

  private waitForReady(worker: Worker, kind: 'lldb' | 'target'): Promise<void> {
    return withTimeout(
      new Promise<void>((resolve, reject) => {
        const listener = (event: MessageEvent<WorkerScopeMessage>): void => {
          const message = event.data;
          if (!message || message.generation !== this.generation) return;
          if (message.type === 'ready' && message.worker === kind) {
            cleanup();
            resolve();
          } else if (message.type === 'error' && message.worker === kind) {
            cleanup();
            reject(new Error(message.message || `${kind} debug worker failed to start`));
          }
        };
        const errorListener = (event: ErrorEvent): void => {
          cleanup();
          reject(new Error(`${kind} debug worker failed: ${event.message || 'load error'}`));
        };
        const cleanup = (): void => {
          worker.removeEventListener('message', listener);
          worker.removeEventListener('error', errorListener);
        };
        worker.addEventListener('message', listener);
        worker.addEventListener('error', errorListener);
      }),
      READY_TIMEOUT_MS,
      `${kind} debug worker did not become ready`,
    );
  }

  private startOutputReaders(stdout: SharedByteQueue, stderr: SharedByteQueue): void {
    for (const [queue, channel] of [
      [stdout, 'stdout'],
      [stderr, 'stderr'],
    ] as const) {
      this.outputQueues.push(queue);
      this.outputReaders.push(
        (async () => {
          const decoder = new TextDecoder();
          const buffer = new Uint8Array(16 * 1024);
          try {
            while (!this.outputAbort.signal.aborted) {
              const length = await queue.read(buffer, this.outputAbort.signal);
              if (length === 0) break;
              const text = decoder.decode(buffer.subarray(0, length), { stream: true });
              if (text) this.options.onOutput(channel, text);
            }
            const tail = decoder.decode();
            if (tail) this.options.onOutput(channel, tail);
          } catch {
            // Aborted by dispose, or the queue closed at target exit.
          }
        })(),
      );
    }
  }

  /** Closes the output rings and settles termination only after readers drained. */
  private afterTargetOutputDrained(callback: () => void): void {
    if (this.terminationSettled || this.targetOutputDraining) return;
    this.targetOutputDraining = true;
    // Closing after the last write lets the readers consume what is still
    // buffered before `read` returns 0.
    for (const queue of this.outputQueues) {
      try {
        if (!queue.closed) queue.close();
      } catch {
        // A stale output channel must not suppress target exit delivery.
      }
    }
    void Promise.allSettled(this.outputReaders).then(() => {
      if (!this.disposed) callback();
    });
  }

  private settleTermination(exitCode: number | null): void {
    if (this.terminationSettled) return;
    this.terminationSettled = true;
    const resolve = this.resolveTermination;
    this.resolveTermination = undefined;
    this.rejectTermination = undefined;
    resolve?.(exitCode);
  }

  /**
   * LLDB can report the target's exit before the target worker's own exit
   * message is delivered. Give that message (and the output drain) a moment,
   * then settle without it.
   */
  private scheduleTerminationFallback(): void {
    if (this.terminationSettled) return;
    setTimeout(() => {
      if (this.terminationSettled) return;
      this.afterTargetOutputDrained(() => this.settleTermination(null));
    }, 250);
  }

  private failTermination(error: Error): void {
    if (this.terminationSettled) return;
    this.terminationSettled = true;
    const reject = this.rejectTermination;
    this.resolveTermination = undefined;
    this.rejectTermination = undefined;
    reject?.(error);
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
