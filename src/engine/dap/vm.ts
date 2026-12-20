/**
 * DAP client over a subprocess inside the unkernel guest.
 *
 * The adapter (debugpy, gdb, …) is spawned with `vm.spawn` and speaks the
 * standard Debug Adapter Protocol over its stdin/stdout with Content-Length
 * framing. Everything runs in the guest: the page only writes the source file
 * to /work, starts the adapter and exchanges DAP messages.
 */
import type { Subprocess } from 'unkernel/web';
import type { Breakpoint } from '../../types';
import { getGuest, type VmGuest } from '../vm/kernel';
import { DEBUG_ADAPTERS, type DebugAdapterSpec } from '../vm/debug';
import { ensurePackages } from '../vm/provision';
import { concatBytes, headerEndOffset } from '../vm/util';
import { DapSessionClient, toMessage } from './session';
import type { DapClientOptions } from './client';
import {
  type DapResponse,
  type DapScope,
  type DapStoppedEventBody,
} from './protocol';

/**
 * How long a single DAP request may stay unanswered before it is rejected.
 * The guest is an emulated CPU, and an adapter that starts a JVM for the
 * debuggee (the JDI adapter) can take tens of seconds to reach `initialized`
 * under load, so a healthy session must not be failed by a short deadline.
 */
const RESPONSE_TIMEOUT_MS = 180_000;

/**
 * How long `disconnect` waits for the adapter's response. Teardown kills the
 * process right after, and an adapter whose debuggee already exited (or that
 * exited itself) never answers, so this must not inherit the request timeout.
 */
const DISCONNECT_TIMEOUT_MS = 2_000;

/** The guest's 9p mount caches attributes for about a second. */
const MOUNT_CACHE_MS = 1_200;

/**
 * Guest paths each boot has already seen written from the host. A file the
 * guest read before can be cached with stale attributes, so a rewrite waits
 * out the mount cache; a file the guest has never read is seen immediately.
 */
const guestFiles = new WeakMap<VmGuest, Set<string>>();

interface DapMessage {
  seq: number;
  type: 'request' | 'response' | 'event';
  request_seq?: number;
  success?: boolean;
  command?: string;
  message?: string;
  body?: unknown;
  event?: string;
}

export class VmDebugClient extends DapSessionClient {
  protected readonly logPrefix = 'debug';

  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();
  private readonly errorDecoder = new TextDecoder();

  private proc: Subprocess | null = null;
  private writer: WritableStreamDefaultWriter<Uint8Array | string> | null = null;
  private buffer: Uint8Array<ArrayBufferLike> = new Uint8Array(0);
  private errorBuffer = '';

  constructor(options: DapClientOptions) {
    super(options, { responseTimeoutMs: RESPONSE_TIMEOUT_MS });
  }

  /* ------------------------------- lifecycle ------------------------------ */

  protected async doConnect(): Promise<void> {
    const spec = DEBUG_ADAPTERS[this.options.language];
    if (!spec) {
      const message = `No in-VM debugger is configured for ${this.options.language}.`;
      this.patch({ status: 'error', error: message });
      throw new Error(message);
    }
    this.intentionalClose = false;
    this.ready = false;
    this.buffer = new Uint8Array(0);
    this.errorBuffer = '';
    this.patch({ status: 'connecting', error: undefined, frames: [], variables: [] });

    try {
      this.appendConsole([`[debug] installing ${spec.packages.join(' ') || 'nothing'} in the guest`]);
      await ensurePackages(spec.packages);
      if (this.abandoned()) return;
      const file = await this.startAdapter(spec);
      if (!file) return;
      await this.handshake(spec.launch(file), this.options.language);
      if (this.abandoned()) {
        this.abandon();
        return;
      }
      this.patch({ status: this.current.status === 'paused' ? 'paused' : 'running' });
    } catch (error) {
      // A stop pressed while the session was starting is not a failure: the
      // dock already shows `terminated`, and the adapter must not spawn.
      if (this.abandoned()) {
        this.abandon();
        return;
      }
      const message = toMessage(error);
      this.appendConsole([`[debug] ${message}`]);
      this.patch({ status: 'error', error: message });
      this.abandon();
      throw error instanceof Error ? error : new Error(message);
    }
  }

