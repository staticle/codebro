/**
 * LLDB wasm adapter worker for the C++ debug backend.
 *
 * It loads the hash-checked LLDB Emscripten glue, publishes the shared-ring
 * registry the glue reads (`wasmLldbSharedRingV1`), mounts the debuggee module
 * and sources, and runs `lldb-dap` against the WAMR target on the other side of
 * the RSP rings.
 *
 * Ported from `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/worker/lldb-worker.js`,
 * MIT AND Apache-2.0 WITH LLVM-exception), reduced to the shared-ring transport
 * (no JSPI/MessagePort variant, no memory telemetry). See README.md.
 */
import {
  createByteOutput,
  createEmscriptenAssetUrls,
  createTransportBindings,
  loadEmscriptenModuleFactory,
  mountDebugFiles,
  postWorkerError,
  postWorkerMessage,
  validateDebugSessionGeneration,
  type EmscriptenModule,
} from './module-loader';
import type { LldbWorkerInbound } from '../worker-protocol';

interface WorkerScope {
  onmessage: ((event: MessageEvent<LldbWorkerInbound>) => void) | null;
}

const scope = globalThis as unknown as WorkerScope;

const transportRegistry = globalThis as unknown as {
  __wasmIdleDebugTransport?: {
    dapInput?: { close(): void };
    dapOutput?: { close(): void };
    rspInput?: { close(): void };
    rspOutput?: { close(): void };
  };
  wasmLldbSharedRingV1?: unknown;
};

let activeGeneration: string | undefined;
let disposed = false;
let finishActiveLifecycle: (() => void) | undefined;
let revokeActiveAssetUrls: (() => void) | undefined;

function revokeActiveLldbAssets(): void {
  const revoke = revokeActiveAssetUrls;
  revokeActiveAssetUrls = undefined;
  try {
    revoke?.();
  } catch {
    // Blob cleanup must not prevent transport shutdown or worker termination.
  }
}

function closeActiveLldbTransports(): void {
  const transport = transportRegistry.__wasmIdleDebugTransport;
  for (const queue of [
    transport?.dapInput,
    transport?.dapOutput,
    transport?.rspInput,
    transport?.rspOutput,
  ]) {
    try {
      queue?.close();
    } catch {
      // Continue releasing worker state when one shared queue is stale.
    }
  }
  transportRegistry.__wasmIdleDebugTransport = undefined;
  transportRegistry.wasmLldbSharedRingV1 = undefined;
}

async function initialize(
  message: Extract<LldbWorkerInbound, { type: 'initialize-lldb' }>,
): Promise<void> {
  validateDebugSessionGeneration(message.generation);
  if (activeGeneration) throw new Error('LLDB worker is already initialized');
  activeGeneration = message.generation;
  let lifecycleSettled = false;
  let resolveLifecycle: () => void;
  let rejectLifecycle: (error: Error) => void;
  const lifecycle = new Promise<void>((resolve, reject) => {
    resolveLifecycle = resolve;
    rejectLifecycle = reject;
  });
  const finishLifecycle = (): void => {
    if (lifecycleSettled) return;
    lifecycleSettled = true;
    resolveLifecycle();
  };
  const failLifecycle = (error: Error): void => {
    if (lifecycleSettled) return;
    lifecycleSettled = true;
    rejectLifecycle(error);
  };
  finishActiveLifecycle = finishLifecycle;

  const transport = createTransportBindings({
    generation: message.generation,
    rspInput: message.rspInput,
    rspOutput: message.rspOutput,
    dapInput: message.dapInput,
    dapOutput: message.dapOutput,
  });
  transportRegistry.__wasmIdleDebugTransport = transport;
  const connectionBase =
    Array.from(message.generation).reduce(
      (hash, character) => Math.imul(hash ^ character.charCodeAt(0), 16_777_619),
      2_166_136_261,
    ) & 0x1fffffff;
  const registry = {
    protocol: 'shared-ring-v1',
    sessions: {
      [message.generation]: {
        dap: {
          connectionId: connectionBase * 2 + 1,
          rx: message.dapInput,
          tx: message.dapOutput,
        },
        rsp: {
          connectionId: connectionBase * 2 + 2,
          rx: message.rspInput,
          tx: message.rspOutput,
        },
      },
    },
  };
  transportRegistry.wasmLldbSharedRingV1 = registry;

  const emitOutput = (channel: 'stdout' | 'stderr'): ((character: number | null) => void) =>
    createByteOutput((data) =>
      postWorkerMessage({
        type: 'output',
        channel,
        data,
        generation: message.generation,
      }),
    );

  const assetUrls = createEmscriptenAssetUrls(message.assets, {
    rewritePthreadMainModuleImport: './lldb-web-dap.js',
  });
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
      wasmLldbSharedRingV1: registry,
      mainScriptUrlOrBlob: assetUrls.worker,
      locateFile: (path: string): string => {
        if (path.endsWith('.wasm')) return assetUrls.wasm;
        if (path.endsWith('.pthread.mjs')) return assetUrls.worker;
        throw new Error(`LLDB requested an unverified runtime asset: ${path}`);
      },
      stdout: emitOutput('stdout'),
      stderr: emitOutput('stderr'),
      onAbort: (reason: unknown) => {
        if (!disposed) failLifecycle(new Error(`LLDB aborted: ${String(reason)}`));
      },
      onExit: (exitCode: unknown) => {
        if (disposed) {
          finishLifecycle();
          return;
        }
        const suffix =
          typeof exitCode === 'number' && Number.isSafeInteger(exitCode)
            ? ` (exit code ${exitCode})`
            : '';
        failLifecycle(new Error(`LLDB debug adapter exited unexpectedly${suffix}`));
      },
    })) as EmscriptenModule;
    if (disposed) return;
    mountDebugFiles(module, message.module, message.sources);
    postWorkerMessage({
      type: 'ready',
      worker: 'lldb',
      generation: message.generation,
    });
    await module.callMain([message.generation]);
    await lifecycle;
  } finally {
    if (revokeActiveAssetUrls === revokeAssetUrls) revokeActiveAssetUrls = undefined;
    revokeAssetUrls();
  }
}

function handleLldbWorkerMessage(message: LldbWorkerInbound): void {
  if (message.type === 'initialize-lldb') {
    if (activeGeneration) {
      if (message.generation !== activeGeneration) {
        postWorkerError('lldb', message.generation, new Error('LLDB worker is already initialized'));
      }
      return;
    }
    void initialize(message).catch((error: unknown) => {
      if (disposed) return;
      closeActiveLldbTransports();
      if (activeGeneration === message.generation) activeGeneration = undefined;
      finishActiveLifecycle = undefined;
      postWorkerError('lldb', message.generation, error);
    });
    return;
  }
  if (!activeGeneration || message.generation !== activeGeneration) return;
  if (message.type === 'dispose') {
    disposed = true;
    finishActiveLifecycle?.();
    finishActiveLifecycle = undefined;
    revokeActiveLldbAssets();
    closeActiveLldbTransports();
  }
}

scope.onmessage = (event) => handleLldbWorkerMessage(event.data);
