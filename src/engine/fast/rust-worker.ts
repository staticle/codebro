/**
 * Rust worker, driven by the LiveCodes Miri runtime (rustc front-end plus the
 * Miri interpreter compiled to WebAssembly) loaded from the local runtime assets.
 *
 * The runtime is a classic worker script, but this adapter is a module worker,
 * so the script is imported into this worker's global scope and its
 * `onmessage`/`postMessage` are taken over while a runtime call is in flight.
 * Miri interprets the program, which is slow: the runner gives Rust a much
 * larger budget than the other languages.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { formatError } from './harness';
import type { MainToWorker, WorkerToMain } from './protocol';
import {
  buildRustHarness,
  RUST_CASE_MARKER,
  RUST_RESULT_MARKER,
  type RustCaseRecord,
} from './rust-harness';

const RUST_WASM_WORKER = wasmAsset('rust', 'runtime/dist/worker.iife.js');
const RUST_TOOLCHAIN = `${wasmAsset('rust', 'toolchain')}/`;

interface RuntimeProgress {
  type: 'progress';
  [key: string]: unknown;
}

interface RuntimeReady {
  type: 'ready';
  fromCache?: boolean;
  baseUrl?: string;
}

interface RuntimeError {
  type: 'error';
  message: string;
}

interface RuntimeResult {
  type: 'result';
  id: number;
  stdout: string;
  stderr: string;
  exitCode: number;
  trap?: string | null;
  durationMs: number;
}

interface RuntimeRunError {
  type: 'run-error';
  id: number;
  message: string;
}

type RuntimeMessage = RuntimeProgress | RuntimeReady | RuntimeError | RuntimeResult | RuntimeRunError;

/** The subset of the worker global the imported runtime script uses. */
interface RuntimeGlobal {
  onmessage: ((event: MessageEvent) => unknown) | null;
  postMessage(message: unknown): void;
}

const runtimeGlobal = self as unknown as RuntimeGlobal;
const post = runtimeGlobal.postMessage.bind(runtimeGlobal) as (message: WorkerToMain) => void;

let runtimeHandler: ((event: MessageEvent) => unknown) | null = null;

function deliverToRuntime(message: unknown): void {
  const handler = runtimeHandler;
  if (!handler) throw new Error('The Rust runtime is not loaded.');
  void handler({ data: message } as MessageEvent);
}

/**
 * Routes the runtime's own `postMessage` calls to `listener` and returns a
 * function restoring the real one. Runs are serialized, so only one
 * interception is ever active.
 */
function interceptRuntimeOutput(listener: (message: RuntimeMessage) => void): () => void {
  const original = runtimeGlobal.postMessage;
  runtimeGlobal.postMessage = (message) => listener(message as RuntimeMessage);
  return () => {
    runtimeGlobal.postMessage = original;
  };
}

async function importRuntime(): Promise<void> {
  if (runtimeHandler) return;
  await import(/* @vite-ignore */ RUST_WASM_WORKER);
  runtimeHandler = runtimeGlobal.onmessage;
  // The imported script installed its own handler; this adapter keeps ours.
  runtimeGlobal.onmessage = onWorkerMessage;
  if (!runtimeHandler) throw new Error('The Rust runtime did not register a worker handler.');
}

function startRuntime(): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const restore = interceptRuntimeOutput((message) => {
      if (message.type === 'ready') {
        restore();
        resolve();
      } else if (message.type === 'error') {
        restore();
        reject(new Error(message.message));
      }
    });
    deliverToRuntime({ type: 'init', toolchain: { baseUrl: RUST_TOOLCHAIN, gzipped: true } });
  });
}

let runtimePromise: Promise<void> | null = null;

/** Loads the runtime once per worker; a failed load is retried next run. */
function loadRuntime(): Promise<void> {
  if (!runtimePromise) {
    const loading = importRuntime()
      .then(startRuntime)
      .catch((error: unknown) => {
        throw new Error(runtimeLoadError('Rust (Miri)', RUST_TOOLCHAIN, error));
      });
    runtimePromise = loading;
    loading.catch(() => {
      if (runtimePromise === loading) runtimePromise = null;
    });
  }
  return runtimePromise;
}

let runCounter = 0;

function runCode(code: string): Promise<RuntimeResult> {
  const id = ++runCounter;
  return new Promise<RuntimeResult>((resolve, reject) => {
    const restore = interceptRuntimeOutput((message) => {
      if (message.type === 'result' && message.id === id) {
        restore();
        resolve(message);
      } else if (message.type === 'run-error' && message.id === id) {
        restore();
        reject(new Error(message.message));
      } else if (message.type === 'error') {
        restore();
        reject(new Error(message.message));
      }
    });
    deliverToRuntime({ type: 'run', id, code, input: '' });
  });
}

/* --------------------------------- Output parsing --------------------------------- */

