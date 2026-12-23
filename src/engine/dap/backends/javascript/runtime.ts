/**
 * The debug runtime the instrumented program calls into.
 *
 * Every probe reaches `probe`, which decides from cheap state (armed lines,
 * pause flag, step mode) whether this position is a stop. A stop captures the
 * live scope: the probe's snapshot thunk reads the frame's bindings by
 * reference, its eval thunk is a direct eval in the same closure, and the
 * stack comes from a captured `Error` whose V8 call sites are filtered down to
 * the frames of the instrumented program. `host.stopped` then blocks the
 * worker while the shell serves DAP requests from this state.
 */
import type { Breakpoint } from '../../../../types';
import type { DapEvaluateBody, DapStackFrame, DapVariable } from '../../protocol';
import type { BackendHost, ResumeCommand } from '../../worker/backend';
import type { SourceMapper } from './transpile';
import { childEntries, describeValue } from './values';

/** URL the instrumented program is compiled under, so its frames are recognizable. */
export const SOURCE_URL = 'codebro-user-script';

/**
 * Lines V8's Function constructor puts before the body: the parameter list and
 * the opening brace (`function anonymous(__codebro\n) {\n`).
 */
const WRAPPER_LINES = 2;

/** Frames kept per stack. */
const MAX_FRAMES = 64;

const LOCALS_REFERENCE = 1;
const FIRST_REFERENCE = 1000;

/** One probe position in the instrumented program. */
export interface RuntimeSite {
  id: number;
  /** 1-based line in the instrumented code. */
  line: number;
  /**
   * Line in the user's source after the transpiler's mapping, or null when the
   * transpiler emitted this line without an original (helpers, wrappers): such
   * a probe can be stepped through but never armed by a breakpoint.
   */
  original: number | null;
}

interface ProbeRuntimeOptions {
  host: BackendHost;
  sites: readonly RuntimeSite[];
  mapper: SourceMapper;
  file: string;
  /** Lines of the instrumented program, for filtering stack frames. */
  lineCount: number;
}

/** The scope handed to the debugger while stopped at one probe. */
interface StopState {
  reason: string;
  line: number | null;
  frames: DapStackFrame[];
  locals: DapVariable[];
  evaluate: ((expression: string) => unknown) | null;
}

interface StepState {
  mode: 'next' | 'stepIn' | 'stepOut';
  depth: number;
  probeId: number;
}

interface BreakpointTarget {
  line: number;
  condition?: string;
  logMessage?: string;
}

/** The subset of V8's CallSite used here. */
interface CallSite {
  getFunctionName(): string | null;
  getMethodName(): string | null;
  getFileName(): string | null;
  getLineNumber(): number | null;
  getColumnNumber(): number | null;
  isEval(): boolean;
  getEvalOrigin(): string | undefined;
}

type PrepareStackTrace = (error: Error, sites: CallSite[]) => unknown;

interface StackCapture {
  frames: DapStackFrame[];
  depth: number;
}

function fileName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1) || path;
}

function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** Call sites of the current stack, structured when the engine supports it. */
function callSites(): CallSite[] {
  const holder = Error as unknown as { prepareStackTrace?: PrepareStackTrace };
  const previous = holder.prepareStackTrace;
  try {
    holder.prepareStackTrace = (_error, sites) => sites;
    const stack: unknown = new Error().stack;
    if (Array.isArray(stack)) return stack as CallSite[];
    return typeof stack === 'string' ? parseStackText(stack) : [];
  } finally {
    holder.prepareStackTrace = previous;
  }
}

/** Best effort for engines without `Error.prepareStackTrace` (Firefox, Safari). */
function parseStackText(text: string): CallSite[] {
  const sites: CallSite[] = [];
  for (const raw of text.split('\n')) {
    const site = parseStackLine(raw.trim());
    if (site) sites.push(site);
  }
  return sites;
}

function parseStackLine(line: string): CallSite | null {
  if (!line || line.startsWith('Error')) return null;
  const position = /:(\d+):(\d+)\)?$/.exec(line);
  if (!position) return null;
  const lineNumber = Number(position[1]);
  const column = Number(position[2]);
  const before = line.slice(0, position.index);
  const at = before.indexOf('@');
  let name = '';
  if (at >= 0) name = before.slice(0, at);
  else {
    const open = before.indexOf(' (');
    name = before.startsWith('at ') ? before.slice(3, open >= 0 ? open : undefined) : before;
  }
  name = name.replace(/^async\s+/, '').trim();
  return {
    getFunctionName: () => (name && name !== '<anonymous>' ? name : null),
    getMethodName: () => null,
    getFileName: () => before.slice(at >= 0 ? at + 1 : 0),
    getLineNumber: () => lineNumber,
    getColumnNumber: () => column,
    isEval: () => true,
    getEvalOrigin: () => undefined,
  };
}

