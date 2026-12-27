/**
 * Erlang worker: the Popcorn OTP/BEAM wasm runtime, driven through the
 * shared fast-engine message protocol.
 *
 * Popcorn boots a BEAM VM running the cooked eval app (`beam-bundle/`, see
 * scripts/build-beam-bundle.sh), which exposes `eval_erlang` and
 * `eval_erlang_module` on a GenServer named `main`. A small Erlang harness
 * module is compiled once per worker; each run compiles the user's module and
 * invokes the harness, which prints per-case records as an Erlang external
 * term payload that `erlang-harness.ts` decodes.
 */
import { bootBeam, replyError, type BeamVm } from './beam-runtime';
import {
  buildErlangHarnessCall,
  ERLANG_HARNESS_SOURCE,
  ERLANG_RESULT_MARKER,
  erlangCaseRecords,
  normalizeErlangSource,
  parseErlangTermPayload,
  type ErlangCaseRecord,
} from './erlang-harness';
import { handleRunMessage } from './worker-run';
import { formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain): void => scope.postMessage(message);

/** Per-call budget; the runner's run timeout stays above this. */
const CALL_TIMEOUT_MS = 25_000;

/** Source text the VM has printed; the harness payload is read from here. */
let printedOutput = '';

let runtimePromise: Promise<BeamVm> | null = null;

/* ----------------------------------- VM boot ----------------------------------- */

async function bootRuntime(): Promise<BeamVm> {
  const runtime = await bootBeam({
    onStdout: (text) => {
      printedOutput += text;
    },
    onStderr: (text) => post({ type: 'log', method: 'error', text }),
  });
  const compiled = await runtime.call('main', ['eval_erlang_module', ERLANG_HARNESS_SOURCE], {
    timeoutMs: CALL_TIMEOUT_MS,
  });
  const compileError = compileErrorText(compiled);
  if (compileError) throw new Error(`The Erlang harness failed to compile: ${compileError}`);
  return runtime;
}

function loadRuntime(): Promise<BeamVm> {
  if (!runtimePromise) {
    const load = bootRuntime();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

/* ----------------------------------- Runs ----------------------------------- */

const COMPILE_ERROR_PREFIXES = ['{:error', ':error'];

/** Reads the eval reply: `%{value: inspected}` on success, `%{error}` on raise. */
function compileErrorText(reply: unknown): string | undefined {
  if (typeof reply !== 'object' || reply === null) return undefined;
  const { value, error } = reply as { value?: unknown; error?: unknown };
  if (error !== undefined) return String(error);
  const text = value === undefined ? undefined : String(value);
  return text !== undefined && COMPILE_ERROR_PREFIXES.some((prefix) => text.startsWith(prefix))
    ? text
    : undefined;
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

async function runCases(runtime: BeamVm, message: MainToWorker): Promise<void> {
  printedOutput = '';
  const reply = await runtime.call(
    'main',
    ['eval_erlang', buildErlangHarnessCall({
      source: normalizeErlangSource(message.code),
      functionName: message.functionName,
      cases: message.cases,
      returns: message.returns,
      params: message.params,
    })],
    { timeoutMs: CALL_TIMEOUT_MS },
  );
  try {
    reportCases(printedOutput);
  } catch (error) {
    const detail = replyError(reply);
    throw detail ? new Error(`${formatError(error)} ${detail}`) : error;
  }
}

function runtimeErrorMessage(error: unknown): string {
  return formatError(error);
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