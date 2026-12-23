/**
 * Shared DAP session state machine for the debug clients in this folder.
 *
 * A transport (the debugium WebSocket bridge, or a wasm debug worker) only
 * sends request frames and drives the connection lifecycle. Everything else - matching responses, waiting for events,
 * breakpoints, stopped-state inspection and console buffering - lives here so
 * the two clients cannot drift apart.
 */
import type {
  Breakpoint,
  DebugStackFrame,
  DebugVariable,
} from '../../types';
import type { DapClientOptions, ExpandableDebugClient } from './client';
import { DebugSessionEmitter } from './emitter';
import {
  type DapBreakpoint,
  type DapCapabilities,
  type DapEvaluateBody,
  type DapEvent,
  type DapOutputEventBody,
  type DapResponse,
  type DapScope,
  type DapScopesBody,
  type DapSetBreakpointsBody,
  type DapStackFrame,
  type DapStackTraceBody,
  type DapStoppedEventBody,
  type DapThreadsBody,
  type DapVariable,
  type DapVariablesBody,
} from './protocol';

/** How long a single DAP request or event wait may stay unanswered. */
interface DapSessionTimings {
  responseTimeoutMs: number;
}

/** Console scrollback kept in the session state. */
const MAX_CONSOLE_LINES = 500;
/**
 * Internal stops resumed past per session. The cap keeps an adapter that
 * keeps reporting them from looping forever.
 */
const MAX_IGNORED_STOPS = 32;

interface PendingRequest {
  command: string;
  resolve(body: unknown): void;
  reject(error: Error): void;
  timer: ReturnType<typeof setTimeout>;
}

interface EventWaiter {
  event: string;
  resolve(event: DapEvent): void;
  reject(error: Error): void;
  timer: ReturnType<typeof setTimeout>;
}

export function toMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return String(error);
}

function toDebugVariable(variable: DapVariable): DebugVariable {
  return {
    name: variable.name,
    value: variable.value,
    type: variable.type,
    variablesReference: variable.variablesReference ?? 0,
  };
}

function toDebugStackFrame(frame: DapStackFrame): DebugStackFrame {
  return {
    id: frame.id,
    name: frame.name,
    file: frame.source?.path,
    line: frame.line,
    column: frame.column,
  };
}

export abstract class DapSessionClient extends DebugSessionEmitter implements ExpandableDebugClient {
  protected readonly options: DapClientOptions;
  /** In-flight requests, keyed by the sequence number we sent. */
  protected readonly pending = new Map<number, PendingRequest>();
  /** True once the adapter completed its handshake and can take requests. */
  protected ready = false;
  /** Set while we tear the session down so late transport events are ignored. */
  protected intentionalClose = false;

  private readonly responseTimeoutMs: number;
  protected readonly breakpointsByFile = new Map<string, Breakpoint[]>();
  private seq = 0;
  private eventWaiters: EventWaiter[] = [];
  private consoleBuffer = '';
  private stopVersion = 0;
  private ignoredStops = 0;
  private pendingStep: 'next' | 'stepIn' | 'stepOut' | null = null;
  private connectPromise: Promise<void> | null = null;
  /** The top frame of the last published stop, to judge internal stops. */
  private lastPausedFrame?: DebugStackFrame;

  constructor(options: DapClientOptions, timings: DapSessionTimings) {
    super();
    this.options = options;
    this.responseTimeoutMs = timings.responseTimeoutMs;
  }

  /** Console tag for adapter-level diagnostics, e.g. `[debug]`. */
  protected abstract readonly logPrefix: string;

  /* ------------------------------- lifecycle ------------------------------ */

  /**
   * Starts loading the runtime before `connect`. Transports that can start
   * their adapter early override it; the rest have nothing to warm.
   */
  prewarm(): void {}

  async connect(): Promise<void> {
    if (this.connectPromise) return this.connectPromise;
    // A live session owns the transport. Connecting again would spawn a second
    // adapter and orphan the first; a reconnect starts from idle/terminated/error.
    if (this.current.status === 'running' || this.current.status === 'paused') return;
    this.lastPausedFrame = undefined;
    this.ignoredStops = 0;
    this.pendingStep = null;
    this.connectPromise = this.doConnect().finally(() => {
      this.connectPromise = null;
    });
    return this.connectPromise;
  }

