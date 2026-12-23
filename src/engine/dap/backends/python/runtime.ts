/**
 * Loads the vendored Pyodide runtime for the wasm debug backend.
 *
 * The runtime is the same one the fast Python runner uses (public/wasm/python,
 * fetched by `npm run fetch:wasm`), so a debug session never downloads
 * anything else. It is cached per worker: a debug session owns its worker, and
 * a reconnect after a disconnect creates a new one.
 */
import { runtimeLoadError, wasmAsset } from '../../../fast/assets';

/** URL of the vendored Pyodide distribution. */
const PYODIDE_BASE = `${wasmAsset('python')}/`;

/** The slice of the Pyodide API the backend uses. */
interface PyodideGlobals {
  get(name: string): unknown;
  set(name: string, value: unknown): void;
}

export interface PyodideRuntime {
  runPython(code: string): unknown;
  readonly globals: PyodideGlobals;
  setStdout(options: { batched?: (text: string) => void }): void;
  setStderr(options: { batched?: (text: string) => void }): void;
}

interface PyodideModule {
  loadPyodide(options: { indexURL: string }): Promise<PyodideRuntime>;
}

let runtimePromise: Promise<PyodideRuntime> | null = null;

/** Loads (once per worker) the Pyodide runtime from the local assets. */
export function loadPythonRuntime(): Promise<PyodideRuntime> {
  if (!runtimePromise) {
    const load = (async () => {
      try {
        const moduleUrl = `${PYODIDE_BASE}pyodide.mjs`;
        const module = (await import(/* @vite-ignore */ moduleUrl)) as PyodideModule;
        return await module.loadPyodide({ indexURL: PYODIDE_BASE });
      } catch (error) {
        throw new Error(runtimeLoadError('Python (Pyodide)', PYODIDE_BASE, error));
      }
    })();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}
