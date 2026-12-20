/**
 * Fast engine worker for C, backed by the locally vendored clang-wasm
 * toolchain. The compiler is a singleton in this worker; the runner keeps the
 * worker alive between runs and terminates it on timeout.
 *
 * The harness prints `__CODEBRO_CASE__`/`__CODEBRO_RESULT__` markers on stdout
 * (and matching markers on stderr) so the collected output can be split into
 * per-case results after the program finishes.
 */
import { programDocument } from '../driver-source';
import { CLANG_WASM_ASSETS, loadClangWasm } from './clang-runtime';
import { buildCHarness } from './c-harness';
import { formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';
const END_MARKER = '__CODEBRO_END__';

interface ClangRunResult {
  stdout: string;
  stderr: string;
  output: string;
  errors: string[];
  exitCode: number | null;
}

interface ClangCompiler {
  run(code: string, input?: string): Promise<ClangRunResult>;
  dispose(): void;
}

interface CResultPayload {
  caseId: string;
  ok: boolean;
  actual?: unknown;
  error?: string;
  durationMs?: number;
}

interface CaseRecord {
  payload: CResultPayload;
  stdout: string[];
}

interface CaseOutput {
  stdout: Map<string, string[]>;
  stderr: Map<string, string[]>;
  results: Map<string, CaseRecord>;
  orphanStderr: string[];
}

function post(message: WorkerToMain): void {
  scope.postMessage(message);
}

let compilerPromise: Promise<ClangCompiler> | null = null;

function loadCompiler(): Promise<ClangCompiler> {
  if (!compilerPromise) {
    const load = loadClangWasm().then(
      (clangWasm) =>
        clangWasm.createCompiler('c', { baseUrl: CLANG_WASM_ASSETS }) as Promise<ClangCompiler>,
    );
    compilerPromise = load;
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

function stripCarriageReturn(line: string): string {
  return line.endsWith('\r') ? line.slice(0, -1) : line;
}

/** Appends a line to the list stored under `key`, creating it when needed. */
function appendLine(map: Map<string, string[]>, key: string, line: string): string[] {
  const lines = map.get(key) ?? [];
  lines.push(line);
  map.set(key, lines);
  return lines;
}

function parsePayload(text: string): CResultPayload | null {
  try {
    const parsed = JSON.parse(text) as CResultPayload;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

type MarkedLine =
  | { kind: 'case'; caseId: string }
  | { kind: 'result'; payload: string }
  | { kind: 'end' }
  | { kind: 'text'; text: string };

/** Splits harness output into marker lines and plain text lines. */
function parseMarkedLines(text: string): MarkedLine[] {
  const lines: MarkedLine[] = [];
  for (const rawLine of text.split('\n')) {
    const line = stripCarriageReturn(rawLine);
    if (line.startsWith(CASE_MARKER)) {
      lines.push({ kind: 'case', caseId: line.slice(CASE_MARKER.length).trim() });
    } else if (line.startsWith(RESULT_MARKER)) {
      lines.push({ kind: 'result', payload: line.slice(RESULT_MARKER.length) });
    } else if (line.startsWith(END_MARKER)) {
      lines.push({ kind: 'end' });
    } else if (line) {
      lines.push({ kind: 'text', text: line });
    }
  }
  return lines;
}

/** Splits stdout into per-case user output and result records. */
function parseStdout(text: string, output: CaseOutput): void {
  let activeCase: string | null = null;
  for (const line of parseMarkedLines(text)) {
    if (line.kind === 'case') {
      activeCase = line.caseId;
      output.stdout.set(activeCase, output.stdout.get(activeCase) ?? []);
      post({ type: 'caseStart', caseId: activeCase });
    } else if (line.kind === 'result') {
      const payload = parsePayload(line.payload);
      if (payload) {
        output.results.set(payload.caseId, {
          payload,
          stdout: output.stdout.get(payload.caseId) ?? [],
        });
      }
      activeCase = null;
    } else if (line.kind === 'text') {
      if (activeCase) appendLine(output.stdout, activeCase, line.text);
      post({ type: 'log', method: 'log', text: line.text, caseId: activeCase ?? undefined });
    }
  }
}

/** Splits stderr into per-case buckets using the harness markers. */
function parseStderr(text: string, output: CaseOutput): void {
  let activeCase: string | null = null;
  for (const line of parseMarkedLines(text)) {
    if (line.kind === 'case') {
      activeCase = line.caseId;
    } else if (line.kind === 'end') {
      activeCase = null;
    } else if (line.kind === 'text') {
      if (activeCase) appendLine(output.stderr, activeCase, line.text);
      else output.orphanStderr.push(line.text);
      post({ type: 'log', method: 'error', text: line.text, caseId: activeCase ?? undefined });
    }
  }
}

function actualText(payload: CResultPayload): string | undefined {
  if (!payload.ok || !('actual' in payload)) return undefined;
  return JSON.stringify(payload.actual);
}

function outcomeFor(testCaseId: string, output: CaseOutput, error?: string): CaseOutcome {
  const record = output.results.get(testCaseId);
  const stderr = output.stderr.get(testCaseId)?.join('\n') || undefined;
  if (!record) {
    return { caseId: testCaseId, ok: false, error, stdout: '', stderr };
  }
  return {
    caseId: testCaseId,
    ok: record.payload.ok,
    actual: actualText(record.payload),
    error: record.payload.error,
    stdout: record.stdout.join('\n'),
    stderr,
    durationMs: record.payload.durationMs,
  };
}

function exitMessage(result: ClangRunResult): string {
  if (result.exitCode === null) return 'The C program did not run.';
  if (result.exitCode !== 0) return `The C program exited with status ${result.exitCode} before reporting this case.`;
  return 'The C program finished without reporting this case.';
}

/** Posts one outcome per requested case, using the runtime failure for missing ones. */
function reportCases(message: MainToWorker, output: CaseOutput, result: ClangRunResult): void {
  const fallback = exitMessage(result);
  for (const testCase of message.cases) {
    const outcome = outcomeFor(testCase.caseId, output, fallback);
    if (!output.results.has(testCase.caseId) && output.orphanStderr.length) {
      outcome.stderr = [outcome.stderr, output.orphanStderr.join('\n')].filter(Boolean).join('\n');
    }
    post({ type: 'case', outcome });
  }
}

function collectOutput(result: ClangRunResult): CaseOutput {
  const output: CaseOutput = {
    stdout: new Map(),
    stderr: new Map(),
    results: new Map(),
    orphanStderr: [],
  };
  parseStdout(result.stdout, output);
  parseStderr(result.stderr, output);
  return output;
}

function postCompileError(message: string): void {
  post({ type: 'compileError', message });
}

/** A rejected run is a wasm trap (or runtime failure), not a compile error. */
function postCrash(cases: MainToWorker['cases'], error: unknown): void {
  const message = `The C program crashed while running: ${formatError(error)}`;
  for (const testCase of cases) {
    post({
      type: 'case',
      outcome: { caseId: testCase.caseId, ok: false, error: message, stdout: '' },
    });
  }
}

/** Compiles and runs the harness, reporting either compile errors or case outcomes. */
function reportRun(message: MainToWorker, result: ClangRunResult): void {
  if (result.errors.length) {
    postCompileError(result.errors.join('\n'));
    return;
  }
  if (result.exitCode === null) {
    postCompileError(result.output.trim() || 'The C program could not be compiled or linked.');
    return;
  }
  reportCases(message, collectOutput(result), result);
}

async function handleRun(message: MainToWorker): Promise<void> {
  let compiler: ClangCompiler;
  try {
    compiler = await loadCompiler();
  } catch (error) {
    postCompileError(formatError(error));
    post({ type: 'done', runId: message.runId });
    return;
  }

  post({ type: 'executing' });
  try {
    const harness = buildCHarness({
      code: message.code,
      functionName: message.functionName,
      cases: message.cases,
    });
    if ('error' in harness) {
      postCompileError(harness.error);
      return;
    }
    reportRun(message, await compiler.run(programDocument('c', harness.source, message.code), ''));
  } catch (error) {
    postCrash(message.cases, error);
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