  /** Opens the transport and runs the DAP handshake. */
  protected abstract doConnect(): Promise<void>;

  async disconnect(): Promise<void> {
    this.intentionalClose = true;
    this.ready = false;
    await this.closeTransport();
    this.failPending(new Error('Debugger disconnected'));
    this.failEventWaiters(new Error('Debugger disconnected'));
    this.flushConsoleBuffer();
    this.flushOutput();
    this.patch({
      status: 'terminated',
      threadId: undefined,
      frames: [],
      variables: [],
      breakpoints: [],
      error: undefined,
    });
  }

  /** Tears down the transport; the shared state is reset by `disconnect`. */
  protected abstract closeTransport(): Promise<void>;

  /* ------------------------------- commands ------------------------------- */

  abstract runToCursor(file: string, line: number): Promise<void>;

  async setBreakpoints(file: string, breakpoints: Breakpoint[]): Promise<void> {
    this.breakpointsByFile.set(file, breakpoints.map((breakpoint) => ({ ...breakpoint })));
    if (!this.canSendBreakpoints()) return;
    await this.sendBreakpoints(file, breakpoints);
  }

  /** Whether the transport is ready to carry a `setBreakpoints` request. */
  protected canSendBreakpoints(): boolean {
    return this.ready;
  }

  async continue(): Promise<void> {
    await this.resume('continue');
  }

  async pause(): Promise<void> {
    await this.request('pause', { threadId: this.threadId() });
  }

  async stepOver(): Promise<void> {
    await this.resume('next');
  }

  async stepIn(): Promise<void> {
    await this.resume('stepIn');
  }

  async stepOut(): Promise<void> {
    await this.resume('stepOut');
  }

  async evaluate(expression: string): Promise<string> {
    const frameId = this.current.frames[0]?.id;
    const body = await this.request<DapEvaluateBody>('evaluate', {
      expression,
      frameId,
      context: this.evaluateContext(),
    });
    return body?.result ?? '';
  }

  /** DAP context for the expression box. */
  protected evaluateContext(): string {
    return 'repl';
  }

  async variables(frameId: number): Promise<DebugVariable[]> {
    const scopes = await this.request<DapScopesBody>('scopes', { frameId });
    const expandable = (scopes?.scopes ?? []).filter((scope) => this.includeScope(scope));
    const groups = await Promise.all(
      expandable.map((scope) =>
        this.request<DapVariablesBody>('variables', {
          variablesReference: scope.variablesReference,
        }),
      ),
    );
    return groups.flatMap((group) => (group?.variables ?? []).map(toDebugVariable));
  }

  /** Whether a scope's children are shown in the flat variable list. */
  protected includeScope(scope: DapScope): boolean {
    return scope.variablesReference > 0;
  }

  async expandVariable(variablesReference: number): Promise<DebugVariable[]> {
    const body = await this.request<DapVariablesBody>('variables', { variablesReference });
    return (body?.variables ?? []).map(toDebugVariable);
  }

  /* --------------------------- request plumbing --------------------------- */

  /**
   * Sends one DAP request frame. Transports throw or reject when the
   * connection is gone; a failed write rejects the pending request instead of
   * leaving it to time out.
   */
  protected abstract sendRequest(
    seq: number,
    command: string,
    args: Record<string, unknown> | undefined,
  ): void | Promise<void>;

  /** Allocates the next outgoing DAP sequence number. */
  protected nextSeq(): number {
    return ++this.seq;
  }

