/**
 * Elixir worker: the Popcorn OTP/BEAM wasm runtime, driven through the
 * shared fast-engine message protocol. The runtime is kept alive by the
 * runner between runs; a worker is only terminated after a timeout.
 *
 * Popcorn boots a BEAM VM running the cooked eval app (`beam-bundle/`, see
 * scripts/build-beam-bundle.sh), which exposes `eval_elixir` on a GenServer
 * named `main`. User modules are compiled inside the VM by the harness, so
 * compile errors are ordinary Elixir exceptions that the harness reports
 * instead of wedging the VM. The harness streams its records over the VM's
 * tty, which the worker reassembles into lines.
 */
import { bootBeam, replyError, type BeamVm } from './beam-runtime';
import { formatError } from './harness';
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

/** Per-call budget; the runner's run timeout stays above this. */
const CALL_TIMEOUT_MS = 25_000;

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

/* ----------------------------------- VM boot ----------------------------------- */

function bootRuntime(): Promise<BeamVm> {
  return bootBeam({ onStdout: forwardStdout, onStderr: forwardStderr });
}

let runtimePromise: Promise<BeamVm> | null = null;

function loadRuntime(): Promise<BeamVm> {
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

async function evalElixir(runtime: BeamVm, source: string): Promise<unknown> {
  return runtime.call('main', ['eval_elixir', source], { timeoutMs: CALL_TIMEOUT_MS });
}

async function runSetup(runtime: BeamVm, message: MainToWorker): Promise<ElixirSetupRecord> {
  setupRecord = null;
  const source = buildElixirSetup({
    code: message.code,
    functionName: message.functionName,
    arities: aritiesOf(message),
  });
  const reply = await withOutputBuffers(() => evalElixir(runtime, source));
  return (
    setupRecord ?? {
      ok: false,
      error:
        replyError(reply) ??
        'The Elixir harness did not report a setup result.',
    }
  );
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
  runtime: BeamVm,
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
      returns: message.returns,
      params: message.params,
    });
    const reply = await withOutputBuffers(() => evalElixir(runtime, source));
    if (!caseRecord) {
      caseRecord = {
        ok: false,
        error: replyError(reply) ?? 'The Elixir harness did not report a result.',
        stdout: '',
      };
    }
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