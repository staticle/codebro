/**
 * Helpers shared by the two nested workers of the C++ debug session.
 *
 * A port of `@wasm-idle/llvm-core` 1.8.0 (`dist/debug/src/worker/module-loader.js`,
 * MIT AND Apache-2.0 WITH LLVM-exception), kept to the shared-ring transport.
 * The Emscripten JS glue is loaded from an object URL built out of hash-checked
 * asset bytes, and the debuggee module plus its sources are mounted at the
 * paths LLDB expects (`/workspace/program.wasm`, `/workspace/<name>.cpp`).
 */
import { assertDistinctSharedByteQueueBuffers, SharedByteQueue } from '../ring';
import type { DebugRuntimeAssetBytes, DebugSourceFile } from '../worker-protocol';

/** The slice of an Emscripten module the workers touch. */
interface EmscriptenStream {
  stream_ops: {
    read?: (
      stream: EmscriptenStream,
      buffer: ArrayBufferView,
      offset: number,
      length: number,
    ) => number;
    write?: (
      stream: EmscriptenStream,
      buffer: ArrayBufferView,
      offset: number,
      length: number,
    ) => number;
  };
  node?: { mtime: number; ctime: number };
}

export interface EmscriptenModule {
  FS: {
    mkdirTree(path: string): void;
    writeFile(path: string, data: Uint8Array | string): void;
    chdir(path: string): void;
    getStream?(fd: number): EmscriptenStream | undefined;
    ErrnoError?: new (errno: number) => Error;
  };
  callMain(args: string[]): Promise<number> | number;
}

type EmscriptenModuleFactory = (
  options: Record<string, unknown>,
) => Promise<EmscriptenModule>;

/** Imports the Emscripten glue from its object URL. */
export async function loadEmscriptenModuleFactory(
  url: string,
): Promise<EmscriptenModuleFactory> {
  const namespace = (await import(/* @vite-ignore */ url)) as { default?: unknown };
  if (!namespace || typeof namespace !== 'object' || typeof namespace.default !== 'function') {
    throw new Error(`debug runtime module at ${url} does not export an Emscripten factory`);
  }
  return namespace.default as EmscriptenModuleFactory;
}

interface EmscriptenAssetUrls {
  js: string;
  wasm: string;
  worker: string;
  revoke(): void;
}

/**
 * Turns the runtime's asset bytes into object URLs. For LLDB the pthread
 * bootstrap imports `./lldb-web-dap.js`, which only exists as another object
 * URL, so that specifier is rewritten to the JS asset's URL first.
 */
export function createEmscriptenAssetUrls(
  assets: DebugRuntimeAssetBytes,
  options: { rewritePthreadMainModuleImport?: string } = {},
): EmscriptenAssetUrls {
  for (const [value, label] of [
    [assets.js, 'debug runtime JavaScript'],
    [assets.wasm, 'debug runtime WebAssembly'],
    [assets.worker, 'debug runtime pthread worker'],
  ]) {
    if (!(value instanceof ArrayBuffer) || value.byteLength === 0) {
      throw new TypeError(`${label} must be a non-empty owned ArrayBuffer`);
    }
  }
  const urls: string[] = [];
  try {
    const jsUrl = URL.createObjectURL(new Blob([assets.js], { type: 'text/javascript' }));
    urls.push(jsUrl);
    const wasmUrl = URL.createObjectURL(new Blob([assets.wasm], { type: 'application/wasm' }));
    urls.push(wasmUrl);
    let workerSource = assets.worker;
    if (options.rewritePthreadMainModuleImport) {
      const specifier = options.rewritePthreadMainModuleImport;
      const source = new TextDecoder('utf-8', { fatal: true }).decode(
        new Uint8Array(assets.worker),
      );
      const candidates = [`import('${specifier}')`, `import("${specifier}")`];
      const matches = candidates.flatMap((candidate) => {
        const offsets: number[] = [];
        let offset = source.indexOf(candidate);
        while (offset !== -1) {
          offsets.push(offset);
          offset = source.indexOf(candidate, offset + candidate.length);
        }
        return offsets.map((matchOffset) => ({ candidate, matchOffset }));
      });
      if (matches.length !== 1) {
        throw new Error(
          `verified pthread worker must import ${specifier} exactly once; found ${matches.length}`,
        );
      }
      const [{ candidate, matchOffset }] = matches;
      const rewritten = `${source.slice(0, matchOffset)}import(${JSON.stringify(jsUrl)})${source.slice(matchOffset + candidate.length)}`;
      workerSource = new TextEncoder().encode(rewritten).buffer as ArrayBuffer;
    }
    const workerUrl = URL.createObjectURL(
      new Blob([workerSource], { type: 'text/javascript' }),
    );
    urls.push(workerUrl);
    let revoked = false;
    return {
      js: jsUrl,
      wasm: wasmUrl,
      worker: workerUrl,
      revoke() {
        if (revoked) return;
        revoked = true;
        for (const url of [...urls].reverse()) URL.revokeObjectURL(url);
      },
    };
  } catch (error) {
    for (const url of [...urls].reverse()) URL.revokeObjectURL(url);
    throw error;
  }
}

