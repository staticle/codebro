/**
 * Worker lifecycle, timeouts and the language runner registry for the fast engine.
 *
 * Each runner owns how its worker is created and reused; `exchangeWithWorker`
 * implements the shared message/timeout protocol. On timeout the worker is
 * terminated immediately, so user code can never outlive the deadline.
 *
 * Runs with many cases are split across a small worker pool (`runChunked`):
 * each worker compiles the same program and executes a contiguous slice, and
 * the per-case results merge back in the original order.
 */
import type { CaseResult, CaseStatus, EngineRunRequest, LanguageId, RunResult, TestCase } from '../../types';
import { driverSpecFor, parseCaseArgs } from '../driver';
import { caseResultFromOutcome, errorCaseResult, overallStatus } from './harness';
import { chunkCases, parallelWorkers, WorkerPool } from './parallel';
import type { CaseOutcome, LogMethod, MainToWorker, WorkerToMain } from './protocol';

/** Hard per-case execution budget. */
const DEFAULT_TIMEOUT_MS = 10_000;
/** Extra budget for the first Python run, which loads the Pyodide runtime. */
const PYTHON_STARTUP_TIMEOUT_MS = 60_000;
/** Extra budget for the first Ruby run, which downloads ruby.wasm and its stdlib. */
const RUBY_STARTUP_TIMEOUT_MS = 60_000;
/** Extra budget for the first PHP run, which downloads the php-wasm binary (~13 MB). */
const PHP_STARTUP_TIMEOUT_MS = 90_000;
/** Extra budget for a Dart run, which loads the DDC compiler and SDK. */
const DART_STARTUP_TIMEOUT_MS = 90_000;
/** Extra budget for the first Swift run: ~70 MiB of toolchain, then the sysroot mount. */
const SWIFT_STARTUP_TIMEOUT_MS = 300_000;
/** Swift compiles once per run, so this covers compile + link + every case. */
const SWIFT_RUN_TIMEOUT_MS = 60_000;

/**
 * The Scala toolchain is a large Wasm download on the first run; compiling and linking
 * the user's program afterwards also takes far longer than a plain script run.
 */
const SCALA_STARTUP_TIMEOUT_MS = 120_000;
const SCALA_TIMEOUT_MS = 120_000;

/** Extra budget for the first C run, which downloads the ~28 MB clang-wasm toolchain. */
const C_STARTUP_TIMEOUT_MS = 90_000;

/** Extra budget for the first C++ run, which loads the Clang toolchain. */
const CPP_STARTUP_TIMEOUT_MS = 180_000;
/** C++ compiles the whole harness before any case runs, so the per-run budget is larger. */
const CPP_RUN_TIMEOUT_MS = 60_000;

/** Extra budget for the first Kotlin run: the Kotlin/JS compiler image is ~30 MB gzipped. */
const KOTLIN_STARTUP_TIMEOUT_MS = 120_000;

/** Extra budget for the first Rust run, which downloads the ~55 MB Miri toolchain. */
const RUST_STARTUP_TIMEOUT_MS = 300_000;
/** Miri interprets the program, so one run (all cases in one process) needs a much larger budget. */
const RUST_TIMEOUT_MS = 120_000;

/** Extra budget for the first Go run, which downloads the ~40 MB Yaegi wasm runtime. */
const GO_STARTUP_TIMEOUT_MS = 120_000;

/** Extra budget for the first Elixir run, which boots the Popcorn BEAM runtime. */
const ELIXIR_STARTUP_TIMEOUT_MS = 120_000;
/** Elixir compiles user modules inside the VM, which costs more than one call. */
const ELIXIR_TIMEOUT_MS = 30_000;

/** Extra budget for the first Java run, which downloads the java-wasm toolchain (~7.7 MB). */
const JAVA_STARTUP_TIMEOUT_MS = 120_000;
/**
 * One Java call compiles and runs every case, and the runtime itself caps a
 * program at 30 s, so the budget covers the whole batch rather than one case.
 */
