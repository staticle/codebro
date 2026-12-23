/**
 * Loads the Yaegi Go runtime the fast engine ships.
 *
 * `self.yaegi` is the eval-only API the fast Go runner depends on.
 * `self.yaegiDebug` is the debugger bridge added to the same runtime: it
 * compiles a program, drives Yaegi's `interp.Debugger` and answers frame
 * inspection while the debuggee is stopped. See README.md.
 */
import { runtimeLoadError, wasmAsset } from '../../../fast/assets';
import { formatConsoleArg } from '../../../fast/harness';

const YAEGI_WASM_EXEC = wasmAsset('go', 'src/wasm_exec.js');
const YAEGI_WASM = wasmAsset('go', 'src/yaegi-browser.wasm');

/** One `eval` result: the interpreter's JSON answer. */
interface YaegiResult {
  success: boolean;
  error?: string | null;
  output?: string;
}

/** The slice of the interpreter's JS API the fast runner uses. */
export interface YaegiInterpreter {
  eval(code: string): YaegiResult;
  reset(): unknown;
}

/** One DAP-relevant frame from the stopped program. */
interface YaegiFrame {
  id: number;
  name: string;
  file: string;
  line: number;
  column: number;
}

/** One variable scope of a frame. */
interface YaegiScope {
  name: string;
  presentationHint?: string;
  variablesReference: number;
}

/** One variable of a scope or of an expanded value. */
interface YaegiVariable {
  name: string;
  value: string;
  type?: string;
  variablesReference: number;
}

/** One requested breakpoint, as the debugger resolved it. */
interface YaegiBreakpoint {
  line: number;
  valid: boolean;
  actualLine: number;
}

/**
 * The debugger bridge. Every call is synchronous and may only inspect the
 * frame while the runtime is stopped; `onStop` is the synchronous hook the
 * runtime calls on a stop and returns a resume command from.
 */
export interface YaegiDebugger {
  compile(source: string): YaegiResult;
  run(): YaegiResult;
  setBreakpoints(lines: number[]): { success: boolean; error?: string; breakpoints?: YaegiBreakpoint[] };
  stack(): { success: boolean; frames?: YaegiFrame[] };
  scopes(frameId: number): { success: boolean; error?: string; scopes?: YaegiScope[] };
  variables(reference: number): {
    success: boolean;
    error?: string;
    variables?: YaegiVariable[];
  };
  expand(reference: number): {
    success: boolean;
    error?: string;
    variables?: YaegiVariable[];
  };
  evaluate(
    expression: string,
    frameId?: number,
  ): { success: boolean; error?: string; result?: string };
  terminate(): YaegiResult;
  /** Installed by the backend; return value is the resume command. */
  onStop?: (reason: string, threadId: number) => string;
}

/** The two JS surfaces of one loaded Yaegi instance. */
interface YaegiRuntime {
  interpreter: YaegiInterpreter;
  debugger: YaegiDebugger;
}

interface GoRuntime {
  importObject: WebAssembly.Imports;
  run(instance: WebAssembly.Instance): Promise<void>;
}

interface GoConstructor {
  new (): GoRuntime;
}

function globalGo(): GoConstructor | undefined {
  return (globalThis as unknown as { Go?: GoConstructor }).Go;
}

function globalYaegi(): YaegiInterpreter | undefined {
  return (globalThis as unknown as { yaegi?: YaegiInterpreter }).yaegi;
}

function globalYaegiDebug(): YaegiDebugger | undefined {
  return (globalThis as unknown as { yaegiDebug?: YaegiDebugger }).yaegiDebug;
}

function nextAttempt(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 50));
}

/** The Go program starts asynchronously and installs both APIs when ready. */
async function waitForYaegi(): Promise<YaegiRuntime> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const interpreter = globalYaegi();
    const debuggerApi = globalYaegiDebug();
    if (interpreter && debuggerApi) return { interpreter, debugger: debuggerApi };
    await nextAttempt();
  }
  throw new Error('The Yaegi interpreter did not start.');
}

async function startInterpreter(): Promise<YaegiRuntime> {
  try {
    await import(/* @vite-ignore */ YAEGI_WASM_EXEC);
    const Go = globalGo();
    if (!Go) throw new Error('Yaegi wasm_exec.js did not register the Go runtime.');
    const go = new Go();
    const bytes = await (await fetch(YAEGI_WASM)).arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, go.importObject);
    void go.run(instance).catch(() => undefined);
    return await waitForYaegi();
  } catch (error) {
    throw new Error(runtimeLoadError('Go (Yaegi)', YAEGI_WASM, error));
  }
}

let interpreterPromise: Promise<YaegiRuntime> | null = null;

/** The worker's singleton interpreter, loaded on first use. */
export function loadYaegi(): Promise<YaegiRuntime> {
  if (!interpreterPromise) {
    const load = startInterpreter();
    interpreterPromise = load;
    load.catch(() => {
      if (interpreterPromise === load) interpreterPromise = null;
    });
  }
  return interpreterPromise;
}

/**
 * Redirects console output (where the wasm runtime writes the program's
 * stdout/stderr) into `onText`. Returns the restore function.
 */
export function captureOutput(onText: (text: string) => void): () => void {
  const original = {
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
  };
  const write = (...args: unknown[]): void => {
    onText(`${args.map(formatConsoleArg).join(' ')}\n`);
  };
  console.log = write;
  console.info = write;
  console.warn = write;
  console.error = write;
  return () => {
    console.log = original.log;
    console.info = original.info;
    console.warn = original.warn;
    console.error = original.error;
  };
}
