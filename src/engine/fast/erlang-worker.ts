/**
 * Erlang worker: the locally vendored AtomVM (the BEAM virtual machine compiled
 * to WebAssembly), driven through the shared fast-engine message protocol.
 *
 * The AtomVM bundle is the Popcorn Elixir runtime used by LiveCodes: it boots
 * an Elixir system that can compile and evaluate Erlang modules. A small
 * Erlang harness module is compiled once per worker; each run compiles the
 * user's module and invokes the harness, which prints per-case records as an
 * Erlang external term payload that `erlang-harness.ts` decodes.
 */
import { runtimeLoadError, wasmAsset } from './assets';
import {
  buildErlangHarnessCall,
  ERLANG_HARNESS_SOURCE,
  ERLANG_RESULT_MARKER,
  erlangCaseRecords,
  normalizeErlangSource,
  parseErlangTermPayload,
  type ErlangCaseRecord,
} from './erlang-harness';
import { serializeTrackedObjects, trackObject as trackSharedObject } from './tracked-objects';
import { handleRunMessage } from './worker-run';
import { formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain): void => scope.postMessage(message);

const ATOMVM_BASE = `${wasmAsset('beam', 'runtime/wasm')}/`;
const ATOMVM_MODULE_URL = `${ATOMVM_BASE}AtomVM.mjs`;
const ATOMVM_BUNDLE_URL = `${ATOMVM_BASE}bundle.avm`;

/** Values crossing the Elixir/JS boundary are tracked by key. */
interface TrackedValuePayload {
  key: number;
  value: unknown;
}

class TrackedValue {
  readonly key: number;
  readonly value: unknown;

  constructor({ key, value }: TrackedValuePayload) {
    this.key = key;
    this.value = value;
  }
}

(globalThis as unknown as { TrackedValue: typeof TrackedValue }).TrackedValue = TrackedValue;

interface AtomVmFileSystem {
  mkdir(path: string): void;
  writeFile(path: string, data: Int8Array): void;
}

interface AtomVmModule {
  callMain(args: string[]): void;
  call(process: unknown, args: unknown): unknown;
  cast(process: unknown, args: unknown): void;
  serialize(value: unknown): string;
  deserialize(text: string): unknown;
  cleanupFunctions: Map<number, () => void>;
  onTrackedObjectDelete: (key: number) => void;
  onRunTrackedJs: (script: string, debug: boolean) => unknown[] | null;
  onGetTrackedObjects: (keys: number[]) => string[];
  onElixirReady?: ((process: unknown) => void) | null;
  nextTrackedObjectKey(): number;
  trackedObjectsMap: Map<number, unknown>;
}

interface AtomVmInitOptions {
  noInitialRun: boolean;
  locateFile: (path: string) => string;
  preRun: ((module: { FS: AtomVmFileSystem }) => void)[];
  print: (text: string) => void;
  printErr: (text: string) => void;
  onAbort: () => void;
}

interface AtomVmRuntime {
  module: AtomVmModule;
  process: unknown;
}

/** Source text the VM has printed; the harness payload is read from here. */
let printedOutput = '';

let runtimePromise: Promise<AtomVmRuntime> | null = null;

/* ---------------------------------- Runtime ---------------------------------- */

/** The bundled Elixir boot code reads `globalThis.window.parent.document`. */
function installWindowShim(): void {
  const global = globalThis as unknown as Record<string, unknown>;
  global.window = globalThis;
  global.parent = globalThis;
  if (global.document === undefined) global.document = {};
}

function reviveTrackedRef(module: AtomVmModule, value: unknown): unknown {
  if (typeof value !== 'object' || value === null) return value;
  const candidate = value as Record<string, unknown>;
  const isRef =
    Object.hasOwn(candidate, 'popcorn_ref') && Object.getOwnPropertyNames(candidate).length === 1;
  return isRef ? module.trackedObjectsMap.get(candidate.popcorn_ref as number) : value;
}

function cleanupTrackedObject(module: AtomVmModule, key: number): void {
  const cleanup = module.cleanupFunctions.get(key);
  module.cleanupFunctions.delete(key);
  try {
    cleanup?.();
  } catch (error) {
    post({ type: 'log', method: 'error', text: `Erlang runtime cleanup failed: ${formatError(error)}` });
  } finally {
    module.trackedObjectsMap.delete(key);
  }
}

function trackObject(module: AtomVmModule, value: unknown): number {
  return trackSharedObject(module, value, (candidate) =>
    candidate instanceof TrackedValue
      ? { key: candidate.key, value: candidate.value }
      : undefined,
  );
}

/** Runs the JS snippets the Elixir side asks for and tracks their return values. */
function runTrackedJs(module: AtomVmModule, script: string): unknown[] | null {
  let fn: unknown;
  try {
    const indirectEval = eval;
    fn = indirectEval(script);
  } catch (error) {
    post({ type: 'log', method: 'error', text: `Erlang runtime eval failed: ${formatError(error)}` });
    return null;
  }
  if (typeof fn !== 'function') return null;
  let result: unknown;
  try {
    result = (fn as (target: AtomVmModule) => unknown)(module);
  } catch (error) {
    post({ type: 'log', method: 'error', text: `Erlang runtime script failed: ${formatError(error)}` });
    return null;
  }
  if (result == null) return [];
  return Array.isArray(result) ? result.map((value) => trackObject(module, value)) : null;
}

