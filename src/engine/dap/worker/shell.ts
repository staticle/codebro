/**
 * DAP adapter shell inside a debug worker.
 *
 * It owns DAP sequencing, request dispatch and the stopped-mode loop: when a
 * backend hook hits a breakpoint it calls `host.stopped`, which blocks the
 * runtime and serves requests from the shared mailbox until the page resumes.
 * Backends only implement runtime behavior, never framing.
 */
import type { Breakpoint, LanguageId } from '../../../types';
import type { DapEvent, DapRequest, DapResponse } from '../protocol';
import type { BackendHost, DebugBackend, LaunchArguments, ResumeCommand } from './backend';
import { MailboxReader } from './control';
import type { AdapterInbound, AdapterOutbound } from './protocol';
import { loadBackend } from './registry';

const RESUME_COMMANDS = new Set(['continue', 'next', 'stepIn', 'stepOut']);

export class AdapterShell implements BackendHost {
  private readonly post: (message: AdapterOutbound) => void;
  private readonly language: LanguageId;
  private readonly reader: MailboxReader;

  private backend: DebugBackend | null = null;
  private seq = 0;
  private terminatedSent = false;
  /** Serializes normal-mode requests so `launch` finishes before breakpoints. */
  private queue: Promise<void> = Promise.resolve();
  /** Set when the backend could not load; every request answers with it. */
  private fatal: string | null = null;

  constructor(options: {
    language: LanguageId;
    reader: MailboxReader;
    post: (message: AdapterOutbound) => void;
  }) {
    this.language = options.language;
    this.reader = options.reader;
    this.post = options.post;
  }

  /* ------------------------------ entry ------------------------------- */

  async load(): Promise<void> {
    try {
      const backend = await loadBackend(this.language);
      if (!backend) throw new Error(`No wasm debugger is registered for ${this.language}.`);
      this.backend = backend;
    } catch (error) {
      this.fatal = error instanceof Error ? error.message : String(error);
      this.log(this.fatal);
    }
  }

  accept(message: AdapterInbound): void {
    if (message.type === 'dispose') {
      void this.backend?.disconnect();
      return;
    }
    if (message.type === 'prewarm') {
      // In the same queue as requests so it never races a launch; the backend
      // is loaded by the time any message is accepted (see `startAdapter`).
      this.queue = this.queue
        .then(() => this.backend?.prewarm?.(message.code))
        .catch((error: unknown) => this.log(`prewarm failed: ${errorText(error)}`));
      return;
    }
    if (message.type !== 'dap') return;
    const request = message.message;
    this.queue = this.queue
      .then(() => this.dispatch(request))
      .catch((error: unknown) => this.log(`adapter failure: ${errorText(error)}`));
  }

  /* --------------------------- DAP plumbing ---------------------------- */

  private nextSeq(): number {
    return ++this.seq;
  }

  private respond(
    request: DapRequest,
    body?: unknown,
    failure?: { message: string },
  ): void {
    const response: DapResponse = {
      seq: this.nextSeq(),
      type: 'response',
      request_seq: request.seq,
      command: request.command,
      success: !failure,
      ...(failure ? { message: failure.message } : {}),
      ...(body === undefined ? {} : { body }),
    };
    this.post({ type: 'dap', message: response });
  }

  emit(event: string, body?: unknown): void {
    const message: DapEvent = { seq: this.nextSeq(), type: 'event', event, body };
    this.post({ type: 'dap', message });
  }

  output(text: string, category: 'stdout' | 'stderr' | 'console' = 'stdout'): void {
    if (!text) return;
    this.emit('output', {
      category,
      output: text.endsWith('\n') ? text : `${text}\n`,
    });
  }

  pauseRequested(): boolean {
    return this.reader.takePause();
  }

  private log(line: string): void {
    this.post({ type: 'log', line });
  }

  private terminated(): void {
    if (this.terminatedSent) return;
    this.terminatedSent = true;
    this.emit('exited', { exitCode: 0 });
    this.emit('terminated');
  }

  /* --------------------------- normal mode ----------------------------- */

  private async dispatch(request: DapRequest): Promise<void> {
    if (this.fatal) {
      this.respond(request, undefined, { message: this.fatal });
      return;
    }
    const backend = this.backend;
    if (!backend) {
      this.respond(request, undefined, { message: 'The debugger is still loading' });
      return;
    }
    const args = request.arguments ?? {};
    try {
      if (this.inspect(request, args)) return;
      switch (request.command) {
        case 'initialize':
          this.respond(request, backend.capabilities);
          this.emit('initialized');
          return;
        case 'launch':
          await backend.launch(args as unknown as LaunchArguments, this);
          this.respond(request);
          return;
        case 'pause':
          // The runtime may be busy, so the flag is what its hook polls; the
          // hook turns it into a stop that this request then sees.
          this.reader.requestPause();
          this.respond(request);
          return;
        case 'disconnect':
          await backend.disconnect();
          this.respond(request);
          return;
        case 'configurationDone':
          this.respond(request);
          void this.runProgram();
          return;
        default:
          this.respond(request, undefined, {
            message: `The wasm debugger does not support '${request.command}'`,
          });
      }
    } catch (error) {
      this.respond(request, undefined, { message: errorText(error) });
    }
  }

