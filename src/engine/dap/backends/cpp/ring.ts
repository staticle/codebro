/**
 * Single-producer/single-consumer byte ring over a SharedArrayBuffer.
 *
 * This is the `shared-ring-v1` transport the wasm-idle debug runtimes speak:
 * the LLDB wasm adapter and the WAMR debug target exchange DAP and RSP bytes
 * through these rings instead of sockets. Ported from `@wasm-idle/llvm-core`
 * 1.8.0 (`dist/debug/src/shared-byte-queue.js`, MIT AND Apache-2.0 WITH
 * LLVM-exception); see README.md for provenance.
 *
 * Header layout of the Int32 control buffer (the runtime glue reads this
 * layout directly, so it must match the upstream exactly):
 *   0 READ       - bytes consumed
 *   1 WRITE      - bytes produced
 *   2 STATE      - 0 open, 1 closed
 *   3 EPOCH      - bumped (and notified) on every cursor change
 *   4 CAPACITY   - data buffer length
 *   5 INTERRUPT  - interrupt counter for blocking readers
 *   6 GENERATION - session generation
 */

const READ_OFFSET = 0;
const WRITE_OFFSET = 1;
const STATE = 2;
const EPOCH = 3;
const CAPACITY = 4;
const GENERATION = 6;
const CONTROL_LENGTH = 7;
const MINIMUM_CAPACITY = 4 * 1024;
const MAXIMUM_CAPACITY = 16 * 1024 * 1024;
const MAXIMUM_GENERATION = 2_147_483_647;

/** The two shared buffers plus the generation that owns them. */
export interface SharedByteQueueDescriptor {
  control: SharedArrayBuffer;
  data: SharedArrayBuffer;
  generation: number;
}

function validateCapacity(capacity: number): void {
  if (
    !Number.isSafeInteger(capacity) ||
    capacity < MINIMUM_CAPACITY ||
    capacity > MAXIMUM_CAPACITY ||
    (capacity & (capacity - 1)) !== 0
  ) {
    throw new RangeError(
      'shared-ring-v1 capacity must be a power of two between 4096 and 16777216 bytes',
    );
  }
}

function validateGeneration(generation: number): void {
  if (!Number.isInteger(generation) || generation < 1 || generation > MAXIMUM_GENERATION) {
    throw new RangeError(
      'shared byte queue generation must be an integer between 1 and 2147483647',
    );
  }
}

function validateBlockingTimeout(timeoutMs: number): void {
  if ((timeoutMs !== Infinity && !Number.isFinite(timeoutMs)) || timeoutMs < 0) {
    throw new RangeError(
      'shared byte queue blocking timeout must be a non-negative finite number or Infinity',
    );
  }
}

function loadAvailable(header: Int32Array, capacity: number): number {
  const read = Atomics.load(header, READ_OFFSET) >>> 0;
  const write = Atomics.load(header, WRITE_OFFSET) >>> 0;
  const available = (write - read) >>> 0;
  if (available > capacity) {
    throw new Error('shared-ring-v1 cursor invariant was violated');
  }
  return available;
}

/** Creates one ring descriptor, as the debug workers expect it. */
export function createSharedByteQueue(
  capacity = 64 * 1024,
  generation = 1,
): SharedByteQueueDescriptor {
  validateCapacity(capacity);
  validateGeneration(generation);
  const control = new SharedArrayBuffer(CONTROL_LENGTH * Int32Array.BYTES_PER_ELEMENT);
  const header = new Int32Array(control);
  Atomics.store(header, CAPACITY, capacity);
  Atomics.store(header, GENERATION, generation);
  return { control, data: new SharedArrayBuffer(capacity), generation };
}

export class SharedByteQueue {
  readonly descriptor: SharedByteQueueDescriptor;
  readonly capacity: number;
  readonly generation: number;
  private readonly bytes: Uint8Array;
  private readonly header: Int32Array;

