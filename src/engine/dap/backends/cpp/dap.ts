/**
 * DAP over the shared-ring transport, with two request paths.
 *
 * The running phase uses the asynchronous read loop (`start`/`request`).
 * While the debuggee is stopped, codebro's adapter shell serves requests from
 * inside the stopped hook, where promises cannot settle, so the backend uses
 * `requestSync`: it writes the frame and blocks on the output ring with
 * `Atomics.wait`. That is only legal from a listener dispatched by the read
 * loop, which guarantees no other read or write is in flight at that moment.
 *
 * Ported from `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/dap-client.js`,
 * MIT AND Apache-2.0 WITH LLVM-exception), reduced to the `shared-ring-v1`
 * transport codebro uses and extended with the blocking path. See README.md
 * for provenance.
 */
import { SharedByteQueue } from './ring';

export interface DapMessage {
  seq: number;
  type: string;
  command?: string;
  request_seq?: number;
  success?: boolean;
  message?: string;
  event?: string;
  body?: unknown;
  [key: string]: unknown;
}

const HEADER_SEPARATOR = new TextEncoder().encode('\r\n\r\n');
const CONTENT_LENGTH_PATTERN = /^Content-Length:\s*(\d+)$/iu;
const CONTENT_LENGTH_HEADER_PATTERN = /^Content-Length:/iu;
const MAXIMUM_DAP_HEADER_BYTES = 8 * 1024;
const MAXIMUM_DAP_BODY_BYTES = 16 * 1024 * 1024;

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function concatBytes(left: Uint8Array, right: Uint8Array): Uint8Array {
  const result = new Uint8Array(left.byteLength + right.byteLength);
  result.set(left);
  result.set(right, left.byteLength);
  return result;
}

function encodeDapMessage(message: unknown): Uint8Array {
  const body = encoder.encode(JSON.stringify(message));
  if (body.byteLength > MAXIMUM_DAP_BODY_BYTES) {
    throw new Error('cannot encode DAP frame: DAP body exceeds 16 MiB');
  }
  const header = encoder.encode(`Content-Length: ${body.byteLength}\r\n\r\n`);
  return concatBytes(header, body);
}

function decodeUtf8(bytes: Uint8Array, section: string): string {
  try {
    return decoder.decode(bytes);
  } catch (error) {
    throw new Error(`invalid DAP frame: DAP ${section} is not valid UTF-8`, { cause: error });
  }
}

/** Incremental `Content-Length` framed message parser. */
class DapMessageParser {
  private readonly header = new Uint8Array(MAXIMUM_DAP_HEADER_BYTES + HEADER_SEPARATOR.byteLength);
  private headerLength = 0;
  private body: Uint8Array | undefined;
  private bodyLength = 0;

  push(chunk: Uint8Array): DapMessage[] {
    const messages: DapMessage[] = [];
    let offset = 0;
    for (;;) {
      if (this.body !== undefined) {
        offset = this.fillBody(chunk, offset);
        if (this.bodyLength < this.body.byteLength) break;
        messages.push(this.finishBody());
        continue;
      }
      if (offset === chunk.byteLength) break;
      const scan = this.scanHeader(chunk, offset);
      offset = scan.offset;
      if (scan.separator < 0) break;
      this.startBody(scan.separator);
    }
    return messages;
  }

  /** Copies chunk bytes into the pending body; returns the new chunk offset. */
  private fillBody(chunk: Uint8Array, offset: number): number {
    const body = this.body;
    if (body === undefined) return offset;
    const length = Math.min(body.byteLength - this.bodyLength, chunk.byteLength - offset);
    if (length > 0) {
      body.set(chunk.subarray(offset, offset + length), this.bodyLength);
      this.bodyLength += length;
      offset += length;
    }
    return offset;
  }

