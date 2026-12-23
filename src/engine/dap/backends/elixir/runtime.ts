/**
 * AtomVM (BEAM in WebAssembly) runtime glue for the wasm-hosted debugger.
 *
 * It boots the same Elixir/Erlang runtime the fast engine uses, but from the
 * instrumented build (`runtime/wasm-debug`): that build calls a JavaScript hook
 * from AtomVM's line opcodes and exposes inspection entry points for the
 * stopped process. The bundle (`bundle.avm`) is shared with the fast runtime;
 * only the emulator changed.
 *
 * The runtime is single-threaded, so while the hook serves a DAP stop the whole
 * VM is blocked. Inspection therefore goes through the mailbox the shell owns
 * (see `worker/control.ts`), and every value is read synchronously.
 */
import { runtimeLoadError, wasmAsset } from '../../../fast/assets';

/** Instrumented AtomVM build; the stock runtime in `runtime/wasm` is untouched. */
const BEAM_DEBUG_BASE = `${wasmAsset('beam', 'runtime/wasm-debug')}/`;
/** Boot bundle shared with the fast runtime. */
const BEAM_BUNDLE_URL = `${wasmAsset('beam', 'runtime/wasm')}/bundle.avm`;

/** One JSON-serialized value crossing the BEAM/JS bridge. */
interface BeamModule {
  /** Sends `[action, code]` to the bundle's main process and awaits its reply. */
  call(process: string, args: unknown[] | string): Promise<string>;
  serialize(value: unknown): string;
  deserialize(message: string): unknown;
  /** Emscripten runtime call used for the debugger inspection entry points. */
  ccall(name: string, returnType: string | null, argTypes: string[], args: unknown[]): unknown;
  callMain(args: string[]): void;
  /** Installed by the debugger backend; called from AtomVM's line opcodes. */
  codebroLineHook?: BeamLineHook | null;
  onElixirReady?: ((process: string) => void) | null;
  trackedObjectsMap: Map<number, unknown>;
  nextTrackedObjectKey?(): number;
  cleanupFunctions?: Map<number, () => void>;
  onTrackedObjectDelete?: ((key: number) => void) | null;
  onRunTrackedJs?: ((script: string, isDebug: boolean) => number[] | null) | null;
  onGetTrackedObjects?: ((keys: number[]) => unknown[]) | null;
  FS: EmscriptenFileSystem;
}

/** Arguments of the line hook AtomVM calls (see codebro_debugger.c). */
type BeamLineHook = (
  moduleIndex: number,
  offset: number,
  line: number,
  live: number,
  depth: number,
) => void;

interface EmscriptenFileSystem {
  mkdir(path: string): void;
  writeFile(path: string, data: Int8Array): void;
}

interface AtomVmOptions {
  noInitialRun: boolean;
  locateFile(path: string): string;
  preRun: ((runtime: { FS: EmscriptenFileSystem }) => void)[];
  print(text: string): void;
  printErr(text: string): void;
  onAbort(): void;
}

type AtomVmFactory = (options: AtomVmOptions) => Promise<BeamModule>;

export interface BeamRuntime {
  module: BeamModule;
  process: string;
}

/* ----------------------------------- output ----------------------------------- */

let outputSink: ((text: string, category: 'stdout' | 'stderr') => void) | null = null;

/** Routes the runtime's stdout/stderr to the active debug session. */
export function setBeamOutputSink(
  sink: ((text: string, category: 'stdout' | 'stderr') => void) | null,
): void {
  outputSink = sink;
}

function writeStdout(text: string): void {
  outputSink?.(text, 'stdout');
}

function writeStderr(text: string): void {
  outputSink?.(text, 'stderr');
}

/* ----------------------------------- boot ----------------------------------- */

/** The bundled boot code reads `globalThis.window.parent.document`. */
function installWindowShim(): void {
  const global = globalThis as unknown as Record<string, unknown>;
  global.window = globalThis;
  global.parent = globalThis;
  if (global.document === undefined) global.document = {};
}

class TrackedValue {
  readonly key: number;
  readonly value: unknown;

  constructor({ key, value }: { key: number; value: unknown }) {
    this.key = key;
    this.value = value;
  }
}

