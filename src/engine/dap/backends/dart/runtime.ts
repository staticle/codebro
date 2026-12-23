/**
 * The debug runtime the instrumented DDC module calls into.
 *
 * Every checkpoint reaches `probe`, which decides from cheap state (armed Dart
 * lines, pause flag, step mode) whether this position is a stop. A stop keeps
 * the probe's live locals and the Dart-mapped JavaScript stack, then blocks the
 * worker in `host.stopped` while the shell serves DAP requests from this state
 * through the shared mailbox. Inspection goes through the DDC runtime's
 * metadata API, so values are the real Dart objects, not a serialization.
 */
import type { Breakpoint } from '../../../../types';
import type {
  DapBreakpoint,
  DapEvaluateBody,
  DapScope,
  DapStackFrame,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, ResumeCommand } from '../../worker/backend';
import type { DartDebugger, DartEmbedder } from '../../../fast/dart-runtime';
import { evaluateDartExpression, type DartFrameServices } from './evaluate';
import { mapGeneratedPosition, type DartCheckpoint, type MapSegment } from './instrument';
import { dartChildEntries, describeDartValue, metadataOf } from './values';

/** URL the instrumented module is evaluated under, so its frames are recognizable. */
export const DART_MODULE_URL = 'codebro-dart-main.js';

/** Frames kept per stack. */
const MAX_FRAMES = 64;

const LOCALS_REFERENCE = 1;
const FIRST_REFERENCE = 1000;

interface DartProbeRuntimeOptions {
  host: BackendHost;
  /** DAP path of the Dart file under debug. */
  file: string;
  checkpoints: DartCheckpoint[];
  /** Decoded source map of the main module, for stack-frame mapping. */
  segments: MapSegment[][];
  embedder: DartEmbedder;
}

/** The scope handed to the debugger while stopped at one checkpoint. */
interface StopState {
  reason: string;
  checkpoint: DartCheckpoint;
  frames: DapStackFrame[];
  values: Record<string, unknown>;
  locals: DapVariable[];
}

interface StepState {
  mode: 'next' | 'stepIn' | 'stepOut';
  depth: number;
}

interface StackCapture {
  frames: DapStackFrame[];
  depth: number;
}

interface ParsedFrame {
  name: string;
  url: string;
  line: number;
  column: number;
}

/** V8 text stack frames, which are enough to find the instrumented module's frames. */
function parseStackFrames(text: string): ParsedFrame[] {
  const frames: ParsedFrame[] = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line.startsWith('at ')) continue;
    const body = line.slice(3);
    const named = /^(.*?)\s+\((.+?):(\d+):(\d+)\)$/.exec(body);
    if (named) {
      frames.push({ name: named[1], url: named[2], line: Number(named[3]), column: Number(named[4]) });
      continue;
    }
    const bare = /^(.+?):(\d+):(\d+)$/.exec(body);
    if (bare) {
      frames.push({ name: '', url: bare[1], line: Number(bare[2]), column: Number(bare[3]) });
    }
  }
  return frames;
}

/** DDC names carry the receiver path and a `$` disambiguator; show the Dart name. */
function dartFrameName(raw: string): string {
  let name = raw.replace(/\s*\[as [^\]]*\]$/, '');
  const dot = name.lastIndexOf('.');
  if (dot >= 0) name = name.slice(dot + 1);
  if (name.endsWith('$')) name = name.slice(0, -1);
  return name && name !== 'anonymous' ? name : 'main';
}

export class DartProbeRuntime {
  private readonly host: BackendHost;
  private readonly file: string;
  private readonly fileName: string;
  private readonly segments: MapSegment[][];
  private readonly debuggerApi: DartDebugger | null;
  private readonly checkpoints = new Map<number, DartCheckpoint>();

  /** Armed Dart lines, with the condition of the breakpoint that armed them. */
  private readonly targets = new Map<number, { condition?: string }>();
  private step: StepState | null = null;
  private pausePending = false;
  private entryPending = false;
  /** True while a stop is served, so probes in evaluated code cannot nest one. */
  private stopping = false;
  /** True while an expression from the debugger runs in the stopped frame. */
  private evaluating = false;
  private finished = false;

  private current: StopState | null = null;
  private references = new Map<number, unknown>();
  private nextReference = FIRST_REFERENCE;

  constructor(options: DartProbeRuntimeOptions) {
    this.host = options.host;
    this.file = options.file;
    this.fileName = options.file.slice(options.file.lastIndexOf('/') + 1) || options.file;
    this.segments = options.segments;
    this.debuggerApi = options.embedder.debugger ?? null;
    for (const checkpoint of options.checkpoints) {
      this.checkpoints.set(checkpoint.id, checkpoint);
    }
  }