interface ParsedStdout {
  records: RustCaseRecord[];
  sections: Map<string, string[]>;
}

interface ParsedStderr {
  sections: Map<string, string[]>;
  preamble: string[];
}

function linesFor(sections: Map<string, string[]>, caseId: string): string[] {
  let lines = sections.get(caseId);
  if (!lines) {
    lines = [];
    sections.set(caseId, lines);
  }
  return lines;
}

function parseRecord(text: string): RustCaseRecord | null {
  try {
    const parsed = JSON.parse(text) as RustCaseRecord;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function parseStdout(stdout: string): ParsedStdout {
  const records: RustCaseRecord[] = [];
  const sections = new Map<string, string[]>();
  let current: string | null = null;
  for (const line of stdout.split('\n')) {
    if (line.startsWith(RUST_CASE_MARKER)) {
      current = line.slice(RUST_CASE_MARKER.length);
      linesFor(sections, current);
    } else if (line.startsWith(RUST_RESULT_MARKER)) {
      const record = parseRecord(line.slice(RUST_RESULT_MARKER.length));
      if (record) {
        records.push(record);
        current = record.caseId;
        linesFor(sections, current);
      }
    } else if (current !== null) {
      linesFor(sections, current).push(line);
    }
  }
  return { records, sections };
}

function parseStderr(stderr: string): ParsedStderr {
  const sections = new Map<string, string[]>();
  const preamble: string[] = [];
  let current: string | null = null;
  for (const line of stderr.split('\n')) {
    if (line.startsWith(RUST_CASE_MARKER)) {
      current = line.slice(RUST_CASE_MARKER.length);
      linesFor(sections, current);
    } else if (current === null) {
      preamble.push(line);
    } else {
      linesFor(sections, current).push(line);
    }
  }
  return { sections, preamble };
}

function joinLines(lines: string[] | undefined): string {
  if (!lines?.length) return '';
  return lines.join('\n').replace(/\n+$/, '');
}

/* ---------------------------------- Reporting ---------------------------------- */

function compileText(result: RuntimeResult): string {
  const diagnostics = result.stderr.trim();
  if (diagnostics) return diagnostics;
  if (result.trap) return `The Rust interpreter trapped: ${result.trap}`;
  return `The Rust compiler exited with code ${result.exitCode}.`;
}

function failureText(result: RuntimeResult): string {
  if (result.trap) return `The Rust interpreter trapped: ${result.trap}`;
  return `The Rust program exited with code ${result.exitCode}.`;
}

function reportWarnings(lines: string[]): void {
  const text = lines.join('\n').trim();
  if (text) post({ type: 'log', method: 'warn', text });
}

function reportCase(
  testCase: MainToWorker['cases'][number],
  record: RustCaseRecord | undefined,
  stdoutLines: string[] | undefined,
  stderrLines: string[] | undefined,
  failure: string | undefined,
): void {
  const stdout = joinLines(stdoutLines);
  const stderr = joinLines(stderrLines) || undefined;
  if (record) {
    post({
      type: 'case',
      outcome: {
        caseId: testCase.caseId,
        ok: record.ok,
        actual: record.actual,
        error: record.error,
        stdout,
        stderr,
        durationMs: record.durationMs,
      },
    });
    return;
  }
  // A case with no record never ran (the interpreter aborted or exited early).
  if (!failure) return;
  post({
    type: 'case',
    outcome: { caseId: testCase.caseId, ok: false, error: failure, stdout, stderr },
  });
}

function reportRun(message: MainToWorker, result: RuntimeResult): void {
  const stdout = parseStdout(result.stdout);
  const stderr = parseStderr(result.stderr);
  const failed = result.exitCode !== 0 || Boolean(result.trap);

  if (!stdout.records.length && !stdout.sections.size && failed) {
    post({ type: 'compileError', message: compileText(result) });
    return;
  }
  if (!failed) reportWarnings(stderr.preamble);

  const records = new Map(stdout.records.map((record) => [record.caseId, record]));
  for (const testCase of message.cases) {
    reportCase(
      testCase,
      records.get(testCase.caseId),
      stdout.sections.get(testCase.caseId),
      stderr.sections.get(testCase.caseId),
      failed ? failureText(result) : undefined,
    );
  }
}

/* ---------------------------------- Entry point ---------------------------------- */

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    // Built first so unsupported arguments fail fast, before the runtime download.
    const source = programDocument(
      'rust',
      buildRustHarness({
        code: message.code,
        functionName: message.functionName,
        cases: message.cases,
      }),
      message.code,
    );
    await loadRuntime();
    post({ type: 'executing' });
    reportRun(message, await runCode(source));
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

function onWorkerMessage(event: MessageEvent): void {
  void handleRun(event.data as MainToWorker);
}

runtimeGlobal.onmessage = onWorkerMessage;
