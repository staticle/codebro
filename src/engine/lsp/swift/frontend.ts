/**
 * The shipped Swift wasm frontend, driven for one command at a time.
 *
 * The editor's LSP worker has no unkernel guest and no sourcekitd: the wasm
 * Swift toolchain the fast runner already fetches (`public/wasm/swift/`,
 * see `scripts/wasm-assets.json`) is the compiler itself, and its `-parse`
 * and `-typecheck` modes print exactly the diagnostics the editor shows.
 *
 * The frontend and the core sysroot are fetched once per worker, compiled
 * once, and the sysroot is extracted once into the in-memory WASI tree. Each
 * command then instantiates the frontend against that tree with the shared
 * `/build` directory kept between runs: the clang-importer PCMs it writes to
 * `/build/module-cache` make later typechecks ~150ms instead of the ~1s cold
 * build.
 *
 * Foundation is NOT in the shipped sysroot: it is the `core` profile, which
 * prunes Foundation (the upstream pack script ships it only in `full`). A
 * document with `import Foundation` therefore gets "no such module
 * 'Foundation'" and the frontend suppresses its later errors. That limitation
 * is reported honestly as a diagnostic; fixing it means shipping the full
 * sysroot, not hiding the error here.
 */
import { bufferSource } from '../../dap/backends/swift/leb';
import { extractTar } from '../../dap/backends/swift/tar';
import {
  directory,
  ensureDirectory,
  WasiShim,
  writeNode,
  type FsNode,
} from '../../dap/backends/swift/wasi';
import { wasmAsset } from '../../fast/assets';

type DirNode = Extract<FsNode, { kind: 'dir' }>;

const TOOLCHAIN = `${wasmAsset('swift', 'toolchain')}/`;

/** The document path the frontend sees; it is `main.swift`, so top-level code runs. */
export const SOURCE_PATH = '/build/main.swift';
const TARGET = 'wasm32-unknown-wasip1';
const RESOURCE_DIR = '/sysroot/swift/lib/swift_static';
const WASI_SYSROOT = '/sysroot/wasi-sysroot';
/** The command's environment: a root for relative paths and a temp dir. */
const ENVIRONMENT = { PWD: '/', HOME: '/', TMPDIR: '/tmp' };

/** What the frontend is asked for: syntax only, or full semantic checking. */
export type FrontendMode = 'parse' | 'typecheck';

export interface FrontendResult {
  mode: FrontendMode;
  exitCode: number;
  stdout: string;
  /** The frontend's diagnostic text; the LSP mapping parses it. */
  stderr: string;
  /** Wall time of the frontend itself, excluding asset loading. */
  ms: number;
}

/* -------------------------------- toolchain -------------------------------- */

let frontendModule: Promise<WebAssembly.Module> | null = null;
let sysroot: Promise<DirNode> | null = null;
/**
 * The virtual `/build` tree, kept across runs: its module cache is what makes
 * a repeat typecheck warm.
 */
let build: DirNode | null = null;

async function fetchAsset(name: string): Promise<Uint8Array> {
  const url = `${TOOLCHAIN}${name}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Inflates a gzip archive, or passes bytes through when they are already
 * inflated. Vite's static middleware labels `.gz` files `Content-Encoding:
 * gzip` (the dev plugin strips it under /wasm, but a preview or another host
 * may not), and the browser then hands the client the inflated body. Sniffing
 * the magic works for both host behaviours instead of trusting the file name.
 */
async function inflate(data: Uint8Array): Promise<Uint8Array> {
  if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
  const stream = new Blob([bufferSource(data)])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function loadFrontend(): Promise<WebAssembly.Module> {
  if (!frontendModule) {
    const load = fetchAsset('swift-frontend.wasm.gz')
      .then(inflate)
      .then((wasm) => WebAssembly.compile(bufferSource(wasm)));
    frontendModule = load;
    load.catch(() => {
      if (frontendModule === load) frontendModule = null;
    });
  }
  return frontendModule;
}

function loadSysroot(): Promise<DirNode> {
  if (!sysroot) {
    const load = fetchAsset('swift-sysroot-core.tar.gz')
      .then(inflate)
      .then((tar) => {
        const root = directory();
        extractTar(tar, root);
        return root;
      });
    sysroot = load;
    load.catch(() => {
      if (sysroot === load) sysroot = null;
    });
  }
  return sysroot;
}

/* --------------------------------- frontend -------------------------------- */

/** The frontend's argv, matching what the DAP Swift backend compiles with. */
function frontendArgs(mode: FrontendMode): string[] {
  return [
    'swift-frontend',
    '-frontend',
    mode === 'parse' ? '-parse' : '-typecheck',
    '-primary-file',
    SOURCE_PATH,
    '-target',
    TARGET,
    '-disable-objc-interop',
    '-sdk',
    WASI_SYSROOT,
    '-resource-dir',
    RESOURCE_DIR,
    '-use-static-resource-dir',
    '-module-cache-path',
    '/build/module-cache',
    '-no-color-diagnostics',
    '-empty-abi-descriptor',
    '-module-name',
    'main',
  ];
}

/**
 * Runs one frontend command over `source` and returns its output. The
 * frontend is a WASI command: `wasi.start` runs it synchronously and the
 * worker is blocked for the duration, which is why the caller debounces.
 */
export async function runFrontend(
  source: string,
  mode: FrontendMode,
): Promise<FrontendResult> {
  const [module, sysrootTree] = await Promise.all([loadFrontend(), loadSysroot()]);
  const buildTree = build ?? (build = directory());
  ensureDirectory(buildTree, 'module-cache');
  writeNode(buildTree, 'main.swift', new TextEncoder().encode(source));
  const root = directory(
    new Map<string, FsNode>([
      ['sysroot', sysrootTree],
      ['build', buildTree],
      ['tmp', directory()],
    ]),
  );

  const output = { stdout: '', stderr: '' };
  const wasi = new WasiShim({
    args: frontendArgs(mode),
    env: ENVIRONMENT,
    preopens: [{ path: '/', tree: root }],
    onStdout: (text) => {
      output.stdout += text;
    },
    onStderr: (text) => {
      output.stderr += text;
    },
    readStdin: () => '',
  });
  const imports = {
    wasi_snapshot_preview1: wasi.wasiImport,
    wasi_unstable: wasi.wasiImport,
  };
  const instance = await WebAssembly.instantiate(module, imports);

  const started = performance.now();
  let exitCode = 0;
  try {
    exitCode = wasi.start(instance);
  } catch (error) {
    // A trap or a shim error, not a proc_exit: keep its words as diagnostics.
    output.stderr += error instanceof Error ? error.message : String(error);
    exitCode = 1;
  }
  return {
    mode,
    exitCode,
    stdout: output.stdout,
    stderr: output.stderr,
    ms: performance.now() - started,
  };
}
