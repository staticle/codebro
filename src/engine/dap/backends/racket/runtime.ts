/**
 * Drives the prebuilt Racket CS wasm runtime inside a nested Web Worker.
 *
 * The vendored bundle (`public/wasm/racket`, fetched by
 * scripts/fetch-wasm-assets.mjs) runs Racket on an Emscripten pthread and
 * exposes two byte rings in its shared memory: stdin and stdout. This module
 * owns those rings, seeds the files the runtime boots with, and turns the
 * debug protocol carried on stdout into callbacks. Racket keeps running on its
 * own thread, so a callback may block (the DAP stop hook does) without
 * stalling the runtime.
 */
import { wasmAsset } from '../../../fast/assets';

/** One frame reported by racket-runtime.rkt. */
interface RacketFrame {
  name: string;
  line: number;
  locals: Record<string, string>;
}

/** One protocol message written by racket-runtime.rkt. */
export interface RacketMessage {
  type: 'hit' | 'formDone' | 'formError' | 'evalResult';
  line?: number;
  frames?: RacketFrame[];
  message?: string;
  value?: unknown;
}

interface RacketRuntimeOptions {
  /** Command-line arguments for Racket, e.g. `['-u', '/work/main.rkt']`. */
  argv?: string[];
  /** Files written into the runtime's filesystem before `main` runs. */
  files: Record<string, string>;
  /** Program output, already stripped of protocol lines. */
  onOutput(text: string): void;
  /** A hit point; may block while the debugger serves the stop. */
  onHit(message: RacketMessage): void;
  /** The runtime exited or aborted. */
  onExit?(error: Error | null): void;
}

interface RacketWorkerMessage {
  type: 'status' | 'deps' | 'ready' | 'abort' | 'exit' | 'console' | 'fs-error';
  heap?: SharedArrayBuffer;
  inBase?: number;
  inCap?: number;
  outBase?: number;
  outCap?: number;
  stateBase?: number;
  text?: string;
  reason?: string;
  code?: number;
  path?: string;
  error?: string;
}

/** Control marker shared with racket-runtime.rkt. */
const CONTROL_MARKER = '\u0001CODEBRO ';

/** Header layout of both rings (wasm_shell_io.c): head, tail, then bytes. */
const RING_HEAD = 0;
const RING_TAIL = 1;
const RING_DATA = 2;

const encoder = new TextEncoder();

export class RacketRuntime {
  private readonly worker: Worker;
  private readonly heap: Int32Array;
  private readonly inBase: number;
  private readonly inCap: number;
  private readonly outBase: number;
  private readonly outCap: number;
  private readonly decoder = new TextDecoder();
  private readonly options: RacketRuntimeOptions;
  private readonly pollTimer: ReturnType<typeof setInterval>;
  /** Consumer cursor of the stdout ring; the ring's HEAD cell mirrors it. */
  private outHead: number;
  private pending = '';
  private pendingForm: { resolve(): void; reject(error: Error): void } | null = null;
  private closed = false;

  constructor(
    worker: Worker,
    message: RacketWorkerMessage,
    options: RacketRuntimeOptions,
  ) {
    if (!message.heap) throw new Error('The Racket runtime did not share its memory.');
    this.worker = worker;
    this.options = options;
    this.heap = new Int32Array(message.heap);
    this.inBase = message.inBase ?? 0;
    this.inCap = message.inCap ?? 0;
    this.outBase = message.outBase ?? 0;
    this.outCap = message.outCap ?? 0;
    this.outHead = Atomics.load(this.heap, this.outBase + RING_HEAD);
    worker.onmessage = (event: MessageEvent<RacketWorkerMessage>) => this.handleWorkerMessage(event.data);
    worker.onerror = (event) => this.fail(new Error(event.message || 'The Racket runtime worker failed'));
    this.pollTimer = setInterval(() => this.poll(), 5);
  }

  /* ------------------------------ transport ------------------------------ */

