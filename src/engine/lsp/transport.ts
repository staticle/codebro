/**
 * JSON-RPC 2.0 over the Language Server Protocol's Content-Length framing.
 *
 * A transport owns the byte stream to one language server: it frames outgoing
 * messages, reassembles incoming ones, correlates responses with requests and
 * answers server-initiated requests through the registered handlers. It knows
 * nothing about LSP methods; that is the client's job.
 */
import type {
  JsonRpcMessage,
  RequestMessage,
  ResponseMessage,
} from './protocol';
import { concatBytes, headerEndOffset } from '../vm/util';

/** Where framed messages go; `close` tears the underlying stream down. */
export interface ByteChannel {
  write(data: Uint8Array): Promise<void>;
  close?(): Promise<void>;
}

interface TransportHandlers {
  /** Answers a server-initiated request (workspace/configuration, ...). */
  onRequest?(method: string, params: unknown): unknown | Promise<unknown>;
  /** Receives server notifications (publishDiagnostics, window/logMessage, ...). */
  onNotification?(method: string, params: unknown): void;
  /** Human-readable log lines from the transport itself. */
  onLog?(line: string): void;
  /** The connection ended: server exit, guest exit or client dispose. */
  onClose?(reason: Error): void;
}

interface PendingRequest {
  method: string;
  resolve(value: unknown): void;
  reject(error: Error): void;
  timer: ReturnType<typeof setTimeout>;
}

/** A server can be slow on its first index; a request may wait this long. */
const DEFAULT_TIMEOUT_MS = 120_000;
const EMPTY = new Uint8Array(0);

function toMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return String(error);
}

export class JsonRpcTransport {
  private readonly channel: ByteChannel;
  private readonly encoder = new TextEncoder();
  private readonly decoder = new TextDecoder();
  private readonly pending = new Map<number, PendingRequest>();
  private readonly timeoutMs: number;
  private handlers: TransportHandlers;
  private buffer: Uint8Array<ArrayBufferLike> = EMPTY;
  private nextId = 1;
  private disposed = false;
  private closeReason: Error | null = null;

  constructor(channel: ByteChannel, handlers: TransportHandlers = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
    this.channel = channel;
    this.handlers = handlers;
    this.timeoutMs = timeoutMs;
  }

  /**
   * The client registers its handlers after the transport exists (the VM
   * spawns the process first); messages that arrived before that were only
   * server notifications, which is exactly what an LSP server sends first.
   */
  setHandlers(handlers: TransportHandlers): void {
    this.handlers = handlers;
    // A server can die between construction and the client registering its
    // handlers; the close reason is kept so that death is not missed.
    if (this.closeReason) handlers.onClose?.(this.closeReason);
  }

  /**
   * Sends a request and resolves with its result. An aborted request sends
   * `$/cancelRequest` and rejects; a late response is dropped because the
   * pending entry is gone.
   */
  request<T>(
    method: string,
    params?: unknown,
    timeoutMs = this.timeoutMs,
    signal?: AbortSignal,
  ): Promise<T> {
    if (this.disposed) {
      return Promise.reject(new Error(`Cannot send '${method}': the language server is disconnected`));
    }
    if (signal?.aborted) return Promise.reject(new Error(`LSP '${method}' was cancelled`));
    const id = this.nextId;
    this.nextId += 1;
    return new Promise<T>((resolve, reject) => {
      const transport = this;
      let timer: ReturnType<typeof setTimeout> | null = null;
      const cleanup = (): void => {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        signal?.removeEventListener('abort', onAbort);
      };
      function onAbort(): void {
        transport.pending.delete(id);
        cleanup();
        // Best effort: a server that ignores cancellation still answers, and
        // that late response finds no pending entry.
        transport.notify('$/cancelRequest', { id });
        reject(new Error(`LSP '${method}' was cancelled`));
      }
      timer = setTimeout(() => {
        this.pending.delete(id);
        cleanup();
        reject(new Error(`LSP '${method}' timed out after ${Math.round(timeoutMs / 1000)}s`));
      }, timeoutMs);
      if (signal) signal.addEventListener('abort', onAbort, { once: true });
      this.pending.set(id, {
        method,
        resolve: (value) => {
          cleanup();
          resolve(value as T);
        },
        reject: (error) => {
          cleanup();
          reject(error);
        },
        timer,
      });
      this.write({ jsonrpc: '2.0', id, method, params }).catch((error: unknown) => {
        this.pending.delete(id);
        cleanup();
        reject(error instanceof Error ? error : new Error(String(error)));
      });
    });
  }

