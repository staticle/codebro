import type {
  DebugClient,
  DebugClientConfig,
  DebugVariable,
  Problem,
  WebSocketLike,
} from '../../types';
import { entryName } from '../driver';
import { DapSessionClient, toMessage } from './session';
import {
  isDapEvent,
  isDapResponse,
  type BridgeClientFrame,
  type BridgeServerFrame,
  type DapMessage,
  type DapResponse,
} from './protocol';

/** How long a single DAP request may stay unanswered before it is rejected. */
const RESPONSE_TIMEOUT_MS = 15_000;

/**
 * Extra options understood by the DAP clients. They are optional extensions of
 * the shared `DebugClientConfig`, so the public factory can keep its narrow
 * signature while the dock still hands over the source being debugged.
 */
export interface DapClientOptions extends DebugClientConfig {
  /** Source text, read lazily when a session is launched so it is never stale. */
  getSource?: () => string;
  /** Direct source text fallback when no getter is provided. */
  code?: string;
  /** Path of the file the debugger sees, used for breakpoints and launch args. */
  file?: string;
  /** Active problem, used for launch metadata. */
  problem?: Problem;
}

/**
 * Optional capability implemented by the debug clients in this folder: load
 * the children of a structured variable by its DAP `variablesReference`.
 */
export interface ExpandableDebugClient extends DebugClient {
  expandVariable(variablesReference: number): Promise<DebugVariable[]>;
}

export function supportsVariableExpansion(client: DebugClient): client is ExpandableDebugClient {
  return typeof (client as Partial<ExpandableDebugClient>).expandVariable === 'function';
}

/** The WebSocketLike contract plus the close hook native sockets provide. */
interface SocketLike extends WebSocketLike {
  onclose?: ((event: unknown) => void) | null;
}

function extractSessionId(value: unknown): string | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const record = value as Record<string, unknown>;
  for (const key of ['id', 'session_id', 'sessionId']) {
    const candidate = record[key];
    if (typeof candidate === 'string' && candidate.length > 0) return candidate;
  }
  for (const key of ['session', 'data', 'result']) {
    const nested = extractSessionId(record[key]);
    if (nested) return nested;
  }
  return undefined;
}

/**
 * DAP client for the debugium bridge: WebSocket transport for DAP traffic and
 * REST for session creation. It keeps a pending-request map keyed by sequence
 * number, emits immutable `DebugSessionState` snapshots and enriches a paused
 * session with stack frames, scopes and variables.
 */
export class DapDebugClient extends DapSessionClient {
  protected readonly logPrefix = 'debugium';

  private socket: SocketLike | null = null;
  private socketOpen = false;
  private sessionId?: string;
  private reconnectUsed = false;

  constructor(options: DapClientOptions) {
    super(options, { responseTimeoutMs: RESPONSE_TIMEOUT_MS });
    this.sessionId = options.sessionId;
  }

  /* ------------------------------- lifecycle ------------------------------ */

  protected async doConnect(): Promise<void> {
    if (this.socketOpen) return;
    this.intentionalClose = false;
    this.reconnectUsed = false;
    this.ready = false;
    this.patch({ status: 'connecting', error: undefined });

    try {
      const sessionId = await this.ensureSession();
      if (this.abandoned()) {
        await this.closeTransport();
        return;
      }
      await this.openSocket(sessionId);
      if (this.abandoned()) {
        await this.closeTransport();
        return;
      }
      await this.handshake(this.launchArguments(), 'debugium');
      if (this.abandoned()) {
        await this.closeTransport();
        return;
      }
      this.patch({ status: this.current.status === 'paused' ? 'paused' : 'running' });
    } catch (error) {
      if (this.abandoned()) {
        this.socket?.close();
        this.socket = null;
        this.socketOpen = false;
        return;
      }
      const message = toMessage(error);
      this.intentionalClose = true;
      this.socket?.close();
      this.socket = null;
      this.socketOpen = false;
      this.appendConsole([`[debugium] ${message}`]);
      this.patch({ status: 'error', error: message });
      throw error instanceof Error ? error : new Error(message);
    }
  }

