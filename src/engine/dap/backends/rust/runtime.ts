/**
 * Loads the vendored Miri runtime for the wasm debug backend.
 *
 * The runtime is the one the fast Rust runner uses (public/wasm/rust,
 * fetched by `npm run fetch:wasm`): `miri.opt.<hash>.wasm` plus the
 * x86_64-unknown-linux-gnu sysroot the interpreter links the program against.
 * Both ship gzipped, so they are decompressed with the browser's
 * DecompressionStream. The result is cached per worker: a debug session owns
 * its worker, and a reconnect after a disconnect creates a new one.
 */
import { runtimeLoadError, wasmAsset } from '../../../fast/assets';

/** Pinned runtime layout (the toolchain package's own file list). */
const MIRI_BINARY = 'bin/miri.opt.1718474653.wasm';
const SYSROOT_LIB = 'lib/rustlib/x86_64-unknown-linux-gnu/lib';

/**
 * Sysroot libraries Miri links an interpreted program against. The toolchain
 * directory is served over HTTP with no listing, so the pinned file names are
 * spelled out here (same list as the fast runtime's worker).
 */
const SYSROOT_FILES = [
  'libaddr2line-b8754aeb03c02354.rlib',
  'libadler-05c3545f6cd12159.rlib',
  'liballoc-0dab879bc41cd6bd.rlib',
  'libcfg_if-c7fd2cef50341546.rlib',
  'libcompiler_builtins-a99947d020d809d6.rlib',
  'libcore-4b8e8a815d049db3.rlib',
  'libgetopts-bbb75529e85d129d.rlib',
  'libgimli-598847d27d7a3cbf.rlib',
  'libhashbrown-d2ff91fdf93cacb2.rlib',
  'liblibc-dc63949c664c3fce.rlib',
  'libmemchr-2d3a423be1a6cb96.rlib',
  'libminiz_oxide-b109506a0ccc4c6a.rlib',
  'libobject-7b48def7544c748b.rlib',
  'libpanic_abort-c93441899b93b849.rlib',
  'libpanic_unwind-11d9ba05b60bf694.rlib',
  'libproc_macro-1a7f7840bb9983dc.rlib',
  'librustc_demangle-59342a335246393d.rlib',
  'librustc_std_workspace_alloc-552b185085090ff6.rlib',
  'librustc_std_workspace_core-5d8a121daa7eeaa9.rlib',
  'librustc_std_workspace_std-97f43841ce452f7d.rlib',
  'libstd-bdedb7706a556da2.rlib',
  'libstd-bdedb7706a556da2.so',
  'libstd_detect-cca21eebc4281add.rlib',
  'libsysroot-f654e185be3ffebd.rlib',
  'libtest-f06fa3fbc201c558.rlib',
  'libunicode_width-19a0dcd589fa0877.rlib',
  'libunwind-747b693f90af9445.rlib',
];

export interface MiriRuntime {
  module: WebAssembly.Module;
  /** Sysroot files keyed by path under `/sysroot`. */
  sysroot: Map<string, Uint8Array>;
}

/** Decompresses one gzipped runtime asset. */
async function gunzip(bytes: ArrayBuffer): Promise<Uint8Array<ArrayBuffer>> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('This browser lacks DecompressionStream, needed to unpack the Rust runtime.');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function fetchToolchainFile(path: string): Promise<Uint8Array<ArrayBuffer>> {
  // Every toolchain file ships gzipped (the runtime's own convention).
  const response = await fetch(wasmAsset('rust', 'toolchain', `${path}.gz`));
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  return gunzip(await response.arrayBuffer());
}

/** Runs `tasks` with at most `limit` in flight. */
async function limited<T>(
  tasks: (() => Promise<T>)[],
  limit: number,
): Promise<T[]> {
  const results = new Array<T>(tasks.length);
  let next = 0;
  const run = async (): Promise<void> => {
    for (;;) {
      const index = next++;
      if (index >= tasks.length) return;
      results[index] = await tasks[index]();
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, run));
  return results;
}

let runtimePromise: Promise<MiriRuntime> | null = null;

/** Loads (once per worker) the Miri runtime from the local assets. */
export function loadMiriRuntime(): Promise<MiriRuntime> {
  if (!runtimePromise) {
    const load = (async () => {
      try {
        const [miri, sysroot] = await Promise.all([
          fetchToolchainFile(MIRI_BINARY),
          limited(
            SYSROOT_FILES.map((name) => () => fetchToolchainFile(`${SYSROOT_LIB}/${name}`)),
            4,
          ),
        ]);
        const module = await WebAssembly.compile(miri);
        return {
          module,
          sysroot: new Map(
            SYSROOT_FILES.map((name, index) => [`${SYSROOT_LIB}/${name}`, sysroot[index]]),
          ),
        };
      } catch (error) {
        throw new Error(runtimeLoadError('Rust (Miri)', wasmAsset('rust', 'toolchain'), error));
      }
    })();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}
