/**
 * Swift worker: the locally vendored Swift toolchain compiled to WebAssembly
 * (@live-codes/swift-wasm), driven through the shared fast-engine message protocol.
 *
 * The package owns its own nested worker (compiler, linker and the WASI
 * program all run there), so this worker is a thin client speaking its
 * init/warm/run protocol. The runtime is kept alive between runs; the runner
 * terminates this worker on timeout, which takes the nested one down too.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset, wasmAssetUrl } from './assets';
import type { MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import { buildSwiftHarness } from './swift-harness';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const SWIFT_WASM_BASE = `${wasmAsset('swift')}/`;
const SWIFT_WORKER_URL = wasmAssetUrl('swift', 'dist/swift-wasm.worker.iife.js');
const SWIFT_TOOLCHAIN_URL = `${wasmAssetUrl('swift', 'toolchain')}/`;

const MARKER_PATTERN = /__CODEBRO_(CASE|RESULT)__/;

interface SwiftDiagnostic {
  file: string;
  line: number;
  column: number;
  severity: string;
  message: string;
}

interface SwiftRunResult {
  ok: boolean;
  output: string;
  error: string;
  exitCode: number;
  diagnostics: SwiftDiagnostic[];
}

interface SwiftCapabilities {
  supported: boolean;
  missingFeatures?: string[];
  swiftVersion?: string;
}

type RuntimeRequest =
  | { type: 'init'; baseUrl: string }
  | { type: 'warm' }
  | { type: 'run'; id: number; files: string; input: string };

type RuntimeResponse =
  | { type: 'ready'; capabilities: SwiftCapabilities }
  | { type: 'progress'; phase: string; name: string; loaded: number; total: number }
  | { type: 'warmed' }
  | { type: 'result'; id: number; result: SwiftRunResult }
  | { type: 'error'; id?: number; message: string; stack?: string };

interface PendingRun {
  resolve(result: SwiftRunResult): void;
  reject(error: Error): void;
}

interface PendingWarm {
  resolve(): void;
  reject(error: Error): void;
}

/** Client for the nested swift-wasm worker's message protocol. */
class SwiftRuntimeClient {
  private readonly worker: Worker;
  private readonly ready: Promise<void>;
  private readonly pending = new Map<number, PendingRun>();
  private warm: Promise<void> | null = null;
  private warmPending: PendingWarm | null = null;
  private failure: Error | null = null;
  private nextId = 1;
  private resolveReady: () => void = () => undefined;
  private rejectReady: (error: Error) => void = () => undefined;

  constructor(worker: Worker) {
    this.worker = worker;
    this.ready = new Promise<void>((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
    worker.onmessage = (event: MessageEvent<RuntimeResponse>) => this.handle(event.data);
    worker.onerror = (event) =>
      this.fail(new Error(event.message || 'The Swift runtime worker failed to load.'));
    this.send({ type: 'init', baseUrl: SWIFT_TOOLCHAIN_URL });
  }

  /** Whether the nested worker itself died (as opposed to a user program trap). */
  get failed(): boolean {
    return this.failure !== null;
  }

  warmUp(): Promise<void> {
    if (!this.warm) {
      this.warm = this.ready.then(() => this.requestWarm()).catch((error: unknown) => {
        this.warm = null;
        throw error;
      });
    }
    return this.warm;
  }

  async run(files: string, input = ''): Promise<SwiftRunResult> {
    await this.warmUp();
    if (this.failure) throw this.failure;
    const id = this.nextId++;
    return new Promise<SwiftRunResult>((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.send({ type: 'run', id, files, input });
    });
  }

  destroy(): void {
    this.worker.terminate();
    this.fail(new Error('The Swift runtime was terminated.'));
  }

  private requestWarm(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.warmPending = { resolve, reject };
      this.send({ type: 'warm' });
    });
  }

  private send(message: RuntimeRequest): void {
    this.worker.postMessage(message);
  }

  private handle(message: RuntimeResponse): void {
    if (message.type === 'ready') {
      this.onReady(message.capabilities);
    } else if (message.type === 'warmed') {
      this.settleWarm(null);
    } else if (message.type === 'result') {
      this.settleRun(message.id, message.result);
    } else if (message.type === 'error') {
      this.onError(message);
    }
  }

  private onReady(capabilities: SwiftCapabilities): void {
    if (capabilities.supported) {
      this.resolveReady();
      return;
    }
    const missing = capabilities.missingFeatures?.join(', ') || 'required browser features';
    this.rejectReady(new Error(`Swift cannot run in this browser: missing ${missing}.`));
  }

  private onError(message: Extract<RuntimeResponse, { type: 'error' }>): void {
    const error = new Error(message.message);
    if (message.id !== undefined) {
      this.settleRun(message.id, error);
    } else if (this.warmPending) {
      this.settleWarm(error);
    } else {
      this.rejectReady(error);
    }
  }

  private settleWarm(error: Error | null): void {
    const pending = this.warmPending;
    this.warmPending = null;
    if (!pending) return;
    if (error) pending.reject(error);
    else pending.resolve();
  }

  private settleRun(id: number, result: SwiftRunResult | Error): void {
    const pending = this.pending.get(id);
    this.pending.delete(id);
    if (!pending) return;
    if (result instanceof Error) pending.reject(result);
    else pending.resolve(result);
  }

  private fail(error: Error): void {
    this.failure = error;
    this.rejectReady(error);
    this.settleWarm(error);
    for (const id of [...this.pending.keys()]) this.settleRun(id, error);
  }
}

let runtimePromise: Promise<SwiftRuntimeClient> | null = null;