const JAVA_EXECUTION_TIMEOUT_MS = 35_000;
/** Extra budget for the first C# run, which downloads the Blazor .NET wasm runtime (~16 MB). */
const CSHARP_STARTUP_TIMEOUT_MS = 180_000;
/** Extra budget for the first Erlang run, which boots the Popcorn BEAM runtime. */
const ERLANG_STARTUP_TIMEOUT_MS = 120_000;
/** Erlang runs interpret the BEAM and compile modules, so they get more than the default. */
const ERLANG_TIMEOUT_MS = 30_000;

/** Extra budget for the first Racket run, which loads the Racket CS wasm bundle. */
const RACKET_STARTUP_TIMEOUT_MS = 120_000;
/** One Racket process evaluates every case, so the budget covers the batch. */
const RACKET_RUN_TIMEOUT_MS = 60_000;

interface RunHelpers {
  onLog?: (line: string) => void;
}

interface LanguageRunner {
  supports(language: LanguageId): boolean;
  run(req: EngineRunRequest, helpers: RunHelpers): Promise<RunResult>;
}

interface WorkerExchangeOptions {
  /** Per-case execution budget after the worker starts. */
  timeoutMs: number;
  /** Budget for the worker to start executing (e.g. Pyodide cold start). */
  startupTimeoutMs?: number;
  onLog?: (line: string) => void;
}

interface WorkerExchangeResult {
  cases: CaseResult[];
  compileError?: string;
  timedOut: boolean;
  crashed: boolean;
}

interface CapturedOutput {
  stdout: string[];
  stderr: string[];
}

interface CaseFallback {
  compileError?: string;
  timedOut: boolean;
  started: boolean;
  timeoutMs: number;
}

const STDERR_METHODS: ReadonlySet<LogMethod> = new Set(['warn', 'error']);

function logBucket(captured: CapturedOutput, method: LogMethod): string[] {
  return STDERR_METHODS.has(method) ? captured.stderr : captured.stdout;
}

function fallbackStatus(fallback: CaseFallback): CaseStatus {
  return fallback.compileError || !fallback.timedOut ? 'error' : 'timeout';
}

function fallbackMessage(fallback: CaseFallback): string {
  if (fallback.compileError) return fallback.compileError;
  if (!fallback.timedOut) return 'The execution worker stopped before reporting this case.';
  return fallback.started
    ? `Execution timed out after ${fallback.timeoutMs} ms.`
    : 'Timed out waiting for the execution runtime to start.';
}

/** Builds one case result, keeping partial output when a run is cut short. */
function caseResultFor(
  testCase: TestCase,
  outcome: CaseOutcome | undefined,
  captured: CapturedOutput | undefined,
  fallback: CaseFallback,
): CaseResult {
  if (outcome) return caseResultFromOutcome(testCase, outcome);
  const result = errorCaseResult(testCase, fallbackMessage(fallback), fallbackStatus(fallback));
  if (!captured) return result;
  result.stdout = captured.stdout.join('\n');
  if (captured.stderr.length) {
    result.stderr = [result.stderr, captured.stderr.join('\n')].filter(Boolean).join('\n');
  }
  return result;
}

/**
 * Sends one run request to a worker and resolves when the worker reports
 * `done`, times out (terminating the worker) or crashes. Never rejects.
 */
