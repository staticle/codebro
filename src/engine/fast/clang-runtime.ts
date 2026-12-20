/**
 * Loader for the vendored clang-wasm toolchain shared by the C and C++ workers.
 *
 * The package's IIFE build is evaluated in the worker and registers
 * `clangWasm`; the toolchain binaries are fetched from the local assets
 * directory passed as `baseUrl`.
 */
import { runtimeLoadError, wasmAsset } from './assets';

const CLANG_WASM_SCRIPT = wasmAsset('clang', 'dist/clang-wasm.global.js');

/** Runtime files (compiler, linker, sysroot, wasm shims) of the pinned package. */
export const CLANG_WASM_ASSETS = `${wasmAsset('clang', 'assets')}/`;

interface ClangWasmGlobal {
  createCompiler(language: 'c' | 'cpp', options: { baseUrl: string }): Promise<unknown>;
}

/** Evaluates the IIFE toolchain script and returns its global API. */
export async function loadClangWasm(): Promise<ClangWasmGlobal> {
  try {
    const response = await fetch(CLANG_WASM_SCRIPT);
    if (!response.ok) {
      throw new Error(`Could not download ${CLANG_WASM_SCRIPT} (HTTP ${response.status}).`);
    }
    (0, eval)(await response.text());
    const clangWasm = (globalThis as unknown as { clangWasm?: ClangWasmGlobal }).clangWasm;
    if (!clangWasm) throw new Error('The clang-wasm runtime did not register itself.');
    return clangWasm;
  } catch (error) {
    throw new Error(runtimeLoadError('Clang (clang-wasm)', CLANG_WASM_SCRIPT, error));
  }
}
