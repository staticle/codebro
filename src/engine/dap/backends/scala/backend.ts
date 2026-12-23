/**
 * Scala debug backend: TeaVM-compiled Scala wasm under the wasm-idle LLDB +
 * WAMR wasm debug runtime, inside codebro's adapter worker.
 *
 * The Scala toolchain shipped in public/wasm/scala can only emit `.sjsir`
 * (its compiler was built for the Scala.js backend), while TeaVM consumes JVM
 * classfiles. In-page compilation of user Scala source is therefore blocked on
 * the compiler, not on the debugger. This backend proves the debugger half:
 * it debugs a prebuilt TeaVM-WASI module (MVP wasm + DWARF v5) and refuses
 * source that does not match the program baked into that module, instead of
 * pretending to compile it.
 *
 * `launch` calibrates TeaVM's module-absolute line-table addresses (see
 * `wasm-dwarf.ts`), loads the hash-checked LLDB/WAMR runtime and keeps the
 * module ready; `start` brings up the two nested workers and drives LLDB's DAP
 * handshake. Breakpoint stops block in `host.stopped`, where inspection
 * requests are answered synchronously over the DAP ring.
 */
import type { Breakpoint, LanguageId } from '../../../../types';
import { wasmAsset } from '../../../fast/assets';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../../protocol';
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from '../../worker/backend';
import { loadDebugRuntime, type LoadedDebugRuntime } from '../cpp/manifest';
import { LldbDebugSession, type StopInfo } from '../cpp/session';
import { calibrateTeavmDwarf } from './wasm-dwarf';
import fixtureSourceUrl from './fixtures/Main.scala?raw';
import fixtureModuleUrl from './fixtures/Main.wasm?url';

/**
 * The LLDB + WAMR debug runtime is language-agnostic and fetched for the C/C++
 * backend; the Scala session reuses the same hash-pinned deployment.
 */
const DEBUG_RUNTIME_BASE = `${wasmAsset('clang', 'debug-cpp')}/`;

/** Where LLDB sees the program under debug inside its wasm filesystem. */
const WORKSPACE_SOURCE = '/workspace/Main.scala';

const RESUME_COMMANDS: Record<ResumeCommand, 'continue' | 'next' | 'stepIn' | 'stepOut'> = {
  continue: 'continue',
  next: 'next',
  stepIn: 'stepIn',
  stepOut: 'stepOut',
};

/** The program compiled into `fixtures/Main.wasm`. */
const FIXTURE_SOURCE = fixtureSourceUrl;

interface ResolvedBreakpoint {
  verified: boolean;
  line?: number;
  id?: number;
  message?: string;
}