function exchangeWithWorker(
  worker: Worker,
  request: MainToWorker,
  testCases: TestCase[],
  options: WorkerExchangeOptions,
): Promise<WorkerExchangeResult> {
  const { timeoutMs, startupTimeoutMs = timeoutMs, onLog } = options;

  return new Promise<WorkerExchangeResult>((resolve) => {
    const outcomes = new Map<string, CaseOutcome>();
    const partial = new Map<string, CapturedOutput>();
    let compileError: string | undefined;
    let timedOut = false;
    let crashed = false;
    let started = false;
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    function partialFor(caseId: string): CapturedOutput {
      let entry = partial.get(caseId);
      if (!entry) {
        entry = { stdout: [], stderr: [] };
        partial.set(caseId, entry);
      }
      return entry;
    }

    function arm(ms: number): void {
      if (timer !== undefined) clearTimeout(timer);
      timer = setTimeout(() => settle(true), ms);
    }

    function settle(didTimeout: boolean): void {
      if (settled) return;
      settled = true;
      timedOut = didTimeout;
      if (timer !== undefined) clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      worker.removeEventListener('messageerror', onMessageError);
      if (didTimeout) worker.terminate();

      const cases = testCases.map((testCase) =>
        caseResultFor(testCase, outcomes.get(testCase.id), partial.get(testCase.id), {
          compileError,
          timedOut: didTimeout,
          started,
          timeoutMs,
        }),
      );

      resolve({ cases, compileError, timedOut, crashed });
    }

    function captureLog(message: Extract<WorkerToMain, { type: 'log' }>): void {
      if (message.caseId) {
        logBucket(partialFor(message.caseId), message.method).push(message.text);
      }
      onLog?.(message.text);
    }

    /** One handler per worker message type; each narrows the shared union itself. */
    const handlers: Record<WorkerToMain['type'], (message: WorkerToMain) => void> = {
      executing: () => {
        started = true;
        arm(timeoutMs);
      },
      caseStart: (message) => {
        if (message.type !== 'caseStart') return;
        started = true;
        arm(timeoutMs);
        partialFor(message.caseId);
      },
      log: (message) => {
        if (message.type === 'log') captureLog(message);
      },
      case: (message) => {
        if (message.type !== 'case') return;
        outcomes.set(message.outcome.caseId, message.outcome);
      },
      compileError: (message) => {
        if (message.type !== 'compileError') return;
        compileError = message.message;
      },
      done: () => settle(false),
    };

    function onMessage(event: MessageEvent<WorkerToMain>): void {
      handlers[event.data.type](event.data);
    }

    function onError(event: ErrorEvent): void {
      crashed = true;
      compileError = compileError ?? (event.message || 'The execution worker crashed.');
      settle(false);
    }

    function onMessageError(): void {
      crashed = true;
      compileError = compileError ?? 'The execution worker sent an unreadable message.';
      settle(false);
    }

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.addEventListener('messageerror', onMessageError);
    arm(startupTimeoutMs);
    worker.postMessage(request);
  });
}

let runCounter = 0;

function nextRunId(): number {
  return ++runCounter;
}

function buildRequest(
  req: EngineRunRequest,
  language: MainToWorker['language'],
  code: string,
  cases: TestCase[],
): MainToWorker {
  const spec = driverSpecFor(req.problem);
  return {
    type: 'run',
    runId: nextRunId(),
    language,
    code,
    functionName: req.problem.functionName,
    cases: cases.map((testCase) => ({
      caseId: testCase.id,
      args: parseCaseArgs(req.problem, testCase),
    })),
    params: spec.params,
    returns: spec.returns,
  };
}

function compileErrorResult(req: EngineRunRequest, message: string, started: number): RunResult {
  return {
    status: 'error',
    cases: req.cases.map((testCase) => errorCaseResult(testCase, message)),
    compileError: message,
    durationMs: performance.now() - started,
  };
}

function toRunResult(exchange: WorkerExchangeResult, started: number): RunResult {
  const status: CaseStatus = exchange.compileError
    ? 'error'
    : exchange.timedOut
      ? 'timeout'
      : overallStatus(exchange.cases);
  return {
    status,
    cases: exchange.cases,
    compileError: exchange.compileError,
    durationMs: performance.now() - started,
  };
}

/** Merges chunk results back into the request's case order. */
function mergeExchanges(
  exchanges: WorkerExchangeResult[],
  cases: TestCase[],
): WorkerExchangeResult {
  const byId = new Map<string, CaseResult>();
  for (const exchange of exchanges) {
    for (const result of exchange.cases) byId.set(result.caseId, result);
  }
  return {
    cases: cases.map(
      (testCase) =>
        byId.get(testCase.id) ??
        errorCaseResult(testCase, 'The execution worker stopped before reporting this case.'),
    ),
    compileError: exchanges.find((exchange) => exchange.compileError)?.compileError,
    timedOut: exchanges.some((exchange) => exchange.timedOut),
    crashed: exchanges.some((exchange) => exchange.crashed),
  };
}