function wrapCallAndCast(module: AtomVmModule): void {
  const originalCall = module.call.bind(module);
  const originalCast = module.cast.bind(module);
  module.call = (process, args) => originalCall(process, module.serialize(args));
  module.cast = (process, args) => originalCast(process, module.serialize(args));
}

function installInterop(module: AtomVmModule, onReady: (process: unknown) => void): void {
  module.serialize = JSON.stringify;
  module.deserialize = (text) =>
    JSON.parse(text, (_key, value: unknown) => reviveTrackedRef(module, value));
  module.cleanupFunctions = new Map();
  module.onTrackedObjectDelete = (key) => cleanupTrackedObject(module, key);
  wrapCallAndCast(module);
  module.onRunTrackedJs = (script) => runTrackedJs(module, script);
  module.onGetTrackedObjects = serializeTrackedObjects(module);
  module.onElixirReady = (process) => {
    module.onElixirReady = null;
    onReady(process);
  };
}

async function bootRuntime(): Promise<AtomVmRuntime> {
  const { default: init } = (await import(/* @vite-ignore */ ATOMVM_MODULE_URL)) as {
    default: (options: AtomVmInitOptions) => Promise<AtomVmModule>;
  };
  const bundle = new Int8Array(await (await fetch(ATOMVM_BUNDLE_URL)).arrayBuffer());
  installWindowShim();

  let resolveReady: (process: unknown) => void = () => undefined;
  let rejectReady: (error: Error) => void = () => undefined;
  const ready = new Promise<unknown>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  // Keep a boot failure from becoming an unhandled rejection if init() throws first.
  void ready.catch(() => undefined);

  const module = await init({
    noInitialRun: true,
    locateFile: (path) => ATOMVM_BASE + path,
    preRun: [
      ({ FS }) => {
        FS.mkdir('/data');
        FS.writeFile('/data/bundle.avm', bundle);
      },
    ],
    print: (text) => {
      printedOutput += text;
    },
    printErr: (text) => post({ type: 'log', method: 'error', text }),
    onAbort: () => rejectReady(new Error('The Erlang runtime aborted while starting.')),
  });

  installInterop(module, resolveReady);
  module.callMain(['/data/bundle.avm']);
  const process = await ready;
  const runtime: AtomVmRuntime = { module, process };
  const compiled = await callRuntime(runtime, 'eval_erlang_module', ERLANG_HARNESS_SOURCE);
  const compileError = compileErrorText(compiled);
  if (compileError) throw new Error(`The Erlang harness failed to compile: ${compileError}`);
  return runtime;
}

function loadRuntime(): Promise<AtomVmRuntime> {
  if (!runtimePromise) {
    const load = bootRuntime();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

async function callRuntime(
  runtime: AtomVmRuntime,
  action: 'eval_erlang' | 'eval_erlang_module',
  code: string,
): Promise<unknown> {
  const raw = await runtime.module.call(runtime.process, [action, code]);
  return runtime.module.deserialize(typeof raw === 'string' ? raw : String(raw));
}

/* ----------------------------------- Runs ----------------------------------- */

const COMPILE_ERROR_PREFIXES = ['{:error', ':error'];

function compileErrorText(result: unknown): string | undefined {
  const text = typeof result === 'string' ? result : String(result);
  return COMPILE_ERROR_PREFIXES.some((prefix) => text.startsWith(prefix)) ? text : undefined;
}

function serializeTerm(value: unknown): string {
  try {
    const text = JSON.stringify(value);
    return text === undefined ? String(value) : text;
  } catch {
    return String(value);
  }
}

function toOutcome(record: ErlangCaseRecord): CaseOutcome {
  return {
    caseId: record.caseId,
    ok: record.ok,
    actual: record.ok ? serializeTerm(record.actual) : undefined,
    error: record.error,
    stdout: record.stdout ?? '',
  };
}

function reportCases(output: string): void {
  const markerIndex = output.lastIndexOf(ERLANG_RESULT_MARKER);
  if (markerIndex < 0) {
    const detail = output.trim();
    throw new Error(`The Erlang harness returned no result.${detail ? ` Output: ${detail}` : ''}`);
  }
  const payload = output.slice(markerIndex + ERLANG_RESULT_MARKER.length);
  for (const record of erlangCaseRecords(parseErlangTermPayload(payload))) {
    post({ type: 'case', outcome: toOutcome(record) });
  }
}

async function runCases(runtime: AtomVmRuntime, message: MainToWorker): Promise<void> {
  printedOutput = '';
  await callRuntime(
    runtime,
    'eval_erlang',
    buildErlangHarnessCall({
      source: normalizeErlangSource(message.code),
      functionName: message.functionName,
      cases: message.cases,
    }),
  );
  reportCases(printedOutput);
}

function runtimeErrorMessage(error: unknown): string {
  return runtimeLoadError('Erlang (AtomVM)', ATOMVM_MODULE_URL, error);
}

async function handleRun(message: MainToWorker): Promise<void> {
  await handleRunMessage({
    message,
    post,
    load: loadRuntime,
    loadError: runtimeErrorMessage,
    execute: (runtime, request) => runCases(runtime, request),
    formatError,
  });
}

scope.onmessage = (event: MessageEvent<MainToWorker>) => {
  void handleRun(event.data);
};