  /** The object the instrumented module receives as `__codebro`. */
  facade(): {
    probe: (id: number, snapshot: () => Record<string, unknown>) => void;
  } {
    return { probe: (id, snapshot) => this.probe(id, snapshot) };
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

  disconnect(): void {
    this.finished = true;
    this.step = null;
    this.targets.clear();
  }

  /* ------------------------------ breakpoints ----------------------------- */

  /** The first checkpoint line at or after `line`, or null. */
  resolveLine(line: number): number | null {
    let resolved: number | null = null;
    for (const checkpoint of this.checkpoints.values()) {
      if (checkpoint.line < line) continue;
      if (resolved === null || checkpoint.line < resolved) resolved = checkpoint.line;
    }
    return resolved;
  }

  /**
   * Arms the checkpoints for the requested breakpoints and reports one DAP
   * breakpoint per request. Also served while stopped, so new breakpoints take
   * effect before the program resumes.
   */
  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const relevant = !file || file === this.file ? breakpoints : [];
    this.targets.clear();
    const resolved = new Map<Breakpoint, number>();
    for (const breakpoint of relevant) {
      const line = this.resolveLine(breakpoint.line);
      if (line === null) continue;
      resolved.set(breakpoint, line);
      this.targets.set(line, { condition: breakpoint.condition });
    }
    return breakpoints.map((breakpoint) => {
      if (file && file !== this.file) {
        return {
          verified: false,
          line: breakpoint.line,
          message: `This session only debugs ${this.fileName}.`,
        };
      }
      const line = resolved.get(breakpoint);
      if (line === undefined) {
        return {
          verified: false,
          line: breakpoint.line,
          message: 'No executable Dart code at or after this line.',
        };
      }
      if (line !== breakpoint.line) {
        return {
          verified: true,
          line,
          source: { path: this.file },
          message: `No executable Dart code on line ${breakpoint.line}; resolved to line ${line}.`,
        };
      }
      return { verified: true, line, source: { path: this.file } };
    });
  }

  /* -------------------------------- probes -------------------------------- */

  private probe(id: number, snapshot: () => Record<string, unknown>): void {
    if (this.finished || this.stopping || this.evaluating) return;
    const checkpoint = this.checkpoints.get(id);
    if (!checkpoint) return;
    if (this.host.pauseRequested()) this.pausePending = true;

    const forced = this.takeForcedReason();
    if (forced) {
      this.stop(checkpoint, forced, this.snapshotOf(snapshot));
      return;
    }

    const target = this.targets.get(checkpoint.line);
    if (target) {
      const values = this.snapshotOf(snapshot);
      if (this.conditionHolds(target.condition, values)) {
        this.stop(checkpoint, 'breakpoint', values);
        return;
      }
    }

    const capture = this.stepCapture();
    if (capture) this.stop(checkpoint, 'step', this.snapshotOf(snapshot), capture);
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

  private snapshotOf(snapshot: () => Record<string, unknown>): Record<string, unknown> {
    try {
      const values = snapshot();
      return values && typeof values === 'object' ? values : {};
    } catch {
      return {};
    }
  }

  private conditionHolds(condition: string | undefined, values: Record<string, unknown>): boolean {
    if (!condition) return true;
    this.evaluating = true;
    try {
      return Boolean(evaluateDartExpression(condition, this.frameServices(values)));
    } catch {
      // A broken condition must not hide the breakpoint.
      return true;
    } finally {
      this.evaluating = false;
    }
  }

  /** The stack capture when the active step reaches this checkpoint, or null. */
  private stepCapture(): StackCapture | null {
    const step = this.step;
    if (!step) return null;
    const capture = this.captureStack();
    if (!capture.frames.length) return null;
    const reached =
      step.mode === 'stepIn' ||
      (step.mode === 'next' && capture.depth <= step.depth) ||
      (step.mode === 'stepOut' && capture.depth < step.depth);
    return reached ? capture : null;
  }

  /* -------------------------------- stops --------------------------------- */

  private stop(
    checkpoint: DartCheckpoint,
    reason: string,
    values: Record<string, unknown>,
    capture?: StackCapture,
  ): void {
    const stack = capture ?? this.captureStack();
    const frames = stack.frames.length
      ? stack.frames
      : [
          {
            id: 1,
            name: 'main',
            source: { name: this.fileName, path: this.file },
            line: checkpoint.line,
            column: checkpoint.column,
          },
        ];
    // The checkpoint is the statement being entered: it is the authoritative
    // Dart position of the top frame.
    frames[0] = {
      ...frames[0],
      line: checkpoint.line,
      column: checkpoint.column,
      source: { name: this.fileName, path: this.file },
    };
    this.references = new Map();
    this.nextReference = FIRST_REFERENCE;
    this.current = {
      reason,
      checkpoint,
      frames,
      values,
      locals: Object.entries(values).map(([name, value]) => this.describe(name, value, name)),
    };
    this.stopping = true;
    let command: ResumeCommand = 'continue';
    try {
      command = this.host.stopped(reason, { description: `${this.fileName}:${checkpoint.line}` });
    } catch {
      command = 'continue';
    } finally {
      this.stopping = false;
      this.current = null;
    }
    this.applyResume(command, stack.depth);
  }

  private applyResume(command: ResumeCommand, depth: number): void {
    this.step = command === 'continue' ? null : { mode: command, depth };
  }

  /* -------------------------------- stack --------------------------------- */

  private captureStack(): StackCapture {
    const frames: DapStackFrame[] = [];
    const stack = new Error().stack;
    for (const parsed of parseStackFrames(typeof stack === 'string' ? stack : '')) {
      if (!parsed.url.startsWith(DART_MODULE_URL)) continue;
      if (frames.length >= MAX_FRAMES) break;
      const mapped = mapGeneratedPosition(this.segments, parsed.line, parsed.column);
      frames.push({
        id: frames.length + 1,
        name: dartFrameName(parsed.name),
        source: { name: this.fileName, path: this.file },
        line: mapped?.line ?? 1,
        column: mapped?.column ?? 1,
      });
    }
    return { frames, depth: frames.length };
  }

  /* ------------------------------ inspection ------------------------------ */

  threads(): DapThread[] {
    return [{ id: 1, name: 'Dart' }];
  }

  stackTrace(): DapStackTraceBody {
    const frames = this.current?.frames ?? [];
    return { stackFrames: frames, totalFrames: frames.length };
  }

  scopes(frameId: number): DapScope[] {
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
    return dartChildEntries(value, this.debuggerApi).map((entry) =>
      this.describe(entry.name, entry.value),
    );
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const current = this.current;
    if (!current) throw new Error('The debugger is not stopped');
    if (frameId !== undefined && frameId !== 1) {
      throw new Error('Only the top frame can be evaluated');
    }
    this.evaluating = true;
    let value: unknown;
    try {
      value = evaluateDartExpression(expression, this.frameServices(current.values));
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : String(error));
    } finally {
      this.evaluating = false;
    }
    const described = describeDartValue(value, this.debuggerApi);
    return {
      result: described.text,
      type: described.type,
      variablesReference: described.expandable ? this.addReference(value) : 0,
    };
  }

