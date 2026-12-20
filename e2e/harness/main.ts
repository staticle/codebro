/**
 * Browser harness for the Playwright end-to-end tests.
 *
 * The page imports the same modules the app uses - `VmDebugClient` for DAP,
 * the guest kernel and the adapter registry - and exposes them to the test
 * runner as `window.e2e`. Nothing here is part of the production bundle: the
 * harness is only served by the dev server the tests start.
 */
import { VmDebugClient } from '../../src/engine/dap/vm';
import { runCode } from '../../src/engine';
import { DEBUG_ADAPTERS } from '../../src/engine/vm/debug';
import { hoverMarkup, type LanguageClient } from '../../src/engine/lsp/client';
import type { Diagnostic } from '../../src/engine/lsp/protocol';
import { startLanguageServer } from '../../src/engine/lsp/start';
import { LSP_SERVERS } from '../../src/engine/vm/lsp';
import {
  checkVmSupport,
  getBootTimeline,
  getGuest,
  shutdownKernel,
  type BootStageEvent,
  type VmGuest,
} from '../../src/engine/vm/kernel';
import { ensurePackages } from '../../src/engine/vm/provision';
import type {
  DebugSessionState,
  DebugStatus,
  DebugVariable,
  EngineRunRequest,
  LanguageId,
  RunResult,
} from '../../src/types';

/** One state snapshot the session passed through, with its wall-clock time. */
interface HistoryEntry {
  at: number;
  state: DebugSessionState;
}

interface OpenOptions {
  language: LanguageId;
  file: string;
  code: string;
  breakpoints: { line: number; condition?: string }[];
}

interface ExecResult {
  exitCode: number | null;
  stdout: string;
  stderr: string;
  ms: number;
}

interface DebugApi {
  open(options: OpenOptions): Promise<{ ms: number; state: DebugSessionState }>;
  state(): DebugSessionState;
  history(): HistoryEntry[];
  waitFor(status: DebugStatus, timeoutMs?: number): Promise<DebugSessionState>;
  setBreakpoints(lines: number[]): Promise<void>;
  evaluate(expression: string): Promise<string>;
  stepOver(): Promise<void>;
  stepIn(): Promise<void>;
  stepOut(): Promise<void>;
  continue(): Promise<void>;
  pause(): Promise<void>;
  variables(): Promise<DebugVariable[]>;
  expand(reference: number): Promise<DebugVariable[]>;
  close(): Promise<DebugSessionState | null>;
  /** Starts a session and stops it immediately, then returns its final state. */
  abandon(options: OpenOptions): Promise<DebugSessionState>;
}

interface LspDiagnostic {
  message: string;
  line: number;
  severity?: number;
}

interface LspProbe {
  language: LanguageId;
  code: string;
  completion?: { line: number; character: number };
  hover?: { line: number; character: number };
  /** How long to wait for the server's first diagnostics publish. */
  diagnosticsMs?: number;
}

interface LspResult {
  ms: number;
  diagnostics: LspDiagnostic[];
  completion: string[];
  hover: string;
}

interface MemoryEntry {
  bytes: number;
  /** Where the memory is, from the measurement's attribution (the page, a worker's URL). */
  scope: string;
  types: string[];
}

interface MemoryReport {
  /** Total bytes the page and its same-origin workers hold, WASM memories included. */
  bytes: number;
  entries: MemoryEntry[];
}

/** `performance.measureUserAgentSpecificMemory`, which the DOM lib does not declare. */
interface MemoryMeasurement {
  bytes: number;
  breakdown: {
    bytes: number;
    attribution: { scope?: string; url?: string }[];
    types: string[];
  }[];
}

interface HarnessApi {
  support(): Promise<unknown>;
  boot(): Promise<{ ms: number; worker: boolean; timeline: BootStageEvent[]; stats: unknown }>;
  timeline(): BootStageEvent[];
  stats(): Promise<unknown>;
  memory(): Promise<MemoryReport | null>;
  profile(): Promise<unknown>;
  exec(command: string, args?: string[], input?: string): Promise<ExecResult>;
  /** Runs one problem through the engine the app would use for its language. */
  run(request: EngineRunRequest): Promise<RunResult>;
  ensure(language: LanguageId): Promise<{ ms: number; packages: string[] }>;
  /** Installs the language server's packages (the image normally ships them). */
  ensureLsp(language: LanguageId): Promise<{ ms: number; packages: string[] }>;
  packages(language: LanguageId): string[];
  shutdown(): Promise<void>;
  debug: DebugApi;
  /** Starts the language server, probes it, and shuts it down. */
  lsp(probe: LspProbe): Promise<LspResult>;
}

declare global {
  interface Window {
    e2e: HarnessApi;
  }
}

