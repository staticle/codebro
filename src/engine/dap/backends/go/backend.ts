/**
 * Go debug backend hosted in a debug worker.
 *
 * It drives the Yaegi WebAssembly runtime's debugger bridge (`yaegiDebug`):
 * the dock's program document is compiled once, source-line breakpoints are
 * resolved by Yaegi, and stops are served synchronously from the DAP mailbox
 * while the runtime is blocked. The program runs to termination on its own,
 * exactly like the fast Go runner, unless a breakpoint or step stops it.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
import type {
  DapBreakpoint,
  DapEvaluateBody,
  DapScope,
  DapStackFrame,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments } from '../../worker/backend';
import type { YaegiDebugger, YaegiInterpreter } from './yaegi';

export const languages: LanguageId[] = ['go'];

/** A `func main` declaration, which makes the document runnable as-is. */
const HAS_MAIN = /\bfunc\s+main\s*\(/;

/**
 * The program a session runs: the document the fast Go runner compiles when
 * the source already embeds the harness, otherwise a harness around the
 * solution with one test case. A document without `func main` gets one that
 * calls the harness entry point, because the debugger executes the program
 * instead of evaluating an entry expression afterwards. The heavy
 * harness/runtime modules load here rather than with the backend module, so
 * the shell can answer `initialize` while they arrive.
 */
async function debugSource(args: LaunchArguments): Promise<string> {
  let source: string;
  // The dock debugs the editor document, which already embeds the driver and
  // the first test case; launch arguments only carry a problem summary.
  if (/\bfunc\s+__codebroMain\s*\(/.test(args.code)) {
    source = args.code;
  } else {
    const problem = args.problem;
    const testCase = problem?.testCases?.[0];
    if (problem && testCase) {
      const [{ entryName, parseCaseArgs }, { programDocument }, { buildGoHarness }] =
        await Promise.all([
          import('../../../driver'),
          import('../../../driver-source'),
          import('../../../fast/go-harness'),
        ]);
      const harness = buildGoHarness({
        code: args.code,
        functionName: entryName('go', problem.functionName),
        cases: [{ caseId: testCase.id, args: parseCaseArgs(problem, testCase) }],
      });
      source = programDocument('go', harness, args.code);
    } else {
      // No problem workspace: the source is expected to be a complete program.
      source = args.code;
    }
  }
  if (HAS_MAIN.test(source)) return source;
  if (/\bfunc\s+__codebroMain\s*\(/.test(source)) {
    return `${source}\nfunc main() { __codebroMain() }\n`;
  }
  return `${source}\nfunc main() {}\n`;
}

/** Maps a Yaegi stop reason to the DAP `stopped` reason. */
function dapReason(reason: string): string {
  switch (reason) {
    case 'breakpoint':
      return 'breakpoint';
    case 'stepInto':
    case 'stepOver':
    case 'stepOut':
      return 'step';
    case 'entry':
      return 'entry';
    default:
      return 'pause';
  }
}

class GoDebugBackend implements DebugBackend {
  readonly languages = languages;
  readonly capabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: false,
  };

  private host: BackendHost | null = null;
  private interpreter: YaegiInterpreter | null = null;
  private debugger: YaegiDebugger | null = null;
  /** Console redirection, loaded with the runtime in `launch`. */
  private capture: ((onText: (text: string) => void) => () => void) | null = null;
  /** Workspace path reported as the source of every frame. */
  private file = '';
  /** True between a stop hook and the resume command it returns. */
  private paused = false;
  private threadId = 1;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    const { captureOutput, loadYaegi } = await import('./yaegi');
    const runtime = await loadYaegi();
    this.interpreter = runtime.interpreter;
    this.debugger = runtime.debugger;
    this.capture = captureOutput;
    this.debugger.onStop = (reason, threadId) => {
      this.paused = true;
      this.threadId = threadId || 1;
      try {
        return this.host?.stopped(dapReason(reason), { threadId: this.threadId }) ?? 'continue';
      } finally {
        this.paused = false;
      }
    };
    const source = await debugSource(args);
    // Compiling only defines the program; running it is what executes user
    // code, after configurationDone.
    const compiled = this.debugger.compile(source);
    if (!compiled.success) {
      throw new Error(compiled.error || 'The Go program did not compile.');
    }
  }

  async start(): Promise<void> {
    const debuggerApi = this.debugger;
    if (!debuggerApi) throw new Error('The Go program was not launched.');
    const restore = this.capture?.((text) => this.host?.output(text));
    try {
      const result = debuggerApi.run();
      if (!result.success) {
        throw new Error(result.error || 'The Go program failed.');
      }
    } finally {
      restore?.();
    }
  }

  async disconnect(): Promise<void> {
    const debuggerApi = this.debugger;
    const interpreter = this.interpreter;
    this.debugger = null;
    this.interpreter = null;
    this.capture = null;
    this.host = null;
    this.paused = false;
    try {
      debuggerApi?.terminate();
    } catch {
      // The runtime is already gone.
    }
    try {
      interpreter?.reset();
    } catch {
      // The runtime is already gone; nothing to reset.
    }
  }

  /* ------------------------------- breakpoints ---------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const debuggerApi = this.debugger;
    if (!debuggerApi) {
      return breakpoints.map((breakpoint) => ({
        verified: false,
        line: breakpoint.line,
        source: { path: file },
        message: 'The Go runtime is not loaded.',
      }));
    }
    const resolved = debuggerApi.setBreakpoints(breakpoints.map((breakpoint) => breakpoint.line));
    if (!resolved.success) {
      return breakpoints.map((breakpoint) => ({
        verified: false,
        line: breakpoint.line,
        source: { path: file },
        message: resolved.error ?? 'The breakpoint could not be set.',
      }));
    }
    const answered = resolved.breakpoints ?? [];
    return breakpoints.map((breakpoint, index) => {
      const result = answered[index];
      const verified = Boolean(result?.valid);
      return {
        verified,
        line: verified && result ? result.actualLine : breakpoint.line,
        source: { path: file },
        ...(verified ? {} : { message: `No executable Go statement on line ${breakpoint.line}.` }),
      };
    });
  }

  /* --------------------------- stopped-mode inspection -------------------- */

  threads(): DapThread[] {
    return [{ id: this.threadId, name: 'main' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    if (!this.paused || !this.debugger) return { stackFrames: [], totalFrames: 0 };
    const stopped = this.debugger.stack();
    const stackFrames: DapStackFrame[] = (stopped.frames ?? []).map((frame) => ({
      id: frame.id,
      name: frame.name,
      line: frame.line,
      column: frame.column,
      source: { path: this.file },
    }));
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(frameId: number): DapScope[] {
    if (!this.debugger) throw new Error('No Go program is loaded.');
    const scopes = this.debugger.scopes(frameId);
    if (!scopes.success) throw new Error(scopes.error ?? 'The frame scopes could not be read.');
    return (scopes.scopes ?? []).map((scope) => ({
      name: scope.name,
      presentationHint: scope.presentationHint,
      expensive: false,
      variablesReference: scope.variablesReference,
    }));
  }

  variables(variablesReference: number): DapVariable[] {
    if (!this.debugger) throw new Error('No Go program is loaded.');
    const result = this.debugger.variables(variablesReference);
    if (!result.success) throw new Error(result.error ?? 'The variables could not be read.');
    return (result.variables ?? []).map((variable) => ({
      name: variable.name,
      value: variable.value,
      type: variable.type,
      variablesReference: variable.variablesReference,
    }));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    // A stopped frame is served by the debugger bridge; without one, the
    // interpreter's global scope is all there is.
    if (this.paused && this.debugger) {
      const evaluated = this.debugger.evaluate(expression, frameId);
      if (!evaluated.success) {
        throw new Error(evaluated.error || 'The expression did not evaluate.');
      }
      return { result: evaluated.result ?? '', variablesReference: 0 };
    }
    if (!this.interpreter) throw new Error('No Go program is loaded.');
    let printed = '';
    const evaluated = this.evalWith(`println(${expression})`, (text) => {
      printed += text;
    });
    if (!evaluated.success) {
      throw new Error(evaluated.error || 'The expression did not evaluate.');
    }
    return { result: printed.replace(/\n$/, ''), variablesReference: 0 };
  }

  /* -------------------------------- runtime ------------------------------- */

  /** Evaluates Go source, routing everything it writes to `onText`. */
  private evalWith(source: string, onText: (text: string) => void): ReturnType<YaegiInterpreter['eval']> {
    const interpreter = this.interpreter;
    const capture = this.capture;
    if (!interpreter || !capture) throw new Error('The Go runtime is not loaded.');
    const restore = capture(onText);
    try {
      return interpreter.eval(source);
    } finally {
      restore();
    }
  }
}

export function create(): DebugBackend {
  return new GoDebugBackend();
}
