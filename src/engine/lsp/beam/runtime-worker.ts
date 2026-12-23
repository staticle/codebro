/**
 * The AtomVM runtime, in its own Web Worker.
 *
 * It is the shipped BEAM bundle (`public/wasm/beam`, the same files the
 * Elixir/Erlang fast runners boot) driven as a tiny JSON-RPC server: the LSP
 * worker in `beam-worker.ts` sends `beam/analyze` and `beam/complete`, this
 * worker evaluates the corresponding Elixir program (`beam/programs.ts`) and
 * returns structured rows.
 *
 * The isolation is the point. Some Elixir/Erlang operations wedge AtomVM
 * forever: a warning-producing module compile never returns, and neither the
 * page's timer nor a BEAM-side `receive after` watchdog can fire once the wasm
 * is stuck (verified: a spawned compile with a 5 s receive timeout still hung
 * the whole VM for 30 s). A worker, unlike a promise, can be terminated from
 * outside, so the LSP worker owns this worker and recycles it on a timeout.
 *
 * The boot sequence mirrors `src/engine/fast/elixir-worker.ts`; the shared
 * pieces should move to one `beam-runtime.ts` there (reported, not edited).
 */
import { runtimeLoadError, wasmAsset } from '../../fast/assets';
import { formatError } from '../../fast/harness';
import { serializeTrackedObjects, trackObject } from '../../fast/tracked-objects';
import { workerTransport } from '../worker-server';
import {
  BEAM_RESULT_MARKER,
  completionProgram,
  elixirAnalysis,
  erlangAnalysis,
} from './programs';

/** Pinned runtime files, mirrored locally by scripts/fetch-wasm-assets.mjs. */
const BEAM_BASE = `${wasmAsset('beam', 'runtime/wasm')}/`;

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

/** The subset of the AtomVM JS module this worker drives. */
interface BeamModule {
  call(process: string, args: unknown[] | string): Promise<string>;
  deserialize(message: string): unknown;
  serialize(value: unknown): string;
  trackedObjectsMap: Map<number, unknown>;
  nextTrackedObjectKey(): number;
  cleanupFunctions: Map<number, () => void>;
  onTrackedObjectDelete: ((key: number) => void) | null;
  onRunTrackedJs: ((script: string, isDebug: boolean) => number[] | null) | null;
  onGetTrackedObjects: ((keys: number[]) => string[]) | null;
  onElixirReady: ((process: string) => void) | null;
  callMain(args: string[]): void;
}

type AtomVmFactory = (options: AtomVmOptions) => Promise<BeamModule>;

interface BeamRuntime {
  module: BeamModule;
  process: string;
}

interface Deferred<T> {
  promise: Promise<T>;
  resolve(value: T): void;
  reject(error: unknown): void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** A value handed to JS by the BEAM and kept alive until Elixir releases it. */
class TrackedValue {
  readonly key: number;
  readonly value: unknown;