/**
 * Runs the request's cases across the pool. Small runs take the single-worker
 * path, so a normal submission never pays for a second compile.
 */
async function runChunked(
  req: EngineRunRequest,
  language: MainToWorker['language'],
  code: string,
  pool: WorkerPool,
  options: WorkerExchangeOptions,
): Promise<WorkerExchangeResult> {
  const chunks = chunkCases(req.cases, parallelWorkers(language, req.cases.length));
  if (chunks.length === 1) {
    const worker = await pool.acquire();
    const exchange = await exchangeWithWorker(
      worker,
      buildRequest(req, language, code, chunks[0]),
      chunks[0],
      options,
    );
    pool.release(worker, exchange.timedOut || exchange.crashed);
    return exchange;
  }
  const exchanges = await Promise.all(
    chunks.map(async (chunk) => {
      const worker = await pool.acquire();
      const exchange = await exchangeWithWorker(
        worker,
        buildRequest(req, language, code, chunk),
        chunk,
        options,
      );
      pool.release(worker, exchange.timedOut || exchange.crashed);
      return exchange;
    }),
  );
  return mergeExchanges(exchanges, req.cases);
}

/* ------------------------------- Shared runners ------------------------------- */

interface PooledRunnerOptions {
  language: MainToWorker['language'];
  supports: (language: LanguageId) => boolean;
  create: () => Worker;
  maxParallel: number;
  timeoutMs: number;
  startupTimeoutMs?: number;
}

/** A runner that keeps a pool of workers alive between runs. */
function createPooledRunner(options: PooledRunnerOptions): LanguageRunner {
  const pool = new WorkerPool(options.create, options.maxParallel);
  return {
    supports: options.supports,
    async run(req, helpers) {
      const started = performance.now();
      const exchange = await runChunked(req, options.language, req.code, pool, {
        timeoutMs: options.timeoutMs,
        startupTimeoutMs: options.startupTimeoutMs,
        onLog: helpers.onLog,
      });
      return toRunResult(exchange, started);
    },
  };
}

/* --------------------------------- JavaScript/TypeScript --------------------------------- */

function createJsWorker(): Worker {
  return new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
}

async function transpileTypeScript(source: string): Promise<{ code: string } | { error: string }> {
  const ts = await import('typescript');
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.ESNext,
    },
    fileName: 'solution.ts',
    reportDiagnostics: true,
  });
  const errors = (result.diagnostics ?? []).filter(
    (diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error,
  );
  if (errors.length) {
    const message = errors
      .map((diagnostic) => {
        const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
        if (diagnostic.file && diagnostic.start !== undefined) {
          const position = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
          return `TS${diagnostic.code} (${position.line + 1}:${position.character + 1}): ${text}`;
        }
        return `TS${diagnostic.code}: ${text}`;
      })
      .join('\n');
    return { error: message };
  }
  return { code: result.outputText };
}

const javascriptRunner: LanguageRunner = {
  supports: (language) => language === 'javascript' || language === 'typescript',

  async run(req, helpers) {
    const started = performance.now();
    let code = req.code;
    if (req.language === 'typescript') {
      const transpiled = await transpileTypeScript(req.code);
      if ('error' in transpiled) return compileErrorResult(req, transpiled.error, started);
      code = transpiled.code;
    }

    // JS workers are cheap to create, so every run gets a fresh pool.
    const pool = new WorkerPool(createJsWorker, 4);
    try {
      const exchange = await runChunked(
        req,
        req.language === 'typescript' ? 'typescript' : 'javascript',
        code,
        pool,
        { timeoutMs: DEFAULT_TIMEOUT_MS, onLog: helpers.onLog },
      );
      return toRunResult(exchange, started);
    } finally {
      pool.terminate();
    }
  },
};

/* --------------------------------------- Python --------------------------------------- */

function createPythonWorker(): Worker {
  return new Worker(new URL('./py-worker.ts', import.meta.url), { type: 'module' });
}