  /** Writes bytes into the stdin ring Racket's reader consumes. */
  write(text: string): void {
    if (this.closed) return;
    const bytes = encoder.encode(text);
    const heap = this.heap;
    let tail = Atomics.load(heap, this.inBase + RING_TAIL);
    let offset = 0;
    while (offset < bytes.length) {
      // Flow control: never lap the reader. A form larger than the ring would
      // otherwise wrap over its own unread bytes and the reader would see
      // corrupted data. Wait for room, write a chunk, then wake the reader so
      // it drains before the next chunk (the reader only wakes on a notify).
      let spins = 0;
      while (tail - Atomics.load(heap, this.inBase + RING_HEAD) >= this.inCap) {
        if (spins++ >= 10_000) throw new Error('The Racket stdin ring stopped draining.');
        Atomics.wait(heap, this.inBase + RING_HEAD, Atomics.load(heap, this.inBase + RING_HEAD), 1);
      }
      const room = this.inCap - (tail - Atomics.load(heap, this.inBase + RING_HEAD));
      const end = Math.min(bytes.length, offset + room);
      for (; offset < end; offset++) {
        heap[this.inBase + RING_DATA + (tail % this.inCap)] = bytes[offset];
        tail++;
      }
      Atomics.store(heap, this.inBase + RING_TAIL, tail);
      Atomics.notify(heap, this.inBase + RING_TAIL);
    }
  }

  /** Drains bytes Racket wrote into the stdout ring. */
  private drain(): string {
    const heap = this.heap;
    const head = this.outHead;
    const tail = Atomics.load(heap, this.outBase + RING_TAIL);
    if (head === tail) return '';
    // The producer never waits for the consumer, so an unread backlog can
    // exceed the ring; only the newest capacity-sized window still exists.
    const length = Math.min(tail - head, this.outCap);
    const bytes = new Uint8Array(length);
    for (let index = 0; index < length; index++) {
      bytes[index] = heap[this.outBase + RING_DATA + ((head + index) % this.outCap)] & 0xff;
    }
    this.outHead = tail;
    Atomics.store(heap, this.outBase + RING_HEAD, tail);
    return this.decoder.decode(bytes, { stream: true });
  }

  private poll(): void {
    if (this.closed) return;
    const text = this.drain();
    if (!text) return;
    this.pending += text;
    this.consumeLines();
  }

  private consumeLines(): void {
    for (;;) {
      const newline = this.pending.indexOf('\n');
      if (newline < 0) return;
      const line = this.pending.slice(0, newline);
      this.pending = this.pending.slice(newline + 1);
      this.dispatchLine(line);
    }
  }

  /** Splits a line into program output and, when present, one protocol message. */
  private dispatchLine(line: string): void {
    const marker = line.indexOf(CONTROL_MARKER);
    if (marker < 0) {
      if (line) this.options.onOutput(`${line}\n`);
      return;
    }
    const prefix = line.slice(0, marker);
    if (prefix) this.options.onOutput(prefix);
    const payload = line.slice(marker + CONTROL_MARKER.length);
    let message: RacketMessage;
    try {
      message = JSON.parse(payload) as RacketMessage;
    } catch {
      this.options.onOutput(`${line}\n`);
      return;
    }
    this.handleMessage(message);
  }

  private handleMessage(message: RacketMessage): void {
    switch (message.type) {
      case 'hit':
        this.options.onHit(message);
        return;
      case 'formDone': {
        const pending = this.pendingForm;
        this.pendingForm = null;
        pending?.resolve();
        return;
      }
      case 'formError': {
        const pending = this.pendingForm;
        this.pendingForm = null;
        pending?.reject(new Error(message.message ?? 'The Racket form failed.'));
        return;
      }
      default:
        return;
    }
  }

  private handleWorkerMessage(message: RacketWorkerMessage): void {
    if (message.type === 'exit') {
      this.fail(null);
    } else if (message.type === 'abort') {
      this.fail(new Error(`The Racket runtime aborted: ${message.reason ?? 'unknown reason'}`));
    }
  }

