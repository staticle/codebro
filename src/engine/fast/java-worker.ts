/**
 * Java worker: the locally vendored @live-codes/java-wasm runtime, driven
 * through the shared fast-engine message protocol. The runtime compiles the
 * user's code together with a generated harness and returns the program's
 * stdout, which carries one JSON record per case (the harness captures
 * per-case stdout/stderr itself).
 *
 * The runtime is a singleton per worker: it loads a ~7.7 MB toolchain the
 * first time and is kept alive for later runs.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { formatError } from './harness';
import { handleRunMessage } from './worker-run';
import {
  buildJavaHarness,
  JAVA_RESULT_MARKER,
  type JavaCaseRecord,
} from './java-harness';
import type { CaseOutcome, HarnessCase, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const JAVA_WASM_BASE = `${wasmAsset('java', 'dist')}/`;

interface JavaRunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  error: string;
  exitCode: number;
  compileMs?: number;
  generateMs?: number;
  runMs?: number;
}

interface JavaRuntime {
  run(source: string, options?: { input?: string; mainClass?: string }): Promise<JavaRunResult>;
  destroy(): void;
}

interface JavaWasmGlobal {
  createRuntime(options: { baseUrl: string }): Promise<JavaRuntime>;
}

let runtimePromise: Promise<JavaRuntime> | null = null;

/**
 * The JavaWasm bundle reads `document.currentScript` while it loads to derive
 * its default base URL. Workers have no document, so provide the minimal shape
 * it touches; every URL we hand it is absolute, so baseURI is never resolved.
 */
function installDocumentShim(): void {
  const target = globalThis as unknown as {
    document?: { currentScript: null; baseURI: string };
  };
  target.document ??= { currentScript: null, baseURI: self.location.href };
}

async function importJavaWasm(): Promise<JavaWasmGlobal> {
  installDocumentShim();
  await import(/* @vite-ignore */ `${JAVA_WASM_BASE}java-wasm.iife.js`);
  const javaWasm = (globalThis as unknown as { JavaWasm?: JavaWasmGlobal }).JavaWasm;
  if (!javaWasm) throw new Error('java-wasm runtime did not register itself.');
  return javaWasm;
}

function loadRuntime(): Promise<JavaRuntime> {
  if (!runtimePromise) {
    const load = importJavaWasm().then((javaWasm) =>
      javaWasm.createRuntime({ baseUrl: JAVA_WASM_BASE }),
    );
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

function parseRecords(stdout: string): JavaCaseRecord[] {
  const records: JavaCaseRecord[] = [];
  for (const line of stdout.split('\n')) {
    const index = line.indexOf(JAVA_RESULT_MARKER);
    if (index < 0) continue;
    try {
      records.push(JSON.parse(line.slice(index + JAVA_RESULT_MARKER.length)) as JavaCaseRecord);
    } catch {
      // A user line that happens to contain the marker; ignore it.
    }
  }
  return records;
}

function outcomeFor(record: JavaCaseRecord): CaseOutcome {
  return {
    caseId: record.caseId,
    ok: record.ok,
    actual: record.actual ?? undefined,
    error: record.error ?? undefined,
    stdout: record.stdout ?? '',
    stderr: record.stderr || undefined,
    durationMs: record.durationMs,
  };
}

/** Mirrors per-case output to the console panel, like the other fast workers. */
function reportLogs(record: JavaCaseRecord): void {
  const lines = (record.stdout ?? '').split('\n').filter(Boolean);
  for (const line of lines) post({ type: 'log', method: 'log', text: line, caseId: record.caseId });
  const errors = (record.stderr ?? '').split('\n').filter(Boolean);
  for (const line of errors) post({ type: 'log', method: 'error', text: line, caseId: record.caseId });
}

function reportRecords(records: JavaCaseRecord[]): void {
  for (const record of records) {
    reportLogs(record);
    post({ type: 'case', outcome: outcomeFor(record) });
  }
}

/** Fills in cases the program never reported, e.g. after System.exit or a hard stop. */
function reportMissing(cases: HarnessCase[], records: JavaCaseRecord[], reason: string): void {
  const reported = new Set(records.map((record) => record.caseId));
  let first = true;
  for (const testCase of cases) {
    if (reported.has(testCase.caseId)) continue;
    const error = first ? reason : 'Did not run because the Java program stopped.';
    first = false;
    post({ type: 'case', outcome: { caseId: testCase.caseId, ok: false, error, stdout: '' } });
  }
}

function runtimeErrorMessage(error: unknown): string {
  return runtimeLoadError('Java', JAVA_WASM_BASE, error);
}

function stopReason(result: JavaRunResult): string {
  return (result.error || result.stderr || 'The Java program stopped before this case ran.').trim();
}

async function execute(message: MainToWorker, runtime: JavaRuntime): Promise<void> {
  const source = programDocument(
    'java',
    buildJavaHarness({
      code: message.code,
      functionName: message.functionName,
      cases: message.cases,
    }),
    message.code,
  );
  const result = await runtime.run(source, { mainClass: 'Main' });
  const records = parseRecords(result.stdout);
  reportRecords(records);
  if (!result.ok && !records.length) {
    post({ type: 'compileError', message: stopReason(result) });
    return;
  }
  reportMissing(
    message.cases,
    records,
    result.ok ? 'The Java program exited before this case ran.' : stopReason(result),
  );
}

async function handleRun(message: MainToWorker): Promise<void> {
  await handleRunMessage({
    message,
    post,
    load: loadRuntime,
    loadError: runtimeErrorMessage,
    execute: (runtime, request) => execute(request, runtime),
    formatError,
  });
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