  private finishBody(): DapMessage {
    const body = this.body;
    if (body === undefined) throw new Error('invalid DAP frame: no body');
    const text = decodeUtf8(body, 'body');
    this.body = undefined;
    this.bodyLength = 0;
    let value: unknown;
    try {
      value = JSON.parse(text);
    } catch (error) {
      throw new Error('invalid DAP frame: DAP body is not valid JSON', { cause: error });
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('invalid DAP frame body');
    }
    return value as DapMessage;
  }

  /**
   * Consumes header bytes from `offset`. Returns the offset after the consumed
   * bytes and the separator index (or -1 when the header is still incomplete).
   */
  private scanHeader(chunk: Uint8Array, offset: number): { offset: number; separator: number } {
    while (offset < chunk.byteLength) {
      if (this.headerLength === this.header.byteLength) {
        throw new Error('invalid DAP frame: DAP header exceeds 8 KiB');
      }
      this.header[this.headerLength] = chunk[offset];
      this.headerLength += 1;
      offset += 1;
      if (this.headerLength >= HEADER_SEPARATOR.byteLength) {
        const candidate = this.headerLength - HEADER_SEPARATOR.byteLength;
        if (this.matchesSeparator(candidate)) return { offset, separator: candidate };
      }
      this.assertHeaderWithinLimit();
    }
    return { offset, separator: -1 };
  }

  private matchesSeparator(position: number): boolean {
    for (let offset = 0; offset < HEADER_SEPARATOR.byteLength; offset += 1) {
      if (this.header[position + offset] !== HEADER_SEPARATOR[offset]) return false;
    }
    return true;
  }

  /** Fails as soon as no separator can end within the 8 KiB header budget. */
  private assertHeaderWithinLimit(): void {
    if (this.headerLength <= MAXIMUM_DAP_HEADER_BYTES) return;
    const suffixLength = this.headerLength - MAXIMUM_DAP_HEADER_BYTES;
    let canCompleteSeparator = suffixLength < HEADER_SEPARATOR.byteLength;
    for (let offset = 0; canCompleteSeparator && offset < suffixLength; offset += 1) {
      if (this.header[MAXIMUM_DAP_HEADER_BYTES + offset] !== HEADER_SEPARATOR[offset]) {
        canCompleteSeparator = false;
      }
    }
    if (!canCompleteSeparator) {
      throw new Error('invalid DAP frame: DAP header exceeds 8 KiB');
    }
  }

  /** Parses the finished header at `separator` and starts reading its body. */
  private startBody(separator: number): void {
    if (separator > MAXIMUM_DAP_HEADER_BYTES) {
      throw new Error('invalid DAP frame: DAP header exceeds 8 KiB');
    }
    const header = decodeUtf8(this.header.subarray(0, separator + 2), 'header');
    const contentLengthHeaders = header
      .split('\r\n')
      .filter((line) => CONTENT_LENGTH_HEADER_PATTERN.test(line));
    if (contentLengthHeaders.length === 0) {
      throw new Error('invalid DAP frame: missing Content-Length header');
    }
    if (contentLengthHeaders.length > 1) {
      throw new Error('invalid DAP frame: duplicate Content-Length header');
    }
    const match = CONTENT_LENGTH_PATTERN.exec(contentLengthHeaders[0]);
    if (!match) throw new Error('invalid DAP frame: invalid Content-Length header');
    const contentLength = Number(match[1]);
    if (!Number.isSafeInteger(contentLength) || contentLength < 0) {
      throw new Error('invalid DAP frame: invalid Content-Length header');
    }
    if (contentLength > MAXIMUM_DAP_BODY_BYTES) {
      throw new Error('invalid DAP frame: DAP body exceeds 16 MiB');
    }
    this.headerLength = 0;
    this.body = new Uint8Array(contentLength);
  }
}

interface PendingRequest {
  command: string;
  resolve(body: unknown): void;
  reject(error: Error): void;
  timer?: ReturnType<typeof setTimeout>;
}

