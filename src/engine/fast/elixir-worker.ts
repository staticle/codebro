/**
 * Elixir worker: the locally vendored BEAM (AtomVM) wasm runtime, driven
 * through the shared fast-engine message protocol. The runtime is kept alive by
 * the runner between runs; a worker is only terminated after a timeout.
 *
 * AtomVM drives Elixir through a small JSON bridge: `Module.call/2` sends a
 * serialized request to the BEAM, whose reply is serialized back. User modules
 * are compiled inside the VM by the harness, so compile errors are ordinary
 * Elixir exceptions that the harness reports instead of wedging the VM.
 */
import { runtimeLoadError, wasmAsset } from './assets';
import { formatError } from './harness';
import { serializeTrackedObjects, trackObject } from './tracked-objects';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import {
  ELIXIR_RESULT_MARKER,
  ELIXIR_SETUP_MARKER,
  buildElixirCase,
  buildElixirSetup,
  type ElixirCaseRecord,
  type ElixirSetupRecord,
} from './elixir-harness';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain): void => scope.postMessage(message);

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

/** The subset of the AtomVM JS module the worker drives. */
interface BeamModule {
  /** Accepts parsed args (serialized by the worker wrapper) or already-serialized JSON. */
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

/* --------------------------------- Output capture --------------------------------- */

/** Buffers streamed chunks and emits complete lines, keeping any partial tail. */
class LineBuffer {
  private pending = '';
  private readonly onLine: (line: string) => void;

  constructor(onLine: (line: string) => void) {
    this.onLine = onLine;
  }

  push(text: string): void {
    const lines = (this.pending + text).split('\n');
    this.pending = lines.pop() ?? '';
    for (const line of lines) this.onLine(line);
  }