  /**
   * Prepares the guest and starts the adapter, returning the guest path of the
   * source. Returns null when the session was stopped during preparation, in
   * which case no adapter process was started.
   */
  private async startAdapter(spec: DebugAdapterSpec): Promise<string | null> {
    const guest = await getGuest();
    const file = await this.writeSource(guest);
    if (this.abandoned()) return null;
    await this.prepareAdapter(spec, guest, file);
    if (this.abandoned()) return null;
    const args = typeof spec.args === 'function' ? spec.args(file) : spec.args;
    const proc = await guest.vm.spawn(spec.command, args, {
      pty: false,
      cwd: '/work',
      env: {
        PYTHONUNBUFFERED: '1',
        PYTHONDONTWRITEBYTECODE: '1',
        ...spec.env,
      },
    });
    this.proc = proc;
    this.writer = proc.stdin.getWriter();
    this.pump(proc);
    this.watchExit(proc);
    return file;
  }

  /** True once the session was stopped while it was still starting. */
  private abandoned(): boolean {
    return this.intentionalClose;
  }

  /** Kills the adapter process, if one was started. */
  private abandon(): void {
    this.proc?.kill();
    this.proc = null;
    this.writer = null;
  }

  protected async closeTransport(): Promise<void> {
    // A session that already ended has no adapter left to answer `disconnect`,
    // and one that is still starting has no adapter at all yet; waiting for
    // either would stall Stop (and the dock's close) for the request timeout.
    if (
      this.current.status !== 'terminated' &&
      this.current.status !== 'error' &&
      this.current.status !== 'connecting'
    ) {
      try {
        await this.request('disconnect', { terminateDebuggee: true }, DISCONNECT_TIMEOUT_MS);
      } catch {
        // The adapter may already be gone; the process teardown below is final.
      }
    }
    try {
      await this.writer?.close();
    } catch {
      // stdin is already closed.
    }
    this.writer = null;
    this.proc?.kill();
    this.proc = null;
  }

  /** Writes the source into the guest's /work and returns its guest path. */
  private async writeSource(guest: VmGuest): Promise<string> {
    const file = this.file();
    // The guest sees the host's /work MemoryFs mounted at /work, so a guest
    // path is the host path without that prefix.
    const mountPath = file.startsWith('/work/') ? file.slice('/work'.length) : file;
    const slash = mountPath.lastIndexOf('/');
    if (slash > 0) guest.work.mkdirp(mountPath.slice(0, slash));
    let seen = guestFiles.get(guest);
    if (!seen) {
      seen = new Set();
      guestFiles.set(guest, seen);
    }
    const cached = seen.has(mountPath);
    guest.work.writeFile(mountPath, this.encoder.encode(this.source()), { mode: 0o644 });
    seen.add(mountPath);
    // The guest's 9p mount caches attributes for about a second, so only a
    // path it has already looked at can still resolve to the old content.
    if (cached) await new Promise((resolve) => setTimeout(resolve, MOUNT_CACHE_MS));
    return file;
  }

  /** Runs the adapter's optional build step (e.g. compiling a Go debug binary). */
  private async prepareAdapter(
    spec: DebugAdapterSpec,
    guest: VmGuest,
    file: string,
  ): Promise<void> {
    const prepared = await spec.prepare?.(file, this.source());
    if (!prepared) return;
    const commands = Array.isArray(prepared) ? prepared : [prepared];
    for (const prepare of commands) {
      this.appendConsole([[prepare.command, ...prepare.args].join(' ')]);
      const result = await guest.vm.exec(prepare.command, prepare.args, {
        cwd: '/work',
        env: prepare.env ?? spec.env,
        input: prepare.input,
      });
      if (result.exitCode === 0) continue;
      const detail = (result.stderr || result.stdout).trim();
      throw new Error(
        `Preparing the debugger failed (exit ${result.exitCode})${detail ? `: ${detail}` : ''}`,
      );
    }
  }

  private source(): string {
    return this.options.getSource?.() ?? this.options.code ?? '';
  }

  private file(): string {
    return this.options.file ?? '/work/solution.txt';
  }

  /* ------------------------------- transport ------------------------------ */

  protected sendRequest(
    seq: number,
    command: string,
    args: Record<string, unknown> | undefined,
  ): Promise<void> {
    if (!this.writer) {
      return Promise.reject(
        new Error(`Cannot send '${command}': the debugger is not connected`),
      );
    }
    return this.write({ seq, type: 'request', command, arguments: args });
  }

  private async write(message: Record<string, unknown>): Promise<void> {
    const writer = this.writer;
    if (!writer) throw new Error('The debug adapter is not running');
    const body = this.encoder.encode(JSON.stringify(message));
    const header = this.encoder.encode(`Content-Length: ${body.length}\r\n\r\n`);
    await writer.write(concatBytes(header, body));
  }