/** Normalizes line endings and trailing whitespace for source comparison. */
function normalizeSource(source: string): string {
  return source
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

async function loadFixtureModule(): Promise<Uint8Array> {
  const response = await fetch(fixtureModuleUrl);
  if (!response.ok) {
    throw new Error(`Could not load the Scala debug module: ${response.status} ${fixtureModuleUrl}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

class ScalaDebugBackend implements DebugBackend {
  readonly languages: readonly LanguageId[] = ['scala'];

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsTerminateRequest: true,
  };

  private host: BackendHost | null = null;
  private file = '';
  private module: Uint8Array | null = null;
  private runtime: LoadedDebugRuntime | null = null;
  private session: LldbDebugSession | null = null;
  private readonly breakpoints = new Map<string, Breakpoint[]>();
  /** Greater than zero while `host.stopped` is on the stack. */
  private stoppedDepth = 0;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    if (normalizeSource(args.code) !== normalizeSource(FIXTURE_SOURCE)) {
      throw new Error(
        'The Scala wasm debugger cannot compile source in-page yet: the shipped Scala ' +
          'compiler emits Scala.js IR only and TeaVM needs JVM classfiles. This build can ' +
          'debug only the bundled Main.scala program.',
      );
    }
    const baseUrl = new URL(DEBUG_RUNTIME_BASE, globalThis.location.href);
    // Both halves are independent and slow: the 43 MB debug runtime downloads
    // while the fixture module is read and calibrated.
    const [raw, runtime] = await Promise.all([loadFixtureModule(), loadDebugRuntime(baseUrl)]);
    const calibration = calibrateTeavmDwarf(raw);
    if (calibration.adjustment !== 0) {
      host.output(
        `Scala DWARF calibration: shifted ${calibration.sequences} line sequences by ` +
          `${calibration.adjustment}`,
        'console',
      );
    }
    this.module = calibration.module;
    this.runtime = runtime;
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.breakpoints.set(file, breakpoints.map((breakpoint) => ({ ...breakpoint })));
    const lines = breakpoints
      .map((breakpoint) => breakpoint.line)
      .filter((line) => Number.isSafeInteger(line) && line > 0);
    const session = this.session;
    if (session && this.stoppedDepth > 0) {
      const resolved = session.setBreakpointsSync(WORKSPACE_SOURCE, lines);
      return this.mergeResolved(breakpoints, resolved);
    }
    if (session) {
      void session
        .setBreakpoints(WORKSPACE_SOURCE, lines)
        .catch((error: unknown) => this.diagnostic(`lldb setBreakpoints failed: ${errorText(error)}`));
    }
    return breakpoints.map((breakpoint, index) => ({
      id: index + 1,
      verified: false,
      line: breakpoint.line,
    }));
  }

  async start(): Promise<void> {
    const module = this.module;
    const runtime = this.runtime;
    if (!module || !runtime) throw new Error('The Scala debugger was not launched');
    const lines = [...new Set(
      [...this.breakpoints.values()]
        .flat()
        .map((breakpoint) => breakpoint.line)
        .filter((line) => Number.isSafeInteger(line) && line > 0),
    )];
    const session = new LldbDebugSession({
      runtime,
      module,
      sources: [{ path: WORKSPACE_SOURCE, content: FIXTURE_SOURCE }],
      breakpoints: lines.length === 0 ? [] : [{ path: WORKSPACE_SOURCE, lines }],
      onOutput: (channel, text) => {
        if (channel === 'console') this.host?.output(text, 'console');
        else this.host?.output(text, channel);
      },
      onStop: (info) => this.handleStop(info),
      onDiagnostic: (line) => this.diagnostic(line),
    });
    this.session = session;
    try {
      await session.initialize();
      // The page's pause request cannot travel as a message while the target
      // runs, so the shell only sets a mailbox flag; poll it and interrupt
      // LLDB. The interval cannot fire while a stop blocks in host.stopped.
      let pausing = false;
      const pausePoll = setInterval(() => {
        if (pausing || !this.host?.pauseRequested()) return;
        pausing = true;
        void session
          .requestPause()
          .catch((error: unknown) => this.diagnostic(`lldb pause failed: ${errorText(error)}`))
          .finally(() => {
            pausing = false;
          });
      }, 25);
      try {
        const exitCode = await session.waitForTermination();
        if (exitCode !== null && exitCode !== 0) {
          this.host?.output(`Process exited with code ${exitCode}`, 'stderr');
        }
      } finally {
        clearInterval(pausePoll);
      }
    } finally {
      if (this.session === session) this.session = null;
    }
  }

  async disconnect(): Promise<void> {
    const session = this.session;
    this.session = null;
    if (session) await session.disconnect();
  }

  /* ---------------------------- sync inspection --------------------------- */

  threads(): DapThread[] {
    const body = this.requireSession().requestThreadsSync() as { threads?: DapThread[] };
    return body?.threads ?? [];
  }

  stackTrace(threadId: number): DapStackTraceBody {
    const body = this.requireSession().requestStackTraceSync(threadId) as DapStackTraceBody | undefined;
    const stackFrames = (body?.stackFrames ?? []).map((frame) => ({
      ...frame,
      name: frameName(frame.name),
      source: this.mapSource(frame.source),
    }));
    return {
      stackFrames,
      ...(body?.totalFrames === undefined ? {} : { totalFrames: body.totalFrames }),
    };
  }

  scopes(frameId: number): DapScope[] {
    const body = this.requireSession().requestScopesSync(frameId) as { scopes?: DapScope[] };
    return body?.scopes ?? [];
  }

  variables(variablesReference: number): DapVariable[] {
    const body = this.requireSession().requestVariablesSync(variablesReference) as {
      variables?: DapVariable[];
    };
    return (body?.variables ?? []).map((variable) => ({
      ...variable,
      variablesReference: variable.variablesReference ?? 0,
    }));
  }

  evaluate(expression: string, frameId?: number): DapEvaluateBody {
    const body = this.requireSession().requestEvaluateSync(expression, frameId) as
      | Partial<DapEvaluateBody>
      | undefined;
    return {
      result: body?.result ?? '',
      ...(body?.type === undefined ? {} : { type: body.type }),
      variablesReference: body?.variablesReference ?? 0,
    };
  }

  /* -------------------------------- helpers ------------------------------- */

  private requireSession(): LldbDebugSession {
    if (!this.session) throw new Error('The Scala debug session is not running');
    return this.session;
  }

  private handleStop(info: StopInfo): void {
    const host = this.host;
    const session = this.session;
    if (!host || !session) return;
    this.stoppedDepth += 1;
    try {
      const resume = host.stopped(info.reason, {
        ...(info.threadId === undefined ? {} : { threadId: info.threadId }),
        ...(info.description === undefined ? {} : { description: info.description }),
      });
      // A disconnect served from the mailbox already tore the session down.
      if (!session.isDisconnecting) session.resume(RESUME_COMMANDS[resume], info.threadId);
    } finally {
      this.stoppedDepth -= 1;
    }
  }

  private mergeResolved(
    requested: Breakpoint[],
    resolved: ResolvedBreakpoint[],
  ): DapBreakpoint[] {
    return requested.map((breakpoint, index) => {
      const entry = resolved[index];
      if (!entry) return { id: index + 1, verified: false, line: breakpoint.line };
      return {
        ...(entry.id === undefined ? { id: index + 1 } : { id: entry.id }),
        verified: entry.verified === true,
        line: entry.line ?? breakpoint.line,
        ...(entry.message === undefined ? {} : { message: entry.message }),
      };
    });
  }

  private mapSource(
    source: { name?: string; path?: string } | undefined,
  ): { name: string; path: string } | undefined {
    if (!source) return undefined;
    const path = source.path;
    if (path === WORKSPACE_SOURCE || path === 'Main.scala' || path?.endsWith('/Main.scala')) {
      const name = this.file.slice(this.file.lastIndexOf('/') + 1) || this.file;
      return { name, path: this.file };
    }
    return path === undefined ? undefined : { name: source.name ?? path, path };
  }

  private diagnostic(line: string): void {
    this.host?.output(line, 'console');
  }
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * The dock's frame name is the function name; LLDB renders the full signature
 * (`search(int[], int, int, Map)`). Strip one trailing parameter list, keeping operator
 * names and lambdas intact.
 */
function frameName(name: string): string {
  const match = /^(.*?)\(([^()]*)\)$/.exec(name);
  if (!match) return name;
  const head = match[1];
  if (/(^|::)operator$/.test(head) || head.includes('lambda')) return name;
  return head;
}

export function create(_language: LanguageId): DebugBackend {
  return new ScalaDebugBackend();
}
