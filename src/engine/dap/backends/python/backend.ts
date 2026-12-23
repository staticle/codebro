/**
 * Python debug backend hosted in a Web Worker next to Pyodide.
 *
 * CPython runs in wasm, so the debugger is a purpose-built `sys.settrace`
 * adapter instead of debugpy (whose threads and subprocesses Pyodide cannot
 * run): the trace function owns breakpoints and stepping, and while it is
 * stopped the backend answers DAP inspection requests from the live frame.
 * The Python half lives in `debugger-source.ts`, the runtime loading in
 * `runtime.ts`.
 */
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
import { DEBUGGER_SOURCE } from './debugger-source';
import { loadPythonRuntime, type PyodideRuntime } from './runtime';

export const languages: LanguageId[] = ['python', 'python3'];

interface FrameInfo {
  id: number;
  name: string;
  line: number;
}

interface VariableInfo {
  name: string;
  value: string;
  type?: string;
  variablesReference?: number;
  evaluateName?: string;
}

interface EvaluateInfo {
  result?: string;
  type?: string;
  variablesReference?: number;
  error?: string;
}

interface PrepareInfo {
  ok: boolean;
  lines?: number;
  error?: string;
}

interface RunInfo {
  ok: boolean;
  error?: string;
  exit?: boolean;
  code?: number;
}

/** A Python function retrieved from the runtime, callable from JS. */
type PyCallable = ((...args: unknown[]) => unknown) & { destroy?: () => void };

class PythonDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsSetVariable: false,
  };

  private host: BackendHost | null = null;
  private runtime: PyodideRuntime | null = null;
  private file = '';
  private source = '';
  private lineCount = 0;
  private frames: FrameInfo[] = [];
  /** Set by `disconnect` so a stopped trace resumes instead of stopping again. */
  private disconnected = false;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.source = args.code;
    this.lineCount = args.code.split('\n').length;
    this.disconnected = false;

    const runtime = await loadPythonRuntime();
    this.runtime = runtime;
    runtime.setStdout({ batched: (line) => this.host?.output(line) });
    runtime.setStderr({ batched: (line) => this.host?.output(line, 'stderr') });
    runtime.runPython(DEBUGGER_SOURCE);
    runtime.globals.set('__codebro_host_stopped', (reason: unknown) => {
      if (this.disconnected || !this.host) return 'continue';
      return this.host.stopped(String(reason));
    });

    const prepared = this.callJson<PrepareInfo>(
      '__codebro_prepare',
      this.source,
      this.file,
      args.stopOnEntry === true,
    );
    if (!prepared.ok) {
      throw new Error(prepared.error ?? 'The Python program could not be compiled');
    }
    this.lineCount = prepared.lines ?? this.lineCount;
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const relevant = !file || file === this.file ? breakpoints : [];
    if (this.runtime) {
      this.callJson(
        '__codebro_set_breakpoints',
        JSON.stringify(
          relevant.map((breakpoint) => ({
            line: breakpoint.line,
            condition: breakpoint.condition ?? null,
          })),
        ),
      );
    }
    return breakpoints.map((breakpoint, index) => {
      const verified = breakpoint.line >= 1 && breakpoint.line <= this.lineCount;
      return {
        id: index + 1,
        verified,
        line: breakpoint.line,
        ...(verified ? {} : { message: `Line ${breakpoint.line} is outside the program` }),
      };
    });
  }

  async start(): Promise<void> {
    if (!this.runtime) throw new Error('The Python runtime is not loaded');
    const result = this.callJson<RunInfo>('__codebro_run');
    this.frames = [];
    this.flushPartialLines();
    if (!result.ok) {
      this.host?.output(result.error ?? 'The Python program failed', 'stderr');
      return;
    }
    if (result.exit && typeof result.code === 'number' && result.code !== 0) {
      this.host?.output(`Process exited with code ${result.code}`, 'stderr');
    }
  }

  /**
   * Emits the trailing output that never got a newline.
   *
   * Pyodide's batched stdout is line-oriented: it delivers text only when a
   * newline arrives, and the program's exit does not flush what is left. A
   * newline written after the run hands the pending line to the batched
   * callback, which the shell forwards as the final output event.
   */
  private flushPartialLines(): void {
    if (!this.runtime) return;
    try {
      this.runtime.runPython(
        'import sys\nsys.stdout.write("\\n"); sys.stdout.flush()\nsys.stderr.write("\\n"); sys.stderr.flush()',
      );
    } catch {
      // The runtime is already unusable; the run result carries its error.
    }
  }

  disconnect(): void {
    this.disconnected = true;
    this.frames = [];
    if (!this.runtime) return;
    // Best effort: a stopped program resumes because the stop callback sees
    // `disconnected`, and clearing its breakpoints keeps it from stopping again.
    try {
      this.callJson('__codebro_set_breakpoints', '[]');
    } catch {
      // The runtime is already gone or busy; the worker is terminated anyway.
    }
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'Python' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    const frames = this.runtime ? this.callJson<FrameInfo[]>('__codebro_frames') : [];
    this.frames = frames;
    const name = this.file.slice(this.file.lastIndexOf('/') + 1) || this.file;
    return {
      stackFrames: frames.map((frame) => ({
        id: frame.id,
        name: frame.name,
        source: { name, path: this.file },
        line: frame.line,
        column: 1,
      })),
      totalFrames: frames.length,
    };
  }

  scopes(frameId: number): DapScope[] {
    const scope = this.callJson<{ name: string; variablesReference: number }>(
      '__codebro_scope',
      frameId,
    );
    if (!scope.variablesReference) return [];
    return [
      {
        name: scope.name,
        presentationHint: 'locals',
        variablesReference: scope.variablesReference,
        expensive: false,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    if (!this.runtime || variablesReference <= 0) return [];
    const entries = this.callJson<VariableInfo[]>('__codebro_variables', variablesReference);
    return entries.map((entry) => ({
      name: entry.name,
      value: entry.value,
      type: entry.type,
      variablesReference: entry.variablesReference ?? 0,
      ...(entry.evaluateName ? { evaluateName: entry.evaluateName } : {}),
    }));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    if (!this.runtime) throw new Error('The Python runtime is not loaded');
    const result = this.callJson<EvaluateInfo>(
      '__codebro_evaluate',
      expression,
      frameId ?? this.frames[0]?.id ?? 0,
    );
    if (result.error) throw new Error(result.error);
    return {
      result: result.result ?? '',
      type: result.type,
      variablesReference: result.variablesReference ?? 0,
    };
  }

  /* -------------------------------- helpers ------------------------------- */

  /** Calls one helper defined by the debugger module and releases its proxy. */
  private call(name: string, ...args: unknown[]): unknown {
    const runtime = this.runtime;
    if (!runtime) throw new Error('The Python runtime is not loaded');
    const fn = runtime.globals.get(name) as PyCallable | undefined;
    if (typeof fn !== 'function') throw new Error(`The Python debugger is missing ${name}`);
    try {
      return fn(...args);
    } finally {
      fn.destroy?.();
    }
  }

  private callJson<T>(name: string, ...args: unknown[]): T {
    return JSON.parse(String(this.call(name, ...args))) as T;
  }
}

export function create(): DebugBackend {
  return new PythonDebugBackend();
}
