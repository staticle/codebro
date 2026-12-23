/**
 * Browser harness for the Playwright end-to-end tests.
 *
 * The page imports the same modules the app uses and exposes them to the test
 * runner as `window.e2e`. Nothing here is part of the production bundle: the
 * harness is only served by the dev server the tests start.
 */
import { runCode } from '../../src/engine';
import { hoverMarkup, type LanguageClient } from '../../src/engine/lsp/client';
import type { Diagnostic } from '../../src/engine/lsp/protocol';
import { startLanguageServer } from '../../src/engine/lsp/start';
import type { EngineRunRequest, LanguageId, RunResult } from '../../src/types';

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

interface HarnessApi {
  /** Boot stages of the removed VM guest; always empty. */
  timeline(): [];
  /** Runs one problem through the engine the app would use for its language. */
  run(request: EngineRunRequest): Promise<RunResult>;
  /** Starts the language server, probes it, and shuts it down. */
  lsp(probe: LspProbe): Promise<LspResult>;
}

declare global {
  interface Window {
    e2e: HarnessApi;
  }
}

function now(): number {
  return performance.now();
}

/**
 * Retries a probe that returned nothing until it answers or the deadline
 * passes. Some servers finish the handshake before their runtime is ready
 * and answer hover/completion with null until it is.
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
  timeline: () => [],
  run: (request) => runCode(request),
  async lsp(probe) {
    const started = now();
    const client = await startLanguageServer({
      language: probe.language,
      code: probe.code,
      timeoutMs: 300_000,
      onLog: (line) => console.log(`[lsp] ${line}`),
    });
    try {
      // The probes run together: servers publish diagnostics on their own
      // schedule, and waiting for them before hovering would add minutes to a
      // slow server that never publishes.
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
};

window.e2e = api;
console.log('[e2e] harness ready');