const history: HistoryEntry[] = [];
let client: VmDebugClient | null = null;
let unsubscribe: (() => void) | null = null;
let currentFile = '';

function now(): number {
  return performance.now();
}

function cloneState(state: DebugSessionState): DebugSessionState {
  return {
    status: state.status,
    threadId: state.threadId,
    frames: state.frames.map((frame) => ({ ...frame })),
    variables: state.variables.map((variable) => ({ ...variable })),
    console: [...state.console],
    error: state.error,
  };
}

function record(state: DebugSessionState): void {
  history.push({ at: now(), state: cloneState(state) });
  const detail = state.error ? ` error=${state.error}` : '';
  console.log(
    `[e2e] ${state.status} frames=${state.frames.length} variables=${state.variables.length} console=${state.console.length}${detail}`,
  );
}

function session(): VmDebugClient {
  if (!client) throw new Error('No debug session is open');
  return client;
}

function tail(lines: string[], count = 12): string {
  return lines.slice(-count).join('\n');
}

async function waitForStatus(
  target: DebugStatus,
  timeoutMs = 300_000,
): Promise<DebugSessionState> {
  const active = session();
  const deadline = now() + timeoutMs;
  let index = history.length;
  for (;;) {
    const current = active.state();
    if (current.status === target) return cloneState(current);
    if (current.status === 'error') {
      throw new Error(`The debugger failed while waiting for '${target}': ${current.error}`);
    }
    if (target !== 'terminated' && current.status === 'terminated') {
      throw new Error(
        `The debug session terminated while waiting for '${target}'. Console:\n${tail(current.console)}`,
      );
    }
    while (index < history.length) {
      const entry = history[index++];
      if (entry.state.status === target) return cloneState(entry.state);
    }
    if (now() > deadline) {
      throw new Error(
        `Timed out waiting for '${target}' (current '${current.status}'). Recent history: ` +
          history
            .slice(-10)
            .map((entry) => `${entry.state.status}@${Math.round(entry.at)}ms`)
            .join(' -> '),
      );
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

async function closeSession(): Promise<void> {
  const active = client;
  client = null;
  unsubscribe?.();
  unsubscribe = null;
  history.length = 0;
  if (!active) return;
  await active.disconnect().catch(() => undefined);
}

function requireSpec(language: LanguageId) {
  const spec = DEBUG_ADAPTERS[language];
  if (!spec) throw new Error(`No debug adapter is registered for ${language}`);
  return spec;
}

async function guest(): Promise<VmGuest> {
  return getGuest();
}

const debug: DebugApi = {
  async open(options) {
    await closeSession();
    requireSpec(options.language);
    const session = new VmDebugClient({
      baseUrl: '',
      language: options.language,
      getSource: () => options.code,
      file: options.file,
    });
    client = session;
    currentFile = options.file;
    unsubscribe = session.subscribe(record);
    const started = now();
    await session.setBreakpoints(
      options.file,
      options.breakpoints.map((breakpoint) => ({
        file: options.file,
        line: breakpoint.line,
        condition: breakpoint.condition,
      })),
    );
    await session.connect();
    return { ms: now() - started, state: cloneState(session.state()) };
  },
  state: () => cloneState(session().state()),
  history: () => history.map((entry) => ({ at: entry.at, state: cloneState(entry.state) })),
  waitFor: waitForStatus,
  async setBreakpoints(lines) {
    await session().setBreakpoints(
      currentFile,
      lines.map((line) => ({ file: currentFile, line })),
    );
  },
  evaluate: (expression) => session().evaluate(expression),
  stepOver: () => session().stepOver(),
  stepIn: () => session().stepIn(),
  stepOut: () => session().stepOut(),
  continue: () => session().continue(),
  pause: () => session().pause(),
  async variables() {
    const active = session();
    const frame = active.state().frames[0];
    if (!frame) return [];
    return active.variables(frame.id);
  },
  expand: (reference) => session().expandVariable(reference),
  async close() {
    const final = client ? cloneState(client.state()) : null;
    await closeSession();
    return final;
  },
  async abandon(options) {
    requireSpec(options.language);
    const session = new VmDebugClient({
      baseUrl: '',
      language: options.language,
      getSource: () => options.code,
      file: options.file,
    });
    const connecting = session.connect().catch(() => undefined);
    await session.disconnect();
    await connecting;
    return cloneState(session.state());
  },
};

/**
 * Retries a probe that returned nothing until it answers or the deadline
 * passes. Some servers (Next LS) finish the handshake before their project
 * runtime is ready and answer hover/completion with null until it is.
 */
async function retryUntil<T>(
  deadline: number,
  probe: () => Promise<T>,
  answered: (value: T) => boolean,
): Promise<T> {
  for (;;) {
    const value = await probe();
    if (answered(value) || now() > deadline) return value;
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
}

/** Resolves with the server's first diagnostics publish, or [] on timeout. */
function firstDiagnostics(client: LanguageClient, timeoutMs: number): Promise<LspDiagnostic[]> {
  const summarize = (diagnostics: readonly Diagnostic[]): LspDiagnostic[] =>
    diagnostics.map((diagnostic) => ({
      message: diagnostic.message,
      line: diagnostic.range.start.line,
      severity: diagnostic.severity,
    }));
  // A fast server can publish between didOpen and the subscription; its last
  // publish is cached on the client, so start from that. An empty publish
  // counts: a valid file answers with no diagnostics, and a server that only
  // publishes on change would otherwise look silent until the timeout.
  if (client.diagnosticsPublished()) return Promise.resolve(summarize(client.diagnostics()));
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      stop();
      resolve([]);
    }, timeoutMs);
    const stop = client.onDiagnostics((params) => {
      clearTimeout(timer);
      stop();
      resolve(summarize(params.diagnostics));
    });
  });
}

