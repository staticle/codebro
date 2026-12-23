/**
 * Racket debug backend hosted by Racket CS wasm in a worker.
 *
 * Racket has no DAP server, so this backend reuses codebro's source
 * instrumentation: racket-instrument.rkt rewrites the program with hit points
 * and racket-runtime.rkt reports them. The runtime talks over its own
 * stdin/stdout rings. The program runs on Racket's pthread
 * while this worker's main thread serves the DAP stop hook, so a hit can block
 * until the page resumes it.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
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
import { verifySourceLine } from '../source-lines';
import { spawnRacket, type RacketMessage, type RacketRuntime } from './runtime';
import MAIN_SOURCE from './racket-main.rkt?raw';
import RUNTIME_SOURCE from './racket-runtime.rkt?raw';
import INSTRUMENTER_SOURCE from './racket-instrument.rkt?raw';

const THREAD_ID = 1;

/** Where the instrumented program's runtime prelude is written. */
const RUNTIME_PATH = '/work/racket-runtime.rkt';
const MAIN_PATH = '/work/main.rkt';
const INSTRUMENTER_PATH = '/work/racket-instrument.rkt';

/** A Racket string literal; JSON escapes are valid Racket string escapes. */
function racketString(value: string): string {
  return JSON.stringify(value);
}

interface StepState {
  mode: 'next' | 'stepIn' | 'stepOut';
  depth: number;
  line: number;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

class RacketDebugBackend implements DebugBackend {
  readonly languages: readonly LanguageId[] = ['racket'];
  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
  };

  private host: BackendHost | null = null;
  private runtime: RacketRuntime | null = null;
  private file = '/work/solution.rkt';
  /** Launched source text; empty until launch. */
  private code = '';
  private step: StepState | null = null;
  private readonly breakpointsByFile = new Map<string, Breakpoint[]>();

  /** State of the last stop, served synchronously while Racket is blocked. */
  private frames: DapStackFrame[] = [];
  private frameVariables: DapVariable[][] = [];

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    const launch = args as LaunchArguments & { source?: string; program?: string };
    this.file = launch.file || launch.source || launch.program || this.file;
    const code = args.code ?? '';
    this.code = code;
    this.runtime = await spawnRacket({
      argv: ['-u', MAIN_PATH],
      files: {
        [MAIN_PATH]: MAIN_SOURCE,
        [RUNTIME_PATH]: RUNTIME_SOURCE,
        [INSTRUMENTER_PATH]: INSTRUMENTER_SOURCE,
        [this.file]: code,
      },
      onOutput: (text) => this.host?.output(text),
      onHit: (message) => this.handleHit(message),
      onExit: (error) => {
        if (error) this.host?.output(`${error.message}\n`, 'stderr');
      },
    });
    // Instrument now (a source transform, not a run): the debugged module is
    // only instantiated by `start`, after the session is configured.
    await this.requireRuntime().sendForm(
      `(parameterize ([current-command-line-arguments ` +
        `(vector ${racketString(this.file)} ${racketString(this.debugFile())})]) ` +
        `(dynamic-require (quote (file ${racketString(INSTRUMENTER_PATH)})) #f))`,
    );
  }

  async start(): Promise<void> {
    try {
      await this.requireRuntime().sendForm(
        `(dynamic-require (quote (file ${racketString(this.debugFile())})) #f)`,
      );
    } finally {
      this.step = null;
    }
  }

  disconnect(): void {
    this.runtime?.dispose();
    this.runtime = null;
    this.frames = [];
    this.frameVariables = [];
  }

  private requireRuntime(): RacketRuntime {
    if (!this.runtime) throw new Error('The Racket debugger has not launched.');
    return this.runtime;
  }

  private debugFile(): string {
    return `${this.file.replace(/\.[^./]+$/, '')}.debug.rkt`;
  }

  /* ------------------------------ stop handling ----------------------------- */

  private handleHit(message: RacketMessage): void {
    this.capture(message);
    const top = this.frames[0];
    const depth = Math.max(0, this.frames.length - 1);
    const line = top?.line ?? message.line ?? 0;
    if (!this.shouldPause(depth, line)) {
      this.resume('continue');
      return;
    }
    const reason = this.step ? 'step' : 'breakpoint';
    this.step = null;
    const command = this.host ? this.host.stopped(reason) : 'continue';
    this.applyStep(command, depth, line);
    this.resume(command);
  }

  private capture(message: RacketMessage): void {
    const reported = message.frames ?? [];
    this.frames = reported.map((frame, index) => ({
      id: index + 1,
      name: frame.name,
      source: { name: this.file.split('/').pop() ?? this.file, path: this.file },
      line: frame.line ?? 1,
      column: 1,
    }));
    this.frameVariables = reported.map((frame) =>
      Object.entries(frame.locals ?? {}).map(([name, value]) => ({
        name,
        value,
        variablesReference: 0,
      })),
    );
  }

  /** The stepping rules, on frame depth + line. */
  private shouldPause(depth: number, line: number): boolean {
    const lines = this.breakpointsByFile.get(this.file);
    if (lines?.some((breakpoint) => breakpoint.line === line)) return true;
    const step = this.step;
    if (!step) return false;
    if (step.mode === 'next') {
      return depth < step.depth || (depth === step.depth && line !== step.line);
    }
    if (step.mode === 'stepIn') {
      return depth > step.depth || (depth <= step.depth && line !== step.line);
    }
    return depth < step.depth;
  }

  private applyStep(command: ResumeCommand, depth: number, line: number): void {
    if (command === 'next' || command === 'stepIn' || command === 'stepOut') {
      this.step = { mode: command, depth, line };
    } else {
      this.step = null;
    }
  }

  private resume(command: ResumeCommand): void {
    try {
      this.runtime?.write(`${command}\n`);
    } catch {
      // The runtime is gone; the session is already terminating.
    }
  }

  /* ------------------------------- breakpoints ------------------------------ */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.breakpointsByFile.set(
      file,
      breakpoints.map((breakpoint) => ({ ...breakpoint, file })),
    );
    return breakpoints.map((breakpoint) => ({
      ...verifySourceLine(this.code, breakpoint.line),
      source: { path: file },
    }));
  }

  /* --------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return [{ id: THREAD_ID, name: 'main' }];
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
    const runtime = this.runtime;
    if (!runtime || !this.frames.length) {
      return { result: 'The Racket program is not paused.', variablesReference: 0 };
    }
    const index = Math.max(0, (frameId ?? 1) - 1);
    const locals = this.frameVariables[index] ?? [];
    const name = expression.trim();
    const local = locals.find((variable) => variable.name === name);
    if (local) return { result: local.value, variablesReference: 0 };
    try {
      return { result: runtime.evaluateWhileStopped(expression), variablesReference: 0 };
    } catch (error) {
      return { result: errorMessage(error), variablesReference: 0 };
    }
  }
}

export const languages: LanguageId[] = ['racket'];

export function create(): DebugBackend {
  return new RacketDebugBackend();
}
