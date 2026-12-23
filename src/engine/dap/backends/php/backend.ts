/**
 * PHP debug backend hosted in a worker.
 *
 * The vendored php-wasm build is PHP 8.4 with the embed SAPI, vrzno and the
 * tokenizer, but without Xdebug (checked with `get_loaded_extensions()` and by
 * searching the wasm binary), so there is no DBGp endpoint to bridge. Instead
 * this backend instruments the program with same-line probes (see
 * `instrument.ts`): every probe runs in the user's scope and calls a JS hook
 * through vrzno. The hook decides whether the probe is a DAP stop, and while
 * stopped it blocks `host.stopped`, which serves inspection requests from the
 * snapshot the probe handed over.
 *
 * A php-wasm rebuild with Xdebug would replace the probes with a real
 * DBGp<->DAP bridge; until then this keeps breakpoints, stepping, frames,
 * locals and evaluation working without any unkernel guest.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
import { normalizePhpSource } from '../../../fast/php-harness';
import {
  createLineBuffer,
  loadPhpRuntime,
  outputText,
  type LineBuffer,
  type PhpRuntime,
} from '../../../fast/php-runtime';
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from '../../worker/backend';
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
import { instrumentPhp, parsePhpTokens } from './instrument';
import { PHP_PREAMBLE } from './preamble';

const languages: LanguageId[] = ['php'];

/** One frame of PHP's debug_backtrace, normalized by the preamble. */
interface PhpFrame {
  name: string;
  file: string;
  line: number;
}

/** One value in the snapshot the preamble serializes, with nested children. */
interface SnapshotNode {
  name: string;
  type: string;
  value: string;
  children: SnapshotNode[];
  /** DAP variablesReference assigned when the node is a container. */
  reference?: number;
}

/** The paused state the inspection methods answer from. */
interface StopState {
  line: number;
  reason: string;
  frames: DapStackFrame[];
  locals: SnapshotNode[];
  evaluate: ((expression: string) => SnapshotNode) | null;
}

type StepMode = 'next' | 'stepIn' | 'stepOut';

/** What PHP's probe function receives back from the hook. */
type ProbeAction = boolean | 'terminate';

/** A PHP closure exposed through vrzno: evaluates an expression in the stopped scope. */
type PhpEvaluate = (expression: string) => unknown;

/**
 * Decodes text PHP sent through vrzno.
 *
 * String arguments cannot cross the boundary: the wasm memory is a
 * SharedArrayBuffer and the browser's TextDecoder refuses shared views, so the
 * preamble sends UTF-8 bytes as an array of integers instead.
 */
function decodeText(value: unknown): string {
  if (typeof value === 'string') return value;
  const bytes: number[] = [];
  if (Array.isArray(value)) {
    for (const entry of value) bytes.push(Number(entry));
  } else if (value && typeof value === 'object') {
    for (const entry of Object.values(value as Record<string, unknown>)) {
      bytes.push(Number(entry));
    }
  }
  return new TextDecoder().decode(new Uint8Array(bytes.filter((byte) => Number.isFinite(byte))));
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1) || path;
}

/**
 * One open PHP block with a `<?php` open tag, so the preamble and the probes
 * can be inserted as PHP even when the editor content started with `<?=`.
 */
function normalizeSource(code: string): string {
  const opened = normalizePhpSource(code);
  if (opened.startsWith('<?=')) return `<?php echo ${opened.slice(3)}`;
  if (!/^<\?php/i.test(opened)) return `<?php ${opened.replace(/^<\?/, '')}`;
  return opened;
}

