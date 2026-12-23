/**
 * Loads the wasm clangd and exposes it as a byte-stream process.
 *
 * The artifact is the prebuilt clangd 22.1.8 from wasm-idle (the same LLVM
 * revision as the repo's clang-wasm toolchain), fetched into
 * `public/wasm/clangd/` like every other runtime asset. It is an Emscripten
 * build: the glue is a JavaScript module that allocates a WebAssembly.Memory
 * and calls clangd's main, with stdin/stdout wired through Asyncify so a
 * blocking read yields back to the worker's message loop.
 *
 * The sysroot and resource headers come from the clang-wasm toolchain the
 * C/C++ fast runner already uses (`public/wasm/clang/assets`), so clangd sees
 * exactly the headers the compiler and the in-guest server see.
 */
import { wasmAsset } from '../../fast/assets';
import { extractTarToMemfs, inflate, type Memfs } from './memfs';
import { privateMemoryGlue, unshareMemory } from './wasm';

const GLUE_URL = wasmAsset('clangd', 'clangd.js');
const WASM_URL = wasmAsset('clangd', 'clangd.wasm.gz');
const SYSROOT_URL = wasmAsset('clang', 'assets', 'bin', 'sysroot.tar.gz');

/** The Emscripten module surface the runtime drives. */
interface ClangdModule {
  FS: Memfs & { chdir(path: string): void };
  callMain(args: string[]): unknown;
}

type ClangdModuleFactory = (options: Record<string, unknown>) => Promise<ClangdModule>;

/** The in-guest server's arguments, plus `--sync` for this single-thread build. */
const CLANGD_ARGS = ['--sync', '--background-index=false', '--pch-storage=memory', '--log=error'];

/**
 * clangd's stdin as the emscripten device expects it: one byte per read, and
 * a promise that settles when a byte is available. `stdinReady` is awaited
 * through Asyncify, so an empty queue unwinds the wasm instead of blocking
 * the worker.
 */
class ByteQueue {
  private readonly chunks: Uint8Array[] = [];
  private offset = 0;
  private waiter: (() => void) | null = null;

  push(bytes: Uint8Array): void {
    if (bytes.length === 0) return;
    this.chunks.push(bytes);
    this.waiter?.();
    this.waiter = null;
  }

  /** The next byte, or null when the queue is empty. */
  readonly read = (): number | null => {
    const chunk = this.chunks[0];
    if (!chunk) return null;
    const byte = chunk[this.offset++];
    if (this.offset === chunk.length) {
      this.chunks.shift();
      this.offset = 0;
    }
    return byte;
  };

  readonly ready = (): Promise<void> => {
    if (this.chunks.length > 0) return Promise.resolve();
    return new Promise((resolve) => {
      this.waiter = resolve;
    });
  };
}