  /* -------------------------------- values -------------------------------- */

  private frameServices(values: Record<string, unknown>): DartFrameServices {
    return {
      lookup: (name) => {
        if (Object.prototype.hasOwnProperty.call(values, name)) return values[name];
        throw new Error(`Unknown name '${name}'`);
      },
      callMethod: (receiver, name, args) => this.callMethod(receiver, name, args),
      getIndex: (receiver, index) => this.getIndex(receiver, index),
      getProperty: (receiver, name) => this.getProperty(receiver, name),
    };
  }

  private callMethod(receiver: unknown, name: string, args: unknown[]): unknown {
    const debuggerApi = this.debuggerApi;
    if (!debuggerApi) throw new Error('The Dart runtime does not expose its debugger API');
    return debuggerApi.callInstanceMethod(receiver, name, args);
  }

  private getIndex(receiver: unknown, index: unknown): unknown {
    const metadata = metadataOf(receiver, this.debuggerApi);
    // The REPL dispatch has no `[]` selector: DDC compiles indexing to the
    // `_get` symbol, which `dsend` cannot name. List and Map expose the same
    // operation as ordinary methods instead.
    if (metadata?.runtimeKind === 'list') return this.callMethod(receiver, 'elementAt', [index]);
    if (metadata?.runtimeKind === 'map') return this.callMethod(receiver, 'get', [index]);
    try {
      return this.callMethod(receiver, '[]', [index]);
    } catch {
      // A JS-backed object still indexes like a JavaScript one.
      return (receiver as Record<number, unknown>)[index as number];
    }
  }

  private getProperty(receiver: unknown, name: string): unknown {
    const metadata = metadataOf(receiver, this.debuggerApi);
    if (name === 'length' && metadata && typeof metadata.length === 'number') {
      return metadata.length;
    }
    if (metadata === null) {
      // A primitive: its JS property (String.length, etc.) is the Dart one.
      return (receiver as Record<string, unknown>)[name];
    }
    try {
      const value = (receiver as Record<string, unknown>)[name];
      if (value !== undefined) return value;
    } catch {
      // A throwing getter; let Dart dispatch report it instead.
    }
    return this.callMethod(receiver, name, []);
  }

  private describe(name: string, value: unknown, evaluateName?: string): DapVariable {
    const described = describeDartValue(value, this.debuggerApi);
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
