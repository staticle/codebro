/**
 * BEAM debug backend: AtomVM (WebAssembly) in a debug worker.
 *
 * AtomVM has no dynamic debugger like OTP's `int`, so this backend drives the
 * instrumented AtomVM build (`runtime/wasm-debug`): its line opcodes call a
 * JavaScript hook, and while the hook is blocked serving a DAP stop the
 * runtime exposes the live process state (CP-walked frames, x/y registers)
 * through exported C functions. Values cross as hex-encoded Erlang external
 * terms, which `external-term.ts` renders.
 *
 * Both the Elixir and the Erlang backend use this class; they differ only in
 * how the program is compiled and invoked inside the bundle.
 */
import type { Breakpoint, LanguageId, Problem } from '../../../../types';
import { entryName, parseCaseArgs } from '../../../driver';
import { normalizeErlangSource } from '../../../fast/erlang-harness';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackFrame,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from '../../worker/backend';
import { rejectOtherFile, verifySourceLine } from '../source-lines';
import { formatExternalTerm } from './external-term';
import { callBeam, loadBeamRuntime, setBeamOutputSink, type BeamRuntime } from './runtime';
import {
  elixirCallSource,
  elixirModulesInSource,
  elixirScriptSource,
  elixirSetupScript,
  erlangCallSource,
  erlangModuleInSource,
  parseErlangModuleReply,
  type BeamSetupRecord,
} from './scripts';

type BeamLanguage = 'elixir' | 'erlang';

/** One frame as serialized by the AtomVM inspection hook. */
interface HookFrame {
  id: number;
  offset: number;
  line: number;
  module: string;
  name: string;
  arity?: number;
  file?: string;
}

/** One register as serialized by the AtomVM inspection hook. */
interface HookLocal {
  name: string;
  type: string;
  value: string;
}

interface StepState {
  mode: 'in' | 'next' | 'out';
  depth: number;
}

