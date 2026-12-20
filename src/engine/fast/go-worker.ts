/**
 * Go worker: the locally vendored Yaegi (a Go interpreter compiled to
 * WebAssembly), driven through the shared fast-engine message protocol.
 *
 * The Go harness prints `__CODEBRO_CASE__` and `__CODEBRO_RESULT__` markers,
 * which lets us attribute `fmt.Println` output to individual cases as it
 * arrives. The interpreter is a singleton that is reset before every run.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { formatConsoleArg, formatError } from './harness';
import { buildGoHarness, CASE_MARKER, RESULT_MARKER } from './go-harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const YAEGI_WASM_EXEC = wasmAsset('go', 'src/wasm_exec.js');
const YAEGI_WASM = wasmAsset('go', 'src/yaegi-browser.wasm');
const RUN_EXPRESSION = '__codebroMain()';

interface YaegiResult {
  success: boolean;
  error?: string | null;
  output?: string;
}

interface YaegiInterpreter {
  eval(code: string): YaegiResult;
  reset(): unknown;
}

interface GoRuntime {
  importObject: WebAssembly.Imports;
  run(instance: WebAssembly.Instance): Promise<void>;
}

interface GoConstructor {
  new (): GoRuntime;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
  stderr: string[];
  startedAt: number;
}

interface GoCasePayload {
  caseId: string;
  ok?: boolean;
  actual?: string;
  error?: string;
}

/* --------------------------------- Runtime loading --------------------------------- */

let interpreterPromise: Promise<YaegiInterpreter> | null = null;

function globalGo(): GoConstructor | undefined {
  return (globalThis as unknown as { Go?: GoConstructor }).Go;
}

function globalYaegi(): YaegiInterpreter | undefined {
  return (globalThis as unknown as { yaegi?: YaegiInterpreter }).yaegi;
}

function nextAttempt(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 50));
}

/** The Go program starts asynchronously and installs `self.yaegi` when ready. */
async function waitForYaegi(): Promise<YaegiInterpreter> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const yaegi = globalYaegi();
    if (yaegi) return yaegi;
    await nextAttempt();
  }
  throw new Error('The Yaegi interpreter did not start.');
}

async function startInterpreter(): Promise<YaegiInterpreter> {
  await import(/* @vite-ignore */ YAEGI_WASM_EXEC);
  const Go = globalGo();
  if (!Go) throw new Error('Yaegi wasm_exec.js did not register the Go runtime.');
  const go = new Go();
  const bytes = await (await fetch(YAEGI_WASM)).arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, go.importObject);
  void go.run(instance).catch(() => undefined);
  return waitForYaegi();
}

function loadInterpreter(): Promise<YaegiInterpreter> {
  if (!interpreterPromise) {
    const load = startInterpreter();
    interpreterPromise = load;
    load.catch(() => {
      if (interpreterPromise === load) interpreterPromise = null;
    });
  }
  return interpreterPromise;
}

/* ---------------------------------- Output capture ---------------------------------- */

interface LineBuffer {
  push(text: string): void;
  flush(): void;
}

function createLineBuffer(onLine: (line: string) => void): LineBuffer {
  let pending = '';
  return {
    push(text) {
      pending += text;
      let newline = pending.indexOf('\n');
      while (newline >= 0) {
        onLine(pending.slice(0, newline));
        pending = pending.slice(newline + 1);
        newline = pending.indexOf('\n');
      }
    },
    flush() {
      if (pending) {
        onLine(pending);
        pending = '';
      }
    },
  };
}

let activeCase: ActiveCase | null = null;
let stdoutBuffer: LineBuffer | null = null;
let stderrBuffer: LineBuffer | null = null;

const originalConsole = {
  log: console.log,
  info: console.info,
  warn: console.warn,
  error: console.error,
};

function captureStdout(...args: unknown[]): void {
  stdoutBuffer?.push(`${args.map(formatConsoleArg).join(' ')}\n`);
}

function captureStderr(...args: unknown[]): void {
  stderrBuffer?.push(`${args.map(formatConsoleArg).join(' ')}\n`);
}

function installCapture(): void {
  console.log = captureStdout;
  console.info = captureStdout;
  console.warn = captureStderr;
  console.error = captureStderr;
}

function restoreCapture(): void {
  console.log = originalConsole.log;
  console.info = originalConsole.info;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;
}

/* ---------------------------------- Marker routing ---------------------------------- */

