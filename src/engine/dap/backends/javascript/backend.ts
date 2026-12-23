/**
 * JavaScript debug backend hosted in a Web Worker.
 *
 * JavaScript needs no wasm runtime: the worker's own engine runs the program,
 * so the debugger is an instrumenting one (see `instrument.ts`). `launch`
 * transpiles the source through the seam in `transpile.ts`, inserts a probe at
 * every statement, and compiles the result; `start` runs it while probes block
 * through `host.stopped` and `runtime.ts` answers stack, locals and evaluate
 * requests from the live scope.
 *
 * TypeScript reuses this backend through `createWithTranspiler`: only the
 * transpiler and the language id differ.
 */
import { formatConsoleArg, formatError } from '../../../fast/harness';
import type { Breakpoint, LanguageId } from '../../../../types';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments } from '../../worker/backend';
import { instrumentJavaScript } from './instrument';
import { ProbeRuntime, SOURCE_URL, type RuntimeSite } from './runtime';
import { identityTranspiler, type Transpiler } from './transpile';

const languages: LanguageId[] = ['javascript'];

const CONSOLE_METHODS = ['log', 'info', 'warn', 'error', 'debug'] as const;
type ConsoleMethod = (typeof CONSOLE_METHODS)[number];

/**
 * Routes the program's console output through the DAP `output` events. The
 * original methods are restored when the program finishes.
 */
function captureConsole(host: BackendHost): () => void {
  const target = console as unknown as Record<ConsoleMethod, (...args: unknown[]) => void>;
  const saved = new Map<ConsoleMethod, (...args: unknown[]) => void>();
  for (const method of CONSOLE_METHODS) saved.set(method, target[method]);
  const write = (category: 'stdout' | 'stderr', args: unknown[]): void => {
    try {
      host.output(args.map(formatConsoleArg).join(' '), category);
    } catch {
      // A closed session drops late output instead of failing the program.
    }
  };
  target.log = (...args) => write('stdout', args);
  target.info = target.log;
  target.debug = target.log;
  target.warn = (...args) => write('stderr', args);
  target.error = target.warn;
  return () => {
    for (const method of CONSOLE_METHODS) {
      const original = saved.get(method);
      if (original) target[method] = original;
    }
  };
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1) || path;
}

class JavaScriptDebugBackend implements DebugBackend {
  readonly languages: LanguageId[];
  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
  };

  private readonly transpiler: Transpiler;
  private readonly warm: ((code?: string) => Promise<void> | void) | undefined;
  private host: BackendHost | null = null;
  private runtime: ProbeRuntime | null = null;
  private run: (() => unknown) | null = null;
  private file = '/work/solution.js';

  constructor(
    languages: LanguageId[],
    transpiler: Transpiler,
    warm?: (code?: string) => Promise<void> | void,
  ) {
    this.languages = languages;
    this.transpiler = transpiler;
    this.warm = warm;
  }

  /* ------------------------------- lifecycle ------------------------------ */

  prewarm(code?: string): Promise<void> | void {
    return this.warm?.(code);
  }

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file || this.file;
    const mapper = await this.transpiler(args.code, this.file);
    const program = instrumentJavaScript(mapper.code, this.file);
    const sites: RuntimeSite[] = program.probes.map((probe) => ({
      id: probe.id,
      line: probe.line,
      original: mapper.originalLine(probe.line),
    }));
    this.runtime = new ProbeRuntime({
      host,
      sites,
      mapper,
      file: this.file,
      lineCount: program.lineCount,
    });
    // Compiling here (it does not run anything) turns a syntax error into a
    // failed launch instead of a mystery when the program starts.
    const body = `${program.code}\n//# sourceURL=${SOURCE_URL}`;
    const compiled = new Function('__codebro', body);
    this.run = () => compiled(this.runtime?.facade());
  }

  async start(): Promise<void> {
    const run = this.run;
    const runtime = this.runtime;
    const host = this.host;
    if (!run || !runtime || !host) throw new Error('The JavaScript debugger was not launched');
    const restore = captureConsole(host);
    runtime.begin(false);
    try {
      run();
    } catch (error) {
      host.output(formatError(error), 'stderr');
    } finally {
      restore();
      runtime.finish();
    }
  }

  disconnect(): void {
    this.runtime?.finish();
  }

  /* ------------------------------ breakpoints ----------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const runtime = this.runtime;
    const relevant = !file || file === this.file ? breakpoints : [];
    const armed: (Breakpoint & { stopLine: number })[] = [];
    const resolved = new Map<Breakpoint, number>();
    for (const breakpoint of relevant) {
      const stopLine = runtime?.resolveLine(breakpoint.line);
      if (stopLine === undefined || stopLine === null) continue;
      resolved.set(breakpoint, stopLine);
      armed.push({ ...breakpoint, stopLine });
    }
    runtime?.setBreakpoints(armed);
    return breakpoints.map((breakpoint) => {
      if (file && file !== this.file) {
        return {
          verified: false,
          line: breakpoint.line,
          message: `This session only debugs ${baseName(this.file)}.`,
        };
      }
      if (!resolved.has(breakpoint)) {
        return {
          verified: false,
          line: breakpoint.line,
          message: 'No executable statement at or after this line.',
        };
      }
      return { verified: true, line: breakpoint.line, source: { path: this.file } };
    });
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return this.runtime?.threads() ?? [{ id: 1, name: 'JavaScript' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    return this.runtime?.stackTrace() ?? { stackFrames: [], totalFrames: 0 };
  }

  scopes(frameId: number): DapScope[] {
    return this.runtime?.scopes(frameId) ?? [];
  }

  variables(variablesReference: number): DapVariable[] {
    return this.runtime?.variables(variablesReference) ?? [];
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    if (!this.runtime) throw new Error('The JavaScript debugger was not launched');
    return this.runtime.evaluate(expression, frameId);
  }
}

export function create(): DebugBackend {
  return new JavaScriptDebugBackend(languages, identityTranspiler);
}

/**
 * Builds a backend for a language that compiles down to JavaScript: the
 * transpiler owns the language's syntax and source map, the core stays shared.
 */
export function createWithTranspiler(
  languages: LanguageId[],
  transpiler: Transpiler,
  warm?: (code?: string) => Promise<void> | void,
): DebugBackend {
  return new JavaScriptDebugBackend(languages, transpiler, warm);
}