/** Fetches a runtime file, with the actionable error for a missing asset. */
async function fetchAsset(url: string): Promise<Uint8Array> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Could not load ${url} (HTTP ${response.status}). Run 'npm run fetch:wasm' to download the pinned runtime assets.`,
    );
  }
  return new Uint8Array(await response.arrayBuffer());
}

/** The patched glue module and the sysroot tar, loaded once per worker. */
interface ClangdAssets {
  factory: ClangdModuleFactory;
  glueUrl: string;
  sysroot: Uint8Array;
}

let assetsPromise: Promise<ClangdAssets> | null = null;

function loadAssets(onLog: (line: string) => void): Promise<ClangdAssets> {
  if (!assetsPromise) {
    const load = (async (): Promise<ClangdAssets> => {
      const [glueSource, wasmGzip, sysrootGzip] = await Promise.all([
        fetchAsset(GLUE_URL).then((bytes) => new TextDecoder().decode(bytes)),
        fetchAsset(WASM_URL),
        fetchAsset(SYSROOT_URL),
      ]);
      const wasm = await inflate(wasmGzip);
      // Without SharedArrayBuffer the memory cannot be shared with pthread
      // workers, so the build is switched to private memory (see wasm.ts).
      const privateMemory = typeof SharedArrayBuffer === 'undefined';
      const glue = privateMemory ? privateMemoryGlue(glueSource) : glueSource;
      if (privateMemory) unshareMemory(wasm);
      // The glue is a JavaScript module; importing it from a blob keeps its
      // `export default` contract without serving a second file.
      const glueUrl = URL.createObjectURL(new Blob([glue], { type: 'text/javascript' }));
      const module = (await import(/* @vite-ignore */ glueUrl)) as {
        default: ClangdModuleFactory;
      };
      onLog(`clangd runtime ready (${(wasm.length / 1048576).toFixed(1)} MiB wasm)`);
      // The module takes its wasm bytes through this option instead of a URL.
      const factory: ClangdModuleFactory = (options) =>
        module.default({ ...options, wasmBinary: wasm });
      return { factory, glueUrl, sysroot: await inflate(sysrootGzip) };
    })();
    assetsPromise = load;
    load.catch(() => {
      if (assetsPromise === load) assetsPromise = null;
    });
  }
  return assetsPromise;
}

/** One clangd process: its stdin, its stdout and its MEMFS. */
export interface ClangdProcess {
  /** Writes bytes to clangd's stdin. */
  write(bytes: Uint8Array): void;
  /** Registers the reader of clangd's stdout bytes (one reader). */
  onOutput(listener: (bytes: Uint8Array) => void): void;
  /** Mounts (or replaces) the document in MEMFS. */
  openDocument(options: { path: string; text: string }): void;
  /** Removes the document from MEMFS; clangd keeps its index. */
  closeDocument(): void;
}

/**
 * The compile flags for every open buffer, as one `.clangd` config.
 *
 * A single config file covers both languages by file extension, so switching
 * between a C and a C++ buffer never rewrites it: clangd caches the config it
 * read per file, and a changed compile_flags.txt would not be re-read in this
 * in-memory file system (nothing emits a file-watch event for it).
 */
const CLANGD_CONFIG = [
  'CompileFlags:',
  // clangd is /usr/bin/clangd, so its own resource dir would be /usr/lib/clang/22.
  '  Add: [-resource-dir=/lib/clang/22]',
  '---',
  'If:',
  '  PathMatch: .*\\.(cc|cpp|cxx|hpp|hh)$',
  'CompileFlags:',
  // libc++ before libc: its headers include_next the C ones.
  '  Add: [-std=c++17, -isystem/include/c++/v1, -isystem/include/wasm32-wasi]',
  '---',
  'If:',
  '  PathMatch: .*\\.c$',
  'CompileFlags:',
  '  Add: [-std=c17, -isystem/include/wasm32-wasi]',
  '',
].join('\n');

function writeText(fs: Memfs, path: string, text: string): void {
  const slash = path.lastIndexOf('/');
  if (slash > 0) fs.mkdirTree(path.slice(0, slash));
  fs.writeFile(path, text);
}

let processPromise: Promise<ClangdProcess> | null = null;

/** Starts clangd once per worker; later calls share the running process. */
export function startClangd(options: { onLog: (line: string) => void }): Promise<ClangdProcess> {
  if (!processPromise) {
    const load = start(options.onLog);
    processPromise = load;
    load.catch(() => {
      if (processPromise === load) processPromise = null;
    });
  }
  return processPromise;
}

async function start(onLog: (line: string) => void): Promise<ClangdProcess> {
  const assets = await loadAssets(onLog);
  const stdin = new ByteQueue();
  let output: ((bytes: Uint8Array) => void) | null = null;
  // stdout arrives a byte at a time; one microtask flush per burst turns it
  // back into the chunks the JSON-RPC transport frames.
  const pending: number[] = [];
  let flushScheduled = false;
  const flush = (): void => {
    flushScheduled = false;
    if (pending.length === 0) return;
    const bytes = new Uint8Array(pending);
    pending.length = 0;
    output?.(bytes);
  };
  const stderrLine: string[] = [];
  let documentPath: string | null = null;

  const module = await assets.factory({
    thisProgram: '/usr/bin/clangd',
    // A pthread worker, if one is ever spawned, must load the same glue.
    mainScriptUrlOrBlob: assets.glueUrl,
    // With wasmBinary set the file name is unused, but the glue computes it
    // with `new URL(..., import.meta.url)`, which a blob: base rejects.
    locateFile: (path: string) => path,
    stdin: stdin.read,
    stdinReady: stdin.ready,
    stdout: (byte: number) => {
      pending.push(byte);
      if (!flushScheduled) {
        flushScheduled = true;
        queueMicrotask(flush);
      }
    },
    stderr: (byte: number) => {
      const text = String.fromCharCode(byte);
      if (text === '\n') onLog(stderrLine.splice(0).join(''));
      else stderrLine.push(text);
    },
    print: (line: string) => onLog(line),
    printErr: (line: string) => onLog(line),
    onExit: (code: number) => onLog(`clangd exited (${code})`),
    onAbort: () => onLog('clangd aborted'),
  });

  extractTarToMemfs(assets.sysroot, module.FS);
  module.FS.mkdirTree('/work');
  module.FS.chdir('/work');
  writeText(module.FS, '/work/.clangd', CLANGD_CONFIG);

  const returned = module.callMain(CLANGD_ARGS);
  if (returned instanceof Promise) {
    returned.catch((error: unknown) => onLog(`clangd failed: ${String(error)}`));
  }
  onLog(`clangd started (${CLANGD_ARGS.join(' ')})`);

  return {
    write: (bytes) => stdin.push(bytes),
    onOutput: (listener) => {
      output = listener;
    },
    openDocument: ({ path, text }) => {
      documentPath = path;
      writeText(module.FS, path, text);
    },
    closeDocument: () => {
      if (!documentPath) return;
      if (module.FS.analyzePath(documentPath).exists) module.FS.unlink(documentPath);
      documentPath = null;
    },
  };
}