function stripCarriageReturn(line: string): string {
  return line.endsWith('\r') ? line.slice(0, -1) : line;
}

function emitStdout(text: string): void {
  if (!text) return;
  activeCase?.stdout.push(text);
  post({ type: 'log', method: 'log', text, caseId: activeCase?.caseId });
}

function startCase(caseId: string): void {
  activeCase = { caseId, stdout: [], stderr: [], startedAt: performance.now() };
  post({ type: 'caseStart', caseId });
}

function parseCasePayload(text: string): GoCasePayload | null {
  try {
    const parsed = JSON.parse(text) as GoCasePayload;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function finishCase(text: string): void {
  const payload = parseCasePayload(text);
  if (!payload) {
    emitStdout(text);
    return;
  }
  const active = activeCase;
  const outcome: CaseOutcome = {
    caseId: payload.caseId,
    ok: payload.ok === true,
    actual: payload.ok === true ? payload.actual : undefined,
    error: payload.error,
    stdout: active?.stdout.join('\n') ?? '',
    stderr: active?.stderr.join('\n') || undefined,
    durationMs: active ? performance.now() - active.startedAt : undefined,
  };
  post({ type: 'case', outcome });
  activeCase = null;
}

interface Marker {
  kind: 'case' | 'result';
  index: number;
}

function findMarker(line: string): Marker | null {
  const markers: Marker[] = [
    { kind: 'case', index: line.indexOf(CASE_MARKER) },
    { kind: 'result', index: line.indexOf(RESULT_MARKER) },
  ];
  const found = markers.filter((marker) => marker.index >= 0);
  if (!found.length) return null;
  return found.reduce((earliest, marker) => (marker.index < earliest.index ? marker : earliest));
}

/** Markers may be glued to user output printed without a trailing newline. */
function handleStdoutLine(rawLine: string): void {
  const line = stripCarriageReturn(rawLine);
  const marker = findMarker(line);
  if (!marker) {
    emitStdout(line);
    return;
  }
  emitStdout(line.slice(0, marker.index));
  if (marker.kind === 'case') {
    startCase(line.slice(marker.index + CASE_MARKER.length).trim());
    return;
  }
  finishCase(line.slice(marker.index + RESULT_MARKER.length));
}

function handleStderrLine(rawLine: string): void {
  const line = stripCarriageReturn(rawLine);
  if (!line) return;
  activeCase?.stderr.push(line);
  post({ type: 'log', method: 'error', text: line, caseId: activeCase?.caseId });
}

/* ------------------------------------- Run loop ------------------------------------- */

function goErrorMessage(result: YaegiResult, functionName: string): string {
  const detail = result.error || 'Go execution failed.';
  if (detail.includes(`undefined: ${functionName}`)) {
    return `Could not find "${functionName}" in your code. Define a function named ${functionName}.\n${detail}`;
  }
  return detail;
}

function startCapture(): void {
  activeCase = null;
  stdoutBuffer = createLineBuffer(handleStdoutLine);
  stderrBuffer = createLineBuffer(handleStderrLine);
  installCapture();
}

function stopCapture(): void {
  stdoutBuffer?.flush();
  stderrBuffer?.flush();
  restoreCapture();
  stdoutBuffer = null;
  stderrBuffer = null;
  activeCase = null;
}

function reportLoadError(error: unknown, runId: number): void {
  post({
    type: 'compileError',
    message: runtimeLoadError('Go (Yaegi)', YAEGI_WASM_EXEC, error),
  });
  post({ type: 'done', runId });
}

function runSource(yaegi: YaegiInterpreter, message: MainToWorker): void {
  yaegi.reset();
  const source = programDocument(
    'go',
    buildGoHarness({
      code: message.code,
      functionName: message.functionName,
      cases: message.cases,
    }),
    message.code,
  );
  const compiled = yaegi.eval(source);
  if (!compiled.success) {
    post({ type: 'compileError', message: goErrorMessage(compiled, message.functionName) });
    return;
  }
  // Compilation is done; the per-case timeout now covers executing the harness.
  post({ type: 'executing' });
  const executed = yaegi.eval(RUN_EXPRESSION);
  if (!executed.success) {
    post({ type: 'compileError', message: goErrorMessage(executed, message.functionName) });
  }
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;

  let yaegi: YaegiInterpreter;
  try {
    yaegi = await loadInterpreter();
  } catch (error) {
    reportLoadError(error, message.runId);
    return;
  }

  startCapture();
  try {
    runSource(yaegi, message);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    stopCapture();
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