export function validateDebugSessionGeneration(generation: unknown): asserts generation is string {
  if (typeof generation !== 'string' || !generation || generation.includes('\0')) {
    throw new TypeError('debug worker generation must be a non-empty string without NUL bytes');
  }
}

interface TransportBindings {
  generation: string;
  rspInput: SharedByteQueue;
  rspOutput: SharedByteQueue;
  dapInput?: SharedByteQueue;
  dapOutput?: SharedByteQueue;
}

/** Opens the shared rings a worker's Emscripten glue talks through. */
export function createTransportBindings(options: {
  generation: string;
  rspInput: import('../ring').SharedByteQueueDescriptor;
  rspOutput: import('../ring').SharedByteQueueDescriptor;
  dapInput?: import('../ring').SharedByteQueueDescriptor;
  dapOutput?: import('../ring').SharedByteQueueDescriptor;
}): TransportBindings {
  if ((options.dapInput === undefined) !== (options.dapOutput === undefined)) {
    throw new Error('DAP input and output descriptors must be provided together');
  }
  const rspInput = new SharedByteQueue(options.rspInput);
  const rspOutput = new SharedByteQueue(options.rspOutput);
  const dapInput = options.dapInput ? new SharedByteQueue(options.dapInput) : undefined;
  const dapOutput = options.dapOutput ? new SharedByteQueue(options.dapOutput) : undefined;
  assertDistinctSharedByteQueueBuffers(
    [rspInput, rspOutput, ...(dapInput ? [dapInput] : []), ...(dapOutput ? [dapOutput] : [])],
    'debug transport channels must not reuse shared buffers',
  );
  return {
    generation: options.generation,
    rspInput,
    rspOutput,
    ...(dapInput ? { dapInput } : {}),
    ...(dapOutput ? { dapOutput } : {}),
  };
}

/** Writes the debuggee module and its sources into a worker's Emscripten FS. */
export function mountDebugFiles(
  module: EmscriptenModule,
  program: Uint8Array,
  sources: DebugSourceFile[],
): void {
  if (!(program instanceof Uint8Array)) {
    throw new TypeError('debug program must be a Uint8Array');
  }
  const sourcePaths = new Set<string>();
  for (const source of sources) {
    validateDebugSourcePath(source.path);
    if (typeof source.content !== 'string') {
      throw new TypeError(`debug source content must be a string: ${source.path}`);
    }
    if (sourcePaths.has(source.path)) {
      throw new Error(`duplicate debug source path: ${source.path}`);
    }
    sourcePaths.add(source.path);
  }
  module.FS.mkdirTree('/workspace');
  module.FS.writeFile('/workspace/program.wasm', program);
  for (const source of sources) {
    const parent = source.path.slice(0, source.path.lastIndexOf('/')) || '/workspace';
    module.FS.mkdirTree(parent);
    module.FS.writeFile(source.path, source.content);
  }
}

/** LLDB only accepts canonical sources under its `/workspace` mount. */
function validateDebugSourcePath(path: string): void {
  if (
    !path.startsWith('/workspace/') ||
    path === '/workspace/program.wasm' ||
    path.includes('\\') ||
    path.includes('\0')
  ) {
    throw new Error(`invalid debug source path: ${path}`);
  }
  const segments = path.slice('/workspace/'.length).split('/');
  if (
    segments.length === 0 ||
    segments.some((segment) => segment.length === 0 || segment === '.' || segment === '..')
  ) {
    throw new Error(`debug source path must be canonical and under /workspace: ${path}`);
  }
}

/** Byte-at-a-time output from Emscripten, batched into strings per microtask. */
export function createByteOutput(emit: (text: string) => void): (character: number | null) => void {
  const decoder = new TextDecoder();
  let pending = '';
  let scheduled = false;
  const flush = (): void => {
    scheduled = false;
    if (!pending) return;
    const output = pending;
    pending = '';
    emit(output);
  };
  return (character) => {
    if (character === null) {
      pending += decoder.decode();
      flush();
      return;
    }
    pending += decoder.decode(Uint8Array.of(character), { stream: true });
    if (!scheduled) {
      scheduled = true;
      queueMicrotask(flush);
    }
  };
}

export function postWorkerMessage(message: unknown, transfer: Transferable[] = []): void {
  (globalThis as unknown as { postMessage(value: unknown, transfer?: Transferable[]): void })
    .postMessage(message, transfer);
}

export function postWorkerError(worker: 'lldb' | 'target', generation: string, error: unknown): void {
  postWorkerMessage({
    type: 'error',
    worker,
    generation,
    message: error instanceof Error ? error.message : String(error),
  });
}