export class ProbeRuntime {
  private readonly host: BackendHost;
  private readonly sites: readonly RuntimeSite[];
  private readonly mapper: SourceMapper;
  private readonly file: string;
  private readonly name: string;
  private readonly lineCount: number;

  private readonly targets = new Map<number, BreakpointTarget>();
  private step: StepState | null = null;
  private pausePending = false;
  private entryPending = false;
  /** True while a stop is being served, so probes in evaluated code cannot nest one. */
  private stopping = false;
  /** True while an expression from the debugger runs in the stopped frame. */
  private evaluating = false;
  private finished = false;

  private current: StopState | null = null;
  private references = new Map<number, unknown>();
  private nextReference = FIRST_REFERENCE;

  constructor(options: ProbeRuntimeOptions) {
    this.host = options.host;
    this.sites = options.sites;
    this.mapper = options.mapper;
    this.file = options.file;
    this.name = fileName(options.file);
    this.lineCount = options.lineCount;
  }

  /** The object the instrumented program receives as `__codebro`. */
  facade(): {
    probe: (
      id: number,
      snapshot: () => Record<string, unknown>,
      evaluate: (expression: string) => unknown,
    ) => void;
  } {
    return { probe: (id, snapshot, evaluate) => this.probe(id, snapshot, evaluate) };
  }

  /* ------------------------------- lifecycle ------------------------------ */

  begin(stopOnEntry: boolean): void {
    this.finished = false;
    this.entryPending = stopOnEntry;
    this.pausePending = false;
    this.step = null;
    this.current = null;
  }

  finish(): void {
    this.finished = true;
    this.step = null;
    this.current = null;
  }

  /* ------------------------------ breakpoints ----------------------------- */

  /** The probe line a breakpoint at `line` lands on, or null. */
  resolveLine(line: number): number | null {
    let resolved: number | null = null;
    for (const site of this.sites) {
      if (site.original === null || site.original < line) continue;
      if (resolved === null || site.original < resolved) resolved = site.original;
    }
    return resolved;
  }

  setBreakpoints(entries: readonly (Breakpoint & { stopLine: number })[]): void {
    this.targets.clear();
    for (const entry of entries) {
      this.targets.set(entry.stopLine, {
        line: entry.stopLine,
        condition: entry.condition,
        logMessage: entry.logMessage,
      });
    }
  }

  /* -------------------------------- probes -------------------------------- */

  probe(
    id: number,
    snapshot: () => Record<string, unknown>,
    evaluate: (expression: string) => unknown,
  ): void {
    if (this.finished || this.stopping || this.evaluating) return;
    const site = this.sites[id];
    if (!site) return;
    if (this.host.pauseRequested()) this.pausePending = true;
    const line = site.original;
    const target = line === null ? undefined : this.targets.get(line);

    const forced = this.takeForcedReason();
    if (forced) {
      this.stop(id, line, forced, snapshot, evaluate);
      return;
    }
    const action = this.breakpointAction(target, evaluate);
    if (action === 'log') this.emitLogpoint(target?.logMessage ?? '', evaluate);
    else if (action === 'stop') {
      this.stop(id, line, 'breakpoint', snapshot, evaluate);
      return;
    }

    const capture = this.stepCapture(id);
    if (capture) this.stop(id, line, 'step', snapshot, evaluate, capture);
  }

  /** An entry or pause request stops before any other reason applies. */
  private takeForcedReason(): string | null {
    if (this.entryPending) {
      this.entryPending = false;
      return 'entry';
    }
    if (this.pausePending) {
      this.pausePending = false;
      return 'pause';
    }
    return null;
  }

  private breakpointAction(
    target: BreakpointTarget | undefined,
    evaluate: (expression: string) => unknown,
  ): 'stop' | 'log' | null {
    if (!target) return null;
    if (target.condition && !this.conditionHolds(target.condition, evaluate)) return null;
    return target.logMessage ? 'log' : 'stop';
  }

  /** The stack capture when the active step reaches this probe, or null. */
  private stepCapture(id: number): StackCapture | null {
    const step = this.step;
    if (!step || id <= step.probeId) return null;
    const capture = this.captureStack();
    const reached =
      step.mode === 'stepIn' ||
      (step.mode === 'next' && capture.depth <= step.depth) ||
      (step.mode === 'stepOut' && capture.depth < step.depth);
    return reached ? capture : null;
  }

  private conditionHolds(condition: string, evaluate: (expression: string) => unknown): boolean {
    this.evaluating = true;
    try {
      return Boolean(evaluate(condition));
    } catch {
      // A broken condition must not hide the breakpoint.
      return true;
    } finally {
      this.evaluating = false;
    }
  }

