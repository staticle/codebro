/**
 * PHP worker: the locally vendored php-wasm (PHP compiled to WebAssembly),
 * driven through the shared fast-engine message protocol. The harness captures
 * each case's output with PHP output buffering and prints marker lines that
 * this worker turns into case outcomes.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError } from './assets';
import { formatError } from './harness';
import { buildPhpHarness, normalizePhpSource, type PhpCaseRecord } from './php-harness';
import {
  createLineBuffer,
  loadPhpRuntime,
  outputText,
  PHP_WASM_MODULE,
  type LineBuffer,
  type PhpRuntime,
} from './php-runtime';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';

/* ------------------------------- Per-run state ------------------------------- */

let activeCaseId: string | null = null;
let sawCase = false;
let sawResult = false;
let plainOutput: string[] = [];
let stdoutBuffer: LineBuffer | null = null;
let stderrBuffer: LineBuffer | null = null;

function resetRunState(): void {
  activeCaseId = null;
  sawCase = false;
  sawResult = false;
  plainOutput = [];
}

function parseRecord(text: string): PhpCaseRecord | null {
  try {
    const parsed = JSON.parse(text) as PhpCaseRecord;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function toOutcome(record: PhpCaseRecord): CaseOutcome {
  return {
    caseId: record.caseId,
    ok: record.ok,
    actual: record.ok ? record.actual : undefined,
    error: record.error,
    stdout: record.stdout ?? '',
    stderr: record.stderr || undefined,
    durationMs: record.durationMs,
  };
}

function reportRecord(text: string): void {
  const record = parseRecord(text);
  if (!record) {
    plainOutput.push(text);
    return;
  }
  post({ type: 'case', outcome: toOutcome(record) });
}

function startCase(caseId: string): void {
  sawCase = true;
  activeCaseId = caseId;
  post({ type: 'caseStart', caseId });
}

function handleStdoutLine(line: string): void {
  if (line.startsWith(CASE_MARKER)) {
    startCase(line.slice(CASE_MARKER.length).trim());
    return;
  }
  if (line.startsWith(RESULT_MARKER)) {
    sawResult = true;
    activeCaseId = null;
    reportRecord(line.slice(RESULT_MARKER.length));
    return;
  }
  plainOutput.push(line);
  post({ type: 'log', method: 'log', text: line, caseId: activeCaseId ?? undefined });
}

function handleStderrLine(line: string): void {
  plainOutput.push(line);
  post({ type: 'log', method: 'error', text: line, caseId: activeCaseId ?? undefined });
}

/** A run that never reached the harness is a compile/startup error in the user's code. */
function reportCompileErrorIfNeeded(): void {
  if (sawCase || sawResult || !plainOutput.length) return;
  post({ type: 'compileError', message: plainOutput.join('\n').trim() });
}

function installOutputHandlers(runtime: PhpRuntime): void {
  stdoutBuffer = createLineBuffer(handleStdoutLine);
  stderrBuffer = createLineBuffer(handleStderrLine);
  runtime.onoutput = (event) => stdoutBuffer?.push(outputText(event));
  runtime.onerror = (event) => stderrBuffer?.push(outputText(event));
}

function clearOutputHandlers(runtime: PhpRuntime): void {
  stdoutBuffer?.flush();
  stderrBuffer?.flush();
  stdoutBuffer = null;
  stderrBuffer = null;
  runtime.onoutput = null;
  runtime.onerror = null;
  activeCaseId = null;
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;

  let runtime: PhpRuntime;
  try {
    runtime = await loadPhpRuntime();
  } catch (error) {
    post({ type: 'compileError', message: runtimeLoadError('PHP (php-wasm)', PHP_WASM_MODULE, error) });
    post({ type: 'done', runId: message.runId });
    return;
  }

  resetRunState();
  installOutputHandlers(runtime);
  post({ type: 'executing' });
  try {
    const source = programDocument(
      'php',
      `${normalizePhpSource(message.code)}\n${buildPhpHarness({
        functionName: message.functionName,
        cases: message.cases,
        code: message.code,
        params: message.params,
        returns: message.returns,
      })}`,
      message.code,
    );
    await runtime.run(source);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    clearOutputHandlers(runtime);
    reportCompileErrorIfNeeded();
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