  /**
   * Answers the requests that read the debuggee's state and behave the same
   * in normal and stopped mode. Returns whether the request was handled.
   */
  private inspect(request: DapRequest, args: Record<string, unknown>): boolean {
    const backend = this.backend;
    if (!backend) return false;
    switch (request.command) {
      case 'threads':
        this.respond(request, { threads: backend.threads() });
        return true;
      case 'stackTrace':
        this.respond(request, backend.stackTrace(Number(args.threadId ?? 1)));
        return true;
      case 'scopes':
        this.respond(request, { scopes: backend.scopes(Number(args.frameId ?? 0)) });
        return true;
      case 'variables':
        this.respond(request, {
          variables: backend.variables(Number(args.variablesReference ?? 0)),
        });
        return true;
      case 'evaluate':
        this.respond(
          request,
          backend.evaluate(String(args.expression ?? ''), args.frameId as number | undefined),
        );
        return true;
      case 'setBreakpoints':
        this.respond(request, {
          breakpoints: backend.setBreakpoints(sourcePath(args), breakpointsOf(args)),
        });
        return true;
      case 'setExceptionBreakpoints':
        this.respond(request);
        return true;
      default:
        return false;
    }
  }

  private async runProgram(): Promise<void> {
    // The worker is reused after a terminated session, so each run emits its
    // own `terminated`; the flag only deduplicates within one run.
    this.terminatedSent = false;
    try {
      await this.backend?.start();
    } catch (error) {
      this.output(errorText(error), 'stderr');
    } finally {
      this.terminated();
    }
  }

  /* ---------------------------- stopped mode ---------------------------- */

  /**
   * Announces a stop, serves requests until one resumes, and returns the
   * resume command. Called by a backend hook from inside the runtime.
   */
  stopped(reason: string, details?: { description?: string; threadId?: number }): ResumeCommand {
    this.reader.markStopped();
    this.emit('stopped', {
      reason,
      threadId: details?.threadId ?? 1,
      allThreadsStopped: true,
      ...(details?.description ? { description: details.description } : {}),
    });
    for (;;) {
      const request = this.reader.nextRequest() as DapRequest;
      const resume = this.serve(request);
      if (resume) {
        this.reader.release();
        return resume;
      }
    }
  }

  /** Answers one request from the runtime state; returns when it resumes. */
  private serve(request: DapRequest): ResumeCommand | null {
    const backend = this.backend;
    if (!backend) {
      this.respond(request, undefined, { message: 'The debugger is not loaded' });
      return null;
    }
    const args = request.arguments ?? {};
    try {
      if (RESUME_COMMANDS.has(request.command)) {
        this.respond(request);
        return request.command as ResumeCommand;
      }
      if (this.inspect(request, args)) return null;
      switch (request.command) {
        case 'pause':
          this.respond(request);
          return null;
        case 'disconnect':
          this.respond(request);
          void backend.disconnect();
          return 'continue';
        default:
          this.respond(request, undefined, {
            message: `'${request.command}' is not available while the debugger is stopped`,
          });
          return null;
      }
    } catch (error) {
      this.respond(request, undefined, { message: errorText(error) });
      return null;
    }
  }
}

/** The breakpoint source path of a DAP request. */
function sourcePath(args: Record<string, unknown>): string {
  return (args.source as { path?: string } | undefined)?.path ?? '';
}

/** The requested breakpoints of a DAP request. */
function breakpointsOf(args: Record<string, unknown>): Breakpoint[] {
  return (args.breakpoints as Breakpoint[] | undefined) ?? [];
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** Wires a worker global to one adapter shell. */
export function startAdapter(scope: {
  onmessage: ((event: MessageEvent<AdapterInbound>) => void) | null;
  postMessage(message: AdapterOutbound): void;
}): void {
  let shell: AdapterShell | null = null;
  /** False until the backend module is loaded; requests wait instead of failing. */
  let ready = false;
  const pending: AdapterInbound[] = [];
  scope.onmessage = (event) => {
    const message = event.data;
    if (shell && ready) {
      shell.accept(message);
      return;
    }
    if (!shell && message.type === 'init') {
      const reader = new MailboxReader(
        new Int32Array(message.control),
        new Uint8Array(message.data),
      );
      const created = new AdapterShell({
        language: message.language,
        reader,
        post: (outbound) => scope.postMessage(outbound),
      });
      shell = created;
      void created.load().then(() => {
        ready = true;
        for (const queued of pending.splice(0)) created.accept(queued);
      });
      return;
    }
    // The page sends `initialize` right after `init`; the lazy backend import
    // has not resolved yet, so queue it (and anything after it) in order.
    pending.push(message);
  };
}