  /** True once the session was stopped while it was still starting. */
  private abandoned(): boolean {
    return this.intentionalClose;
  }

  protected async closeTransport(): Promise<void> {
    if (this.socket && this.socketOpen) {
      try {
        const frame: BridgeClientFrame = {
          session_id: this.sessionId ?? '',
          command: 'disconnect',
          arguments: { terminateDebuggee: true },
        };
        this.socket.send(JSON.stringify(frame));
      } catch {
        // Best effort: the socket is torn down right below anyway.
      }
    }
    this.socket?.close();
    this.socket = null;
    this.socketOpen = false;
    if (!this.options.sessionId) this.sessionId = undefined;
  }

  private async ensureSession(): Promise<string> {
    if (this.sessionId) return this.sessionId;
    const response = await this.fetchJson<unknown>('/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this.sessionLaunchBody()),
    });
    const id = extractSessionId(response);
    if (!id) throw new Error('debugium did not return a session id from POST /sessions');
    this.sessionId = id;
    return id;
  }

  private baseUrl(): string {
    return this.options.baseUrl.replace(/\/+$/, '');
  }

  private url(path: string): string {
    return `${this.baseUrl()}${path}`;
  }

  private async fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
    const fetchImpl = this.options.fetchImpl ?? globalThis.fetch;
    const response = await fetchImpl(this.url(path), init);
    if (!response.ok) {
      throw new Error(`${init?.method ?? 'GET'} ${path} failed (${response.status} ${response.statusText})`);
    }
    if (response.status === 204) return undefined as T;
    const text = await response.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  }

  private source(): string {
    return this.options.getSource?.() ?? this.options.code ?? '';
  }

  private file(): string {
    return this.options.file ?? 'solution.txt';
  }

  private sessionLaunchBody(): Record<string, unknown> {
    const problem = this.options.problem;
    return {
      language: this.options.language,
      source: this.file(),
      code: this.source(),
      ...(problem
        ? {
            problem: {
              id: problem.id,
              slug: problem.slug,
              title: problem.title,
              functionName: entryName(this.options.language, problem.functionName),
              params: problem.params.map((param) => param.name),
            },
          }
        : {}),
    };
  }

  private launchArguments(): Record<string, unknown> {
    const problem = this.options.problem;
    return {
      language: this.options.language,
      program: this.file(),
      source: this.file(),
      code: this.source(),
      stopOnEntry: false,
      ...(problem
        ? {
            problem: {
              id: problem.id,
              slug: problem.slug,
              title: problem.title,
              functionName: entryName(this.options.language, problem.functionName),
              params: problem.params.map((param) => param.name),
            },
          }
        : {}),
    };
  }

  private openSocket(sessionId: string): Promise<void> {
    const factory =
      this.options.wsFactory ??
      ((url: string): WebSocketLike => new WebSocket(url) as unknown as WebSocketLike);
    const socket = factory(`${this.baseUrl()}/ws?session=${encodeURIComponent(sessionId)}`) as SocketLike;
    this.socket = socket;
    this.socketOpen = false;

    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error('Timed out opening the debugger WebSocket'));
      }, RESPONSE_TIMEOUT_MS);

      const finish = (error?: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        if (error) reject(error);
        else resolve();
      };

      socket.onopen = () => {
        if (this.socket !== socket) {
          finish(new Error('Debugger socket was replaced before it opened'));
          return;
        }
        this.socketOpen = true;
        finish();
      };
      socket.onerror = (event) => {
        const message = event instanceof Error ? event.message : 'Debugger WebSocket error';
        finish(new Error(message));
      };
      socket.onclose = () => this.handleSocketClose(socket);
      socket.onmessage = (event) => {
        if (this.socket === socket) this.handleSocketMessage(event.data);
      };
    });
  }

  private handleSocketClose(socket: SocketLike): void {
    // Ignore late close events from a socket that was already replaced.
    if (this.socket !== socket) return;
    this.socketOpen = false;
    this.socket = null;
    this.failPending(new Error('Debugger connection closed'));
    this.failEventWaiters(new Error('Debugger connection closed'));
    if (this.intentionalClose) return;

    this.appendConsole(['[debugium] connection closed']);
    if (!this.reconnectUsed && this.sessionId && this.ready) {
      this.reconnectUsed = true;
      this.patch({ status: 'connecting' });
      void this.reconnect();
      return;
    }
    this.ready = false;
    this.patch({ status: 'error', error: 'Debugger connection lost' });
  }

  private async reconnect(): Promise<void> {
    try {
      const sessionId = await this.ensureSession();
      await this.openSocket(sessionId);
      this.appendConsole(['[debugium] reconnected']);
      this.patch({ status: this.current.frames.length > 0 ? 'paused' : 'running' });
    } catch (error) {
      this.patch({ status: 'error', error: toMessage(error) });
    }
  }

  /* ------------------------------- transport ------------------------------ */

  protected sendRequest(
    seq: number,
    command: string,
    args: Record<string, unknown> | undefined,
  ): void {
    const socket = this.socket;
    if (!socket || !this.socketOpen) {
      throw new Error(`Cannot send '${command}': the debugger is not connected`);
    }
    const frame: BridgeClientFrame = {
      session_id: this.sessionId ?? '',
      command,
      arguments: args,
      seq,
    };
    socket.send(JSON.stringify(frame));
  }

  protected canSendBreakpoints(): boolean {
    return this.socketOpen && this.ready;
  }

  private handleSocketMessage(raw: string): void {
    let frame: BridgeServerFrame;
    try {
      frame = JSON.parse(raw) as BridgeServerFrame;
    } catch {
      this.appendConsole(['[debugium] dropped an unparseable frame']);
      return;
    }
    const message: DapMessage | undefined = frame.msg;
    if (!message || typeof message !== 'object') return;
    if (isDapResponse(message)) {
      this.handleResponse(message);
      return;
    }
    if (isDapEvent(message)) {
      this.handleEvent(message);
      return;
    }
    // Synthetic bridge events may omit the DAP envelope fields.
    const synthetic = message as { event?: unknown; body?: unknown };
    if (typeof synthetic.event === 'string') {
      this.handleEvent({ type: 'event', event: synthetic.event, body: synthetic.body });
    }
  }

  protected handleResponse(response: DapResponse): void {
    let seq = response.request_seq;
    let pending = this.pending.get(seq);
    // Sequence spaces are per client, and the bridge broadcasts responses to
    // every client, so a matching seq with a different command is not ours.
    if (pending && pending.command !== response.command) pending = undefined;
    if (!pending) {
      // Adapters that assign their own sequence numbers cannot be matched by
      // seq, so fall back to the oldest in-flight request for this command.
      const fallback = [...this.pending.entries()].find(([, entry]) => entry.command === response.command);
      if (!fallback) return;
      seq = fallback[0];
      pending = fallback[1];
    }
    this.pending.delete(seq);
    clearTimeout(pending.timer);
    if (response.success) {
      pending.resolve(response.body);
    } else {
      pending.reject(new Error(response.message ?? `${response.command} failed`));
    }
  }

  /* -------------------------------- commands ------------------------------ */

  async runToCursor(file: string, line: number): Promise<void> {
    const previous = this.current.status;
    this.patch({ status: 'running' });
    try {
      await this.request('runToCursor', { file, line, threadId: this.threadId() });
    } catch (error) {
      if (this.current.status === 'running') this.patch({ status: previous });
      throw error;
    }
  }
}
