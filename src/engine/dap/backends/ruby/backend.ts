/**
 * Ruby debug backend hosted by ruby.wasm in a worker.
 *
 * ruby.wasm is CRuby compiled to WebAssembly, so the debugger is CRuby itself:
 * a TracePoint drives stops, Binding supplies locals and expression
 * evaluation, and caller_locations supplies the stack. The Ruby side lives in
 * `debugger-source.ts`; this file loads the same runtime the fast runner uses,
 * captures the program's output for DAP `output` events, and marshals the
 * stopped state the shell inspects.
 *
 * While stopped, the Ruby VM is blocked inside the trace point's JS call, so
 * every inspection method here reads the state marshalled at the stop. The one
 * exception is `evaluate`, which re-enters the VM through a nested `vm.eval`
 * in the stopped frame's binding: CRuby allows a nested eval from the JS
 * callback, and the trace point is disabled for the duration, so it cannot
 * recurse into the debugger.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
import { runtimeLoadError, wasmAsset } from '../../../fast/assets';
import { rejectOtherFile, verifySourceLine } from '../source-lines';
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
import type {
  BackendHost,
  DebugBackend,
  LaunchArguments,
  ResumeCommand,
} from '../../worker/backend';
import { RUBY_DEBUGGER_SOURCE } from './debugger-source';
import { withSharedMailboxDecoding } from './mailbox-decode';

const RUBY_WASM_WASI = wasmAsset('ruby', 'dist/browser.umd.js');
const RUBY_WASM = wasmAsset('ruby', 'dist/ruby+stdlib.wasm');

interface RubyVm {
  eval(code: string): unknown;
}

interface RubyWasmGlobal {
  DefaultRubyVM(module: WebAssembly.Module): Promise<{ vm: RubyVm }>;
}

/** One local variable marshalled by the Ruby side. */
interface RubyLocal {
  name: string;
  value: string;
  type?: string | null;
}

/** One stack frame marshalled by the Ruby side. */
interface RubyFrame {
  name: string;
  path: string;
  line: number;
  column?: number;
  locals: RubyLocal[];
}

/** The stopped state the trace point hands to the JS hook. */
interface RubyStopState {
  reason: string;
  depth: number;
  frames: RubyFrame[];
}

/** What the JS hook returns to Ruby after the stop has been served. */
interface RubyStopReply {
  command: ResumeCommand;
  breakpoints: { line: number; condition?: string }[];
}

/* ------------------------------- output -------------------------------- */

let outputSink: ((text: string, category: 'stdout' | 'stderr') => void) | null = null;
let pendingStdout = '';
let pendingStderr = '';

/** Splits Ruby's writes into complete lines and forwards them as DAP output. */
function writeOutput(text: string, category: 'stdout' | 'stderr'): void {
  const pending = (category === 'stdout' ? pendingStdout : pendingStderr) + text;
  const lines = pending.split('\n');
  const rest = lines.pop() ?? '';
  if (category === 'stdout') pendingStdout = rest;
  else pendingStderr = rest;
  for (const line of lines) outputSink?.(`${line}\n`, category);
}

/** Emits the trailing partial line once the program has finished. */
function flushOutput(): void {
  if (pendingStdout) {
    outputSink?.(pendingStdout, 'stdout');
    pendingStdout = '';
  }
  if (pendingStderr) {
    outputSink?.(pendingStderr, 'stderr');
    pendingStderr = '';
  }
}

/* ------------------------------- runtime -------------------------------- */

let vmPromise: Promise<RubyVm> | null = null;

/**
 * Loads ruby.wasm once per worker. ruby.wasm's WASI printer captures
 * `console.log`/`console.warn` when the VM is created, so they are pointed at
 * the DAP output sink for that call and restored right after.
 */
async function loadVm(): Promise<RubyVm> {
  if (!vmPromise) {
    vmPromise = (async () => {
      await import(/* @vite-ignore */ RUBY_WASM_WASI);
      const wasm = await WebAssembly.compile(await (await fetch(RUBY_WASM)).arrayBuffer());
      const ruby = (globalThis as unknown as Record<string, RubyWasmGlobal | undefined>)[
        'ruby-wasm-wasi'
      ];
      if (!ruby) throw new Error('ruby.wasm runtime did not register itself.');
      const consoleLog = console.log;
      const consoleWarn = console.warn;
      console.log = (...args: unknown[]) =>
        writeOutput(`${args.map((arg) => String(arg)).join(' ')}\n`, 'stdout');
      console.warn = (...args: unknown[]) =>
        writeOutput(`${args.map((arg) => String(arg)).join(' ')}\n`, 'stderr');
      try {
        const { vm } = await ruby.DefaultRubyVM(wasm);
        return vm;
      } finally {
        console.log = consoleLog;
        console.warn = consoleWarn;
      }
    })().catch((error: unknown) => {
      vmPromise = null;
      throw new Error(runtimeLoadError('Ruby (ruby.wasm)', RUBY_WASM_WASI, error));
    });
  }
  return vmPromise;
}

/* ------------------------------- backend -------------------------------- */

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** A Ruby double-quoted string literal (JSON escapes are Ruby-compatible). */
function rubyLiteral(value: string): string {
  return JSON.stringify(value);
}

