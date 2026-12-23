/**
 * Compiles C or C++ source to a wasm artifact carrying DWARF for LLDB.
 *
 * The vendored clang-wasm IIFE exposes the same `@wasm-idle/llvm-core/clang`
 * runtime the fast C/C++ engines use, through `clangWasmToolchain`. Its
 * `compileArtifact(..., { debugMode: 'lldb' })` builds with
 * `-O0 -debug-info-kind=standalone -dwarf-version=4 -debugger-tuning=gdb
 * -fdebug-compilation-dir=/workspace` and returns the artifact bytes plus the
 * DWARF descriptor (source root, module hash, source files).
 */
import type { LanguageId } from '../../../../types';
import { wasmAsset } from '../../../fast/assets';
import { CLANG_WASM_ASSETS } from '../../../fast/clang-runtime';

const TOOLCHAIN_SCRIPT = wasmAsset('clang', 'dist/clang-wasm-toolchain.global.js');

/** DWARF descriptor returned next to an `lldb`-mode artifact. */
interface DwarfDebugDescriptor {
  kind: string;
  sourceRoot: string;
  moduleSha256: string;
  files: { path: string; contentSha256: string }[];
}

export interface CompileDebugResult {
  bytes: Uint8Array;
  debug?: DwarfDebugDescriptor;
}

interface ClangArtifact {
  bytes: Uint8Array;
  debug?: DwarfDebugDescriptor;
}

interface ClangToolchain {
  runtime: {
    compileArtifact(code: string, options: Record<string, unknown>): Promise<ClangArtifact>;
  };
  dispose(): void;
}

interface ClangWasmToolchainGlobal {
  createToolchain(options: { baseUrl: string }): Promise<ClangToolchain>;
}

let toolchainScript: Promise<ClangWasmToolchainGlobal> | null = null;

/** Evaluates the toolchain IIFE once and returns its global API. */
function loadToolchain(): Promise<ClangWasmToolchainGlobal> {
  if (!toolchainScript) {
    const load = (async () => {
      const response = await fetch(TOOLCHAIN_SCRIPT);
      if (!response.ok) {
        throw new Error(`Could not download ${TOOLCHAIN_SCRIPT} (HTTP ${response.status}).`);
      }
      (0, eval)(await response.text());
      const api = (globalThis as unknown as { clangWasmToolchain?: ClangWasmToolchainGlobal })
        .clangWasmToolchain;
      if (!api) throw new Error('The clang-wasm toolchain did not register itself.');
      return api;
    })();
    toolchainScript = load;
    // A failed load must not poison the cache: the next session retries.
    load.catch(() => {
      if (toolchainScript === load) toolchainScript = null;
    });
  }
  return toolchainScript;
}

/** Compiles `code` as `fileName` with full DWARF, ready for the LLDB runtime. */
export async function compileDebugArtifact(
  code: string,
  fileName: string,
  language: LanguageId,
): Promise<CompileDebugResult> {
  const api = await loadToolchain();
  const toolchain = await api.createToolchain({ baseUrl: CLANG_WASM_ASSETS });
  try {
    const artifact = await toolchain.runtime.compileArtifact(code, {
      // The toolchain names C++ 'CPP'; C is lowercase, as the fast C engine asks.
      language: language === 'c' ? 'c' : 'CPP',
      fileName,
      debugMode: 'lldb',
    });
    return { bytes: artifact.bytes, debug: artifact.debug };
  } finally {
    // The artifact bytes are a copy, so the ~84 MB clang runtime can go before
    // the 43 MB LLDB runtime starts.
    toolchain.dispose();
  }
}