class PhpDebugBackend implements DebugBackend {
  readonly languages = languages;
  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
  };

  private host: BackendHost | null = null;
  private runtime: PhpRuntime | null = null;
  private file = '/work/solution.php';
  private program = '';
  /** Lines a probe can report, ascending; breakpoints resolve to these. */
  private stopLines: number[] = [];
  private requestedBreakpoints: Breakpoint[] = [];
  /** Requested breakpoint line -> the stop line it resolves to. */
  private effectiveLines = new Map<number, number>();
  /** Stop lines that have a breakpoint; checked on the hot path. */
  private hitLines = new Set<number>();
  private stopOnEntry = false;
  private entryPending = false;
  /** The page asked to pause; consumed by the next probe that can stop. */
  private pausePending = false;

  private current: StopState | null = null;
  private stepMode: StepMode | null = null;
  private stepDepth = 0;
  private lastStopLine = 0;
  /** True while a stop is being served, so probes in evaluated code cannot nest one. */
  private stopping = false;
  private terminated = false;

  private references = new Map<number, SnapshotNode[]>();
  private nextReference = 2;

  private stdout: LineBuffer | null = null;
  private stderr: LineBuffer | null = null;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file || this.file;
    this.stopOnEntry = args.stopOnEntry ?? false;
    this.entryPending = this.stopOnEntry;

    const runtime = await loadPhpRuntime();
    this.runtime = runtime;
    this.stdout = createLineBuffer((line) => host.output(line));
    this.stderr = createLineBuffer((line) => host.output(line, 'stderr'));
    runtime.onoutput = (event) => this.stdout?.push(outputText(event));
    runtime.onerror = (event) => this.stderr?.push(outputText(event));
    runtime.shared.__codebro_hook = (
      line: number,
      snapshot: unknown,
      frames: unknown,
      evaluate: PhpEvaluate | null,
    ): ProbeAction => this.onProbe(line, snapshot, frames, evaluate);

    const source = normalizeSource(args.code);
    const tokens = parsePhpTokens(await runtime.tokenize(source));
    if (!tokens) {
      // A tokenizer failure must not cost the program: run it unmodified.
      this.program = source;
      this.stopLines = [];
    } else {
      const instrumented = instrumentPhp(tokens, PHP_PREAMBLE);
      this.program = instrumented.code;
      this.stopLines = instrumented.stopLines;
    }
    this.recomputeBreakpoints();
  }

  async start(): Promise<void> {
    const runtime = this.runtime;
    if (!runtime) throw new Error('The PHP debugger was not launched');
    try {
      await runtime.run(this.program);
    } finally {
      this.flushOutput();
      runtime.onoutput = null;
      runtime.onerror = null;
    }
  }

  disconnect(): void {
    this.terminated = true;
    this.current = null;
    this.flushOutput();
    if (this.runtime) {
      this.runtime.onoutput = null;
      this.runtime.onerror = null;
    }
  }

  private flushOutput(): void {
    this.stdout?.flush();
    this.stderr?.flush();
  }

  /* ------------------------------ breakpoints ----------------------------- */

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    if (!file || file === this.file) {
      this.requestedBreakpoints = breakpoints;
      this.recomputeBreakpoints();
    }
    return breakpoints.map((breakpoint, index) => this.describeBreakpoint(file, breakpoint, index));
  }

  private describeBreakpoint(file: string, breakpoint: Breakpoint, index: number): DapBreakpoint {
    if (file && file !== this.file) {
      return {
        verified: false,
        line: breakpoint.line,
        message: `This session only debugs ${baseName(this.file)}.`,
      };
    }
    if (breakpoint.condition || breakpoint.logMessage) {
      return {
        verified: false,
        line: breakpoint.line,
        message: 'Conditional breakpoints and logpoints need Xdebug, which this php-wasm build lacks.',
      };
    }
    const effective = this.effectiveLines.get(breakpoint.line);
    if (effective === undefined) {
      return {
        verified: false,
        line: breakpoint.line,
        message: 'No executable statement at or after this line.',
      };
    }
    return { verified: true, id: index + 1, line: breakpoint.line, source: { path: this.file } };
  }

  /** Resolves each requested line to the next line a probe can report. */
  private recomputeBreakpoints(): void {
    this.effectiveLines.clear();
    for (const breakpoint of this.requestedBreakpoints) {
      if (breakpoint.condition || breakpoint.logMessage) continue;
      const target = this.stopLines.find((line) => line >= breakpoint.line);
      if (target !== undefined) this.effectiveLines.set(breakpoint.line, target);
    }
    this.hitLines = new Set(this.effectiveLines.values());
  }

  /* --------------------------- the runtime hook --------------------------- */

  /**
   * Called from PHP for every probe. The first call for a probe carries no
   * locals: it is the cheap hot-path check. Only when that returns true does
   * the probe pay for a snapshot and call again, and only that second call can
   * publish a stop.
   */
  private onProbe(
    line: number,
    snapshot: unknown,
    framesJson: unknown,
    evaluate: PhpEvaluate | null,
  ): ProbeAction {
    if (this.terminated) return 'terminate';
    if (this.stopping) return false;
    if (snapshot === null) return this.maybeStop(line);
    return this.publishStop(line, snapshot, framesJson, evaluate);
  }

  /** Phase one: should this probe take the expensive snapshot at all? */
  private maybeStop(line: number): boolean {
    // One flag check per probe; the shell clears the flag when it is read.
    if (this.host?.pauseRequested()) this.pausePending = true;
    if (this.stopOnEntry && this.entryPending) return true;
    if (this.pausePending) return true;
    if (this.hitLines.has(line)) return true;
    return this.stepMode !== null;
  }

  /** Phase two: decide with frames, publish the stop and wait for the resume. */
  private publishStop(
    line: number,
    snapshot: unknown,
    framesJson: unknown,
    evaluate: PhpEvaluate | null,
  ): boolean {
    const phpFrames = this.parseFrames(decodeText(framesJson));
    const depth = phpFrames.length;
    const reason = this.stopReason(line, depth);
    if (!reason) return false;

    const locals = this.parseSnapshot(decodeText(snapshot));
    this.current = {
      line,
      reason,
      frames: this.mapFrames(line, phpFrames),
      locals,
      evaluate: evaluate
        ? (expression) => this.parseSnapshotNode(decodeText(evaluate(expression)))
        : null,
    };
    this.references = new Map();
    this.nextReference = 2;
    this.registerNodes(locals);
    this.serveStop(reason, line, depth);
    return true;
  }

  /** Blocks in the shell until the page resumes, then applies the command. */
  private serveStop(reason: string, line: number, depth: number): void {
    this.stopping = true;
    let command: ResumeCommand;
    try {
      command =
        this.host?.stopped(reason, { description: `${baseName(this.file)}:${line}` }) ?? 'continue';
    } finally {
      this.stopping = false;
    }
    this.current = null;
    this.applyResume(command, depth, line);
  }

  /** Whether this probe becomes a visible stop, and its DAP reason. */
  private stopReason(line: number, depth: number): string | null {
    if (this.stopOnEntry && this.entryPending) {
      this.entryPending = false;
      return 'entry';
    }
    if (this.hitLines.has(line)) return 'breakpoint';
    if (this.pausePending) {
      this.pausePending = false;
      return 'pause';
    }
    if (this.stepMode === 'stepIn') return 'step';
    if (this.stepMode === 'next') {
      if (depth < this.stepDepth) return 'step';
      if (depth === this.stepDepth && line !== this.lastStopLine) return 'step';
    }
    if (this.stepMode === 'stepOut' && depth < this.stepDepth) return 'step';
    return null;
  }

  private applyResume(command: ResumeCommand, depth: number, line: number): void {
    this.lastStopLine = line;
    if (command === 'continue') {
      this.stepMode = null;
      return;
    }
    this.stepMode = command;
    this.stepDepth = depth;
  }

  /** Maps PHP's backtrace onto DAP frames. */
  private mapFrames(line: number, phpFrames: PhpFrame[]): DapStackFrame[] {
    // debug_backtrace runs at the probe call site, so frame 0 is the function
    // holding the probe (or nothing at the top level) and callers follow.
    const frames: DapStackFrame[] = phpFrames.map((frame, index) => ({
      id: index + 1,
      name: frame.name || 'main',
      source: { name: baseName(this.file), path: this.file },
      // The probe sits after the previous statement but reports the next one,
      // so only the top frame uses the reported line; callers already carry
      // their call-site line.
      line: index === 0 ? line : frame.line || line,
      column: 1,
    }));
    if (frames.length === 0) {
      frames.push({
        id: 1,
        name: 'main',
        source: { name: baseName(this.file), path: this.file },
        line,
        column: 1,
      });
    }
    return frames;
  }

  private parseFrames(framesJson: string): PhpFrame[] {
    if (!framesJson) return [];
    try {
      const parsed = JSON.parse(framesJson) as unknown;
      return Array.isArray(parsed) ? (parsed as PhpFrame[]) : [];
    } catch {
      return [];
    }
  }

  /* ----------------------------- inspection ------------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'PHP' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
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
        variablesReference: 1,
        expensive: false,
        namedVariables: current.locals.length,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    const nodes =
      variablesReference === 1
        ? (this.current?.locals ?? [])
        : (this.references.get(variablesReference) ?? []);
    return nodes.map((node) => this.toVariable(node));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const current = this.current;
    if (!current) throw new Error('The debugger is not stopped');
    if (frameId !== undefined && frameId !== 1) {
      throw new Error('Only the top frame can be evaluated');
    }
    const evaluate = current.evaluate;
    if (!evaluate) throw new Error('This stop has no evaluation context');
    const node = evaluate(expression);
    if (node.type === 'error') throw new Error(node.value);
    if (node.children.length > 0) {
      node.reference = this.nextReference++;
      this.references.set(node.reference, node.children);
      this.registerNodes(node.children);
    }
    return { result: node.value, type: node.type, variablesReference: node.reference ?? 0 };
  }

  private toVariable(node: SnapshotNode): DapVariable {
    return {
      name: node.name,
      value: node.value,
      type: node.type,
      variablesReference: node.reference ?? 0,
    };
  }

  /** Assigns a variablesReference to every container, recursively. */
  private registerNodes(nodes: SnapshotNode[]): void {
    for (const node of nodes) {
      if (!node.children || node.children.length === 0) continue;
      node.reference = this.nextReference++;
      this.references.set(node.reference, node.children);
      this.registerNodes(node.children);
    }
  }

  private parseSnapshot(snapshot: string): SnapshotNode[] {
    try {
      const parsed = JSON.parse(snapshot) as unknown;
      return Array.isArray(parsed) ? (parsed as SnapshotNode[]) : [];
    } catch {
      return [];
    }
  }

  private parseSnapshotNode(descriptor: string): SnapshotNode {
    try {
      return JSON.parse(descriptor) as SnapshotNode;
    } catch {
      return { name: '', type: 'error', value: 'Unreadable evaluate result', children: [] };
    }
  }
}

export function create(): DebugBackend {
  return new PhpDebugBackend();
}
