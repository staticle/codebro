/**
 * Swift toolchain client for the debug worker.
 *
 * The fast runner delegates compilation to the shipped `@live-codes/swift-wasm`
 * worker, which only returns program output. The debugger needs the linked
 * wasm module itself, so this module drives the same toolchain directly in the
 * debug worker: it fetches the frontend and linker wasm plus the sysroot
 * archive, mounts them in the in-memory WASI file system, compiles the source
 * with `-g` and links `program.wasm`.
 *
 * Nothing here executes user code; `launch` compiles only, and the backend
 * runs the instrumented module afterwards.
 */
import { wasmAsset } from '../../../fast/assets';
import { bufferSource } from './leb';
import { extractTar } from './tar';
import { directory, ensureDirectory, readNode, WasiShim, writeNode, type FsNode } from './wasi';

const TOOLCHAIN = `${wasmAsset('swift', 'toolchain')}/`;

const TARGET = 'wasm32-unknown-wasip1';
const RESOURCE_DIR = '/sysroot/swift/lib/swift_static';
const WASI_SYSROOT = '/sysroot/wasi-sysroot';
const LIBC = `${WASI_SYSROOT}/lib/wasm32-wasip1`;
const LINK_LIBS = [
  '-lswiftSwiftOnoneSupport',
  '-lswiftCore',
  '-lswift_Concurrency',
  '-lswift_StringProcessing',
  '-lswift_RegexParser',
  '-ldl',
  '-lc++',
  '-lc++abi',
  '-lm',
  '-lwasi-emulated-mman',
  '-lwasi-emulated-signal',
  '-lwasi-emulated-process-clocks',
];

/** Source path inside the toolchain's virtual disk; main.swift allows top-level code. */
const SOURCE_PATH = '/build/main.swift';
const OBJECT_PATH = '/build/objects/0.o';
const PROGRAM_PATH = '/build/program.wasm';

interface ToolResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

/* -------------------------------- toolchain -------------------------------- */

const modules = new Map<string, Promise<WebAssembly.Module>>();
let sysrootPromise: Promise<Extract<FsNode, { kind: 'dir' }>> | null = null;

async function fetchAsset(name: string): Promise<Uint8Array> {
  const url = `${TOOLCHAIN}${name}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  return new Uint8Array(await response.arrayBuffer());
}

async function gunzip(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([bufferSource(data)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * Fetches one toolchain wasm module and compiles it while it inflates: the
 * gzip stream is piped straight into `WebAssembly.compileStreaming`, so
 * decompression and compilation overlap instead of running back to back.
 */
async function compileModule(name: string): Promise<WebAssembly.Module> {
  const url = `${TOOLCHAIN}${name}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  if (!response.body) throw new Error(`The response for ${url} has no body`);
  const wasm = response.body.pipeThrough(new DecompressionStream('gzip'));
  return WebAssembly.compileStreaming(
    new Response(wasm as BodyInit, { headers: { 'Content-Type': 'application/wasm' } }),
  );
}

/** Fetches and compiles one toolchain wasm module (once). */
function loadModule(name: string): Promise<WebAssembly.Module> {
  let pending = modules.get(name);
  if (!pending) {
    pending = compileModule(name).catch((error: unknown) => {
      modules.delete(name);
      throw error;
    });
    modules.set(name, pending);
  }
  return pending;
}

/** Extracts the sysroot archive into an in-memory tree (once). */
function loadSysroot(): Promise<Extract<FsNode, { kind: 'dir' }>> {
  if (!sysrootPromise) {
    sysrootPromise = (async () => {
      const compressed = await fetchAsset('swift-sysroot-core.tar.gz');
      const tar = await gunzip(compressed);
      const root = directory();
      extractTar(tar, root);
      return root;
    })().catch((error: unknown) => {
      sysrootPromise = null;
      throw error;
    });
  }
  return sysrootPromise;
}

/* ---------------------------------- WASI ---------------------------------- */

