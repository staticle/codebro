/**
 * Fast engine worker for Dart: the locally vendored DartPad DDC compiler and
 * DDC runtime (@live-codes/dart-wasm), driven through the shared fast-engine
 * protocol. Compilation happens first and entirely in this worker; the runtime
 * is then evaluated against a minimal document shim, since the SDK expects a
 * browser realm but console-mode Dart needs no real DOM.
 */
import { programDocument } from '../driver-source';
import { runtimeLoadError, wasmAsset } from './assets';
import { escapeRegExp } from '../driver';
import { buildDartHarness, nodeSource, type DartInvocation } from './dart-harness';
import { formatConsoleArg, formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const DART_WASM_BASE = `${wasmAsset('dart', 'dist')}/`;
const DART_ASSET_BASE = `${DART_WASM_BASE}dart/`;

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';
const DONE_MARKER = '__CODEBRO_DONE__';

interface DartCompiledModule {
  name: string;
  code: string;
}

interface DartProgram {
  libraryUri: string;
  modules: DartCompiledModule[];
}

interface DartCompiler {
  compile(code: string): Promise<DartProgram>;
}

interface DartWasmModule {
  createCompiler(options: { engine: 'dart'; baseUrl: string }): Promise<DartCompiler>;
}

interface DartEmbedder {
  runMain(libraryUri: string, options?: Record<string, unknown>): unknown;
}

interface DartCasePayload {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
  stderr?: string;
  durationMs?: number;
}

interface ActiveCase {
  caseId: string;
  stdout: string[];
  stderr: string[];
}

let compilerPromise: Promise<DartCompiler> | null = null;
let activeCase: ActiveCase | null = null;
let resolveRun: (() => void) | null = null;

/* ---------------------------------- Loading ---------------------------------- */

function runtimeLoadHint(error: unknown): string {
  return runtimeLoadError('Dart', DART_WASM_BASE, error);
}

function importCompiler(): Promise<DartCompiler> {
  const moduleUrl = `${DART_WASM_BASE}dart-wasm.mjs`;
  return import(/* @vite-ignore */ moduleUrl).then((module: DartWasmModule) =>
    module.createCompiler({ engine: 'dart', baseUrl: DART_WASM_BASE }),
  );
}

function loadCompiler(): Promise<DartCompiler> {
  compilerPromise ??= importCompiler().catch((error: unknown) => {
    compilerPromise = null;
    throw new Error(runtimeLoadHint(error));
  });
  return compilerPromise;
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${url} (HTTP ${response.status}).`);
  return response.text();
}

async function fetchGzipText(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Could not download ${url} (HTTP ${response.status}).`);
  }
  const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).text();
}

/** Runs a classic script (the DDC loader and SDK are not ES modules). */
function evaluateScript(code: string): void {
  (0, eval)(code);
}

interface DocumentShim {
  baseURI: string;
  currentScript: { src: string };
  head: { appendChild(node: unknown): void };
  body: Record<string, unknown>;
  getElementsByTagName(name: string): unknown[];
  createElement(name: string): { remove(): void };
}

/**
 * The Dart SDK only reaches for the DOM when dart:html is used, but the DDC
 * module loader reads `document.currentScript` and `document.head` while it
 * initializes. A shim with those fields is enough for console programs.
 */
function installDocumentShim(): void {
  const globals = globalThis as unknown as { document?: DocumentShim; window?: unknown };
  if (globals.document) return;
  globals.document = {
    baseURI: DART_WASM_BASE,
    currentScript: { src: `${DART_ASSET_BASE}ddc_module_loader.js` },
    head: { appendChild() {} },
    body: {},
    getElementsByTagName: () => [],
    createElement: () => ({ remove() {} }),
  };
  globals.window = globalThis;
}

async function loadEmbedder(): Promise<DartEmbedder> {
  try {
    installDocumentShim();
    evaluateScript(await fetchText(`${DART_ASSET_BASE}ddc_module_loader.js`));
    evaluateScript(await fetchGzipText(`${DART_ASSET_BASE}dart_sdk.js.gz`));
  } catch (error) {
    throw new Error(runtimeLoadHint(error));
  }
  const embedder = (globalThis as unknown as { dartDevEmbedder?: DartEmbedder }).dartDevEmbedder;
  if (!embedder) throw new Error('The Dart runtime did not register its embedder.');
  return embedder;
}