const pythonRunner = createPooledRunner({
  language: 'python',
  supports: (language) => language === 'python' || language === 'python3',
  create: createPythonWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: PYTHON_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- Ruby ---------------------------------------- */

function createRubyWorker(): Worker {
  return new Worker(new URL('./ruby-worker.ts', import.meta.url), { type: 'module' });
}

const rubyRunner = createPooledRunner({
  language: 'ruby',
  supports: (language) => language === 'ruby',
  create: createRubyWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: RUBY_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- PHP ----------------------------------------- */

function createPhpWorker(): Worker {
  return new Worker(new URL('./php-worker.ts', import.meta.url), { type: 'module' });
}

/**
 * PHP keeps function and class declarations between runs in one interpreter,
 * so every run gets a fresh worker; the wasm binary stays in the HTTP cache.
 */
const phpRunner: LanguageRunner = {
  supports: (language) => language === 'php',

  async run(req, helpers) {
    const started = performance.now();
    const pool = new WorkerPool(createPhpWorker, 4);
    try {
      const exchange = await runChunked(req, 'php', req.code, pool, {
        timeoutMs: DEFAULT_TIMEOUT_MS,
        startupTimeoutMs: PHP_STARTUP_TIMEOUT_MS,
        onLog: helpers.onLog,
      });
      return toRunResult(exchange, started);
    } finally {
      pool.terminate();
    }
  },
};

/* ---------------------------------------- Dart ---------------------------------------- */

function createDartWorker(): Worker {
  return new Worker(new URL('./dart-worker.ts', import.meta.url), { type: 'module' });
}

/**
 * A fresh worker per run: the DDC runtime keeps one library table per realm,
 * so re-registering the compiled main library in a reused worker would clash.
 */
const dartRunner: LanguageRunner = {
  supports: (language) => language === 'dart',

  async run(req, helpers) {
    const started = performance.now();
    const pool = new WorkerPool(createDartWorker, 2);
    try {
      const exchange = await runChunked(req, 'dart', req.code, pool, {
        timeoutMs: DEFAULT_TIMEOUT_MS,
        startupTimeoutMs: DART_STARTUP_TIMEOUT_MS,
        onLog: helpers.onLog,
      });
      return toRunResult(exchange, started);
    } finally {
      pool.terminate();
    }
  },
};

/* ---------------------------------------- Swift ---------------------------------------- */

function createSwiftWorker(): Worker {
  return new Worker(new URL('./swift-worker.ts', import.meta.url), { type: 'module' });
}

const swiftRunner = createPooledRunner({
  language: 'swift',
  supports: (language) => language === 'swift',
  create: createSwiftWorker,
  maxParallel: 2,
  timeoutMs: SWIFT_RUN_TIMEOUT_MS,
  startupTimeoutMs: SWIFT_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- Scala ---------------------------------------- */

function createScalaWorker(): Worker {
  return new Worker(new URL('./scala-worker.ts', import.meta.url), { type: 'module' });
}

const scalaRunner = createPooledRunner({
  language: 'scala',
  supports: (language) => language === 'scala',
  create: createScalaWorker,
  maxParallel: 2,
  timeoutMs: SCALA_TIMEOUT_MS,
  startupTimeoutMs: SCALA_STARTUP_TIMEOUT_MS,
});

/* ------------------------------------------ C ------------------------------------------ */

function createCWorker(): Worker {
  return new Worker(new URL('./c-worker.ts', import.meta.url), { type: 'module' });
}

const cRunner = createPooledRunner({
  language: 'c',
  supports: (language) => language === 'c',
  create: createCWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: C_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- C++ ---------------------------------------- */

function createCppWorker(): Worker {
  return new Worker(new URL('./cpp-worker.ts', import.meta.url), { type: 'module' });
}

const cppRunner = createPooledRunner({
  language: 'cpp',
  supports: (language) => language === 'cpp',
  create: createCppWorker,
  maxParallel: 2,
  timeoutMs: CPP_RUN_TIMEOUT_MS,
  startupTimeoutMs: CPP_STARTUP_TIMEOUT_MS,
});

/* --------------------------------------- Kotlin --------------------------------------- */

function createKotlinWorker(): Worker {
  return new Worker(new URL('./kotlin-worker.ts', import.meta.url), { type: 'module' });
}

const kotlinRunner = createPooledRunner({
  language: 'kotlin',
  supports: (language) => language === 'kotlin',
  create: createKotlinWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: KOTLIN_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- Rust ---------------------------------------- */

function createRustWorker(): Worker {
  return new Worker(new URL('./rust-worker.ts', import.meta.url), { type: 'module' });
}

const rustRunner = createPooledRunner({
  language: 'rust',
  supports: (language) => language === 'rust',
  create: createRustWorker,
  maxParallel: 2,
  timeoutMs: RUST_TIMEOUT_MS,
  startupTimeoutMs: RUST_STARTUP_TIMEOUT_MS,
});

/* ----------------------------------------- Go ----------------------------------------- */

function createGoWorker(): Worker {
  return new Worker(new URL('./go-worker.ts', import.meta.url), { type: 'module' });
}

const goRunner = createPooledRunner({
  language: 'go',
  supports: (language) => language === 'go',
  create: createGoWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: GO_STARTUP_TIMEOUT_MS,
});

/* --------------------------------------- Elixir --------------------------------------- */

function createElixirWorker(): Worker {
  return new Worker(new URL('./elixir-worker.ts', import.meta.url), { type: 'module' });
}

const elixirRunner = createPooledRunner({
  language: 'elixir',
  supports: (language) => language === 'elixir',
  create: createElixirWorker,
  maxParallel: 2,
  timeoutMs: ELIXIR_TIMEOUT_MS,
  startupTimeoutMs: ELIXIR_STARTUP_TIMEOUT_MS,
});

/* ---------------------------------------- Java ---------------------------------------- */

function createJavaWorker(): Worker {
  return new Worker(new URL('./java-worker.ts', import.meta.url), { type: 'module' });
}

const javaRunner = createPooledRunner({
  language: 'java',
  supports: (language) => language === 'java',
  create: createJavaWorker,
  maxParallel: 2,
  timeoutMs: JAVA_EXECUTION_TIMEOUT_MS,
  startupTimeoutMs: JAVA_STARTUP_TIMEOUT_MS,
});

/* --------------------------------------- C# --------------------------------------- */

function createCSharpWorker(): Worker {
  return new Worker(new URL('./csharp-worker.ts', import.meta.url), { type: 'module' });
}

const csharpRunner = createPooledRunner({
  language: 'csharp',
  supports: (language) => language === 'csharp',
  create: createCSharpWorker,
  maxParallel: 2,
  timeoutMs: DEFAULT_TIMEOUT_MS,
  startupTimeoutMs: CSHARP_STARTUP_TIMEOUT_MS,
});

/* --------------------------------------- Erlang --------------------------------------- */

function createErlangWorker(): Worker {
  return new Worker(new URL('./erlang-worker.ts', import.meta.url), { type: 'module' });
}

const erlangRunner = createPooledRunner({
  language: 'erlang',
  supports: (language) => language === 'erlang',
  create: createErlangWorker,
  maxParallel: 2,
  timeoutMs: ERLANG_TIMEOUT_MS,
  startupTimeoutMs: ERLANG_STARTUP_TIMEOUT_MS,
});

/* --------------------------------------- Racket --------------------------------------- */

function createRacketWorker(): Worker {
  return new Worker(new URL('./racket-worker.ts', import.meta.url), { type: 'module' });
}

const racketRunner = createPooledRunner({
  language: 'racket',
  supports: (language) => language === 'racket',
  create: createRacketWorker,
  maxParallel: 2,
  timeoutMs: RACKET_RUN_TIMEOUT_MS,
  startupTimeoutMs: RACKET_STARTUP_TIMEOUT_MS,
});

export const FAST_RUNNERS: LanguageRunner[] = [
  javascriptRunner,
  pythonRunner,
  rubyRunner,
  phpRunner,
  dartRunner,
  swiftRunner,
  scalaRunner,
  cRunner,
  cppRunner,
  kotlinRunner,
  rustRunner,
  goRunner,
  elixirRunner,
  javaRunner,
  csharpRunner,
  erlangRunner,
  racketRunner,
];