interface DapRingClientOptions {
  input: SharedByteQueue;
  output: SharedByteQueue;
  /** Default timeout for asynchronous and blocking requests. */
  requestTimeoutMs?: number;
  onEventError?(error: unknown, event: DapMessage): void;
}

/**
 * One DAP conversation with the LLDB wasm adapter: `request` for the running
 * phase, `requestSync` for the stopped hook.
 */
export class DapRingClient {
  private readonly input: SharedByteQueue;
  private readonly output: SharedByteQueue;
  private readonly parser = new DapMessageParser();
  private readonly pending = new Map<number, PendingRequest>();
  private readonly eventListeners = new Set<(event: DapMessage) => void>();
  private readonly chunk = new Uint8Array(16 * 1024);
  private readonly syncChunk = new Uint8Array(16 * 1024);
  private readonly requestTimeoutMs: number;
  private readonly onEventError: ((error: unknown, event: DapMessage) => void) | undefined;
  private sequence = 1;
  private closed = false;
  private pumpStarted = false;
  private dispatching = false;
  private deferred: DapMessage[] = [];

  constructor(options: DapRingClientOptions) {
    this.input = options.input;
    this.output = options.output;
    this.requestTimeoutMs = options.requestTimeoutMs ?? 30_000;
    this.onEventError = options.onEventError;
  }