  constructor(descriptor: SharedByteQueueDescriptor) {
    this.descriptor = descriptor;
    if (
      !(descriptor.control instanceof SharedArrayBuffer) ||
      !(descriptor.data instanceof SharedArrayBuffer)
    ) {
      throw new TypeError('shared-ring-v1 requires control and data SharedArrayBuffers');
    }
    if (descriptor.control === descriptor.data) {
      throw new TypeError('shared-ring-v1 requires distinct control and data SharedArrayBuffers');
    }
    if (descriptor.control.byteLength < CONTROL_LENGTH * Int32Array.BYTES_PER_ELEMENT) {
      throw new RangeError('shared-ring-v1 control buffer is too small');
    }
    this.header = new Int32Array(descriptor.control);
    this.bytes = new Uint8Array(descriptor.data);
    this.capacity = this.bytes.byteLength;
    validateCapacity(this.capacity);
    validateGeneration(descriptor.generation);
    this.generation = descriptor.generation;
    if (Atomics.load(this.header, CAPACITY) !== this.capacity) {
      throw new Error('shared-ring-v1 capacity metadata does not match its data buffer');
    }
    this.assertGeneration();
    const state = Atomics.load(this.header, STATE);
    if (state !== 0 && state !== 1) {
      throw new Error('shared-ring-v1 state metadata must be 0 or 1');
    }
    loadAvailable(this.header, this.capacity);
  }

  get closed(): boolean {
    this.assertGeneration();
    return Atomics.load(this.header, STATE) !== 0;
  }

  get available(): number {
    this.assertGeneration();
    return loadAvailable(this.header, this.capacity);
  }

  get remaining(): number {
    return this.capacity - this.available;
  }

  close(): void {
    this.assertGeneration();
    Atomics.store(this.header, STATE, 1);
    this.notify();
  }

  tryRead(destination: Uint8Array): number {
    this.assertGeneration();
    const available = this.available;
    const length = Math.min(destination.byteLength, available);
    if (length === 0) return 0;
    const readCursor = Atomics.load(this.header, READ_OFFSET) >>> 0;
    const readOffset = readCursor & (this.capacity - 1);
    const firstLength = Math.min(length, this.capacity - readOffset);
    destination.set(this.bytes.subarray(readOffset, readOffset + firstLength));
    if (firstLength < length) {
      destination.set(this.bytes.subarray(0, length - firstLength), firstLength);
    }
    Atomics.store(this.header, READ_OFFSET, (readCursor + length) | 0);
    this.notify();
    return length;
  }

  tryWrite(source: Uint8Array): number {
    this.assertGeneration();
    if (this.closed) throw new Error('cannot write to a closed shared byte queue');
    const remaining = this.remaining;
    const length = Math.min(source.byteLength, remaining);
    if (length === 0) return 0;
    const writeCursor = Atomics.load(this.header, WRITE_OFFSET) >>> 0;
    const writeOffset = writeCursor & (this.capacity - 1);
    const firstLength = Math.min(length, this.capacity - writeOffset);
    this.bytes.set(source.subarray(0, firstLength), writeOffset);
    if (firstLength < length) {
      this.bytes.set(source.subarray(firstLength, length), 0);
    }
    Atomics.store(this.header, WRITE_OFFSET, (writeCursor + length) | 0);
    this.notify();
    return length;
  }

  /** Asynchronous read used by the running phase's event loop. */
  async read(destination: Uint8Array, signal?: AbortSignal): Promise<number> {
    signal?.throwIfAborted();
    if (destination.byteLength === 0) return 0;
    for (;;) {
      signal?.throwIfAborted();
      const epoch = Atomics.load(this.header, EPOCH);
      const length = this.tryRead(destination);
      if (length > 0 || this.closed) return length;
      await this.waitForSignal(epoch, signal);
    }
  }

