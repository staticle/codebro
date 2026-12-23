/**
 * Fast engine worker for Dart: the locally vendored DartPad DDC compiler and
 * DDC runtime (@live-codes/dart-wasm), driven through the shared fast-engine
 * protocol. Compilation happens first and entirely in this worker; the runtime
 * is then evaluated against a minimal document shim, since the SDK expects a
 * browser realm but console-mode Dart needs no real DOM.
 */
import { programDocument } from '../driver-source';
import { escapeRegExp } from '../driver';
import { buildDartHarness, nodeSource, type DartInvocation } from './dart-harness';
import { evaluateScript, loadCompiler, loadEmbedder } from './dart-runtime';
import type { DartCompiledModule, DartCompiler, DartProgram } from './dart-runtime';
import { formatConsoleArg, formatError } from './harness';
import type { CaseOutcome, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;
const post = (message: WorkerToMain) => scope.postMessage(message);

const CASE_MARKER = '__CODEBRO_CASE__';
const RESULT_MARKER = '__CODEBRO_RESULT__';
const DONE_MARKER = '__CODEBRO_DONE__';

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

let activeCase: ActiveCase | null = null;
let resolveRun: (() => void) | null = null;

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
