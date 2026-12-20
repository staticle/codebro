/**
 * Kotlin worker: the locally vendored K2 compiler compiled to WebAssembly
 * (@live-codes/kotlin-wasm), driven through the shared fast-engine message protocol.
 * The JS target emits one ES module, which is evaluated here while console output
 * is attributed to cases through the markers the Kotlin harness prints.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { formatConsoleArg, formatError } from './harness';
import { buildKotlinProgram } from './kotlin-harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = self as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const KOTLIN_WASM_BASE = `${wasmAsset('kotlin')}/`;
const KOTLIN_WASM_ENTRY = `${KOTLIN_WASM_BASE}src/index.js`;
const KOTLIN_WASM_ASSETS = `${KOTLIN_WASM_BASE}assets/`;

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';

interface CompiledFile {
  name: string;
  content: string;
  encoding: string;
}

interface CompileResult {
  ok: boolean;
  errors: string[];
  files: CompiledFile[];
}

interface KotlinCompiler {
  compile(code: string): Promise<CompileResult>;
}

interface KotlinWasmModule {
  createCompiler(options: { target: 'js'; baseUrl: string; warm?: boolean }): Promise<KotlinCompiler>;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
  stderr: string[];
}

interface ResultPayload {
  caseId?: string;
  ok?: boolean;
  actual?: string;
  error?: string;
}

let compilerPromise: Promise<KotlinCompiler> | null = null;
let activeCase: ActiveCase | null = null;
let expectedCases: MainToWorker['cases'] = [];
const reported = new Set<string>();

function loadCompiler(): Promise<KotlinCompiler> {
  if (!compilerPromise) {
    const load = (async () => {
      const module = (await import(/* @vite-ignore */ KOTLIN_WASM_ENTRY)) as KotlinWasmModule;
      return module.createCompiler({ target: 'js', baseUrl: KOTLIN_WASM_ASSETS, warm: false });
    })();
    compilerPromise = load;
    load.catch(() => {
      if (compilerPromise === load) compilerPromise = null;
    });
  }
  return compilerPromise;
}

/* --------------------------------- Case capture --------------------------------- */

function finishCase(payload: ResultPayload): void {
  const active = activeCase;
  const caseId = payload.caseId ?? active?.caseId;
  if (!caseId) return;
  const ok = payload.ok === true;
  const outcome: CaseOutcome = {
    caseId,
    ok,
    actual: ok ? payload.actual : undefined,
    error: ok ? undefined : payload.error,
    stdout: active?.stdout.join('\n') ?? '',
    stderr: active?.stderr.join('\n') || undefined,
  };
  post({ type: 'case', outcome });
  reported.add(caseId);
  activeCase = null;
}

function startCase(caseId: string): void {
  if (activeCase) {
    finishCase({ caseId: activeCase.caseId, ok: false, error: 'The previous case did not finish.' });
  }
  activeCase = { caseId, stdout: [], stderr: [] };
  post({ type: 'caseStart', caseId });
}

function emitStdout(text: string): void {
  if (!text) return;
  activeCase?.stdout.push(text);
  post({ type: 'log', method: 'log', text, caseId: activeCase?.caseId });
}

function handleResult(text: string): void {
  try {
    finishCase(JSON.parse(text) as ResultPayload);
  } catch {
    emitStdout(RESULT_MARKER + text);
  }
}

interface Marker {
  kind: 'case' | 'result';
  index: number;
}

/** Finds the earliest harness marker embedded in a line, if any. */
function findMarker(line: string): Marker | null {
  const markers: Marker[] = [
    { kind: 'case', index: line.indexOf(CASE_MARKER) },
    { kind: 'result', index: line.indexOf(RESULT_MARKER) },
  ];
  const present = markers.filter((marker) => marker.index >= 0);
  if (!present.length) return null;
  return present.reduce((earliest, marker) => (marker.index < earliest.index ? marker : earliest));
}

