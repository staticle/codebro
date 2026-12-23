/**
 * Rust debug backend hosted in a Web Worker next to Miri.
 *
 * The fast Rust engine runs Miri (rustc's MIR interpreter) compiled to wasm,
 * and that shipped binary exposes no interpreter API - only WASI. So the
 * debugger instruments the program itself: every statement gets a probe that
 * prints a snapshot of the locals in scope plus Miri's own backtrace through
 * its `miri_get_backtrace`/`miri_resolve_frame` shims, then reads stdin. The
 * WASI shim (`wasi.ts`) turns that stdin read into the stop: while the wasm is
 * blocked inside `fd_read`, the DAP shell serves inspection requests from the
 * mailbox, and the probe returns the resume command.
 *
 * This is a source-level debugger: stops land on instrumented statements, the
 * frames are real interpreter frames, and the values are the real values at
 * that point - but there is no interpreter-state mutation and `evaluate` can
 * only look up names in the snapshot.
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
import type {
  BackendHost,
  DebugBackend,
  LaunchArguments,
  ResumeCommand,
} from '../../worker/backend';
import { instrumentRust } from './instrument';
import { loadMiriRuntime, type MiriRuntime } from './runtime';
import { directory, treeFromFiles, WasiShim } from './wasi';

export const languages: LanguageId[] = ['rust'];

const HIT_MARKER = '__CODEBRO_HIT__';
const FRAME_MARKER = '__CODEBRO_FRAME__';
/** Compile-retry budget when a probe's snapshot does not typecheck. */
const MAX_SNAPSHOT_RETRIES = 4;

/** One resolved interpreter frame printed by the probe. */
interface HitFrame {
  index: number;
  name: string;
  file: string;
  line: number;
  column: number;
}

/** The snapshot one probe printed, parsed from the guest's stdout. */
interface Hit {
  file: string;
  line: number;
  depth: number;
  locals: [string, string][];
  frames: HitFrame[];
}

interface Stop extends Hit {
  reason: string;
}

/** Thrown out of the wasm when a disconnect ends the session mid-stop. */
class DebugRunEnded extends Error {}

/**
 * Miri's command line: the same interpreter target the fast runner uses,
 * with the checks that make probing cheap and stdin available.
 */
function miriArgs(file: string): string[] {
  return [
    'miri',
    '--sysroot',
    '/sysroot',
    file,
    '--target',
    'x86_64-unknown-linux-gnu',
    '--edition',
    '2021',
    '-Zmir-opt-level=0',
    '-Zmiri-disable-stacked-borrows',
    '-Zmiri-disable-validation',
    '-Zmiri-permissive-provenance',
    '-Zmiri-preemption-rate=0',
    '-Zmiri-disable-isolation',
    '--color=never',
  ];
}

