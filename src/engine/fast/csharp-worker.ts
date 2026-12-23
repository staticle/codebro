/**
 * Fast engine worker for C#, backed by the locally vendored .NET/Blazor
 * WebAssembly runtime (`@live-codes/blazor-wasm`, pinned in
 * scripts/wasm-assets.json). The runtime compiles the user's code with Roslyn
 * and runs it in-process, so the heavy download happens once per worker and
 * the runner keeps the worker alive between runs.
 *
 * Booting the runtime (worker DOM shim, Blazor loader, `SetBaseUrl`) lives in
 * `csharp-runtime.ts`, shared with the C# debug backend.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError } from './assets';
import {
  buildCSharpHarness,
  compileMessage,
  isCompileFailure,
  parseCSharpOutput,
  runtimeMessage,
  type CSharpCaseRecord,
  type CSharpRunResult,
} from './csharp-harness';
import { CSHARP_WASM_BASE, invokeCSharp, loadCSharpRuntime } from './csharp-runtime';
import { formatError } from './harness';
import type { CaseOutcome, HarnessCase, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

function parseRunResult(raw: string): CSharpRunResult {
  try {
    return JSON.parse(raw) as CSharpRunResult;
  } catch {
    return { success: false, errors: [{ message: raw }] };
  }
}

function toOutcome(
  caseId: string,
  record: CSharpCaseRecord | undefined,
  stdout: string,
  result: CSharpRunResult,
  durationMs: number,
): CaseOutcome {
  if (!record) return { caseId, ok: false, error: runtimeMessage(result), stdout, durationMs };
  return {
    caseId,
    ok: record.ok === true,
    actual: record.actual,
    error: record.error,
    stdout,
    stderr: [record.stack, record.stderr].filter(Boolean).join('\n') || undefined,
    durationMs,
  };
}

/** Runs one case; returns false when the program failed to compile and later cases are pointless. */
async function runCase(message: MainToWorker, testCase: HarnessCase): Promise<boolean> {
  post({ type: 'caseStart', caseId: testCase.caseId });
  const started = performance.now();
  const source = programDocument(
    'csharp',
    buildCSharpHarness({
      code: message.code,
      functionName: message.functionName,
      cases: [testCase],
    }),
    message.code,
  );
  const result = parseRunResult(await invokeCSharp('RunCode', source, ''));
  const output = parseCSharpOutput(result.output);
  const record = output.records.find((entry) => entry.caseId === testCase.caseId) ?? output.records[0];
  if (!record && isCompileFailure(result)) {
    post({ type: 'compileError', message: compileMessage(result) });
    return false;
  }
  post({ type: 'case', outcome: toOutcome(testCase.caseId, record, output.stdout, result, performance.now() - started) });
  return true;
}

async function runAllCases(message: MainToWorker): Promise<void> {
  for (const testCase of message.cases) {
    if (!(await runCase(message, testCase))) return;
  }
}

function runtimeLoadMessage(error: unknown): string {
  return runtimeLoadError('C# (Blazor .NET)', CSHARP_WASM_BASE, error);
}

async function handleMessage(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    await loadCSharpRuntime();
  } catch (error) {
    post({ type: 'compileError', message: runtimeLoadMessage(error) });
    post({ type: 'done', runId: message.runId });
    return;
  }
  post({ type: 'executing' });
  try {
    await runAllCases(message);
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleMessage(event.data);
};