  constructor({ key, value }: { key: number; value: unknown }) {
    this.key = key;
    this.value = value;
  }
}

/* ----------------------------------- AtomVM boot ----------------------------------- */

const transport = workerTransport('beam-runtime');

function installWorkerGlobals(): void {
  const global = globalThis as unknown as Record<string, unknown>;
  global.window = global;
  global.TrackedValue = TrackedValue;
  const windowShim = global.window as Record<string, unknown>;
  // The pinned Elixir boot bundle was built for an iframe and reads
  // `window.parent.document`; a worker has no DOM, so a bare object stands in.
  windowShim.parent = global;
  windowShim.document = global.document ?? {};
  // Chromium can expose requestAnimationFrame on a nested worker's scope even
  // though calling it throws; Emscripten's main loop then prefers it over its
  // setTimeout fallback. Hiding it keeps the runtime on timers.
  try {
    global.requestAnimationFrame = undefined;
  } catch {
    // A non-writable global: the main loop's own fallback still applies.
  }
}

function trackValue(module: BeamModule, value: unknown): number {
  return trackObject(module, value, (candidate) =>
    candidate instanceof TrackedValue
      ? { key: candidate.key, value: candidate.value }
      : undefined,
  );
}

function runTrackedJs(module: BeamModule, script: string, isDebug: boolean): number[] | null {
  let fn: (runtime: BeamModule) => unknown[] | undefined;
  try {
    const indirectEval = eval;
    fn = indirectEval(script) as typeof fn;
  } catch (error) {
    console.warn(`[beam-runtime] JS interop failed to evaluate: ${formatError(error)}`);
    return null;
  }
  if (isDebug && typeof fn !== 'function') {
    throw new Error('The BEAM runtime JS interop script is not a function.');
  }
  const result = fn(module);
  if (result == null) return [];
  if (isDebug && !Array.isArray(result)) {
    throw new Error('The BEAM runtime JS interop script returned an invalid value.');
  }
  return result.map((value) => trackValue(module, value));
}

function isTrackedRef(value: unknown): value is { popcorn_ref: number } {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  return Object.hasOwn(record, 'popcorn_ref') && Object.getOwnPropertyNames(record).length === 1;
}

function deserializeValue(module: BeamModule, message: string): unknown {
  return JSON.parse(message, (_key, value: unknown) =>
    isTrackedRef(value) ? module.trackedObjectsMap.get(value.popcorn_ref) : value,
  );
}

function installTrackedObjects(module: BeamModule): void {
  module.cleanupFunctions = new Map();
  module.onTrackedObjectDelete = (key) => {
    const cleanup = module.cleanupFunctions.get(key);
    module.cleanupFunctions.delete(key);
    try {
      cleanup?.();
    } catch (error) {
      console.warn(`[beam-runtime] tracked object cleanup failed: ${formatError(error)}`);
    } finally {
      module.trackedObjectsMap.delete(key);
    }
  };
}

function configureModule(module: BeamModule, ready: Deferred<string>): void {
  module.serialize = JSON.stringify;
  module.deserialize = (message) => deserializeValue(module, message);
  installTrackedObjects(module);
  const originalCall = module.call.bind(module);
  module.call = (process, args) => originalCall(process, JSON.stringify(args));
  module.onRunTrackedJs = (script, isDebug) => runTrackedJs(module, script, isDebug);
  module.onGetTrackedObjects = serializeTrackedObjects(module);
  module.onElixirReady = (process) => {
    module.onElixirReady = null;
    ready.resolve(process);
  };
}

async function fetchBundle(): Promise<Int8Array> {
  const url = `${BEAM_BASE}bundle.avm`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(runtimeLoadError('Elixir (AtomVM)', url, `HTTP ${response.status}`));
  }
  return new Int8Array(await response.arrayBuffer());
}

async function importAtomVm(): Promise<AtomVmFactory> {
  try {
    const loaded = (await import(/* @vite-ignore */ `${BEAM_BASE}AtomVM.mjs`)) as {
      default: AtomVmFactory;
    };
    return loaded.default;
  } catch (error) {
    throw new Error(runtimeLoadError('Elixir (AtomVM)', `${BEAM_BASE}AtomVM.mjs`, error));
  }
}

/** The VM's stdout and stderr since the last call. */
let output = '';
let errorOutput = '';

async function bootRuntime(): Promise<BeamRuntime> {
  const init = await importAtomVm();
  installWorkerGlobals();
  const bundle = await fetchBundle();
  const ready = deferred<string>();
  const module = await init({
    noInitialRun: true,
    locateFile: (path) => `${BEAM_BASE}${path}`,
    preRun: [
      ({ FS }) => {
        FS.mkdir('/data');
        FS.writeFile('/data/bundle.avm', bundle);
      },
    ],
    print: (text) => {
      output += text;
    },
    printErr: (text) => {
      errorOutput += text;
      console.warn(`[beam-runtime] ${text}`);
    },
    onAbort: () => ready.reject(new Error('The AtomVM runtime aborted while booting.')),
  });
  configureModule(module, ready);
  module.callMain(['/data/bundle.avm']);
  return { module, process: await ready.promise };
}

let runtimePromise: Promise<BeamRuntime> | null = null;

function loadRuntime(): Promise<BeamRuntime> {
  if (!runtimePromise) {
    const attempt = bootRuntime();
    runtimePromise = attempt;
    attempt.catch(() => {
      if (runtimePromise === attempt) runtimePromise = null;
    });
  }
  return runtimePromise;
}

