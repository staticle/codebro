/**
 * Contract for a wasm-hosted debug backend.
 *
 * A backend owns one language's runtime: it loads the same wasm runtime the
 * fast runner uses, installs the debug hooks the runtime offers (trace
 * functions, interpreter debugger APIs, …) and answers DAP requests from the
 * shell. It never speaks DAP framing itself; `shell.ts` owns sequencing.
 */
import type { Breakpoint, LanguageId, Problem } from '../../../types';
import type {
  DapBreakpoint,
  DapCapabilities,
  DapEvaluateBody,
  DapScope,
  DapStackFrame,
  DapStackTraceBody,
  DapThread,
  DapVariable,
} from '../protocol';

/** What `launch` receives, mirroring the in-guest adapter's launch arguments. */
export interface LaunchArguments {
  language: LanguageId;
  /** Workspace path of the file being debugged, e.g. `/work/solution.go`. */
  file: string;
  /** Source text under debug, read lazily by the client. */
  code: string;
  /** Problem metadata when the session comes from a problem workspace. */
  problem?: Problem;
  stopOnEntry?: boolean;
}

/** Commands that leave a stopped runtime. */
export type ResumeCommand = 'continue' | 'next' | 'stepIn' | 'stepOut';

/** Services the shell provides to the backend. */
export interface BackendHost {
  /** Sends one DAP event to the page. */
  emit(event: string, body?: unknown): void;
  /** Sends program output as a DAP `output` event. */
  output(text: string, category?: 'stdout' | 'stderr' | 'console'): void;
  /**
   * Publishes a stop and blocks until the page resumes the debuggee. While
   * blocked, DAP requests are served from the runtime state through the
   * backend's inspection methods.
   */
  stopped(reason: string, details?: { description?: string; threadId?: number }): ResumeCommand;
  /**
   * Whether the page asked to pause. A hook that runs while the program is
   * executing polls this and turns a true into a `stopped('pause')`.
   */
  pauseRequested(): boolean;
}

/**
 * One language's debugger.
 *
 * `launch` and `start` run with the worker's event loop free; every method
 * marked synchronous may be called from inside the stopped hook, where
 * promises cannot settle. Backends must keep those methods synchronous.
 */
export interface DebugBackend {
  readonly languages: readonly LanguageId[];
  /** Capabilities answered to `initialize`. */
  readonly capabilities?: DapCapabilities;
  /**
   * Loads the runtime ahead of a launch, while the user is still in the dock.
   * `code` is the source a launch would carry, when the caller knows it.
   * Optional and best effort: a failure is reported by `launch` instead.
   */
  prewarm?(code?: string): Promise<void> | void;
  /** Loads the runtime and compiles the program; user code must not run yet. */
  launch(args: LaunchArguments, host: BackendHost): Promise<void>;
  /** Applies breakpoints (also served while stopped). */
  setBreakpoints(file: string, breakpoints: Breakpoint[]): DapBreakpoint[];
  /** Runs the program after `configurationDone`; resolves when it finishes. */
  start(): Promise<void>;
  /** Tears the runtime down. */
  disconnect(): void | Promise<void>;

  /* Sync inspection while stopped. */
  threads(): DapThread[];
  stackTrace(threadId: number): DapStackTraceBody;
  scopes(frameId: number): DapScope[];
  variables(variablesReference: number): DapVariable[];
  evaluate(expression: string, frameId?: number): DapEvaluateBody;
}

export type { DapStackFrame };