const api: HarnessApi = {
  async support() {
    return checkVmSupport();
  },
  async boot() {
    const started = now();
    const booted = await guest();
    const stats = booted.vm.stats();
    return {
      ms: now() - started,
      worker: booted.worker,
      timeline: getBootTimeline(),
      stats,
    };
  },
  timeline: () => getBootTimeline(),
  async stats() {
    const booted = await guest();
    return booted.vm.stats();
  },
  async memory() {
    const measure = (
      performance as Performance & {
        measureUserAgentSpecificMemory?: () => Promise<MemoryMeasurement>;
      }
    ).measureUserAgentSpecificMemory;
    if (!measure) return null;
    try {
      // It collects the whole agent cluster (the page and its workers) and
      // attributes each entry, which is what shows the guest's WASM memory.
      const result = await measure.call(performance);
      return {
        bytes: result.bytes,
        entries: result.breakdown.map((entry) => ({
          bytes: entry.bytes,
          scope:
            entry.attribution
              .map((item) => item.scope ?? item.url ?? '')
              .filter(Boolean)
              .join(' ') || 'unknown',
          types: entry.types,
        })),
      };
    } catch {
      return null;
    }
  },
  async profile() {
    const booted = await guest();
    return booted.vm.profile();
  },
  async exec(command, args = [], input) {
    const booted = await guest();
    const started = now();
    const result = await booted.vm.exec(command, args, {
      cwd: '/work',
      input,
      maxBuffer: 16 * 1024 * 1024,
    });
    return {
      exitCode: result.exitCode,
      stdout: result.stdout,
      stderr: result.stderr,
      ms: now() - started,
    };
  },
  async ensure(language) {
    const spec = requireSpec(language);
    const started = now();
    await ensurePackages(spec.packages);
    return { ms: now() - started, packages: spec.packages };
  },
  run: (request) => runCode(request),
  async ensureLsp(language) {
    const spec = LSP_SERVERS[language];
    if (!spec) return { ms: 0, packages: [] };
    const started = now();
    await ensurePackages(spec.packages);
    return { ms: now() - started, packages: spec.packages };
  },
  packages(language) {
    return requireSpec(language).packages;
  },
  async lsp(probe) {
    const started = now();
    const client = await startLanguageServer({
      language: probe.language,
      code: probe.code,
      // The first hover can wait on an index build in the emulated guest.
      timeoutMs: 300_000,
      onLog: (line) => console.log(`[lsp] ${line}`),
    });
    try {
      // The probes run together: servers publish diagnostics on their own
      // schedule, and waiting for them before hovering would add minutes to a
      // slow (emulated) server that never publishes.
      const deadline = now() + 300_000;
      const completion = probe.completion;
      const hover = probe.hover;
      const [diagnostics, completions, hovered] = await Promise.all([
        firstDiagnostics(client, probe.diagnosticsMs ?? 120_000),
        completion
          ? retryUntil(
              deadline,
              () =>
                client.completion(completion).then((items) => items.map((item) => item.label).slice(0, 40)),
              (labels) => labels.length > 0,
            )
          : Promise.resolve<string[]>([]),
        hover
          ? retryUntil(
              deadline,
              () => client.hover(hover).then((result) => hoverMarkup(result).value),
              (value) => value.trim().length > 0,
            )
          : Promise.resolve(''),
      ]);
      return { ms: now() - started, diagnostics, completion: completions, hover: hovered };
    } finally {
      await client.dispose().catch(() => undefined);
    }
  },
  async shutdown() {
    await closeSession();
    await shutdownKernel();
  },
  debug,
};

window.e2e = api;
console.log('[e2e] harness ready');