  flush(): void {
    if (!this.pending) return;
    const line = this.pending;
    this.pending = '';
    this.onLine(line);
  }
}

let activeCaseId: string | null = null;
let caseStderr: string[] = [];
let setupRecord: ElixirSetupRecord | null = null;
let caseRecord: ElixirCaseRecord | null = null;
let stdoutBuffer: LineBuffer | null = null;
let stderrBuffer: LineBuffer | null = null;

interface MarkerHit {
  kind: 'setup' | 'result';
  index: number;
  length: number;
}

const MARKERS: { kind: MarkerHit['kind']; text: string }[] = [
  { kind: 'setup', text: ELIXIR_SETUP_MARKER },
  { kind: 'result', text: ELIXIR_RESULT_MARKER },
];

/** Finds the earliest harness marker embedded in a line, if any. */
function findMarker(line: string): MarkerHit | null {
  const hits = MARKERS.map((marker) => ({
    kind: marker.kind,
    index: line.indexOf(marker.text),
    length: marker.text.length,
  })).filter((hit) => hit.index >= 0);
  if (!hits.length) return null;
  return hits.reduce((earliest, hit) => (hit.index < earliest.index ? hit : earliest));
}

function decodeBase64Json(text: string): unknown {
  const binary = atob(text);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function emitLog(method: 'log' | 'warn' | 'error', text: string): void {
  if (!text) return;
  post({ type: 'log', method, text, caseId: activeCaseId ?? undefined });
}

function handleStdoutLine(rawLine: string): void {
  const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
  const marker = findMarker(line);
  if (!marker) {
    emitLog('log', line);
    return;
  }
  emitLog('log', line.slice(0, marker.index));
  const payload = line.slice(marker.index + marker.length).trim();
  try {
    if (marker.kind === 'setup') setupRecord = decodeBase64Json(payload) as ElixirSetupRecord;
    else caseRecord = decodeBase64Json(payload) as ElixirCaseRecord;
  } catch (error) {
    emitLog('error', `Could not parse the Elixir ${marker.kind} result: ${formatError(error)}`);
  }
}

function handleStderrLine(line: string): void {
  if (!line) return;
  if (activeCaseId) caseStderr.push(line);
  emitLog('warn', line);
}

function forwardStdout(text: string): void {
  if (stdoutBuffer) stdoutBuffer.push(text);
  else emitLog('log', text.trim());
}

function forwardStderr(text: string): void {
  if (stderrBuffer) stderrBuffer.push(text);
  else emitLog('warn', text.trim());
}

/** Installs fresh line buffers for one VM call and flushes them afterwards. */
async function withOutputBuffers<T>(task: () => Promise<T>): Promise<T> {
  stdoutBuffer = new LineBuffer(handleStdoutLine);
  stderrBuffer = new LineBuffer(handleStderrLine);
  try {
    return await task();
  } finally {
    stdoutBuffer.flush();
    stderrBuffer.flush();
    stdoutBuffer = null;
    stderrBuffer = null;
  }
}

/* ----------------------------------- AtomVM boot ----------------------------------- */

function installWorkerGlobals(): void {
  const global = globalThis as unknown as Record<string, unknown>;
  global.window = global;
  global.TrackedValue = TrackedValue;
  const windowShim = global.window as Record<string, unknown>;
  // The pinned Elixir boot bundle was built for an iframe and reads
  // `window.parent.document`; a worker has no DOM, so a bare object stands in.
  windowShim.parent = global;
  windowShim.document = global.document ?? {};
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
    emitLog('error', `Elixir runtime JS interop failed to evaluate: ${formatError(error)}`);
    return null;
  }
  if (isDebug && typeof fn !== 'function') {
    throw new Error('The Elixir runtime JS interop script is not a function.');
  }
  const result = fn(module);
  if (result == null) return [];
  if (isDebug && !Array.isArray(result)) {
    throw new Error('The Elixir runtime JS interop script returned an invalid value.');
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
      emitLog('error', `Elixir tracked object cleanup failed: ${formatError(error)}`);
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
  const response = await fetch(`${BEAM_BASE}bundle.avm`);
  if (!response.ok) {
    throw new Error(
      runtimeLoadError('Elixir (AtomVM)', `${BEAM_BASE}bundle.avm`, `HTTP ${response.status}`),
    );
  }
  return new Int8Array(await response.arrayBuffer());
}

function writeBundle(bundle: Int8Array): (runtime: { FS: EmscriptenFileSystem }) => void {
  return ({ FS }) => {
    FS.mkdir('/data');
    FS.writeFile('/data/bundle.avm', bundle);
  };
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

async function bootRuntime(): Promise<BeamRuntime> {
  const init = await importAtomVm();
  installWorkerGlobals();
  const bundle = await fetchBundle();
  const ready = deferred<string>();
  const module = await init({
    noInitialRun: true,
    locateFile: (path) => `${BEAM_BASE}${path}`,
    preRun: [writeBundle(bundle)],
    print: forwardStdout,
    printErr: forwardStderr,
    onAbort: () => ready.reject(new Error('The Elixir runtime aborted while booting.')),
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

/* ------------------------------------ Run handling ------------------------------------ */

/** Modules defined by earlier runs, most recent first, so redefinitions resolve. */
let knownModules: string[] = [];

function rememberModules(modules: string[] | undefined): void {
  if (!modules?.length) return;
  const recent = modules.filter((module) => !knownModules.includes(module));
  knownModules = [...recent, ...knownModules].slice(0, 50);
}

function aritiesOf(message: MainToWorker): number[] {
  return [...new Set(message.cases.map((testCase) => testCase.args.length))];
}

async function runSetup(runtime: BeamRuntime, message: MainToWorker): Promise<ElixirSetupRecord> {
  setupRecord = null;
  const source = buildElixirSetup({
    code: message.code,
    functionName: message.functionName,
    arities: aritiesOf(message),
  });
  await withOutputBuffers(() => runtime.module.call(runtime.process, ['eval_elixir', source]));
  return setupRecord ?? { ok: false, error: 'The Elixir harness did not report a setup result.' };
}

function postCaseOutcome(caseId: string): void {
  const record = caseRecord;
  const outcome: CaseOutcome = {
    caseId,
    ok: record?.ok ?? false,
    actual: record?.ok ? JSON.stringify(record.actual) : undefined,
    error: record?.error ?? (record ? undefined : 'The Elixir harness did not report a result.'),
    stdout: record?.stdout ?? '',
    stderr: caseStderr.join('\n') || undefined,
  };
  post({ type: 'case', outcome });
}

async function runCase(
  runtime: BeamRuntime,
  message: MainToWorker,
  testCase: MainToWorker['cases'][number],
): Promise<void> {
  caseRecord = null;
  caseStderr = [];
  activeCaseId = testCase.caseId;
  post({ type: 'caseStart', caseId: testCase.caseId });
  try {
    const source = buildElixirCase({
      testCase,
      functionName: message.functionName,
      modules: knownModules,
    });
    await withOutputBuffers(() => runtime.module.call(runtime.process, ['eval_elixir', source]));
  } catch (error) {
    caseRecord = { ok: false, error: formatError(error), stdout: '' };
  } finally {
    activeCaseId = null;
  }
  postCaseOutcome(testCase.caseId);
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    const runtime = await loadRuntime();
    post({ type: 'executing' });
    const setup = await runSetup(runtime, message);
    if (!setup.ok) {
      post({ type: 'compileError', message: setup.error ?? 'Could not compile your Elixir code.' });
      return;
    }
    rememberModules(setup.modules);
    for (const testCase of message.cases) await runCase(runtime, message, testCase);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