class RubyDebugBackend implements DebugBackend {
  readonly languages: readonly LanguageId[] = ['ruby'];
  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
  };

  private host: BackendHost | null = null;
  private vm: RubyVm | null = null;
  private file = '/work/solution.rb';
  private code = '';
  private stopOnEntry = false;
  private readonly breakpointsByFile = new Map<string, Breakpoint[]>();

  /** State of the last stop, served synchronously while the VM is blocked. */
  private frames: DapStackFrame[] = [];
  private frameVariables: DapVariable[][] = [];

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    const launch = args as LaunchArguments & { source?: string; program?: string };
    this.file = launch.file || launch.source || launch.program || this.file;
    this.code = args.code ?? '';
    this.stopOnEntry = Boolean(args.stopOnEntry);
    outputSink = (text, category) => host.output(text, category);
    const vm = await loadVm();
    this.vm = vm;
    this.installHooks();
    vm.eval(this.setupSource());
  }

  /** Exposes the synchronous stop hook and the values the Ruby side reads. */
  private installHooks(): void {
    const global = globalThis as unknown as Record<string, unknown>;
    global['__codebro_stop'] = (stateJson: string): string => this.serveStop(stateJson);
    global['__codebro_program'] = this.code;
    global['__codebro_breakpoints'] = JSON.stringify(this.breakpointPayload());
    global['__codebro_eval_expression'] = '';
  }

  private setupSource(): string {
    return [
      RUBY_DEBUGGER_SOURCE,
      `$__codebro_debugger = CodebroDebugger::Session.new(${rubyLiteral(this.file)}, ${
        this.stopOnEntry ? 'true' : 'false'
      })`,
    ].join('\n');
  }

  /**
   * Runs inside the trace point: publishes the marshalled stop, blocks until
   * the page resumes, and hands the resume command back to Ruby. Breakpoints
   * changed while stopped are part of the reply, so Ruby applies them before
   * the program continues.
   */
  private serveStop(stateJson: string): string {
    const state = JSON.parse(stateJson) as RubyStopState;
    this.capture(state);
    const host = this.host;
    const command = host ? withSharedMailboxDecoding(() => host.stopped(state.reason)) : 'continue';
    const reply: RubyStopReply = { command, breakpoints: this.breakpointPayload() };
    return JSON.stringify(reply);
  }

  private capture(state: RubyStopState): void {
    this.frames = state.frames.map((frame, index) => ({
      id: index + 1,
      name: frame.name,
      source: { name: frame.path.split('/').pop() ?? frame.path, path: frame.path },
      line: frame.line,
      column: frame.column ?? 1,
    }));
    this.frameVariables = state.frames.map((frame) =>
      frame.locals.map((local) => ({
        name: local.name,
        value: local.value,
        ...(local.type ? { type: local.type } : {}),
        variablesReference: 0,
      })),
    );
  }

  /** The breakpoints of the debugged file in the shape the Ruby side reads. */
  private breakpointPayload(): { line: number; condition?: string }[] {
    const entries = this.breakpointsByFile.get(this.file) ?? [];
    return entries.map((breakpoint) => ({
      line: breakpoint.line,
      ...(breakpoint.condition ? { condition: breakpoint.condition } : {}),
    }));
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.breakpointsByFile.set(
      file,
      breakpoints.map((breakpoint) => ({ ...breakpoint, file })),
    );
    const rejected = rejectOtherFile(file, this.file, breakpoints);
    if (rejected) return rejected;
    return breakpoints.map((breakpoint) => verifySourceLine(this.code, breakpoint.line));
  }

  async start(): Promise<void> {
    const vm = this.vm;
    if (!vm) throw new Error('The Ruby debugger did not launch.');
    const global = globalThis as unknown as Record<string, unknown>;
    global['__codebro_program'] = this.code;
    global['__codebro_breakpoints'] = JSON.stringify(this.breakpointPayload());
    try {
      vm.eval(
        '$__codebro_debugger.run(JS.global[:__codebro_program].to_s, JSON.parse(JS.global[:__codebro_breakpoints].to_s))',
      );
    } finally {
      flushOutput();
    }
  }

  disconnect(): void {
    outputSink = null;
    this.vm = null;
    this.frames = [];
    this.frameVariables = [];
  }

  /* ------------------------- sync inspection ------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'main' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    return { stackFrames: this.frames, totalFrames: this.frames.length };
  }

  scopes(frameId: number): DapScope[] {
    const index = frameId - 1;
    if (index < 0 || index >= this.frames.length) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: frameId,
        expensive: false,
        namedVariables: this.frameVariables[index]?.length ?? 0,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    return this.frameVariables[variablesReference - 1] ?? [];
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const vm = this.vm;
    if (!vm) return { result: 'The Ruby debugger is not running.', variablesReference: 0 };
    const global = globalThis as unknown as Record<string, unknown>;
    global['__codebro_eval_expression'] = expression;
    const index = Math.max(0, (frameId ?? 1) - 1);
    try {
      const value = vm.eval(
        `$__codebro_debugger.evaluate(${index}, JS.global[:__codebro_eval_expression].to_s)`,
      );
      return { result: String(value), variablesReference: 0 };
    } catch (error) {
      return { result: errorMessage(error), variablesReference: 0 };
    }
  }
}

export const languages: LanguageId[] = ['ruby'];

export function create(): DebugBackend {
  return new RubyDebugBackend();
}