export class BeamDebugBackend implements DebugBackend {
  readonly languages: readonly LanguageId[];
  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
  };

  private readonly language: BeamLanguage;
  private host: BackendHost | null = null;
  private runtime: BeamRuntime | null = null;
  private file: string;
  private code = '';
  private problem: Problem | undefined;
  private stopOnEntry = false;

  private readonly breakpointsByFile = new Map<string, Breakpoint[]>();
  private watched = new Set<string>();
  private readonly moduleNames = new Map<number, string>();

  /** Stepping state armed after a stop, checked by the hook. */
  private step: StepState | null = null;
  private entryPending = false;
  private armed = false;
  /** Whether the runtime is currently serving a stop inside the hook. */
  private stoppedInsideHook = false;

  /** Compile result from the launch step. */
  private setup: BeamSetupRecord | null = null;
  /** Last stop's frames, reused while the stop is served. */
  private frames: DapStackFrame[] = [];

  private pendingOutput = '';

  constructor(language: BeamLanguage) {
    this.language = language;
    this.languages = [language];
    this.file = language === 'erlang' ? '/work/solution.erl' : '/work/solution.ex';
  }

  /* ---------------------------------- launch ---------------------------------- */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file || this.file;
    this.code = args.code ?? '';
    this.problem = args.problem;
    this.stopOnEntry = Boolean(args.stopOnEntry);

    setBeamOutputSink((text, category) => this.captureOutput(text, category));
    const runtime = await loadBeamRuntime();
    this.runtime = runtime;
    this.installHook(runtime);

    if (this.problem) {
      this.setup = await this.prepareProblem(runtime);
      if (!this.setup.ok) {
        throw new Error(this.setup.error ?? 'Could not prepare the BEAM program.');
      }
      this.watched = new Set(this.setup.modules ?? []);
    } else if (this.language === 'erlang') {
      // An Erlang source is only a module definition, so compiling it at
      // launch cannot run user code; `start` then invokes it under the hook.
      const module = await callBeam(runtime, 'eval_erlang_module', normalizeErlangSource(this.code));
      const name = parseErlangModuleReply(module);
      if (!name) throw new Error(`Could not compile the Erlang module: ${String(module)}`);
      this.watched = new Set([name]);
      this.setup = { ok: true, modules: [name], entry: null };
    } else {
      this.watched = new Set(this.modulesInSource());
      this.setup = { ok: true, modules: [...this.watched], entry: null };
    }
  }

  /** Compiles the program without running its entry point. */
  private async prepareProblem(runtime: BeamRuntime): Promise<BeamSetupRecord> {
    const problem = this.problem;
    if (!problem) return { ok: true, modules: [], entry: null };
    if (this.language === 'elixir') {
      const arities = [
        ...new Set(problem.testCases.map((testCase) => parseCaseArgs(problem, testCase).length)),
      ];
      const reply = await callBeam(
        runtime,
        'eval_elixir',
        elixirSetupScript({
          code: this.code,
          functionName: entryName('elixir', problem.functionName),
          arities,
        }),
      );
      return decodeSetupReply(reply);
    }
    const module = await callBeam(runtime, 'eval_erlang_module', normalizeErlangSource(this.code));
    const name = parseErlangModuleReply(module);
    if (!name) {
      return { ok: false, error: `Could not compile the Erlang module: ${String(module)}` };
    }
    const functionName = entryName('erlang', problem.functionName);
    return {
      ok: true,
      modules: [name],
      entry: { module: name, function: functionName, arity: firstCaseArity(problem) },
    };
  }

  /* ----------------------------------- start ----------------------------------- */

  async start(): Promise<void> {
    const runtime = this.runtime;
    if (!runtime) throw new Error('The BEAM debugger did not launch.');
    this.armed = true;
    this.entryPending = this.stopOnEntry;
    this.step = this.stopOnEntry ? { mode: 'in', depth: 0 } : null;
    this.setHookActive(runtime, true);
    try {
      await callBeam(runtime, this.action(), this.runSource());
    } finally {
      this.setHookActive(runtime, false);
      this.armed = false;
      this.step = null;
    }
  }

  private action(): 'eval_elixir' | 'eval_erlang' {
    return this.language === 'elixir' ? 'eval_elixir' : 'eval_erlang';
  }

  /** The code that runs the program under the hook. */
  private runSource(): string {
    const problem = this.problem;
    const entry = this.setup?.entry;
    if (this.language === 'elixir') {
      if (problem && entry) {
        return elixirCallSource({
          module: entry.module,
          function: entry.function,
          args: firstCaseArgs(problem),
        });
      }
      return elixirScriptSource(this.code);
    }
    if (problem && entry) {
      return erlangCallSource({
        module: entry.module,
        function: entry.function,
        args: firstCaseArgs(problem),
      });
    }
    const module = this.setup?.modules?.[0] ?? erlangModuleInSource(this.code);
    if (!module) throw new Error('Could not find a -module attribute in the Erlang source.');
    return `${module}:main().`;
  }

  /* --------------------------------- breakpoints --------------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.breakpointsByFile.set(file, breakpoints);
    const rejected = rejectOtherFile(file, this.file, breakpoints);
    if (rejected) return rejected;
    return breakpoints.map((breakpoint) => verifySourceLine(this.code, breakpoint.line));
  }

  private breakpointLines(): Set<number> {
    const lines = new Set<number>();
    for (const breakpoint of this.breakpointsByFile.get(this.file) ?? []) {
      if (breakpoint.line > 0) lines.add(breakpoint.line);
    }
    return lines;
  }

  /* ------------------------------------ hook ------------------------------------ */

  private installHook(runtime: BeamRuntime): void {
    runtime.module.codebroLineHook = (moduleIndex, offset, line, live, depth) => {
      this.onLine(moduleIndex, offset, line, live, depth);
    };
  }

  private setHookActive(runtime: BeamRuntime, active: boolean): void {
    runtime.module.ccall('codebro_debug_set_active', null, ['number'], [active ? 1 : 0]);
  }

  /**
   * Runs inside AtomVM's line opcode: decides whether this line is a stop,
   * and when it is, blocks in `host.stopped` while the shell serves DAP
   * requests from the live process state.
   */
  private onLine(
    moduleIndex: number,
    _offset: number,
    line: number,
    _live: number,
    depth: number,
  ): void {
    if (!this.armed) return;
    if (!this.watched.has(this.moduleName(moduleIndex))) return;
    const atBreakpoint = this.breakpointLines().has(line);
    if (!atBreakpoint && !this.shouldStep(depth)) return;

    const reason = this.entryPending ? 'entry' : atBreakpoint ? 'breakpoint' : 'step';
    this.entryPending = false;
    this.stoppedInsideHook = true;
    let command: ResumeCommand = 'continue';
    try {
      command = this.host?.stopped(reason) ?? 'continue';
    } finally {
      this.stoppedInsideHook = false;
    }
    this.applyResume(command, depth);
  }

  /** Whether the armed step mode stops at a line at this stack depth. */
  private shouldStep(depth: number): boolean {
    const step = this.step;
    if (!step) return false;
    if (step.mode === 'in') return true;
    if (step.mode === 'next') return depth <= step.depth;
    return depth < step.depth;
  }

  /** Turns a resume command into the step state checked at the next line. */
  private applyResume(command: ResumeCommand, depth: number): void {
    if (command === 'continue') {
      this.step = null;
      return;
    }
    const mode = command === 'stepIn' ? 'in' : command === 'next' ? 'next' : 'out';
    this.step = { mode, depth };
  }

  private moduleName(moduleIndex: number): string {
    const cached = this.moduleNames.get(moduleIndex);
    if (cached !== undefined) return cached;
    const name = String(
      this.runtime?.module.ccall('codebro_debug_module_name', 'string', ['number'], [
        moduleIndex,
      ]) ?? '',
    );
    this.moduleNames.set(moduleIndex, name);
    return name;
  }

  /* ------------------------------ sync inspection ------------------------------ */

  private readFrames(): HookFrame[] {
    const runtime = this.runtime;
    if (!runtime) return [];
    try {
      const json = String(runtime.module.ccall('codebro_debug_frames_json', 'string', [], []));
      return JSON.parse(json) as HookFrame[];
    } catch {
      return [];
    }
  }

  private readLocals(frameIndex: number): HookLocal[] {
    const runtime = this.runtime;
    if (!runtime) return [];
    try {
      const json = String(
        runtime.module.ccall('codebro_debug_locals_json', 'string', ['number'], [frameIndex]),
      );
      return JSON.parse(json) as HookLocal[];
    } catch {
      return [];
    }
  }

  threads(): DapThread[] {
    return [{ id: 1, name: 'main' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    const frames: DapStackFrame[] = (this.stoppedInsideHook ? this.readFrames() : []).map((frame) => {
      const watched = this.watched.has(frame.module);
      const name = frame.arity === undefined ? frame.name : `${frame.name}/${frame.arity}`;
      return {
        id: frame.id,
        name: watched ? name : `${frame.module}.${name}`,
        source: {
          name: (watched ? this.file : frame.file ?? frame.module).split('/').pop() ?? frame.module,
          path: watched ? this.file : frame.file ?? frame.module,
        },
        line: frame.line,
        column: 1,
      };
    });
    this.frames = frames;
    return { stackFrames: frames, totalFrames: frames.length };
  }

  scopes(frameId: number): DapScope[] {
    if (!this.frames.some((frame) => frame.id === frameId)) return [];
    const locals = this.readLocals(frameId - 1);
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: frameId,
        expensive: false,
        namedVariables: locals.length,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    if (variablesReference <= 0) return [];
    return this.readLocals(variablesReference - 1).map((local) => ({
      name: local.name,
      value: formatExternalTerm(local.value),
      ...(local.type ? { type: local.type } : {}),
      variablesReference: 0,
    }));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const index = Math.max(0, (frameId ?? 1) - 1);
    const local = this.readLocals(index).find((candidate) => candidate.name === expression.trim());
    if (local) {
      return { result: formatExternalTerm(local.value), variablesReference: 0 };
    }
    if (/^[+-]?\d+$/.test(expression.trim())) {
      return { result: expression.trim(), variablesReference: 0 };
    }
    return {
      result:
        'This debugger can only resolve register names (x0, y0, …) while stopped; ' +
        'AtomVM has no expression evaluator for the stopped frame.',
      variablesReference: 0,
    };
  }

  /* ---------------------------------- teardown ---------------------------------- */

  disconnect(): void {
    setBeamOutputSink(null);
    if (this.runtime) {
      this.runtime.module.codebroLineHook = null;
    }
    this.armed = false;
    this.stoppedInsideHook = false;
    this.frames = [];
  }

  /* ----------------------------------- output ----------------------------------- */

  /** Splits the runtime's output into lines, consuming setup markers. */
  private captureOutput(text: string, category: 'stdout' | 'stderr'): void {
    const pending = this.pendingOutput + text;
    const lines = pending.split('\n');
    this.pendingOutput = lines.pop() ?? '';
    for (const line of lines) {
      this.handleOutputLine(line, category);
    }
  }

  private handleOutputLine(line: string, category: 'stdout' | 'stderr'): void {
    if (line) this.host?.output(line, category);
  }

  /** Names of the modules a source defines, for breakpoint filtering. */
  private modulesInSource(): string[] {
    if (this.language === 'elixir') return elixirModulesInSource(this.code);
    const module = erlangModuleInSource(this.code);
    return module ? [module] : [];
  }
}

/**
 * Decodes the compile step's reply. AtomVM's `inspect/1` does not deliver the
 * VM's stdout reliably here, so the script returns base64 JSON as its value.
 */
function decodeSetupReply(reply: unknown): BeamSetupRecord {
  const text = String(reply ?? '').trim();
  const quoted = /^"(.*)"$/s.exec(text);
  const payload = quoted ? quoted[1] : text;
  try {
    const binary = atob(payload);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as BeamSetupRecord;
  } catch {
    return {
      ok: false,
      error: `The Elixir setup returned an unreadable result: ${text.slice(0, 200)}`,
    };
  }
}

/** First case's arguments, as a JS value array. */
function firstCaseArgs(problem: Problem): unknown[] {
  const testCase = problem.testCases[0];
  return testCase ? (parseCaseArgs(problem, testCase) as unknown[]) : [];
}

/** Argument count of the first case. */
function firstCaseArity(problem: Problem): number {
  return firstCaseArgs(problem).length;
}
