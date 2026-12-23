/**
 * C/C++ debug backend: clang-wasm compilation plus the wasm-idle LLDB + WAMR
 * wasm debug runtime, all inside codebro's adapter worker.
 *
 * One backend serves both languages - the runtime is language-agnostic and
 * only the compile language differs - so `create(language)` decides whether
 * the debuggee is compiled as C or C++.
 *
 * `launch` compiles the dock's source with full DWARF (`debugMode: 'lldb'`)
 * and loads the hash-checked debug runtime; `start` brings up the two nested
 * workers and drives LLDB's DAP handshake. Breakpoint stops block in
 * `host.stopped`, where inspection requests are answered synchronously over
 * the DAP ring, exactly as codebro's shell expects.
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
import type {
  BackendHost,
  DebugBackend,
  LaunchArguments,
  ResumeCommand,
} from '../../worker/backend';
import { compileDebugArtifact, type CompileDebugResult } from './compile';
import { loadDebugRuntime, type LoadedDebugRuntime } from './manifest';
import { LldbDebugSession, type StopInfo } from './session';

/** Where the debug runtime assets are served from (public/wasm/clang/debug-cpp). */
const DEBUG_RUNTIME_BASE = `${wasmAsset('clang', 'debug-cpp')}/`;

const RESUME_COMMANDS: Record<ResumeCommand, 'continue' | 'next' | 'stepIn' | 'stepOut'> = {
  continue: 'continue',
  next: 'next',
  stepIn: 'stepIn',
  stepOut: 'stepOut',
};

interface ResolvedBreakpoint {
  verified: boolean;
  line?: number;
  id?: number;
  message?: string;
}

class ClangDebugBackend implements DebugBackend {
  readonly languages: readonly LanguageId[];

  /** The language this session was created for: `c` or `cpp`. */
  private readonly language: LanguageId;

  constructor(language: LanguageId) {
    this.language = language;
    this.languages = [language];
  }

  readonly capabilities: DapCapabilities = {
    supportsConfigurationDoneRequest: true,
    supportsEvaluateForHovers: true,
    supportsTerminateRequest: true,
  };

  private host: BackendHost | null = null;
  private file = '';
  private code = '';
  private sourcePath = '';
  private artifact: CompileDebugResult | null = null;
  private runtime: LoadedDebugRuntime | null = null;
  private session: LldbDebugSession | null = null;
  private readonly breakpoints = new Map<string, Breakpoint[]>();
  /** Greater than zero while `host.stopped` is on the stack. */
  private stoppedDepth = 0;

  /* ------------------------------- lifecycle ------------------------------ */

  async launch(args: LaunchArguments, host: BackendHost): Promise<void> {
    this.host = host;
    this.file = args.file;
    this.code = args.code;
    const fallback = this.language === 'c' ? 'main.c' : 'main.cpp';
    const name = args.file.slice(args.file.lastIndexOf('/') + 1) || fallback;
    this.sourcePath = `/workspace/${name}`;
    const baseUrl = new URL(DEBUG_RUNTIME_BASE, globalThis.location.href);
    // Both halves are independent and slow: compile with clang while the
    // 43 MB debug runtime downloads.
    const [artifact, runtime] = await Promise.all([
      compileDebugArtifact(args.code, name, this.language),
      loadDebugRuntime(baseUrl),
    ]);
    this.artifact = artifact;
    this.runtime = runtime;
  }

  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[] {
    this.breakpoints.set(file, breakpoints.map((breakpoint) => ({ ...breakpoint })));
    const lines = breakpoints
      .map((breakpoint) => breakpoint.line)
      .filter((line) => Number.isSafeInteger(line) && line > 0);
    const session = this.session;
    if (session && this.stoppedDepth > 0) {
      const resolved = session.setBreakpointsSync(this.sourcePath, lines);
      return this.mergeResolved(breakpoints, resolved);
    }
    if (session) {
      void session
        .setBreakpoints(this.sourcePath, lines)
        .catch((error: unknown) => this.diagnostic(`lldb setBreakpoints failed: ${errorText(error)}`));
    }
    // Before the session exists (or while it runs) LLDB cannot confirm the
    // lines yet; its breakpoint events are forwarded once it can.
    return breakpoints.map((breakpoint, index) => ({
      id: index + 1,
      verified: false,
      line: breakpoint.line,
    }));
  }

  async start(): Promise<void> {
    const artifact = this.artifact;
    const runtime = this.runtime;
    if (!artifact || !runtime) throw new Error(`The ${this.label} debugger was not launched`);
    const lines = [...new Set(
      [...this.breakpoints.values()]
        .flat()
        .map((breakpoint) => breakpoint.line)
        .filter((line) => Number.isSafeInteger(line) && line > 0),
    )];
    const session = new LldbDebugSession({
      runtime,
      module: artifact.bytes,
      ...(artifact.debug?.moduleSha256 ? { moduleSha256: artifact.debug.moduleSha256 } : {}),
      sources: [{ path: this.sourcePath, content: this.code }],
      breakpoints: lines.length === 0 ? [] : [{ path: this.sourcePath, lines }],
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
    if (!this.session) throw new Error(`The ${this.label} debug session is not running`);
    return this.session;
  }

  /** Display name of the language under debug. */
  private get label(): string {
    return this.language === 'c' ? 'C' : 'C++';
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

  private mapSource(source: { name?: string; path?: string } | undefined): { name: string; path: string } | undefined {
    if (!source) return undefined;
    if (source.path === this.sourcePath || source.path?.startsWith('/workspace/')) {
      const name = this.file.slice(this.file.lastIndexOf('/') + 1) || this.file;
      return { name, path: this.file };
    }
    return source.path === undefined ? undefined : { name: source.name ?? source.path, path: source.path };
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
 * (`compute(int, int)`). Strip one trailing parameter list, keeping operator
 * names and lambdas intact.
 */
function frameName(name: string): string {
  const match = /^(.*?)\(([^()]*)\)$/.exec(name);
  if (!match) return name;
  const head = match[1];
  if (/(^|::)operator$/.test(head) || head.includes('lambda')) return name;
  return head;
}

export function create(language: LanguageId): DebugBackend {
  return new ClangDebugBackend(language);
}
