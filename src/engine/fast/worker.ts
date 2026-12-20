/**
 * Fast engine worker for JavaScript and TypeScript.
 *
 * User code is compiled with `new Function` and executed here, never on the
 * main thread. Console output is captured per case and streamed back to the
 * main thread as it happens.
 */
import { buildJsHarness, formatConsoleArg, formatError, serializeValue } from './harness';
import type { CaseOutcome, LogMethod, MainToWorker, WorkerScope, WorkerToMain } from './protocol';

const scope = globalThis as unknown as WorkerScope;

interface ActiveCase {
  caseId: string;
  stdout: string[];
  stderr: string[];
}

interface HarnessBridge {
  cases: MainToWorker['cases'];
  caseStart(caseId: string): void;
  caseDone(outcome: Omit<CaseOutcome, 'stdout' | 'stderr'>): void;
  serialize(value: unknown): string;
  errorText(error: unknown): string;
}

let activeCase: ActiveCase | null = null;

function post(message: WorkerToMain): void {
  scope.postMessage(message);
}

const STDERR_METHODS: ReadonlySet<LogMethod> = new Set(['warn', 'error']);

/** Console bucket for a method, or undefined when no case is active. */
function captureTarget(method: LogMethod): string[] | undefined {
  if (!activeCase) return undefined;
  return STDERR_METHODS.has(method) ? activeCase.stderr : activeCase.stdout;
}

function capture(method: LogMethod, text: string): void {
  captureTarget(method)?.push(text);
  post({ type: 'log', method, text, caseId: activeCase?.caseId });
}

const originalConsole = {
  log: console.log,
  info: console.info,
  warn: console.warn,
  error: console.error,
  debug: console.debug,
};

function installConsole(): void {
  const target = console as unknown as Record<string, (...args: unknown[]) => void>;
  target.log = (...args) => capture('log', args.map(formatConsoleArg).join(' '));
  target.info = (...args) => capture('info', args.map(formatConsoleArg).join(' '));
  target.warn = (...args) => capture('warn', args.map(formatConsoleArg).join(' '));
  target.error = (...args) => capture('error', args.map(formatConsoleArg).join(' '));
  target.debug = (...args) => capture('log', args.map(formatConsoleArg).join(' '));
}

function restoreConsole(): void {
  console.log = originalConsole.log;
  console.info = originalConsole.info;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;
  console.debug = originalConsole.debug;
}

function createBridge(cases: MainToWorker['cases']): HarnessBridge {
  return {
    cases,
    caseStart(caseId) {
      activeCase = { caseId, stdout: [], stderr: [] };
      post({ type: 'caseStart', caseId });
    },
    caseDone(outcome) {
      const active = activeCase;
      post({
        type: 'case',
        outcome: {
          ...outcome,
          stdout: active?.stdout.join('\n') ?? '',
          stderr: active?.stderr.join('\n') ?? '',
        },
      });
      activeCase = null;
    },
    serialize: serializeValue,
    errorText: formatError,
  };
}

let busy = false;

async function handleRun(message: MainToWorker): Promise<void> {
  if (message.type !== 'run' || busy) return;
  busy = true;
  post({ type: 'executing' });
  installConsole();
  activeCase = null;
  try {
    const source = buildJsHarness({ code: message.code, functionName: message.functionName });
    const factory = new Function('__bridge', source) as (
      bridge: HarnessBridge,
    ) => Promise<void>;
    await factory(createBridge(message.cases));
  } catch (error) {
    post({ type: 'compileError', message: formatError(error) });
  } finally {
    restoreConsole();
    activeCase = null;
    busy = false;
    post({ type: 'done', runId: message.runId });
  }
}

scope.onmessage = (event) => {
  void handleRun(event.data);
};
