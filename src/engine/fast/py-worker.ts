/**
 * Fast engine worker for Python, backed by the locally vendored Pyodide runtime.
 *
 * The worker is kept alive between runs by the runner so the (large) Pyodide
 * download happens once; the runner terminates it on timeout and it is
 * recreated on the next run. Markers printed by the Python harness let us
 * attribute print() output and results to individual cases as they arrive.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { buildPythonHarness, formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;

const PYODIDE_BASE = `${wasmAsset('python')}/`;

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';

interface PyodideRuntime {
  runPythonAsync(code: string): Promise<unknown>;
  setStdout(options: { batched?: (text: string) => void }): void;
  setStderr(options: { batched?: (text: string) => void }): void;
}

interface PyodideModule {
  loadPyodide(options: { indexURL: string }): Promise<PyodideRuntime>;
}

interface PythonResultPayload {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
  stderr?: string;
  durationMs?: number;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
  stderr: string[];
}

let runtimePromise: Promise<PyodideRuntime> | null = null;
let activeCase: ActiveCase | null = null;

function post(message: WorkerToMain): void {
  scope.postMessage(message);
}

function stripCarriageReturn(line: string): string {
  return line.endsWith('\r') ? line.slice(0, -1) : line;
}

function emitStdout(line: string): void {
  if (activeCase) activeCase.stdout.push(line);
  post({ type: 'log', method: 'log', text: line, caseId: activeCase?.caseId });
}

function startCase(caseId: string): void {
  activeCase = { caseId, stdout: [], stderr: [] };
  post({ type: 'caseStart', caseId });
}

function finishCase(payload: PythonResultPayload): void {
  const active = activeCase;
  const outcome: CaseOutcome = {
    caseId: payload.caseId,
    ok: payload.ok,
    actual: payload.actual,
    error: payload.error,
    stdout: active?.stdout.join('\n') ?? '',
    stderr: [payload.stderr, active?.stderr.join('\n')].filter(Boolean).join('\n') || undefined,
    durationMs: payload.durationMs,
  };
  post({ type: 'case', outcome });
  activeCase = null;
}

function parseResultPayload(text: string): PythonResultPayload | null {
  try {
    const parsed = JSON.parse(text) as PythonResultPayload;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

interface Marker {
  kind: 'case' | 'result';
  index: number;
}

/** Finds the earliest harness marker embedded in a line, if any. */
function findMarker(line: string): Marker | null {
  const markers = [
    { kind: 'case', index: line.indexOf(CASE_MARKER) },
    { kind: 'result', index: line.indexOf(RESULT_MARKER) },
  ] satisfies Marker[];
  const candidates = markers.filter((marker) => marker.index >= 0);
  if (!candidates.length) return null;
  return candidates.reduce((earliest, marker) => (marker.index < earliest.index ? marker : earliest));
}

/**
 * Handles one stdout line. Markers may be glued to a prior print() without a
 * trailing newline, so they are located inside the line rather than only at
 * its start.
 */
function handleStdoutLine(rawLine: string): void {
  const line = stripCarriageReturn(rawLine);
  const marker = findMarker(line);
  if (!marker) {
    if (line) emitStdout(line);
    return;
  }
  if (marker.kind === 'case') {
    startCase(emitUpToMarker(line, marker.index).slice(CASE_MARKER.length).trim());
    return;
  }
  handleResultMarker(line, marker.index);
}

function handleResultMarker(line: string, markerIndex: number): void {
  const marked = emitUpToMarker(line, markerIndex);
  const payload = parseResultPayload(marked.slice(RESULT_MARKER.length));
  if (payload) {
    finishCase(payload);
    return;
  }
  emitStdout(marked);
}

/** Emits the text before a marker as stdout and returns the line starting at the marker. */
function emitUpToMarker(line: string, markerIndex: number): string {
  const prefix = line.slice(0, markerIndex);
  if (prefix) emitStdout(prefix);
  return line.slice(markerIndex);
}

function handleStderrLine(rawLine: string): void {
  const line = stripCarriageReturn(rawLine);
  if (activeCase) activeCase.stderr.push(line);
  post({ type: 'log', method: 'error', text: line, caseId: activeCase?.caseId });
}

/**
 * Pyodide's batched stdout/stderr callbacks are line-oriented: each call is one
 * complete line without its trailing newline, so the markers arrive as their
 * own lines instead of a stream that can be split on newlines.
 */
function handleStdoutChunk(text: string): void {
  for (const line of text.split('\n')) if (line) handleStdoutLine(line);
}

function handleStderrChunk(text: string): void {
  for (const line of text.split('\n')) if (line) handleStderrLine(line);
}

function loadRuntime(): Promise<PyodideRuntime> {
  if (!runtimePromise) {
    const load = (async () => {
      const moduleUrl = `${PYODIDE_BASE}pyodide.mjs`;
      const module = (await import(/* @vite-ignore */ moduleUrl)) as PyodideModule;
      return module.loadPyodide({ indexURL: PYODIDE_BASE });
    })();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;

  let runtime: PyodideRuntime;
  try {
    runtime = await loadRuntime();
  } catch (error) {
    post({
      type: 'compileError',
      message: runtimeLoadError('Python (Pyodide)', PYODIDE_BASE, error),
    });
    post({ type: 'done', runId: message.runId });
    return;
  }

  activeCase = null;
  runtime.setStdout({ batched: handleStdoutChunk });
  runtime.setStderr({ batched: handleStderrChunk });

  post({ type: 'executing' });
  try {
    const source = programDocument(
      'python3',
      buildPythonHarness({
        code: message.code,
        functionName: message.functionName,
        cases: message.cases,
        params: message.params,
        returns: message.returns,
      }),
      message.code,
    );
    await runtime.runPythonAsync(source);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    activeCase = null;
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