class RustDebugBackend implements DebugBackend {
  readonly languages = languages;

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: false,
    supportsSetVariable: false,
  };

  private host: BackendHost | null = null;
  private file = '';
  /** Name the guest sees for the source, e.g. `e2e-rust.rs`. */
  private fileLabel = 'main.rs';
  private source = '';
  private runtime: Promise<MiriRuntime> | null = null;
  /** Breakpoints by line of the debugged file. */
  private breakpoints = new Map<number, Breakpoint>();
  /** Statement lines the instrumentation placed probes on. */
  private probes: number[] = [];
  private stopOnEntry = false;
  private firstProbe = true;
  /** Active step request, compared against each probe's frames. */
  private step: { command: 'next' | 'stepIn' | 'stepOut'; line: number; frames: number } | null =
    null;
  private stop: Stop | null = null;
  /** Set by `disconnect`; the stopped probe resumes and ends the run. */
  private disconnected = false;
  /** Lines whose snapshot is omitted after a compile error. */
  private droppedSnapshots = new Set<number>();
  private pendingHit: Hit | null = null;
  private stdoutBuffer = '';
  private hitAnyProbe = false;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.fileLabel = args.file.slice(args.file.lastIndexOf('/') + 1) || 'main.rs';
    this.source = args.code;
    this.stopOnEntry = args.stopOnEntry === true;
    this.disconnected = false;
    this.droppedSnapshots.clear();
    this.breakpoints.clear();
    this.step = null;
    this.stop = null;
    this.probes = instrumentRust(this.source, this.fileLabel).probes.map((probe) => probe.line);
    this.runtime = loadMiriRuntime();
    await this.runtime;
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    const belongs = !file || file === this.file;
    // A breakpoint on a line without a probe slides to the next statement,
    // which is where a line-level debugger would stop anyway.
    const resolved = breakpoints.map((breakpoint) => ({
      breakpoint,
      line:
        belongs && !breakpoint.condition
          ? this.probes.find((probe) => probe >= breakpoint.line)
          : undefined,
    }));
    if (belongs) {
      this.breakpoints = new Map(
        resolved
          .filter((entry) => entry.line !== undefined)
          .map((entry) => [entry.line as number, entry.breakpoint]),
      );
    }
    return resolved.map(({ breakpoint, line }, index) => {
      if (!belongs) {
        return {
          id: index + 1,
          verified: false,
          line: breakpoint.line,
          message: `Breakpoints belong to ${this.file}`,
        };
      }
      if (breakpoint.condition) {
        return {
          id: index + 1,
          verified: false,
          line: breakpoint.line,
          message: 'Conditional breakpoints are not supported by the Rust wasm debugger',
        };
      }
      return {
        id: index + 1,
        verified: line !== undefined,
        line: line ?? breakpoint.line,
        ...(line === undefined
          ? { message: `No statement at or after line ${breakpoint.line}` }
          : {}),
      };
    });
  }

  async start(): Promise<void> {
    const runtime = await this.runtime;
    if (!runtime) throw new Error('The Rust runtime is not loaded');
    for (let attempt = 0; ; attempt++) {
      const stderr = { text: '' };
      const exitCode = await this.runOnce(runtime, stderr);
      if (
        attempt < MAX_SNAPSHOT_RETRIES &&
        exitCode !== 0 &&
        !this.hitAnyProbe &&
        this.dropFailingProbes(stderr.text)
      ) {
        continue;
      }
      const diagnostics = stderr.text.trim();
      if (diagnostics) this.host?.output(diagnostics, 'stderr');
      if (exitCode !== 0) {
        this.host?.output(`The Rust interpreter exited with code ${exitCode}.`, 'stderr');
      }
      return;
    }
  }

  disconnect(): void {
    this.disconnected = true;
    this.stop = null;
    this.step = null;
  }

  /* -------------------------------- running -------------------------------- */

  /** Instantiates Miri once and runs `_start`; returns its exit code. */
  private async runOnce(runtime: MiriRuntime, stderr: { text: string }): Promise<number> {
    const instrumented = instrumentRust(this.source, this.fileLabel, this.droppedSnapshots);
    this.pendingHit = null;
    this.stdoutBuffer = '';
    this.firstProbe = true;
    this.hitAnyProbe = false;
    const source = new TextEncoder().encode(instrumented.code);
    const shim = new WasiShim({
      args: miriArgs(this.fileLabel),
      preopens: [
        { path: '/tmp', tree: directory() },
        { path: '/sysroot', tree: treeFromFiles(runtime.sysroot) },
        { path: '/', tree: treeFromFiles(new Map([[this.fileLabel, source]])) },
      ],
      onStdout: (text) => this.onStdout(text),
      onStderr: (text) => {
        stderr.text += text;
      },
      readStdin: () => this.serveStdin(),
    });
    const instance = await WebAssembly.instantiate(runtime.module, shim.imports);
    try {
      return shim.start(instance);
    } catch (error) {
      if (error instanceof DebugRunEnded) return 0;
      throw error;
    } finally {
      this.flushOutput();
    }
  }

  /* ------------------------------ guest output ----------------------------- */

  private onStdout(text: string): void {
    this.stdoutBuffer += text;
    for (;;) {
      const newline = this.stdoutBuffer.indexOf('\n');
      if (newline < 0) return;
      const line = this.stdoutBuffer.slice(0, newline);
      this.stdoutBuffer = this.stdoutBuffer.slice(newline + 1);
      this.handleLine(line);
    }
  }

  private handleLine(line: string): void {
    if (line.startsWith(HIT_MARKER)) {
      const parsed = JSON.parse(line.slice(HIT_MARKER.length)) as Omit<Hit, 'frames'>;
      this.pendingHit = { ...parsed, frames: [] };
      return;
    }
    if (line.startsWith(FRAME_MARKER)) {
      const frame = JSON.parse(line.slice(FRAME_MARKER.length)) as HitFrame;
      this.pendingHit?.frames.push(frame);
      return;
    }
    this.host?.output(line);
  }

  private flushOutput(): void {
    const rest = this.stdoutBuffer;
    this.stdoutBuffer = '';
    if (rest) this.host?.output(rest);
  }

  /* --------------------------------- stops --------------------------------- */

  /**
   * Serves one stdin read of a probe. Not stopping hands back the resume
   * byte; stopping announces the stop, serves the mailbox and returns the
   * command the client chose.
   */
  private serveStdin(): string {
    const hit = this.pendingHit;
    this.pendingHit = null;
    if (!hit || this.disconnected) return '';
    this.hitAnyProbe = true;
    const reason = this.stopReason(hit);
    if (!reason) return 'c\n';
    this.stop = { ...hit, reason };
    let command: ResumeCommand = 'continue';
    try {
      command = this.host?.stopped(reason) ?? 'continue';
    } finally {
      this.stop = null;
    }
    this.resume(command, hit);
    if (this.disconnected) throw new DebugRunEnded();
    return 'c\n';
  }

  private stopReason(hit: Hit): string | null {
    const first = this.firstProbe;
    this.firstProbe = false;
    if (this.host?.pauseRequested()) return 'pause';
    if (this.breakpoints.has(hit.line)) return 'breakpoint';
    if (this.stepStops(hit)) return 'step';
    if (this.stopOnEntry && first) return 'entry';
    return null;
  }

  /** Whether the active step request ends at this probe. */
  private stepStops(hit: Hit): boolean {
    const step = this.step;
    if (!step) return false;
    if (step.command === 'stepIn') return true;
    if (step.command === 'stepOut') return hit.frames.length < step.frames;
    return hit.frames.length <= step.frames && hit.line !== step.line;
  }

  private resume(command: ResumeCommand, hit: Hit): void {
    if (command === 'continue') {
      this.step = null;
      return;
    }
    this.step = { command, line: hit.line, frames: hit.frames.length };
  }

  /* ------------------------------ compile retry ---------------------------- */

  /**
   * After a failed compile, empties the snapshot of every probe line named in
   * the diagnostics (a moved, borrowed or non-`Debug` local) and reports
   * whether anything changed.
   */
  private dropFailingProbes(stderr: string): boolean {
    let dropped = false;
    for (const match of stderr.matchAll(/-->\s+(\S+):(\d+):(\d+)/g)) {
      const [, file, line] = match;
      if (file.slice(file.lastIndexOf('/') + 1) !== this.fileLabel) continue;
      if (this.droppedSnapshots.has(Number(line))) continue;
      this.droppedSnapshots.add(Number(line));
      dropped = true;
    }
    return dropped;
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    return [{ id: 1, name: 'Rust (Miri)' }];
  }

  stackTrace(_threadId: number): DapStackTraceBody {
    const stop = this.stop;
    if (!stop) return { stackFrames: [], totalFrames: 0 };
    // The probe's own frames are debugger plumbing, not user frames.
    const frames = stop.frames.filter((frame) => !frame.name.startsWith('__codebro_'));
    const stackFrames = frames.map((frame, index) => ({
      id: index + 1,
      name: frame.name,
      ...(this.isUserFile(frame.file)
        ? { source: { name: this.fileLabel, path: this.file } }
        : {}),
      line: frame.line,
      column: frame.column || 1,
    }));
    return { stackFrames, totalFrames: stackFrames.length };
  }

  private isUserFile(file: string): boolean {
    return file.slice(file.lastIndexOf('/') + 1) === this.fileLabel;
  }

  scopes(frameId: number): DapScope[] {
    if (!this.stop || frameId !== 1) return [];
    return [
      {
        name: 'Locals',
        presentationHint: 'locals',
        variablesReference: 1,
        expensive: false,
      },
    ];
  }

  variables(variablesReference: number): DapVariable[] {
    if (!this.stop || variablesReference !== 1) return [];
    return this.stop.locals.map(([name, value]) => ({
      name,
      value,
      variablesReference: 0,
      evaluateName: name,
    }));
  }

  evaluate(expression: string, _frameId?: number): DapEvaluateBody {
    const name = expression.trim();
    const found = this.stop?.locals.find(([local]) => local === name);
    if (!found) {
      throw new Error(
        `The Rust wasm debugger can only evaluate variables in scope (no '${name}' at this stop)`,
      );
    }
    return { result: found[1], variablesReference: 0 };
  }
}

export function create(): DebugBackend {
  return new RustDebugBackend();
}