  /** Sends a notification; failures are logged, not thrown. */
  notify(method: string, params?: unknown): void {
    this.write({ jsonrpc: '2.0', method, params }).catch((error: unknown) => {
      this.log(`could not send ${method}: ${toMessage(error)}`);
    });
  }

  /** Feeds bytes read from the server's stdout into the framing layer. */
  push(chunk: Uint8Array): void {
    if (this.disposed) return;
    this.buffer = concatBytes(this.buffer, chunk);
    this.drain();
  }

  /** Rejects every in-flight request and closes the underlying channel. */
  async dispose(reason = new Error('The language server disconnected')): Promise<void> {
    if (this.disposed) return;
    this.disposed = true;
    this.closeReason = reason;
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(reason);
    }
    this.pending.clear();
    this.handlers.onClose?.(reason);
    try {
      await this.channel.close?.();
    } catch {
      // The process is already gone.
    }
  }

  /* -------------------------------- framing ------------------------------- */

  private async write(message: JsonRpcMessage): Promise<void> {
    if (this.disposed) throw new Error('The language server is disconnected');
    const body = this.encoder.encode(JSON.stringify(message));
    const header = this.encoder.encode(`Content-Length: ${body.length}\r\n\r\n`);
    await this.channel.write(concatBytes(header, body));
  }

  private drain(): void {
    for (;;) {
      const end = headerEndOffset(this.buffer);
      if (end < 0) return;
      const header = this.decoder.decode(this.buffer.slice(0, end));
      const length = Number(/Content-Length:\s*(\d+)/i.exec(header)?.[1] ?? NaN);
      if (!Number.isFinite(length)) {
        this.log('dropped a frame without a Content-Length header');
        this.buffer = this.buffer.slice(end + 4);
        continue;
      }
      const start = end + 4;
      if (this.buffer.length < start + length) return;
      const body = this.decoder.decode(this.buffer.slice(start, start + length));
      this.buffer = this.buffer.slice(start + length);
      this.dispatch(body);
    }
  }

  private dispatch(body: string): void {
    let message: JsonRpcMessage;
    try {
      message = JSON.parse(body) as JsonRpcMessage;
    } catch {
      this.log('dropped an unparseable LSP message');
      return;
    }
    if (!message || typeof message !== 'object') return;
    if ('method' in message) {
      if ('id' in message) void this.answer(message);
      else this.handlers.onNotification?.(message.method, message.params);
      return;
    }
    if ('id' in message) this.settle(message);
  }

  /** Answers a server-initiated request so the server never waits forever. */
  private async answer(request: RequestMessage): Promise<void> {
    let response: ResponseMessage;
    try {
      const result = await this.handlers.onRequest?.(request.method, request.params);
      response = { jsonrpc: '2.0', id: request.id, result: result ?? null };
    } catch (error) {
      response = {
        jsonrpc: '2.0',
        id: request.id,
        error: { code: -32603, message: toMessage(error) },
      };
    }
    try {
      await this.write(response);
    } catch (error) {
      this.log(`could not answer ${request.method}: ${toMessage(error)}`);
    }
  }

  private settle(response: ResponseMessage): void {
    if (typeof response.id !== 'number') return;
    const pending = this.pending.get(response.id);
    if (!pending) return;
    this.pending.delete(response.id);
    clearTimeout(pending.timer);
    if (response.error) {
      pending.reject(new Error(response.error.message || `${pending.method} failed`));
    } else {
      pending.resolve(response.result);
    }
  }

  private log(line: string): void {
    this.handlers.onLog?.(line);
  }
}