/** Bootstrap worker that pulls the cross-origin package worker in via importScripts. */
function bootstrapUrl(): string {
  const script = `importScripts(${JSON.stringify(SWIFT_WORKER_URL)});`;
  return `data:text/javascript,${encodeURIComponent(script)}`;
}

function createRuntime(): Promise<SwiftRuntimeClient> {
  const worker = new Worker(bootstrapUrl());
  const client = new SwiftRuntimeClient(worker);
  return client
    .warmUp()
    .then(() => client)
    .catch((error: unknown) => {
      worker.terminate();
      throw error;
    });
}

function loadRuntime(): Promise<SwiftRuntimeClient> {
  if (!runtimePromise) {
    const load = createRuntime();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

/* ------------------------------- Output parsing ------------------------------- */

interface CasePayload {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
}

interface OutputState {
  active: ActiveCase | null;
  sawCase: boolean;
}

function emitText(text: string, state: OutputState): void {
  if (!text) return;
  if (!state.active) {
    post({ type: 'log', method: 'log', text });
    return;
  }
  state.active.stdout.push(text);
  post({ type: 'log', method: 'log', text, caseId: state.active.caseId });
}

function startCase(caseId: string, state: OutputState): void {
  state.sawCase = true;
  state.active = { caseId, stdout: [] };
  post({ type: 'caseStart', caseId });
}

function parseCasePayload(text: string): CasePayload | null {
  try {
    const parsed = JSON.parse(text) as CasePayload;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function finishCase(payloadText: string, state: OutputState): void {
  const payload = parseCasePayload(payloadText);
  if (!payload) {
    emitText(payloadText, state);
    return;
  }
  const active = state.active;
  post({
    type: 'case',
    outcome: {
      caseId: payload.caseId,
      ok: payload.ok,
      actual: payload.actual,
      error: payload.error,
      stdout: active?.stdout.join('\n') ?? '',
    },
  });
  state.active = null;
}

function handleOutputLine(line: string, state: OutputState): void {
  const match = MARKER_PATTERN.exec(line);
  if (!match) {
    emitText(line, state);
    return;
  }
  emitText(line.slice(0, match.index), state);
  const tail = line.slice(match.index + match[0].length);
  if (match[1] === 'CASE') startCase(tail.trim(), state);
  else finishCase(tail, state);
}

function handleOutput(output: string): OutputState {
  const state: OutputState = { active: null, sawCase: false };
  for (const line of output.split('\n')) handleOutputLine(line, state);
  return state;
}

/* -------------------------------- Run reporting -------------------------------- */

function formatDiagnostic(diagnostic: SwiftDiagnostic): string {
  return `${diagnostic.file}:${diagnostic.line}:${diagnostic.column}: ${diagnostic.severity}: ${diagnostic.message}`;
}

function compileFailureMessage(result: SwiftRunResult): string {
  const errors = result.diagnostics.filter((diagnostic) => diagnostic.severity === 'error');
  if (errors.length) return errors.map(formatDiagnostic).join('\n');
  return result.error.trim() || `Swift compilation failed (exit code ${result.exitCode}).`;
}

function crashMessage(result: SwiftRunResult): string {
  const detail = result.error.trim() || result.output.trim();
  const exit = `Swift program exited with code ${result.exitCode}`;
  return detail ? `${exit}: ${detail}` : `${exit}.`;
}

function reportActiveError(caseId: string, stdout: string, error: string, stderr?: string): void {
  post({
    type: 'case',
    outcome: { caseId, ok: false, error, stdout, stderr: stderr || undefined },
  });
}

/** Attributes a crash (or a missing result marker) to the case that was running. */
function reportUnfinished(result: SwiftRunResult, state: OutputState): void {
  const active = state.active;
  if (!active) return;
  state.active = null;
  if (result.ok) {
    reportActiveError(active.caseId, active.stdout.join('\n'), 'The Swift harness did not report a result for this case.');
    return;
  }
  reportActiveError(active.caseId, active.stdout.join('\n'), crashMessage(result), result.error.trim());
}

function reportRun(result: SwiftRunResult): void {
  const state = handleOutput(result.output);
  const hasCompileErrors = result.diagnostics.some((diagnostic) => diagnostic.severity === 'error');
  if (!result.ok && (!state.sawCase || hasCompileErrors)) {
    post({ type: 'compileError', message: compileFailureMessage(result) });
    return;
  }
  reportUnfinished(result, state);
}

function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** A run that threw before returning output: attribute it to every case. */
function reportCaseFailure(error: unknown, cases: MainToWorker['cases']): void {
  const message = `Swift execution failed: ${errorText(error)}`;
  for (const testCase of cases) {
    post({ type: 'case', outcome: { caseId: testCase.caseId, ok: false, error: message, stdout: '' } });
  }
}

/* ---------------------------------- Messaging ---------------------------------- */

async function runSwift(message: MainToWorker): Promise<void> {
  let runtime: SwiftRuntimeClient;
  try {
    runtime = await loadRuntime();
  } catch (error) {
    post({
      type: 'compileError',
      message: runtimeLoadError('Swift', SWIFT_WASM_BASE, error),
    });
    post({ type: 'done', runId: message.runId });
    return;
  }

  post({ type: 'executing' });
  try {
    const source = programDocument(
      'swift',
      buildSwiftHarness({
        code: message.code,
        functionName: message.functionName,
        cases: message.cases,
      }),
      message.code,
    );
    reportRun(await runtime.run(source));
  } catch (error) {
    if (runtime.failed) {
      runtime.destroy();
      runtimePromise = null;
    }
    reportCaseFailure(error, message.cases);
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event: MessageEvent<MainToWorker>) => {
  void runSwift(event.data);
};