/** Runs one toolchain command against `root` and collects its output. */
async function runTool(
  module: WebAssembly.Module,
  args: string[],
  root: Extract<FsNode, { kind: 'dir' }>,
): Promise<ToolResult> {
  let stdout = '';
  let stderr = '';
  const wasi = new WasiShim({
    args,
    env: { PWD: '/', HOME: '/', TMPDIR: '/tmp' },
    preopens: [{ path: '/', tree: root }],
    onStdout: (text) => (stdout += text),
    onStderr: (text) => (stderr += text),
    readStdin: () => '',
  });
  const instance = await WebAssembly.instantiate(module, {
    wasi_snapshot_preview1: wasi.wasiImport,
    wasi_unstable: wasi.wasiImport,
  });
  let exitCode = 0;
  try {
    exitCode = wasi.start(instance);
  } catch (error) {
    if (error instanceof Error && 'code' in error && typeof error.code === 'number') {
      exitCode = error.code;
    } else {
      stderr += error instanceof Error ? error.message : String(error);
      exitCode = 1;
    }
  }
  return { exitCode, stdout, stderr };
}

/* -------------------------------- compile -------------------------------- */

function compileArgs(): string[] {
  return [
    'swift-frontend',
    '-frontend',
    '-c',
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
    // Full debug info: the line table drives breakpoints and the DIE tree
    // supplies frame bases and variable locations. It does not change codegen.
    '-g',
    '-o',
    OBJECT_PATH,
  ];
}

function linkArgs(): string[] {
  return [
    'wasm-ld',
    '-m',
    'wasm32',
    `-L${RESOURCE_DIR}/wasi`,
    `-L${LIBC}`,
    `${LIBC}/crt1-command.o`,
    `${RESOURCE_DIR}/wasi/wasm32/swiftrt.o`,
    OBJECT_PATH,
    ...LINK_LIBS,
    '--error-limit=0',
    '--threads=1',
    '--global-base=4096',
    '--table-base=4096',
    '-z',
    'stack-size=131072',
    '-lc',
    `${RESOURCE_DIR}/clang/lib/wasip1/libclang_rt.builtins-wasm32.a`,
    '-o',
    PROGRAM_PATH,
  ];
}

/** Strips the toolchain's virtual paths so diagnostics point at user lines. */
function formatDiagnostics(stderr: string): string {
  const lines = stderr
    .split('\n')
    .map((line) => line.replaceAll('/build/', ''))
    .filter((line) => line.trim().length > 0);
  const errors = lines.filter((line) => /: error: /.test(line));
  return (errors.length ? errors : lines).join('\n');
}

/**
 * Compiles a Swift source document (top-level code included) into a linked
 * wasm module carrying DWARF. Throws with the frontend's diagnostics on error.
 */
export async function compileSwiftProgram(source: string): Promise<Uint8Array> {
  const [frontend, sysroot] = await Promise.all([
    loadModule('swift-frontend.wasm.gz'),
    loadSysroot(),
  ]);
  // The linker is only needed once the frontend has finished, so its
  // fetch/decompress/compile overlaps the frontend run instead of competing
  // with the toolchain load above.
  const linker = loadModule('wasm-ld.wasm.gz');
  void linker.catch(() => undefined);
  const root = directory(
    new Map<string, FsNode>([
      ['sysroot', sysroot],
      ['build', directory()],
      ['tmp', directory()],
    ]),
  );
  ensureDirectory(root, '/build/objects');
  ensureDirectory(root, '/build/module-cache');
  writeNode(root, SOURCE_PATH, new TextEncoder().encode(source));

  const compiled = await runTool(frontend, compileArgs(), root);
  if (compiled.exitCode !== 0) {
    throw new Error(formatDiagnostics(compiled.stderr) || `Swift compilation failed (exit ${compiled.exitCode}).`);
  }
  const linked = await runTool(await linker, linkArgs(), root);
  if (linked.exitCode !== 0) {
    throw new Error(formatDiagnostics(linked.stderr) || `Swift linking failed (exit ${linked.exitCode}).`);
  }
  const program = readNode(root, PROGRAM_PATH);
  if (!program) throw new Error('The Swift linker produced no program.wasm.');
  return program;
}
