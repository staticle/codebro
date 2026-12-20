/**
 * Scala worker: the locally vendored Scala 3 compiler and Scala.js linker
 * compiled to WebAssembly (@live-codes/scala-wasm), driven through the shared
 * fast-engine message protocol. The runtime compiles the user's code together
 * with the judge harness, links it and runs it in its own nested worker; marker
 * lines printed by the harness carry each case's result back to us.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAssetUrl } from './assets';
import type { MainToWorker, WorkerScope, WorkerToMain } from './protocol';
import { buildScalaHarness, type ScalaCaseRecord } from './scala-harness';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const SCALA_WASM_BASE = `${wasmAssetUrl('scala', 'dist')}/`;
const SCALA_WASM_SCRIPT = `${SCALA_WASM_BASE}scala-wasm.iife.js`;

/** Entry point defined by the harness appended to the user's code. */
const MAIN_CLASS = '__CodebroHarness';
const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';

interface ScalaDiagnostic {
  severity?: string;
  file?: string | null;
  line?: number | null;
  column?: number | null;
  message?: string;
}

interface ScalaRunResult {
  ok: boolean;
  output: string;
  error: string;
  diagnostics: ScalaDiagnostic[];
}

interface ScalaRuntime {
  run(code: string, options?: { mainClass?: string }): Promise<ScalaRunResult>;
  destroy(): void;
}

interface ScalaWasmGlobal {
  createRuntime(options: { baseUrl: string }): Promise<ScalaRuntime>;
}

let runtimePromise: Promise<ScalaRuntime> | null = null;

/**
 * The published bundle is written for a page and reads `document` while it loads;
 * a worker has none, so provide the two fields it touches before importing it.
 */
function installDocumentShim(): void {
  const global = globalThis as unknown as Record<string, unknown>;
  if (global.document) return;
  global.document = { currentScript: { src: SCALA_WASM_SCRIPT }, baseURI: SCALA_WASM_BASE };
}

async function loadRuntime(): Promise<ScalaRuntime> {
  if (!runtimePromise) {
    const load = (async () => {
      installDocumentShim();
      await import(/* @vite-ignore */ SCALA_WASM_SCRIPT);
      const scala = (globalThis as unknown as Record<string, unknown>)['ScalaWasm'] as
        | ScalaWasmGlobal
        | undefined;
      if (!scala) throw new Error('The Scala runtime did not register itself.');
      return scala.createRuntime({ baseUrl: SCALA_WASM_BASE });
    })();
    runtimePromise = load;
    load.catch(() => {
      if (runtimePromise === load) runtimePromise = null;
    });
  }
  return runtimePromise;
}

function formatDiagnostics(diagnostics: ScalaDiagnostic[]): string {
  return diagnostics
    .map((diagnostic) => {
      const location = [diagnostic.file, diagnostic.line, diagnostic.column]
        .filter((part) => part !== null && part !== undefined && part !== '')
        .join(':');
      const message = `${diagnostic.severity ?? 'error'}: ${diagnostic.message ?? ''}`;
      return location ? `${location}: ${message}` : message;
    })
    .join('\n');
}

function failureMessage(result: ScalaRunResult): string {
  return (
    formatDiagnostics(result.diagnostics) || result.error || 'The Scala program did not run.'
  );
}

interface Marker {
  kind: 'case' | 'result';
  index: number;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
}

/** Finds the earliest harness marker embedded in a line, if any. */
function findMarker(line: string): Marker | null {
  const markers: Marker[] = [
    { kind: 'case', index: line.indexOf(CASE_MARKER) },
    { kind: 'result', index: line.indexOf(RESULT_MARKER) },
  ];
  const found = markers.filter((marker) => marker.index >= 0);
  if (!found.length) return null;
  return found.reduce((earliest, marker) => (marker.index < earliest.index ? marker : earliest));
}

function parseRecord(text: string): ScalaCaseRecord | null {
  try {
    const parsed = JSON.parse(text) as ScalaCaseRecord;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Splits the runtime output into per-case records. Text between a case marker and its
 * result marker is that case's stdout; a case whose record never arrives is reported
 * as an error so its captured output is kept.
 */
function reportOutput(output: string): void {
  let active: ActiveCase | null = null;

  const finish = (record: ScalaCaseRecord): void => {
    post({
      type: 'case',
      outcome: {
        caseId: record.caseId,
        ok: record.ok,
        actual: record.ok ? record.actual : undefined,
        error: record.error,
        stdout: active?.stdout.join('\n') ?? '',
        durationMs: record.durationMs,
      },
    });
    active = null;
  };

  const append = (text: string): void => {
    if (active && text) active.stdout.push(text);
  };

  for (const line of output.split('\n')) {
    const marker = findMarker(line);
    if (!marker) {
      append(line);
      continue;
    }
    append(line.slice(0, marker.index));
    if (marker.kind === 'case') {
      active = { caseId: line.slice(marker.index + CASE_MARKER.length).trim(), stdout: [] };
      continue;
    }
    const record = parseRecord(line.slice(marker.index + RESULT_MARKER.length));
    if (record) finish(record);
  }
  if (active) {
    finish({
      caseId: active.caseId,
      ok: false,
      error: 'The program stopped before reporting this case.',
    });
  }
}

function runtimeErrorMessage(error: unknown): string {
  return runtimeLoadError('Scala', SCALA_WASM_BASE, error);
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    const runtime = await loadRuntime();
    post({ type: 'executing' });
    const result = await runtime.run(
      programDocument(
        'scala',
        buildScalaHarness({
          code: message.code,
          functionName: message.functionName,
          cases: message.cases,
        }),
        message.code,
      ),
      { mainClass: MAIN_CLASS },
    );
    if (!result.ok) post({ type: 'compileError', message: failureMessage(result) });
    reportOutput(result.output);
  } catch (error) {
    post({ type: 'compileError', message: runtimeErrorMessage(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