  /** Expands `{expr}` placeholders and prints the line without stopping. */
  private emitLogpoint(message: string, evaluate: (expression: string) => unknown): void {
    const text = message.replace(/\{([^{}]*)\}/g, (_match, expression: string) => {
      this.evaluating = true;
      try {
        return this.formatValue(evaluate(expression.trim()));
      } catch (error) {
        return `<${errorText(error)}>`;
      } finally {
        this.evaluating = false;
      }
    });
    try {
      this.host.output(text);
    } catch {
      // The page may already be gone; a logpoint must not break the program.
    }
  }

  private formatValue(value: unknown): string {
    return describeValue(value).text;
  }

  /* -------------------------------- stops --------------------------------- */

  private stop(
    id: number,
    line: number | null,
    reason: string,
    snapshot: () => Record<string, unknown>,
    evaluate: (expression: string) => unknown,
    capture?: StackCapture,
  ): void {
    const stack = capture ?? this.captureStack();
    let values: Record<string, unknown> = {};
    try {
      values = snapshot();
    } catch {
      values = {};
    }
    this.references = new Map();
    this.nextReference = FIRST_REFERENCE;
    const locals = this.describeEntries(values);
    this.current = {
      reason,
      line,
      frames: stack.frames,
      locals,
      evaluate,
    };
    this.stopping = true;
    let command: ResumeCommand = 'continue';
    try {
      command = this.host.stopped(reason, {
        description: `${this.name}:${line ?? stack.frames[0]?.line ?? '?'}`,
      });
    } catch {
      command = 'continue';
    } finally {
      this.stopping = false;
      this.current = null;
    }
    this.applyResume(command, stack.depth, id);
  }

  private applyResume(command: ResumeCommand, depth: number, probeId: number): void {
    if (command === 'continue') {
      this.step = null;
      return;
    }
    this.step = { mode: command, depth, probeId };
  }

  /* -------------------------------- stack --------------------------------- */

  private captureStack(): StackCapture {
    const frames: DapStackFrame[] = [];
    for (const site of callSites()) {
      if (!site.isEval()) continue;
      const line = site.getLineNumber();
      if (line === null) continue;
      const generated = line - WRAPPER_LINES;
      if (generated < 1 || generated > this.lineCount) continue;
      const original = this.mapper.originalLine(generated) ?? generated;
      frames.push({
        id: frames.length + 1,
        name: site.getFunctionName() || site.getMethodName() || 'main',
        source: { name: this.name, path: this.file },
        line: original,
        column: 1,
      });
      if (frames.length >= MAX_FRAMES) break;
    }
    return { frames, depth: frames.length };
  }

  /* ------------------------------ inspection ------------------------------ */

  threads(): { id: number; name: string }[] {
    return [{ id: 1, name: 'JavaScript' }];
  }

  stackTrace(): { stackFrames: DapStackFrame[]; totalFrames: number } {
    const frames = this.current?.frames ?? [];
    return { stackFrames: frames, totalFrames: frames.length };
  }

  scopes(frameId: number): {
    name: string;
    presentationHint?: string;
    variablesReference: number;
    expensive: boolean;
    namedVariables?: number;
  }[] {
    const current = this.current;
    if (!current || frameId !== 1) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: LOCALS_REFERENCE,
        expensive: false,
        namedVariables: current.locals.length,
      },
    ];
  }

  variables(reference: number): DapVariable[] {
    if (reference === LOCALS_REFERENCE) return this.current?.locals ?? [];
    if (!this.references.has(reference)) return [];
    const value = this.references.get(reference);
    return childEntries(value).map((entry) => this.describe(entry.name, entry.value));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const current = this.current;
    if (!current) throw new Error('The debugger is not stopped');
    if (frameId !== undefined && frameId !== 1) {
      throw new Error('Only the top frame can be evaluated');
    }
    if (!current.evaluate) throw new Error('This stop has no evaluation context');
    this.evaluating = true;
    let value: unknown;
    try {
      value = current.evaluate(expression);
    } catch (error) {
      throw new Error(errorText(error));
    } finally {
      this.evaluating = false;
    }
    const described = describeValue(value);
    return {
      result: described.text,
      type: described.type,
      variablesReference: described.expandable ? this.addReference(value) : 0,
    };
  }

  /* -------------------------------- values -------------------------------- */

  private describeEntries(values: Record<string, unknown>): DapVariable[] {
    return Object.entries(values).map(([name, value]) => this.describe(name, value, name));
  }

  private describe(name: string, value: unknown, evaluateName?: string): DapVariable {
    const described = describeValue(value);
    return {
      name,
      value: described.text,
      type: described.type,
      variablesReference: described.expandable ? this.addReference(value) : 0,
      ...(evaluateName ? { evaluateName } : {}),
    };
  }

  private addReference(value: unknown): number {
    const reference = this.nextReference++;
    this.references.set(reference, value);
    return reference;
  }
}
