/**
 * Shared-memory mailbox for a debuggee that is stopped inside its runtime.
 *
 * While a breakpoint is hit, the worker is blocked inside the wasm call that
 * runs user code, so its event loop cannot process postMessage traffic. The
 * page writes the next DAP request into this mailbox instead, and the hook
 * that stopped the runtime reads and answers it from the runtime's own state.
 *
 * Layout of the Int32 header:
 *   0 STATE   - 0 idle/running, 1 stopped
 *   1 COMMAND - 0 none, 1 request available
 *   2 PAUSE   - 0 none, 1 the client asked to pause
 *   3 LENGTH  - bytes of the JSON request in the data buffer
 */

export const STATE = 0;
export const COMMAND = 1;
export const PAUSE = 2;
export const LENGTH = 3;
export const HEADER_INTS = 4;

export const IDLE = 0;
export const STOPPED = 1;

export const NO_REQUEST = 0;
export const REQUEST = 1;

/** Payload area for one DAP request; responses travel over postMessage. */
export const MAILBOX_DATA_BYTES = 256 * 1024;

/** Creates the two shared buffers a new adapter worker is given. */
export function createMailbox(): { control: SharedArrayBuffer; data: SharedArrayBuffer } {
  if (typeof SharedArrayBuffer === 'undefined') {
    throw new Error(
      'The wasm debugger needs SharedArrayBuffer; serve the page cross-origin isolated (COOP + COEP).',
    );
  }
  return {
    control: new SharedArrayBuffer(HEADER_INTS * 4),
    data: new SharedArrayBuffer(MAILBOX_DATA_BYTES),
  };
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** Page side: writes requests the stopped hook will read. */
export class MailboxWriter {
  private readonly control: Int32Array;
  private readonly data: Uint8Array;

  constructor(control: Int32Array, data: Uint8Array) {
    this.control = control;
    this.data = data;
  }

  /** Whether the debuggee is currently stopped and serving this mailbox. */
  get stopped(): boolean {
    return Atomics.load(this.control, STATE) === STOPPED;
  }

  /** Writes one request; the caller must be in the stopped state. */
  write(request: unknown): void {
    const bytes = encoder.encode(JSON.stringify(request));
    if (bytes.length > this.data.length) {
      throw new Error(`Debug request is too large for the mailbox (${bytes.length} bytes)`);
    }
    this.data.set(bytes);
    Atomics.store(this.control, LENGTH, bytes.length);
    Atomics.store(this.control, COMMAND, REQUEST);
    Atomics.notify(this.control, COMMAND);
  }

  /** Asks a running runtime to stop at its next hook. */
  requestPause(): void {
    Atomics.store(this.control, PAUSE, 1);
    Atomics.notify(this.control, PAUSE);
  }
}

/** Worker side: the stopped hook's view of the mailbox. */
export class MailboxReader {
  private readonly control: Int32Array;
  private readonly data: Uint8Array;

  constructor(control: Int32Array, data: Uint8Array) {
    this.control = control;
    this.data = data;
  }

  /** Announces a stop so the page starts writing here. */
  markStopped(): void {
    Atomics.store(this.control, STATE, STOPPED);
  }

  /** Blocks until the page writes a request, then returns it. */
  nextRequest(): unknown {
    Atomics.wait(this.control, COMMAND, NO_REQUEST);
    const length = Atomics.load(this.control, LENGTH);
    // The payload lives in a SharedArrayBuffer and TextDecoder rejects shared
    // views, so decode a copy.
    const text = decoder.decode(this.data.slice(0, length));
    Atomics.store(this.control, COMMAND, NO_REQUEST);
    return JSON.parse(text) as unknown;
  }

  /** Leaves the stopped state; the client goes back to postMessage. */
  release(): void {
    Atomics.store(this.control, STATE, IDLE);
  }

  /** Reads and clears a pause request from the running runtime. */
  takePause(): boolean {
    if (Atomics.load(this.control, PAUSE) === 0) return false;
    Atomics.store(this.control, PAUSE, 0);
    return true;
  }

  /** Asks a running runtime to stop at its next hook. */
  requestPause(): void {
    Atomics.store(this.control, PAUSE, 1);
    Atomics.notify(this.control, PAUSE);
  }
}