async function fetchBundle(): Promise<Int8Array> {
  const response = await fetch(BEAM_BUNDLE_URL);
  if (!response.ok) {
    throw new Error(
      runtimeLoadError('Elixir (AtomVM)', BEAM_BUNDLE_URL, `HTTP ${response.status}`),
    );
  }
  return new Int8Array(await response.arrayBuffer());
}

async function importAtomVm(): Promise<AtomVmFactory> {
  try {
    const loaded = (await import(/* @vite-ignore */ `${BEAM_DEBUG_BASE}AtomVM.mjs`)) as {
      default: AtomVmFactory;
    };
    return loaded.default;
  } catch (error) {
    throw new Error(runtimeLoadError('Elixir (AtomVM debug)', `${BEAM_DEBUG_BASE}AtomVM.mjs`, error));
  }
}

/**
 * Loads the instrumented runtime once per worker and starts the bundle.
 *
 * The interop surface mirrors the fast Elixir worker: the bundle is Popcorn's
 * Elixir system, which talks to JS through `Module.call`/`Module.cast` and the
 * tracked-object hooks.
 */
let runtimePromise: Promise<BeamRuntime> | null = null;

export function loadBeamRuntime(): Promise<BeamRuntime> {
  if (!runtimePromise) {
    const attempt = bootRuntime();
    runtimePromise = attempt;
    attempt.catch(() => {
      if (runtimePromise === attempt) runtimePromise = null;
    });
  }
  return runtimePromise;
}

async function bootRuntime(): Promise<BeamRuntime> {
  const init = await importAtomVm();
  installWindowShim();
  const bundle = await fetchBundle();
  let resolveReady: (process: string) => void = () => undefined;
  let rejectReady: (error: Error) => void = () => undefined;
  const ready = new Promise<string>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  void ready.catch(() => undefined);

  const module = await init({
    noInitialRun: true,
    locateFile: (path) => `${BEAM_DEBUG_BASE}${path}`,
    preRun: [
      ({ FS }) => {
        FS.mkdir('/data');
        FS.writeFile('/data/bundle.avm', bundle);
      },
    ],
    print: writeStdout,
    printErr: writeStderr,
    onAbort: () => rejectReady(new Error('The BEAM runtime aborted while booting.')),
  });

  const global = globalThis as unknown as Record<string, unknown>;
  global.TrackedValue = global.TrackedValue ?? TrackedValue;
  module.serialize = JSON.stringify;
  module.deserialize = (message) => JSON.parse(message);
  module.cleanupFunctions = new Map();
  module.onTrackedObjectDelete = (key) => {
    module.cleanupFunctions?.delete(key);
    module.trackedObjectsMap.delete(key);
  };
  module.onRunTrackedJs = (script) => {
    let fn: unknown;
    try {
      const indirectEval = eval;
      fn = indirectEval(script);
    } catch {
      return null;
    }
    if (typeof fn !== 'function') return null;
    const result = (fn as (target: BeamModule) => unknown)(module);
    if (result == null) return [];
    if (!Array.isArray(result)) return null;
    return result.map((value) => {
      const key = module.nextTrackedObjectKey?.() ?? 0;
      module.trackedObjectsMap.set(key, value);
      return key;
    });
  };
  module.onGetTrackedObjects = (keys) => keys.map((key) => module.trackedObjectsMap.get(key));
  const originalCall = module.call.bind(module);
  module.call = (process, args) => originalCall(process, JSON.stringify(args));
  module.onElixirReady = (process) => {
    module.onElixirReady = null;
    resolveReady(process);
  };

  module.callMain(['/data/bundle.avm']);
  const process = await ready;
  return { module, process };
}

/* ----------------------------------- calls ----------------------------------- */

/** Sends one action to the bundle and decodes its JSON reply. */
export async function callBeam(
  runtime: BeamRuntime,
  action: 'eval_elixir' | 'eval_erlang' | 'eval_erlang_module',
  code: string,
): Promise<unknown> {
  const raw = await runtime.module.call(runtime.process, [action, code]);
  const text = typeof raw === 'string' ? raw : String(raw);
  try {
    return runtime.module.deserialize(text);
  } catch {
    return text;
  }
}