  protected request<T>(
    command: string,
    args?: Record<string, unknown>,
    timeoutMs: number = this.responseTimeoutMs,
  ): Promise<T> {
    const seq = this.nextSeq();
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(seq);
        reject(new Error(`DAP '${command}' timed out after ${timeoutMs / 1000}s`));
      }, timeoutMs);

      const fail = (error: unknown): void => {
        clearTimeout(timer);
        this.pending.delete(seq);
        reject(error instanceof Error ? error : new Error(String(error)));
      };

      this.pending.set(seq, {
        command,
        resolve: (body) => resolve(body as T),
        reject,
        timer,
      });

      try {
        const sent = this.sendRequest(seq, command, args);
        if (sent) void sent.catch(fail);
      } catch (error) {
        fail(error);
      }
    });
  }

  protected handleResponse(response: DapResponse): void {
    const pending = this.pending.get(response.request_seq);
    if (!pending) return;
    this.pending.delete(response.request_seq);
    clearTimeout(pending.timer);
    if (response.success) pending.resolve(response.body);
    else pending.reject(new Error(response.message ?? `${response.command} failed`));
  }

  protected waitForEvent(event: string): Promise<DapEvent> {
    return new Promise<DapEvent>((resolve, reject) => {
      const waiter: EventWaiter = {
        event,
        resolve,
        reject,
        timer: setTimeout(() => {
          this.eventWaiters = this.eventWaiters.filter((entry) => entry !== waiter);
          reject(new Error(`Timed out waiting for the DAP '${event}' event`));
        }, this.responseTimeoutMs),
      };
      this.eventWaiters.push(waiter);
    });
  }

  protected failPending(error: Error): void {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
  }

  protected failEventWaiters(error: Error): void {
    for (const waiter of this.eventWaiters) {
      clearTimeout(waiter.timer);
      waiter.reject(error);
    }
    this.eventWaiters = [];
  }

  /* --------------------------------- events ------------------------------- */

  private readonly eventHandlers: Record<string, (event: DapEvent) => void> = {
    stopped: (event) => void this.onStopped((event.body ?? {}) as DapStoppedEventBody),
    continued: () => this.onContinued(),
    output: (event) => this.onOutput((event.body ?? {}) as DapOutputEventBody),
    terminated: () => this.onTerminated(),
    breakpoint: (event) => this.onBreakpointEvent(event),
    thread: (event) => this.onThreadEvent(event),
  };

  protected handleEvent(event: DapEvent): void {
    this.resolveEventWaiter(event);
    this.eventHandlers[event.event]?.(event);
  }

  private resolveEventWaiter(event: DapEvent): void {
    const waiter = this.eventWaiters.find((entry) => entry.event === event.event);
    if (!waiter) return;
    this.eventWaiters = this.eventWaiters.filter((entry) => entry !== waiter);
    clearTimeout(waiter.timer);
    waiter.resolve(event);
  }

  private onContinued(): void {
    // The error, if any, described the frame that is no longer current.
    this.patch({ status: 'running', frames: [], variables: [], error: undefined });
  }

  private onTerminated(): void {
    this.stopVersion += 1;
    this.flushConsoleBuffer();
    this.flushOutput();
    this.patch({
      status: 'terminated',
      threadId: undefined,
      frames: [],
      variables: [],
      error: undefined,
    });
  }

  private onBreakpointEvent(event: DapEvent): void {
    const breakpoint = (event.body as { breakpoint?: DapBreakpoint } | undefined)?.breakpoint;
    if (!breakpoint?.message) return;
    this.appendConsole([`${this.logPrefix} breakpoint ${breakpoint.line ?? '?'}: ${breakpoint.message}`]);
  }

  private onThreadEvent(event: DapEvent): void {
    const body = event.body as { reason?: string; threadId?: number } | undefined;
    if (body?.reason !== 'started' || body.threadId === undefined) return;
    this.patch({ threadId: body.threadId });
  }

  private onOutput(body: DapOutputEventBody): void {
    if (typeof body.output !== 'string' || body.output.length === 0) return;
    this.consoleBuffer += body.output;
    const parts = this.consoleBuffer.split(/\r?\n/);
    this.consoleBuffer = parts.pop() ?? '';
    const lines = parts.filter((line) => line.length > 0);
    if (lines.length > 0) this.appendConsole(lines);
  }

  /** Emits the trailing output line that never got its newline. */
  private flushConsoleBuffer(): void {
    const line = this.consoleBuffer;
    this.consoleBuffer = '';
    if (line.trim().length > 0) this.appendConsole([line]);
  }

  private async onStopped(body: DapStoppedEventBody): Promise<void> {
    const version = ++this.stopVersion;
    try {
      const threadId = await this.resolveThreadId(body.threadId);
      const frames = await this.fetchFrames(threadId);
      if (!this.isCurrentStop(version)) return;
      // An adapter may ask to ignore a stop it considers its own bookkeeping
      // (lldb reports its single-step traps as `watchpoint -1`). Only ignore
      // it when it is still at the last published location: a stop that moved
      // is the step's real destination and must be shown.
      if (this.shouldIgnoreStop(body) && this.isInternalStopLocation(frames[0])) {
        if (await this.resumePastInternalStop(body, threadId)) return;
        if (!this.isCurrentStop(version)) return;
      }
      this.pendingStep = null;
      this.ignoredStops = 0;
      // Load the top frame's variables before publishing the paused state:
      // subscribers (the dock, the e2e harness) read a paused snapshot as a
      // whole, and a pause with no variables yet is a half-written state.
      const variables = await this.loadTopFrameVariables(frames[0]);
      if (!this.isCurrentStop(version)) return;
      this.lastPausedFrame = frames[0];
      this.patch({ status: 'paused', threadId, frames, variables, error: undefined });
    } catch (error) {
      this.handleStopError(version, error);
    }
  }

  /**
   * Whether the adapter raised this stop for its own bookkeeping (its
   * `ignoreStop` filter), e.g. lldb finishing a single step over an internal
   * dynamic-loader breakpoint.
   */
  protected shouldIgnoreStop(_body: DapStoppedEventBody): boolean {
    return false;
  }

  /**
   * Whether an ignored stop is still where the last published stop was. A
   * frame without a source location (a debugger-internal address) is always
   * internal; a frame that moved is a real stop.
   */
  private isInternalStopLocation(frame: DebugStackFrame | undefined): boolean {
    if (!frame?.file) return true;
    const previous = this.lastPausedFrame;
    if (!previous) return false;
    return frame.file === previous.file && frame.line === previous.line;
  }

  /** Resumes past an internal stop and returns true when it was skipped. */
  private async resumePastInternalStop(
    body: DapStoppedEventBody,
    threadId: number,
  ): Promise<boolean> {
    if (this.ignoredStops >= MAX_IGNORED_STOPS) {
      this.appendConsole([`${this.logPrefix} too many internal stops; showing this one`]);
      return false;
    }
    this.ignoredStops += 1;
    this.appendConsole([
      `${this.logPrefix} skipped an internal stop (${body.description ?? body.reason})`,
    ]);
    try {
      // While a step is in flight, re-issuing it lets lldb finish the step
      // plan; a plain continue would resume the stuck plan without ever
      // reporting its destination.
      if (this.pendingStep) {
        await this.request(this.pendingStep, { threadId, singleThread: false });
      } else {
        await this.request('continue', { threadId, singleThread: false });
      }
      return true;
    } catch (error) {
      this.appendConsole([
        `${this.logPrefix} could not resume past an internal stop: ${toMessage(error)}`,
      ]);
      return false;
    }
  }

  private async resolveThreadId(threadId?: number): Promise<number> {
    if (threadId !== undefined) return threadId;
    if (this.current.threadId !== undefined) return this.current.threadId;
    const threads = await this.request<DapThreadsBody>('threads');
    return threads?.threads[0]?.id ?? 1;
  }

  private async fetchFrames(threadId: number): Promise<DebugStackFrame[]> {
    const trace = await this.request<DapStackTraceBody>('stackTrace', {
      threadId,
      startFrame: 0,
      levels: 20,
    });
    return (trace?.stackFrames ?? []).map(toDebugStackFrame);
  }

  private isCurrentStop(version: number): boolean {
    return version === this.stopVersion;
  }

  private async loadTopFrameVariables(frame: DebugStackFrame | undefined): Promise<DebugVariable[]> {
    if (!frame) return [];
    try {
      return await this.variables(frame.id);
    } catch (error) {
      this.appendConsole([
        `${this.logPrefix} could not read variables: ${toMessage(error)}`,
      ]);
      return [];
    }
  }

  private handleStopError(version: number, error: unknown): void {
    if (!this.isCurrentStop(version)) return;
    this.patch({
      status: 'paused',
      frames: [],
      variables: [],
      error: `Could not inspect the paused frame: ${toMessage(error)}`,
    });
  }

  /* ------------------------------- requests ------------------------------- */

  protected threadId(): number {
    return this.current.threadId ?? 1;
  }

  private async resume(command: 'continue' | 'next' | 'stepIn' | 'stepOut'): Promise<void> {
    const previous = this.current.status;
    this.pendingStep = command === 'continue' ? null : command;
    this.patch({ status: 'running' });
    try {
      await this.request(command, { threadId: this.threadId(), singleThread: false });
    } catch (error) {
      this.pendingStep = null;
      if (this.current.status === 'running') this.patch({ status: previous });
      throw error;
    }
  }

  private async sendBreakpoints(file: string, breakpoints: Breakpoint[]): Promise<void> {
    const body = await this.request<DapSetBreakpointsBody | undefined>('setBreakpoints', {
      source: { path: file },
      breakpoints: breakpoints.map((breakpoint) => ({
        line: breakpoint.line,
        condition: breakpoint.condition,
        logMessage: breakpoint.logMessage,
      })),
      lines: breakpoints.map((breakpoint) => breakpoint.line),
    });
    const answered = body?.breakpoints;
    if (answered) {
      // The dock and the editor gutter show which requested breakpoints the
      // adapter actually accepted, so a silent rejection does not look active.
      this.patch({
        // Keyed by the requested line: the dock row and the gutter marker are
        // the requested breakpoint, and an adapter may resolve it elsewhere.
        breakpoints: breakpoints.map((breakpoint, index) => {
          const result = answered[index];
          return {
            line: breakpoint.line,
            verified: result?.verified ?? false,
            ...(result?.message ? { message: result.message } : {}),
          };
        }),
      });
    }
    for (const breakpoint of answered ?? []) {
      if (!breakpoint.verified && breakpoint.message) {
        this.appendConsole([
          `${this.logPrefix} breakpoint ${breakpoint.line ?? '?'} rejected: ${breakpoint.message}`,
        ]);
      }
    }
  }

  /* ------------------------------- handshake ------------------------------ */

  protected async handshake(
    launchArguments: Record<string, unknown>,
    adapterID: string,
  ): Promise<void> {
    // Register the waiter before `initialize`: a fast adapter may emit
    // `initialized` as soon as it answers.
    const initialized = this.waitForEvent('initialized');
    // The waiter rejects on disconnect or timeout. When the request below
    // fails first the handshake is abandoned, so keep that rejection from
    // surfacing as an unhandled error; awaiting it later still throws.
    initialized.catch(() => undefined);
    const capabilities = await this.request<DapCapabilities>('initialize', {
      clientID: 'codebro',
      clientName: 'codebro debug dock',
      adapterID,
      locale: 'en-US',
      linesStartAt1: true,
      columnsStartAt1: true,
      pathFormat: 'path',
      supportsVariableType: true,
      supportsVariablePaging: false,
      supportsRunInTerminalRequest: false,
    });

    const launch = this.request<unknown>('launch', launchArguments);
    // Avoid an unhandled rejection if waiting for `initialized` fails first.
    void launch.catch(() => undefined);

    await initialized;
    for (const [file, breakpoints] of this.breakpointsByFile) {
      try {
        await this.sendBreakpoints(file, breakpoints);
      } catch (error) {
        this.appendConsole([
          `${this.logPrefix} could not set breakpoints: ${toMessage(error)}`,
        ]);
      }
    }
    await this.request('setExceptionBreakpoints', { filters: [] }).catch((error: unknown) => {
      this.appendConsole([
        `${this.logPrefix} setExceptionBreakpoints failed: ${toMessage(error)}`,
      ]);
    });
    await this.request('configurationDone', {}).catch((error: unknown) => {
      this.appendConsole([
        `${this.logPrefix} configurationDone failed: ${toMessage(error)}`,
      ]);
    });
    await launch;

    this.ready = true;
    if (capabilities?.exceptionBreakpointFilters?.length) {
      this.appendConsole([
        `${this.logPrefix} exception filters: ${capabilities.exceptionBreakpointFilters
          .map((filter) => filter.label)
          .join(', ')}`,
      ]);
    }
  }

  /* --------------------------------- state -------------------------------- */

  protected appendConsole(lines: string[]): void {
    this.patch({ console: [...this.current.console, ...lines].slice(-MAX_CONSOLE_LINES) });
  }

  protected flushOutput(): void {
    if (this.consoleBuffer.length === 0) return;
    this.appendConsole([this.consoleBuffer]);
    this.consoleBuffer = '';
  }
}