  private pump(proc: Subprocess): void {
    void this.pumpStream(proc.stdout, (value) => {
      this.buffer = concatBytes(this.buffer, value);
      this.drain();
    });
    // stderr is not DAP; keep reading it so a chatty adapter cannot block on
    // a full pipe, and surface it in the console.
    void this.pumpStream(proc.stderr, (value) => this.appendErrorOutput(value));
  }

  private async pumpStream(
    stream: ReadableStream<Uint8Array>,
    onChunk: (value: Uint8Array) => void,
  ): Promise<void> {
    const reader = stream.getReader();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        onChunk(value);
      }
    } catch {
      // The stream was cancelled when the adapter exited.
    }
  }

  private watchExit(proc: Subprocess): void {
    void proc.ended.then(
      () => {
        if (this.intentionalClose || this.proc !== proc) return;
        this.ready = false;
        this.failPending(new Error('The debug adapter exited'));
        this.failEventWaiters(new Error('The debug adapter exited'));
        this.flushOutput();
        this.patch({ status: 'terminated', threadId: undefined, frames: [], variables: [] });
        this.proc = null;
        this.writer = null;
      },
      () => undefined,
    );
  }

  private drain(): void {
    for (;;) {
      const headerEnd = headerEndOffset(this.buffer);
      if (headerEnd < 0) return;
      const header = this.decoder.decode(this.buffer.slice(0, headerEnd));
      const length = Number(/Content-Length:\s*(\d+)/i.exec(header)?.[1] ?? NaN);
      if (!Number.isFinite(length)) {
        this.buffer = this.buffer.slice(headerEnd + 4);
        continue;
      }
      const start = headerEnd + 4;
      if (this.buffer.length < start + length) return;
      const body = this.decoder.decode(this.buffer.slice(start, start + length));
      this.buffer = this.buffer.slice(start + length);
      let message: DapMessage;
      try {
        message = JSON.parse(body) as DapMessage;
      } catch {
        this.appendConsole(['[debug] dropped an unparseable DAP message']);
        continue;
      }
      this.handleMessage(message);
    }
  }

  private handleMessage(message: DapMessage): void {
    if (message.type === 'response') {
      this.handleResponse(message as unknown as DapResponse);
      return;
    }
    if (message.type === 'event') {
      this.handleEvent({ type: 'event', event: message.event ?? '', body: message.body });
      return;
    }
    // Reverse requests (runInTerminal, startDebugging) are not supported.
    if (message.type === 'request') {
      void this.write({
        seq: this.nextSeq(),
        type: 'response',
        request_seq: message.seq,
        success: false,
        command: message.command,
        message: 'codebro does not support reverse DAP requests',
      }).catch(() => undefined);
    }
  }

  /* -------------------------------- commands ------------------------------ */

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
    // Restore the user's breakpoints once execution stops again.
    const restore = (): void => {
      if (this.current.status !== 'paused') return;
      void this.setBreakpoints(file, existing).catch(() => undefined);
    };
    const unsubscribe = this.subscribe(() => {
      restore();
      unsubscribe();
    });
  }

  /* -------------------------------- hooks --------------------------------- */

  protected shouldIgnoreStop(body: DapStoppedEventBody): boolean {
    return DEBUG_ADAPTERS[this.options.language]?.ignoreStop?.(body) ?? false;
  }

  protected evaluateContext(): string {
    return DEBUG_ADAPTERS[this.options.language]?.evaluateContext ?? 'repl';
  }

  protected includeScope(scope: DapScope): boolean {
    // Registers are a scope of their own in native debuggers; the dock shows
    // one flat variable list, so leave them out and keep locals and arguments.
    return super.includeScope(scope) && scope.presentationHint !== 'registers';
  }

  /* --------------------------------- state -------------------------------- */

  private appendErrorOutput(chunk: Uint8Array): void {
    this.errorBuffer += this.errorDecoder.decode(chunk, { stream: true });
    const parts = this.errorBuffer.split(/\r?\n/);
    this.errorBuffer = parts.pop() ?? '';
    const lines = parts
      .filter((line) => line.trim().length > 0)
      .map((line) => `[debug] ${line}`);
    if (lines.length > 0) this.appendConsole(lines);
  }

  protected flushOutput(): void {
    if (this.errorBuffer.length > 0) {
      this.appendConsole([`[debug] ${this.errorBuffer}`]);
      this.errorBuffer = '';
    }
    super.flushOutput();
  }
}
