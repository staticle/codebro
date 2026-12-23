/**
 * Java debug backend hosted in a debug worker next to the TeaVM Wasm-GC
 * runtime.
 *
 * The user's source is compiled in this worker by the wasm-hosted Java
 * compiler (see `compiler.ts`), with statement-boundary hooks: every
 * instrumented statement calls a host function in `teavmDebug`, and the
 * `teavm_hook` custom section maps the id to its Java file/method/line and to
 * the method's AST locals. The hook runs inside the wasm call, so a stop blocks
 * the worker and serves DAP requests from the shared mailbox (`host.stopped`)
 * exactly like the Python and Ruby backends do.
 *
 * Frames come from the runtime's stack deobfuscator: V8 reports wasm frame
 * addresses and the shipped `.tdbg` deobfuscator turns them into Java frames.
 * Locals and a restricted evaluate are available for the top frame only: the
 * hook passes that frame's values, and outer frames' locals are not captured.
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
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from '../../worker/backend';
import { USER_SOURCE } from './compiler';
import { loadJavaProgram, type HookEntry, type JavaProgram, type JavaStackFrame } from './runtime';

const languages: LanguageId[] = ['java'];

/** Base of the DAP variables references that address a frame's locals. */
const LOCALS_REFERENCE_BASE = 1000;

interface StoppedFrame extends JavaStackFrame {
  id: number;
}

/** What the hook does with the next hits after a resume. */
type StopMode = 'run' | 'next' | 'stepIn' | 'stepOut';

/** The hook and values captured by the stop being served. */
interface HookSnapshot {
  hook: HookEntry;
  values: unknown[];
}

/** A frame's method as `class.method`, the key the step state machine uses. */
function methodOf(frame: StoppedFrame | undefined): string {
  return frame ? `${frame.className}.${frame.method}` : '';
}

class JavaDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: false,
  };

  private host: BackendHost | null = null;
  private program: JavaProgram | null = null;
  private file = '';
  private wantedLines = new Set<number>();
  private hooksByLine = new Map<number, HookEntry[]>();
  private frames: StoppedFrame[] = [];
  private snapshot: HookSnapshot | null = null;
  private mode: StopMode = 'run';
  private stepDepth = 0;
  /** The method a step started in, as `class.method`. */
  private stepMethod = '';
  private stopOnEntry = false;
  private entryDone = false;
  private disconnected = false;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.disconnected = false;
    this.mode = 'run';
    this.frames = [];
    this.snapshot = null;
    this.stopOnEntry = args.stopOnEntry === true;
    this.entryDone = false;

    this.program = await loadJavaProgram({
      source: args.code,
      onStdout: (text) => this.host?.output(text),
      onStderr: (text) => this.host?.output(text, 'stderr'),
      onHit: (hookId, values) => this.hit(hookId, values),
    });

    this.hooksByLine.clear();
    for (const hook of this.program.hooks) {
      const hooks = this.hooksByLine.get(hook.line) ?? [];
      hooks.push(hook);
      this.hooksByLine.set(hook.line, hooks);
    }
  }

  setBreakpoints(_file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.wantedLines = new Set(breakpoints.map((breakpoint) => breakpoint.line));
    return breakpoints.map((breakpoint, index) => this.verify(breakpoint, index));
  }

  private verify(breakpoint: Breakpoint, index: number): DapBreakpoint {
    const id = index + 1;
    if (!this.program) {
      return {
        id,
        verified: false,
        line: breakpoint.line,
        message: 'The Java program is not loaded yet',
      };
    }
    const hooks = this.hooksByLine.get(breakpoint.line);
    if (!hooks || hooks.length === 0) {
      return {
        id,
        verified: false,
        line: breakpoint.line,
        message: `No executable Java statement on line ${breakpoint.line}`,
      };
    }
    return {
      id,
      verified: true,
      line: hooks[0].line,
      source: { name: USER_SOURCE, path: this.file },
    };
  }

  async start(): Promise<void> {
    const program = this.program;
    if (!program) throw new Error('The Java program is not loaded');
    const main = program.exports.main as ((args: string[], callback: () => void) => void) | undefined;
    if (typeof main !== 'function') throw new Error('The Java program exports no main()');
    const stopped = program.instance.exports.teavm_stopped as (() => boolean) | undefined;

    await new Promise<void>((resolve) => {
      let finished = false;
      const finish = (): void => {
        if (finished) return;
        finished = true;
        resolve();
      };
      main([], finish);
      const pump = (): void => {
        if (finished) return;
        if (stopped?.()) {
          finish();
          return;
        }
        setTimeout(pump, 0);
      };
      pump();
    });
    program.flush();
  }

  disconnect(): void {
    this.disconnected = true;
    this.mode = 'run';
    this.frames = [];
    this.snapshot = null;
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'Java' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    const stackFrames: DapStackFrame[] = this.frames.map((frame) => ({
      id: frame.id,
      name: frame.method,
      source: this.sourceOf(frame.file),
      line: frame.line,
      column: 0,
    }));
    return { stackFrames, totalFrames: stackFrames.length };
  }

  scopes(frameId: number): DapScope[] {
    // Only the top frame's locals were passed to the hook.
    if (!this.snapshot || frameId !== 1) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: LOCALS_REFERENCE_BASE + frameId,
        expensive: false,
        namedVariables: this.snapshot.hook.locals.length,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    const frameId = variablesReference - LOCALS_REFERENCE_BASE;
    if (frameId !== 1 || !this.snapshot) return [];
    const { hook, values } = this.snapshot;
    return hook.locals.map((local, index) => {
      const value = values[index];
      return {
        name: local.name ?? `local${index}`,
        value: this.program?.describe(value) ?? String(value),
        type: local.type,
        variablesReference: 0,
      };
    });
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const wantedFrame = frameId ?? 1;
    if (wantedFrame !== 1 || !this.snapshot) {
      throw new Error('Only the top frame can be evaluated while stopped');
    }
    const name = expression.trim();
    const index = this.snapshot.hook.locals.findIndex((local) => local.name === name);
    if (index < 0) {
      const available = this.snapshot.hook.locals
        .map((local) => local.name)
        .filter((localName): localName is string => localName !== null);
      throw new Error(
        `The Java wasm debugger only evaluates captured locals by name. ` +
          `Available: ${available.join(', ') || 'none'}`,
      );
    }
    const local = this.snapshot.hook.locals[index];
    return {
      result: this.program?.describe(this.snapshot.values[index]) ?? String(this.snapshot.values[index]),
      type: local.type,
      variablesReference: 0,
    };
  }

  /* -------------------------------- stopping ------------------------------ */

  /** Runs inside a `teavmDebug` hook while the wasm call is on the stack. */
  private hit(hookId: number, values: unknown[]): void {
    if (this.disconnected) return;
    const program = this.program;
    if (!program) return;
    const hook = program.hooks[hookId];
    if (!hook) return;

    const onBreakpoint = this.wantedLines.has(hook.line);
    const onEntry = this.stopOnEntry && !this.entryDone;
    // pauseRequested consumes the mailbox flag, so read it once.
    const paused = onBreakpoint || onEntry ? false : (this.host?.pauseRequested() ?? false);
    if (!onBreakpoint && !onEntry && !paused && this.mode === 'run') return;

    const frames = this.captureFrames();
    const reason = this.stopReason(frames, { onBreakpoint, onEntry, paused });
    if (reason === null) return;

    this.entryDone = true;
    this.frames = frames;
    this.snapshot = { hook, values };
    this.mode = 'run';
    const resume = this.host ? this.host.stopped(reason, { threadId: 1 }) : 'continue';
    this.applyResume(resume, frames.length);
  }

  /** Why the current hit should stop, or null when it should keep running. */
  private stopReason(
    frames: StoppedFrame[],
    triggers: { onBreakpoint: boolean; onEntry: boolean; paused: boolean },
  ): string | null {
    if (triggers.onEntry) return 'entry';
    if (triggers.onBreakpoint) return 'breakpoint';
    if (triggers.paused) return 'pause';
    const topMethod = methodOf(frames[0]);
    const inStepMethod = frames.some((frame) => methodOf(frame) === this.stepMethod);
    switch (this.mode) {
      case 'stepIn':
        return 'step';
      case 'next':
        return topMethod === this.stepMethod || !inStepMethod ? 'step' : null;
      case 'stepOut':
        return !inStepMethod || frames.length < this.stepDepth ? 'step' : null;
      default:
        return null;
    }
  }

  private applyResume(command: ResumeCommand, depth: number): void {
    const topMethod = methodOf(this.frames[0]);
    this.frames = [];
    this.snapshot = null;
    switch (command) {
      case 'next':
        this.mode = 'next';
        this.stepDepth = depth;
        this.stepMethod = topMethod;
        break;
      case 'stepIn':
        this.mode = 'stepIn';
        break;
      case 'stepOut':
        this.mode = 'stepOut';
        this.stepDepth = depth;
        this.stepMethod = topMethod;
        break;
      default:
        this.mode = 'run';
        this.stepMethod = '';
        break;
    }
  }

  private captureFrames(): StoppedFrame[] {
    const stack = this.program?.captureStack() ?? [];
    const frames: StoppedFrame[] = [];
    for (const frame of stack) {
      // Runtime plumbing (e.g. the fiber loop) has no source file.
      if (!frame.file) continue;
      frames.push({
        id: frames.length + 1,
        className: frame.className,
        method: frame.method,
        file: frame.file,
        line: frame.line,
      });
    }
    if (frames.length === 0 && stack.length > 0) {
      const frame = stack[0];
      frames.push({
        id: 1,
        className: frame.className,
        method: frame.method,
        file: frame.file,
        line: frame.line,
      });
    }
    return frames;
  }

  private sourceOf(file: string | null): { name: string; path?: string } | undefined {
    if (!file) return undefined;
    if (file === USER_SOURCE) {
      const name = this.file.slice(this.file.lastIndexOf('/') + 1) || this.file;
      return { name, path: this.file };
    }
    return { name: file };
  }
}

export function create(): DebugBackend {
  return new JavaDebugBackend();
}