/**
 * Handles one stdout line. Markers may be glued to a preceding `print` without
 * a newline, so they are located inside the line rather than only at its start.
 */
function handleStdoutLine(line: string): void {
  const marker = findMarker(line);
  if (!marker) {
    emitStdout(line);
    return;
  }
  const prefix = line.slice(0, marker.index);
  if (prefix) emitStdout(prefix);
  const rest = line.slice(marker.index + (marker.kind === 'case' ? CASE_MARKER : RESULT_MARKER).length);
  if (marker.kind === 'case') startCase(rest.trim());
  else handleResult(rest);
}

function handleStdout(text: string): void {
  for (const line of text.split('\n')) handleStdoutLine(line);
}

function handleStderr(text: string): void {
  for (const line of text.split('\n')) {
    if (!line) continue;
    activeCase?.stderr.push(line);
    post({ type: 'log', method: 'error', text: line, caseId: activeCase?.caseId });
  }
}

const LOG_METHODS = ['log', 'warn', 'error', 'info', 'debug'] as const;

for (const method of LOG_METHODS) {
  console[method] = (...args: unknown[]) => {
    const text = args.map((arg) => formatConsoleArg(arg)).join(' ');
    const asError = method === 'warn' || method === 'error';
    if (asError) handleStderr(text);
    else handleStdout(text);
  };
}

/* ----------------------------------- Execution ----------------------------------- */

function reportRemaining(message: string): void {
  if (activeCase) finishCase({ caseId: activeCase.caseId, ok: false, error: message });
  for (const testCase of expectedCases) {
    if (reported.has(testCase.caseId)) continue;
    post({
      type: 'case',
      outcome: { caseId: testCase.caseId, ok: false, error: message, stdout: '' },
    });
    reported.add(testCase.caseId);
  }
}

/** Closes a case that never printed its result marker (e.g. the module crashed mid-case). */
function finishLeftoverCase(): void {
  if (!activeCase) return;
  finishCase({ caseId: activeCase.caseId, ok: false, error: 'The case did not report a result.' });
}

/** Imports the compiled module from a Blob URL so its own scope is kept intact. */
async function evaluateModule(content: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/javascript' }));
  try {
    await import(/* @vite-ignore */ url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function mainModule(files: CompiledFile[]): CompiledFile | undefined {
  return files.find((file) => file.name === 'main.mjs') ?? files.find((file) => /\.m?js$/.test(file.name));
}

function failRun(runId: number, message: string): void {
  post({ type: 'compileError', message });
  post({ type: 'done', runId });
}

async function loadRuntime(runId: number): Promise<KotlinCompiler | null> {
  try {
    return await loadCompiler();
  } catch (error) {
    const hint = runtimeLoadError('Kotlin', KOTLIN_WASM_ENTRY, error);
    failRun(runId, hint);
    return null;
  }
}

async function compileProgram(
  compiler: KotlinCompiler,
  message: MainToWorker,
): Promise<CompileResult | null> {
  try {
    return await compiler.compile(
      programDocument(
        'kotlin',
        buildKotlinProgram({
          code: message.code,
          functionName: message.functionName,
          cases: message.cases,
        }),
        message.code,
      ),
    );
  } catch (error) {
    failRun(message.runId, formatError(error));
    return null;
  }
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  activeCase = null;
  reported.clear();
  expectedCases = message.cases;

  const compiler = await loadRuntime(message.runId);
  if (!compiler) return;
  const compiled = await compileProgram(compiler, message);
  if (!compiled) return;
  if (!compiled.ok) {
    failRun(message.runId, compiled.errors.join('\n') || 'Kotlin compilation failed.');
    return;
  }

  const module = mainModule(compiled.files);
  if (!module) {
    failRun(message.runId, 'The Kotlin compiler produced no JavaScript.');
    return;
  }

  post({ type: 'executing' });
  try {
    await evaluateModule(module.content);
  } catch (error) {
    reportRemaining(formatError(error));
  } finally {
    finishLeftoverCase();
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