  /** Asynchronous write used by the running phase's event loop. */
  async write(source: Uint8Array, signal?: AbortSignal): Promise<void> {
    let offset = 0;
    while (offset < source.byteLength) {
      signal?.throwIfAborted();
      const epoch = Atomics.load(this.header, EPOCH);
      offset += this.tryWrite(source.subarray(offset));
      if (offset < source.byteLength) {
        await this.waitForSignal(epoch, signal);
      }
    }
  }

  /**
   * Reads at least one byte, blocking the calling thread with `Atomics.wait`.
   * Only callable from a worker thread; returns 0 on timeout or close.
   */
  readBlocking(destination: Uint8Array, timeoutMs = Infinity): number {
    validateBlockingTimeout(timeoutMs);
    if (destination.byteLength === 0) return 0;
    const deadline = Number.isFinite(timeoutMs) ? Date.now() + timeoutMs : Infinity;
    for (;;) {
      const epoch = Atomics.load(this.header, EPOCH);
      const length = this.tryRead(destination);
      if (length > 0 || this.closed) return length;
      const remaining = deadline - Date.now();
      if (remaining <= 0) return 0;
      Atomics.wait(this.header, EPOCH, epoch, remaining);
    }
  }

  /** Writes as much as fits, blocking while the ring is full. Returns bytes written. */
  writeBlocking(source: Uint8Array, timeoutMs = Infinity): number {
    validateBlockingTimeout(timeoutMs);
    const deadline = Number.isFinite(timeoutMs) ? Date.now() + timeoutMs : Infinity;
    let offset = 0;
    while (offset < source.byteLength) {
      const epoch = Atomics.load(this.header, EPOCH);
      offset += this.tryWrite(source.subarray(offset));
      if (offset === source.byteLength) break;
      const remaining = deadline - Date.now();
      if (remaining <= 0) break;
      Atomics.wait(this.header, EPOCH, epoch, remaining);
    }
    return offset;
  }

  private assertGeneration(): void {
    if (Atomics.load(this.header, GENERATION) !== this.generation) {
      throw new Error('stale shared byte queue generation');
    }
  }

  private notify(): void {
    Atomics.add(this.header, EPOCH, 1);
    Atomics.notify(this.header, EPOCH);
  }

  private async waitForSignal(before: number, signal?: AbortSignal): Promise<void> {
    // `Atomics.waitAsync` is ES2024 and absent from the ES2022 lib types; the
    // workers this runs in have it.
    const waitAsync = (
      Atomics as unknown as {
        waitAsync?: (
          array: Int32Array,
          index: number,
          value: number,
          timeout?: number,
        ) => { async: boolean; value: 'not-equal' | 'timed-out' | Promise<unknown> };
      }
    ).waitAsync;
    let wait: Promise<unknown>;
    if (waitAsync) {
      const result = waitAsync(this.header, EPOCH, before, 100);
      wait = typeof result.value === 'string' ? Promise.resolve() : result.value;
    } else {
      wait = new Promise((resolve) => setTimeout(resolve, 1));
    }
    if (!signal) {
      await wait;
      return;
    }
    signal.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const aborted = (): void => {
        signal.removeEventListener('abort', aborted);
        reject(signal.reason);
      };
      signal.addEventListener('abort', aborted, { once: true });
      void wait.then(
        () => {
          signal.removeEventListener('abort', aborted);
          resolve();
        },
        (error: unknown) => {
          signal.removeEventListener('abort', aborted);
          reject(error);
        },
      );
    });
  }
}

/** Rejects two channels that received the same SharedArrayBuffer. */
export function assertDistinctSharedByteQueueBuffers(
  queues: SharedByteQueue[],
  message: string,
): void {
  const buffers = new Set<SharedArrayBuffer>();
  for (const queue of queues) {
    for (const buffer of [queue.descriptor.control, queue.descriptor.data]) {
      if (buffers.has(buffer)) throw new Error(message);
      buffers.add(buffer);
    }
  }
}