/* -------------------------------- Compilation -------------------------------- */


/**
 * Picks how to call the function from the DDC output: a top-level function,
 * a Solution instance method, or a Solution static method.
 */
function chooseInvocation(program: DartProgram, functionName: string): DartInvocation {
  const source = program.modules.map((module) => module.code).join('\n');
  const name = escapeRegExp(functionName);
  if (new RegExp(`main\\.${name}\\b`).test(source)) return 'function';
  if (!new RegExp('main\\.Solution\\b').test(source)) {
    throw new Error(
      `Could not find ${functionName} in your code. Define a top-level function ` +
        `${functionName}, or a Solution class with a ${functionName} method.`,
    );
  }
  return new RegExp(`main\\.Solution\\.${name}\\b`).test(source) ? 'static' : 'instance';
}

async function compileProgram(compiler: DartCompiler, message: MainToWorker): Promise<DartProgram> {
  // The probe compile sees the node classes too: a problem that declares
  // ListNode/TreeNode parameters would otherwise fail before the driver is built.
  const code = `${nodeSource(message.code)}${message.code}`;
  const userProgram = await compiler.compile(code);
  const invocation = chooseInvocation(userProgram, message.functionName);
  return compiler.compile(
    programDocument(
      'dart',
      buildDartHarness({
        code,
        functionName: message.functionName,
        cases: message.cases,
        invocation,
      }),
      message.code,
    ),
  );
}

/* ------------------------------- Output capture ------------------------------- */

function startCase(caseId: string): void {
  activeCase = { caseId, stdout: [], stderr: [] };
  post({ type: 'caseStart', caseId });
}

function parseCasePayload(text: string): DartCasePayload | null {
  try {
    const parsed = JSON.parse(text) as DartCasePayload;
    return typeof parsed?.caseId === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function finishCase(text: string): void {
  const payload = parseCasePayload(text);
  const active = activeCase;
  activeCase = null;
  if (!payload) return;
  const stderr = [payload.stderr, active?.stderr.join('\n')].filter(Boolean).join('\n');
  const outcome: CaseOutcome = {
    caseId: payload.caseId,
    ok: payload.ok,
    actual: payload.actual,
    error: payload.error,
    stdout: active?.stdout.join('\n') ?? '',
    stderr: stderr || undefined,
    durationMs: payload.durationMs,
  };
  post({ type: 'case', outcome });
}

function handleStdout(line: string): void {
  if (line.startsWith(CASE_MARKER)) return startCase(line.slice(CASE_MARKER.length));
  if (line.startsWith(RESULT_MARKER)) return finishCase(line.slice(RESULT_MARKER.length));
  if (line.startsWith(DONE_MARKER)) return resolveRun?.();
  if (!activeCase) return;
  activeCase.stdout.push(line);
  post({ type: 'log', method: 'log', text: line, caseId: activeCase.caseId });
}

function handleStderr(line: string): void {
  if (!activeCase) return;
  activeCase.stderr.push(line);
  post({ type: 'log', method: 'error', text: line, caseId: activeCase.caseId });
}

/** Dart's print() goes through console, so console is the capture point. */
function installConsoleCapture(): void {
  const target = console as unknown as Record<string, (...args: unknown[]) => void>;
  const text = (args: unknown[]) => args.map((arg) => formatConsoleArg(arg)).join(' ');
  target.log = (...args) => handleStdout(text(args));
  target.info = target.log;
  target.warn = (...args) => handleStderr(text(args));
  target.error = target.warn;
}

/* ----------------------------------- Run ----------------------------------- */

function findMainModule(program: DartProgram): DartCompiledModule {
  const main = program.modules.find((module) => module.name === 'main');
  if (!main) throw new Error('The Dart compiler produced no main module.');
  return main;
}

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run') return;
  try {
    const compiler = await loadCompiler();
    const program = await compileProgram(compiler, message);
    const embedder = await loadEmbedder();
    evaluateScript(findMainModule(program).code);
    installConsoleCapture();
    const finished = new Promise<void>((resolve) => {
      resolveRun = resolve;
    });
    post({ type: 'executing' });
    embedder.runMain(program.libraryUri, {});
    await finished;
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