interface Evaluation {
  /** The payload printed after `BEAM_RESULT_MARKER`, or null. */
  payload: string | null;
  /** Everything the VM wrote to stderr during the call. */
  stderr: string;
}

/**
 * Evaluates one Elixir program. The result is read from stdout because the
 * Popcorn bridge mangles quotes in returned binaries (it escapes them twice);
 * printed text arrives verbatim.
 */
async function evaluate(source: string): Promise<Evaluation> {
  const runtime = await loadRuntime();
  output = '';
  errorOutput = '';
  await runtime.module.call(runtime.process, ['eval_elixir', source]);
  const stderr = errorOutput;
  const index = output.indexOf(BEAM_RESULT_MARKER);
  if (index < 0) return { payload: null, stderr };
  const payload = output.slice(index + BEAM_RESULT_MARKER.length);
  const end = payload.indexOf('\n');
  return { payload: end < 0 ? payload : payload.slice(0, end), stderr };
}

/**
 * The programs answer with one JSON string of rows. Null means the VM printed
 * no result.
 */
function parseRows(value: string | null): unknown[][] | null {
  if (value === null) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((row): row is unknown[] => Array.isArray(row));
  } catch {
    return null;
  }
}

/**
 * The compiler logs the real reason to stderr and raises a CompileError whose
 * message is only "cannot compile file (errors have been logged)"; stderr has
 * the message and the location, so it replaces that placeholder.
 */
interface CompilerDetail {
  message?: string;
  line?: number;
}

function compilerDetail(stderr: string): CompilerDetail {
  const message = /error:\s*([\s\S]*?)(?:└─|$)/.exec(stderr)?.[1]?.trim();
  const location = /nofile:(\d+)/.exec(stderr);
  return {
    message: message || undefined,
    line: location ? Number(location[1]) - 1 : undefined,
  };
}

function numberValue(value: unknown): number {
  return Number(value) || 0;
}

function textValue(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function diagnosticRow(row: unknown[], detail: CompilerDetail): Record<string, unknown> {
  const [line, character, endCharacter, severity, source, message] = row;
  const text = textValue(message);
  const generic = text.includes('cannot compile file');
  return {
    line: generic ? (detail.line ?? numberValue(line)) : numberValue(line),
    character: numberValue(character),
    endCharacter: numberValue(endCharacter),
    severity: numberValue(severity) || 1,
    source: textValue(source) || 'beam',
    message: generic ? (detail.message ?? text) : text,
  };
}

function diagnosticRows(value: string | null, stderr: string): Record<string, unknown>[] {
  const rows = parseRows(value);
  if (!rows) {
    return [
      {
        line: 0,
        character: 0,
        endCharacter: 1,
        severity: 1,
        source: 'beam',
        message: `The BEAM analyzer returned an unreadable result: ${String(value).slice(0, 200)}`,
      },
    ];
  }
  const detail = compilerDetail(stderr);
  return rows.map((row) => diagnosticRow(row, detail));
}

function completionRows(value: string | null): Record<string, unknown>[] {
  const rows = parseRows(value) ?? [];
  return rows.map(([label, kind]) => ({ label: String(label ?? ''), kind: Number(kind) || 3 }));
}

function analyzeRequest(params: unknown): Promise<unknown> {
  const request = params as { language?: string; text?: string } | undefined;
  const text = request?.text ?? '';
  const source = request?.language === 'erlang' ? erlangAnalysis(text) : elixirAnalysis(text);
  return evaluate(source).then(({ payload, stderr }) => ({
    diagnostics: diagnosticRows(payload, stderr),
  }));
}

function completionRequest(params: unknown): Promise<unknown> {
  const word = (params as { word?: string } | undefined)?.word ?? '';
  return evaluate(completionProgram(word)).then(({ payload }) => ({
    items: completionRows(payload),
  }));
}

/* ------------------------------------ protocol ------------------------------------ */

transport.setHandlers({
  onRequest: (method, params) => {
    switch (method) {
      case 'beam/analyze':
        return analyzeRequest(params);
      case 'beam/complete':
        return completionRequest(params);
      default:
        return null;
    }
  },
});