  onEvent(listener: (event: DapMessage) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  /** Starts the asynchronous read loop that serves the running phase. */
  start(): void {
    if (this.pumpStarted) return;
    this.pumpStarted = true;
    void this.readLoop();
  }

  request(
    command: string,
    args?: Record<string, unknown>,
    options: { timeoutMs?: number | null } = {},
  ): Promise<unknown> {
    if (this.closed) return Promise.reject(new Error('DAP client is closed'));
    const seq = this.sequence++;
    const frame = encodeDapMessage({
      seq,
      type: 'request',
      command,
      ...(args === undefined ? {} : { arguments: args }),
    });
    const response = new Promise<unknown>((resolve, reject) => {
      const pending: PendingRequest = {
        command,
        resolve: (body) => resolve(body),
        reject,
      };
      const timeoutMs = options.timeoutMs === undefined ? this.requestTimeoutMs : options.timeoutMs;
      if (timeoutMs !== null) {
        pending.timer = setTimeout(() => {
          if (this.pending.get(seq) !== pending) return;
          this.pending.delete(seq);
          reject(new Error(`DAP request timed out: ${command}`));
        }, timeoutMs);
      }
      this.pending.set(seq, pending);
    });
    try {
      this.writeFrameAsync(seq, frame);
    } catch (error) {
      const pending = this.pending.get(seq);
      if (pending) {
        this.pending.delete(seq);
        if (pending.timer !== undefined) clearTimeout(pending.timer);
        pending.reject(error instanceof Error ? error : new Error(String(error)));
      }
    }
    return response;
  }

  /**
   * Sends a request and blocks until its response arrives.
   *
   * Only callable from an event listener running inside the read loop: the
   * loop is then between reads, so this can own the output ring. Lifecycle
   * events that arrive meanwhile are deferred (`flushDeferredEvents`).
   */
  requestSync(
    command: string,
    args?: Record<string, unknown>,
    options: { timeoutMs?: number } = {},
  ): unknown {
    if (!this.dispatching) {
      throw new Error(`DAP request '${command}' needs a blocking context`);
    }
    const seq = this.sequence++;
    const frame = encodeDapMessage({
      seq,
      type: 'request',
      command,
      ...(args === undefined ? {} : { arguments: args }),
    });
    this.writeFrameBlocking(frame);
    return this.readSyncResponse(seq, command, Date.now() + (options.timeoutMs ?? this.requestTimeoutMs));
  }

  /** Reads blocked messages until the response for `seq` arrives. */
  private readSyncResponse(seq: number, command: string, deadline: number): unknown {
    for (;;) {
      for (const message of this.readSyncChunk(command, deadline)) {
        if (message.type === 'response' && message.request_seq === seq) {
          if (message.success !== true) {
            throw new Error(message.message || `DAP request failed: ${command}`);
          }
          return message.body;
        }
        this.dispatchMessage(message);
      }
    }
  }

  private readSyncChunk(command: string, deadline: number): DapMessage[] {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error(`DAP request timed out: ${command}`);
    const length = this.output.readBlocking(this.syncChunk, remaining);
    if (length === 0) {
      throw new Error(
        this.output.closed
          ? `DAP transport closed while waiting for ${command}`
          : `DAP request timed out: ${command}`,
      );
    }
    return this.parser.push(this.syncChunk.subarray(0, length));
  }

  /** Replays lifecycle events deferred while a blocking request was in flight. */
  flushDeferredEvents(): void {
    const deferred = this.deferred;
    this.deferred = [];
    for (const message of deferred) this.dispatchMessage(message);
  }

  close(error = new Error('DAP client closed')): void {
    if (this.closed) return;
    this.closed = true;
    for (const pending of this.pending.values()) {
      if (pending.timer !== undefined) clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
    for (const queue of [this.input, this.output]) {
      try {
        if (!queue.closed) queue.close();
      } catch {
        // Corrupt queue metadata must not prevent pending request cleanup.
      }
    }
  }

  private writeFrameAsync(seq: number, frame: Uint8Array): void {
    void this.input.write(frame).catch((error: unknown) => {
      const pending = this.pending.get(seq);
      if (!pending) return;
      this.pending.delete(seq);
      if (pending.timer !== undefined) clearTimeout(pending.timer);
      pending.reject(error instanceof Error ? error : new Error(String(error)));
    });
  }

  private writeFrameBlocking(frame: Uint8Array): void {
    const written = this.input.writeBlocking(frame, this.requestTimeoutMs);
    if (written !== frame.byteLength) {
      throw new Error('DAP transport is full or closed');
    }
  }

  private async readLoop(): Promise<void> {
    try {
      while (!this.closed) {
        const length = await this.output.read(this.chunk);
        if (length === 0) break;
        for (const message of this.parser.push(this.chunk.slice(0, length))) {
          this.dispatchMessage(message);
        }
      }
    } catch {
      // A closed transport ends the loop; pending requests are rejected by close().
    }
  }

  private dispatchMessage(message: DapMessage): void {
    const previous = this.dispatching;
    this.dispatching = true;
    try {
      if (message.type === 'event') {
        this.dispatchEvent(message, previous);
      } else if (message.type === 'response') {
        this.dispatchResponse(message);
      }
    } finally {
      this.dispatching = previous;
    }
  }

  private dispatchEvent(message: DapMessage, nested: boolean): void {
    if (nested && isLifecycleEvent(message)) {
      // A blocking listener is on the stack: replay this after it returns.
      this.deferred.push(message);
      return;
    }
    for (const listener of [...this.eventListeners]) {
      if (!this.eventListeners.has(listener)) continue;
      try {
        listener(message);
      } catch (error) {
        try {
          this.onEventError?.(error, message);
        } catch {
          // Consumer error reporting must not close the DAP transport.
        }
      }
    }
  }

  private dispatchResponse(message: DapMessage): void {
    const pending = this.pending.get(message.request_seq ?? -1);
    if (!pending) return;
    this.pending.delete(message.request_seq ?? -1);
    if (pending.timer !== undefined) clearTimeout(pending.timer);
    if (message.success !== true) {
      pending.reject(new Error(message.message || `DAP request failed: ${pending.command}`));
    } else {
      pending.resolve(message.body);
    }
  }
}

/** Events whose listeners may block the worker and therefore must not nest. */
function isLifecycleEvent(message: DapMessage): boolean {
  return (
    message.event === 'stopped' ||
    message.event === 'exited' ||
    message.event === 'terminated'
  );
}
