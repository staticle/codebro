/**
 * C++ worker: the locally vendored Clang 22 WebAssembly toolchain
 * (@live-codes/clang-wasm), driven through the shared fast-engine message protocol.
 *
 * The compiler is shared by every run in this worker, so the ~29 MB toolchain
 * download happens once; the runner terminates the worker on timeout and a
 * fresh one is created for the next run. The harness prints markers around each
 * case, which lets us attribute the program's output to individual cases even
 * though the whole run is one compiled program.
 */
import { programDocument } from '../driver-source';
import { CLANG_WASM_ASSETS, loadClangWasm } from './clang-runtime';
import { formatError } from './harness';
import type { MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import { buildCppHarness, type CppCaseRecord } from './cpp-harness';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';

interface ClangRunResult {
  stdout: string;
  stderr: string;
  errors: string[];
  exitCode: number | null;
}

interface ClangCompiler {
  run(code: string, input?: string): Promise<ClangRunResult>;
}

interface CaseBuffer {
  caseId: string;
  stdout: string[];
  stderr: string[];
  record?: CppCaseRecord;
}

type StreamKind = 'stdout' | 'stderr';

interface ScanState {
  active: CaseBuffer | null;
  buffers: Map<string, CaseBuffer>;
}

let compilerPromise: Promise<ClangCompiler> | null = null;

function loadCompiler(): Promise<ClangCompiler> {
  if (!compilerPromise) {
    const load = loadClangWasm().then(
      (clangWasm) =>
        clangWasm.createCompiler('cpp', { baseUrl: CLANG_WASM_ASSETS }) as Promise<ClangCompiler>,
    );
    compilerPromise = load;
    // A failed load must not poison the cache: the next run retries the download.
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

function stripCarriageReturn(line: string): string {
  return line.endsWith('\r') ? line.slice(0, -1) : line;
}

/** Splits a line around the first occurrence of a marker. */
function splitMarker(line: string, marker: string): { before: string; after: string } | null {
  const index = line.indexOf(marker);
  if (index < 0) return null;
  return { before: line.slice(0, index), after: line.slice(index + marker.length) };
}

function bufferFor(state: ScanState, caseId: string): CaseBuffer {
  let buffer = state.buffers.get(caseId);
  if (!buffer) {
    buffer = { caseId, stdout: [], stderr: [] };
    state.buffers.set(caseId, buffer);
  }
  return buffer;
}

function parseRecord(text: string): CppCaseRecord | null {
  try {
    const parsed = JSON.parse(text) as CppCaseRecord;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function captureLine(state: ScanState, kind: StreamKind, text: string): void {
  if (!text) return;
  const buffer = state.active;
  if (buffer) (kind === 'stdout' ? buffer.stdout : buffer.stderr).push(text);
  post({ type: 'log', method: kind === 'stderr' ? 'error' : 'log', text, caseId: buffer?.caseId });
}

function scanLine(line: string, state: ScanState, kind: StreamKind): void {
  const caseHit = splitMarker(line, CASE_MARKER);
  if (caseHit) {
    captureLine(state, kind, caseHit.before);
    state.active = bufferFor(state, caseHit.after.trim());
    return;
  }
  const resultHit = kind === 'stdout' ? splitMarker(line, RESULT_MARKER) : null;
  if (resultHit) {
    captureLine(state, kind, resultHit.before);
    const record = parseRecord(resultHit.after);
    if (record && state.active) state.active.record = record;
    return;
  }
  captureLine(state, kind, line);
}

function scanStream(text: string, state: ScanState, kind: StreamKind): void {
  for (const raw of text.split('\n')) {
    const line = stripCarriageReturn(raw);
    if (line) scanLine(line, state, kind);
  }
}

/** Posts one outcome per requested case, including cases a crash cut short. */
function reportCases(
  message: MainToWorker,
  stdoutState: ScanState,
  stderrState: ScanState,
  exitCode: number | null,
): void {
  for (const testCase of message.cases) {
    const buffer = stdoutState.buffers.get(testCase.caseId);
    const record = buffer?.record;
    const stdout = buffer?.stdout.join('\n') ?? '';
    const stderr = stderrState.buffers.get(testCase.caseId)?.stderr.join('\n') || undefined;
    if (record) {
      post({
        type: 'case',
        outcome: {
          caseId: testCase.caseId,
          ok: record.ok,
          actual: record.ok ? record.actual : undefined,
          error: record.error,
          stdout,
          stderr,
          durationMs: record.durationMs,
        },
      });
    } else {
      post({
        type: 'case',
        outcome: {
          caseId: testCase.caseId,
          ok: false,
          error: `The program exited with code ${exitCode ?? 'unknown'} before this case finished.`,
          stdout,
          stderr,
        },
      });
    }
  }
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;

  let compiler: ClangCompiler;
  try {
    compiler = await loadCompiler();
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
    post({ type: 'done', runId: message.runId });
    return;
  }

  post({ type: 'executing' });
  try {
    const source = programDocument(
      'cpp',
      buildCppHarness({
        code: message.code,
        functionName: message.functionName,
        cases: message.cases,
      }),
      message.code,
    );
    const result = await compiler.run(source);
    if (result.errors.length) {
      post({ type: 'compileError', message: result.errors.join('\n') });
    } else {
      const stdoutState: ScanState = { active: null, buffers: new Map() };
      const stderrState: ScanState = { active: null, buffers: new Map() };
      scanStream(result.stdout, stdoutState, 'stdout');
      scanStream(result.stderr, stderrState, 'stderr');
      reportCases(message, stdoutState, stderrState, result.exitCode);
    }
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