  private fail(error: Error | null): void {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.pollTimer);
    const pending = this.pendingForm;
    this.pendingForm = null;
    pending?.reject(error ?? new Error('The Racket runtime exited.'));
    this.options.onExit?.(error);
    this.worker.terminate();
  }

  /* -------------------------------- forms -------------------------------- */

  /**
   * Sends one form and resolves when the command loop reports it finished.
   * Only one form may run at a time: stdin must stay free for the answers a
   * stopped program reads.
   */
  sendForm(code: string): Promise<void> {
    if (this.closed) return Promise.reject(new Error('The Racket runtime is not running.'));
    if (this.pendingForm) return Promise.reject(new Error('A Racket form is already running.'));
    return new Promise<void>((resolve, reject) => {
      this.pendingForm = { resolve, reject };
      // No trailing newline: the command loop's reader would leave it in the
      // stdin buffer, where the stopped program's `read-line` would take it
      // for a resume command. `read` completes on the balanced form alone.
      this.write(code);
    });
  }

  /**
   * Evaluates an expression in the paused frame. Called from the stop hook,
   * where the runtime is blocked waiting for a command: the expression goes
   * over stdin and the answer is read straight off the stdout ring, because
   * the normal poller is the call stack we are inside.
   */
  evaluateWhileStopped(expression: string): string {
    if (this.closed) return 'The Racket runtime is not running.';
    // One command per line: the runtime's stop loop reads with `read-line`.
    this.write(`\u0001EVAL ${expression.replace(/\s*\n\s*/g, ' ')}\n`);
    const deadline = Date.now() + 5_000;
    const sleeper = new Int32Array(new SharedArrayBuffer(4));
    while (Date.now() < deadline) {
      const text = this.drain();
      if (text) this.pending += text;
      const result = this.takeEvalResult();
      if (result !== null) return result;
      // Sleep 1 ms without blocking Racket, which runs on its own thread.
      Atomics.wait(sleeper, 0, 0, 1);
    }
    return 'The evaluation timed out.';
  }

  /**
   * Consumes complete lines from the ring. Returns the eval result when it
   * arrives, otherwise null after draining what is buffered.
   */
  private takeEvalResult(): string | null {
    for (;;) {
      const newline = this.pending.indexOf('\n');
      if (newline < 0) return null;
      const line = this.pending.slice(0, newline);
      this.pending = this.pending.slice(newline + 1);
      const marker = line.indexOf(CONTROL_MARKER);
      if (marker >= 0) {
        const message = this.parseControl(line.slice(marker + CONTROL_MARKER.length));
        if (message?.type === 'evalResult') return String(message.value ?? '');
        // Other protocol messages cannot be served while the stop hook is on
        // the stack; drop them and keep waiting.
        if (message) continue;
      }
      this.options.onOutput(`${line}\n`);
    }
  }

  /** Parses a control line; null when the line is plain output. */
  private parseControl(json: string): RacketMessage | null {
    try {
      return JSON.parse(json) as RacketMessage;
    } catch {
      return null;
    }
  }

  /** Ends the runtime worker. */
  dispose(): void {
    if (this.closed) return;
    this.closed = true;
    clearInterval(this.pollTimer);
    const pending = this.pendingForm;
    this.pendingForm = null;
    pending?.reject(new Error('The Racket runtime was disconnected.'));
    this.worker.terminate();
  }
}

/** Starts the Racket runtime worker with the given files and handlers. */
export function spawnRacket(options: RacketRuntimeOptions): Promise<RacketRuntime> {
  const worker = new Worker(wasmAsset('racket', 'shell-worker.js'));
  return new Promise<RacketRuntime>((resolve, reject) => {
    const onMessage = (event: MessageEvent<RacketWorkerMessage>): void => {
      const message = event.data;
      if (message.type === 'ready') {
        worker.removeEventListener('message', onMessage);
        try {
          resolve(new RacketRuntime(worker, message, options));
        } catch (error) {
          worker.terminate();
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      } else if (message.type === 'abort') {
        worker.removeEventListener('message', onMessage);
        worker.terminate();
        reject(new Error(`The Racket runtime aborted while booting: ${message.reason ?? 'unknown reason'}`));
      } else if (message.type === 'exit') {
        worker.removeEventListener('message', onMessage);
        worker.terminate();
        reject(new Error(`The Racket runtime exited while booting (code ${message.code ?? 0}).`));
      }
    };
    worker.addEventListener('message', onMessage);
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || 'The Racket runtime worker failed to start.'));
    };
    worker.postMessage({ type: 'init', argv: options.argv ?? [], files: options.files });
  });
}
