/**
 * WAMR debug-target worker for the C++ debug backend.
 *
 * Runs the clang-wasm artifact in WAMR's debug interpreter. RSP bytes travel
 * to LLDB over the shared rings; the debuggee's stdin/stdout/stderr are their
 * own rings, read and written by this worker with blocking ring operations.
 *
 * Ported from `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/worker/target-worker.js`,
 * MIT AND Apache-2.0 WITH LLVM-exception), reduced to the shared-ring transport
 * (no JSPI/MessagePort variant, no memory telemetry). The module preflight is
 * left to WAMR itself: the C++ backend only ever feeds it an `lldb`-mode
 * artifact, which the runtime accepts. See README.md.
 */
import { assertDistinctSharedByteQueueBuffers, SharedByteQueue } from '../ring';
import {
  createEmscriptenAssetUrls,
  createTransportBindings,
  loadEmscriptenModuleFactory,
  mountDebugFiles,
  postWorkerError,
  postWorkerMessage,
  validateDebugSessionGeneration,
  type EmscriptenModule,
} from './module-loader';
import type { InitializeTargetMessage, TargetWorkerInbound } from '../worker-protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<TargetWorkerInbound>) => void) | null;
}

const scope = globalThis as unknown as WorkerScope;

// The pinned Emscripten libc maps EIO to WASI's __WASI_ERRNO_IO (29).
const WASI_ERRNO_IO = 29;

const transportRegistry = globalThis as unknown as {
  __wasmIdleDebugTransport?: {
    rspInput?: { close(): void };
    rspOutput?: { close(): void };
  };
};

let activeGeneration: string | undefined;
let disposed = false;
let activeStdin: SharedByteQueue | undefined;
let activeOutputs: SharedByteQueue[] = [];
let revokeActiveAssetUrls: (() => void) | undefined;

function revokeActiveTargetAssets(): void {
  const revoke = revokeActiveAssetUrls;
  revokeActiveAssetUrls = undefined;
  try {
    revoke?.();
  } catch {
    // Blob cleanup must not prevent transport shutdown or worker termination.
  }
}

function closeQueue(queue: SharedByteQueue | undefined): void {
  if (!queue) return;
  try {
    if (!queue.closed) queue.close();
  } catch {
    // A stale queue must not prevent the worker from closing its other transports.
  }
}

function closeActiveTargetTransports(): void {
  closeQueue(transportRegistry.__wasmIdleDebugTransport?.rspInput as SharedByteQueue | undefined);
  closeQueue(transportRegistry.__wasmIdleDebugTransport?.rspOutput as SharedByteQueue | undefined);
  transportRegistry.__wasmIdleDebugTransport = undefined;
  closeQueue(activeStdin);
  activeStdin = undefined;
  for (const output of activeOutputs) closeQueue(output);
  activeOutputs = [];
}

/** Validates the launch config and builds the WAMR command line. */
function targetArgv(message: InitializeTargetMessage): string[] {
  const cwdValue = message.cwd;
  if (cwdValue !== undefined && cwdValue !== '/workspace') {
    throw new RangeError('WAMR working directory must be /workspace');
  }
  const args = [...(message.args ?? [])];
  for (const argument of args) {
    if (typeof argument !== 'string') throw new TypeError('WAMR program arguments must be strings');
    if (argument.includes('\0')) throw new Error('WAMR program arguments cannot contain NUL bytes');
  }
  const environmentArgs = Object.entries(message.env ?? {}).map(([key, value]) => {
    if (
      !key ||
      key.includes('=') ||
      key.includes('\0') ||
      typeof value !== 'string' ||
      value.includes('\0')
    ) {
      throw new Error(`invalid WAMR environment variable: ${key || '<empty>'}`);
    }
    return `--env=${key}=${value}`;
  });
  return [
    ...environmentArgs,
    '-v=0',
    '--heap-size=1048576',
    '--dir=/workspace',
    '-g=wasm-messageport:1',
    '/workspace/program.wasm',
    ...args,
  ];
}

/**
 * Points the module's stdio devices at the shared rings. Registered stream
 * operations also apply to reopened or duplicated descriptors.
 */
function wireStandardIo(
  module: EmscriptenModule,
  stdin: SharedByteQueue | undefined,
  stdout: SharedByteQueue,
  stderr: SharedByteQueue,
): void {
  const inputStream = module.FS.getStream?.(0);
  if (!inputStream?.stream_ops) {
    throw new Error('WAMR did not expose its standard input device');
  }
  // Emscripten's byte callback keeps reading until the whole libc buffer is
  // full. A device read must instead return available bytes and wait on the
  // next read.
  inputStream.stream_ops.read = (_stream, buffer, offset, length) => {
    if (!stdin) return 0;
    const view = new Uint8Array(buffer.buffer, buffer.byteOffset + offset, length);
    return stdin.readBlocking(view);
  };
  const ErrnoError = module.FS.ErrnoError;
  if (!ErrnoError) throw new Error('WAMR did not expose its filesystem errno constructor');
  for (const [fd, output] of [
    [1, stdout],
    [2, stderr],
  ] as const) {
    const stream = module.FS.getStream?.(fd);
    if (!stream?.stream_ops) {
      throw new Error(`WAMR did not expose its standard output device ${fd}`);
    }
    // Publish the syscall's whole buffer rather than one notification per byte.
    stream.stream_ops.write = (outputStream, buffer, offset, length) => {
      let written: number;
      try {
        const view = new Uint8Array(buffer.buffer, buffer.byteOffset + offset, length);
        written = output.writeBlocking(view);
      } catch {
        // Match FS.createDevice: syscall handlers translate device failures to errno.
        throw new ErrnoError(WASI_ERRNO_IO);
      }
      if (written && outputStream.node) {
        outputStream.node.mtime = outputStream.node.ctime = Date.now();
      }
      return written;
    };
  }
}

async function initialize(message: InitializeTargetMessage): Promise<void> {
  validateDebugSessionGeneration(message.generation);
  if (activeGeneration) throw new Error('target worker is already initialized');
  const argv = targetArgv(message);

  const transport = createTransportBindings({
    generation: message.generation,
    rspInput: message.rspInput,
    rspOutput: message.rspOutput,
  });
  const stdoutQueue = new SharedByteQueue(message.stdout);
  const stderrQueue = new SharedByteQueue(message.stderr);
  const stdin = message.stdin ? new SharedByteQueue(message.stdin) : undefined;
  assertDistinctSharedByteQueueBuffers(
    [transport.rspInput, transport.rspOutput, stdoutQueue, stderrQueue, ...(stdin ? [stdin] : [])],
    'target debug channels must not reuse shared buffers',
  );
  activeGeneration = message.generation;
  transportRegistry.__wasmIdleDebugTransport = transport;
  activeOutputs = [stdoutQueue, stderrQueue];
  activeStdin = stdin;
  const stdout = (character: number | null): void => {
    if (character === null) {
      closeQueue(stdoutQueue);
      return;
    }
    stdoutQueue.writeBlocking(Uint8Array.of(character));
  };
  const stderr = (character: number | null): void => {
    if (character === null) {
      closeQueue(stderrQueue);
      return;
    }
    stderrQueue.writeBlocking(Uint8Array.of(character));
  };

  let resolveLifecycle: () => void;
  let rejectLifecycle: (error: Error) => void;
  const lifecycle = new Promise<void>((resolve, reject) => {
    resolveLifecycle = resolve;
    rejectLifecycle = reject;
  });
  let lifecycleSettled = false;
  const rejectTarget = (error: Error): void => {
    if (lifecycleSettled) return;
    lifecycleSettled = true;
    stdout(null);
    stderr(null);
    rejectLifecycle(error);
  };

  const assetUrls = createEmscriptenAssetUrls(message.assets);
  let assetUrlsRevoked = false;
  const revokeAssetUrls = (): void => {
    if (assetUrlsRevoked) return;
    assetUrlsRevoked = true;
    assetUrls.revoke();
  };
  revokeActiveAssetUrls = revokeAssetUrls;
  try {
    const factory = await loadEmscriptenModuleFactory(assetUrls.js);
    if (disposed) return;
    const module = (await factory({
      noInitialRun: true,
      wasmIdleDebugTransport: transport,
      mainScriptUrlOrBlob: assetUrls.worker,
      locateFile: (path: string): string => {
        if (path.endsWith('.wasm')) return assetUrls.wasm;
        if (path.endsWith('.worker.mjs')) return assetUrls.worker;
        throw new Error(`WAMR requested an unverified runtime asset: ${path}`);
      },
      // Allocate a dedicated stdin device; its whole-read operation is installed below.
      stdin: () => null,
      stdout,
      stderr,
      onExit: (exitCode: unknown) => {
        if (lifecycleSettled) return;
        if (typeof exitCode !== 'number' || !Number.isSafeInteger(exitCode)) {
          rejectTarget(new Error('WAMR exited without a valid integer exit code'));
          return;
        }
        lifecycleSettled = true;
        stdout(null);
        stderr(null);
        if (!disposed) {
          postWorkerMessage({ type: 'exit', exitCode, generation: message.generation });
        }
        resolveLifecycle();
      },
      onAbort: (reason: unknown) => {
        rejectTarget(new Error(`WAMR aborted: ${String(reason)}`));
      },
    })) as EmscriptenModule;
    if (disposed) return;
    wireStandardIo(module, stdin, stdoutQueue, stderrQueue);
    mountDebugFiles(module, message.module, message.workspaceFiles);
    module.FS.chdir('/workspace');
    postWorkerMessage({ type: 'ready', worker: 'target', generation: message.generation });
    void Promise.resolve(module.callMain(argv)).catch((error: unknown) =>
      rejectTarget(error instanceof Error ? error : new Error('WAMR main failed')),
    );
    await lifecycle;
  } finally {
    if (revokeActiveAssetUrls === revokeAssetUrls) revokeActiveAssetUrls = undefined;
    revokeAssetUrls();
  }
}

function handleTargetWorkerMessage(message: TargetWorkerInbound): void {
  if (message.type === 'initialize-target') {
    if (activeGeneration) {
      if (message.generation !== activeGeneration) {
        postWorkerError(
          'target',
          message.generation,
          new Error('target worker is already initialized'),
        );
      }
      return;
    }
    void initialize(message).catch((error: unknown) => {
      closeActiveTargetTransports();
      if (activeGeneration === message.generation) activeGeneration = undefined;
      postWorkerError('target', message.generation, error);
    });
    return;
  }
  if (!activeGeneration || message.generation !== activeGeneration) return;
  if (message.type === 'dispose') {
    disposed = true;
    revokeActiveTargetAssets();
    closeActiveTargetTransports();
  }
}

scope.onmessage = (event) => handleTargetWorkerMessage(event.data);
