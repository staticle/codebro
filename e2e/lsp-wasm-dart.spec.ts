import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { LSP_SERVERS } from '../src/engine/vm/lsp';

/**
 * The Dart worker language server, end to end: the Dart SDK's analysis server
 * that is already compiled into the dart-wasm `worker.wasm` the fast Dart
 * runner ships runs in a Web Worker and answers LSP for the open buffer. The
 * test drives the same `startLanguageServer` -> `LspClient` path the editor
 * uses, in headless Chromium, and asserts that no unkernel guest was booted and
 * no /vm/ asset was fetched: the whole point of the worker is that Dart LSP
 * needs no VM.
 *
 * The analysis server works on its sandbox workspace (`file:///workspace/...`)
 * while the editor document is `file:///work/solution.dart`; the diagnostics
 * assertions double as proof that the worker's URI bridge maps back, because
 * the server publishes nothing for documents outside its workspace.
 *
 * Until the shared registry selects the worker for Dart (LSP_SERVERS'
 * `runtime: 'worker'` plus the Dart worker module in worker.ts), the test is
 * skipped: without that wiring startLanguageServer would boot the guest,
 * which this test is specifically about avoiding.
 */

interface ProbePosition {
  line: number;
  character: number;
}

interface LspDiagnostic {
  message: string;
  severity?: number;
  code?: string | number;
  source?: string;
  range: { start: ProbePosition; end: ProbePosition };
}

interface ProbeReport {
  /** Wall time from starting the server to the first error publish. */
  ms: number;
  errorDiagnostics: LspDiagnostic[] | null;
  /** The publish after didChange back to valid code. */
  clearedDiagnostics: LspDiagnostic[] | null;
  completion: { label: string }[];
  resolved: { label: string; detail?: string; documentation?: unknown } | null;
  hover: unknown;
  definition: { uri?: string; targetUri?: string }[];
  supportsResolve: boolean;
  documentUri: string;
}

interface ProbeOptions {
  broken: string;
  valid: string;
  completion: ProbePosition;
  hover: ProbePosition;
  definition: ProbePosition;
}

/** Starts a Dart server on `broken`, then probes diagnostics and features. */
async function probe(page: Page, options: ProbeOptions): Promise<ProbeReport> {
  return page.evaluate(async (input): Promise<ProbeReport> => {
    interface Position {
      line: number;
      character: number;
    }
    interface Diagnostic {
      message: string;
      severity?: number;
      code?: string | number;
      source?: string;
      range: { start: Position; end: Position };
    }
    interface CompletionItem {
      label: string;
      detail?: string;
      documentation?: unknown;
    }
    interface Client {
      documentUri(): string;
      didChange(code: string): void;
      diagnostics(): Diagnostic[];
      diagnosticsPublished(): boolean;
      onDiagnostics(listener: (params: { diagnostics: Diagnostic[] }) => void): () => void;
      completion(position: Position): Promise<CompletionItem[]>;
      supportsCompletionResolve(): boolean;
      resolveCompletion(item: CompletionItem): Promise<CompletionItem>;
      hover(position: Position): Promise<unknown>;
      definition(position: Position): Promise<{ uri?: string; targetUri?: string }[]>;
      dispose(): Promise<void>;
    }

    const modulePath = '/src/engine/lsp/start.ts';
    const module = (await import(modulePath)) as {
      startLanguageServer(options: Record<string, unknown>): Promise<Client>;
    };
    const started = performance.now();
    const client = await module.startLanguageServer({
      language: 'dart',
      code: input.broken,
      timeoutMs: 300_000,
      onLog: (line: string) => console.log(`[lsp] ${line}`),
    });
    const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
    const waitForPublish = (
      check: (diagnostics: Diagnostic[]) => boolean,
      timeoutMs: number,
    ): Promise<Diagnostic[] | null> =>
      new Promise((resolve) => {
        if (client.diagnosticsPublished() && check(client.diagnostics())) {
          resolve(client.diagnostics());
          return;
        }
        let stop = (): void => undefined;
        const timer = setTimeout(() => {
          stop();
          resolve(null);
        }, timeoutMs);
        stop = client.onDiagnostics(() => {
          const diagnostics = client.diagnostics();
          if (!check(diagnostics)) return;
          clearTimeout(timer);
          stop();
          resolve(diagnostics);
        });
      });
    const retry = async <T>(run: () => Promise<T>, done: (value: T) => boolean, timeoutMs: number): Promise<T> => {
      const deadline = performance.now() + timeoutMs;
      let value = await run();
      while (!done(value) && performance.now() < deadline) {
        await sleep(200);
        value = await run();
      }
      return value;
    };
    try {
      const errorDiagnostics = await waitForPublish((list) => list.length > 0, 120_000);
      const firstErrorMs = performance.now() - started;
      client.didChange(input.valid);
      const clearedDiagnostics = await waitForPublish((list) => list.length === 0, 120_000);
      const completion = await retry(
        () => client.completion(input.completion),
        (items) => items.some((item) => item.label.startsWith('add')),
        120_000,
      );
      const add = completion.find((item) => item.label.startsWith('add'));
      const supportsResolve = client.supportsCompletionResolve();
      const resolved = add && supportsResolve ? await client.resolveCompletion(add) : null;
      const hover = await retry(
        () => client.hover(input.hover),
        (value) => value !== null && JSON.stringify(value).length > 2,
        120_000,
      );
      const definition = await retry(
        () => client.definition(input.definition),
        (locations) => locations.length > 0,
        120_000,
      );
      return {
        ms: firstErrorMs,
        errorDiagnostics,
        clearedDiagnostics,
        completion: completion.map((item) => ({ label: item.label })),
        resolved: resolved
          ? { label: resolved.label, detail: resolved.detail, documentation: resolved.documentation }
          : null,
        hover,
        definition,
        supportsResolve,
        documentUri: client.documentUri(),
      };
    } finally {
      await client.dispose().catch(() => undefined);
    }
  }, options);
}

/** The source text a diagnostic range covers, for exact-range assertions. */
function textAt(code: string, range: { start: ProbePosition; end: ProbePosition }): string {
  const lines = code.split('\n');
  const offset = (position: ProbePosition): number =>
    lines
      .slice(0, position.line)
      .reduce((total, line) => total + line.length + 1, 0) + position.character;
  return code.slice(offset(range.start), offset(range.end));
}

/** Where `needle` starts, as an LSP position. */
function positionOf(code: string, needle: string): ProbePosition {
  const index = code.indexOf(needle);
  const before = code.slice(0, index);
  const line = before.split('\n').length - 1;
  return { line, character: index - (before.lastIndexOf('\n') + 1) };
}

const VALID = [
  'void main() {',
  '  final list = <int>[1, 2];',
  '  list.add(3);',
  '  print(list.length);',
  '}',
  '',
].join('\n');

/** A valid file plus a function whose return type does not match. */
const BROKEN = `${VALID}
int broken() {
  return "no";
}
`;

const LIST_ADD = positionOf(VALID, 'list.add');
const OPTIONS: ProbeOptions = {
  broken: BROKEN,
  valid: VALID,
  // Right after `list.`, where member completion is requested.
  completion: { line: LIST_ADD.line, character: LIST_ADD.character + 'list.'.length },
  // Inside the `add` name for hover.
  hover: { line: LIST_ADD.line, character: LIST_ADD.character + 'list.'.length + 1 },
  definition: positionOf(VALID, 'print'),
};

const workerHosted = LSP_SERVERS.dart?.runtime === 'worker';

test.describe('Dart worker language server', () => {
  test('publishes located analysis-server diagnostics, then clears them', async ({
    workerPage: page,
  }) => {
    test.skip(!workerHosted, 'The Dart worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    // Requests are tracked per test: the page is shared with other specs, so
    // absolute "nothing was ever fetched" would be fragile, while a new /vm/
    // request during this probe can only come from a guest boot.
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const report = await probe(page, OPTIONS);
    console.log(
      `[lsp-dart] ${report.ms}ms diagnostics=${JSON.stringify(report.errorDiagnostics)} ` +
        `cleared=${JSON.stringify(report.clearedDiagnostics)}`,
    );

    expect(report.errorDiagnostics, 'the Dart server never published an error').not.toBeNull();
    const error = (report.errorDiagnostics ?? [])[0];
    expect(error.message).toContain("can't be returned");
    expect(error.severity).toBe(1);
    expect(error.source).toBe('dart');
    expect(error.code).toBe('return_of_invalid_type');
    // The analysis server reports the offending expression as a real span.
    expect(textAt(BROKEN, error.range)).toBe('"no"');

    // The publish carries the editor's URI, not the sandbox workspace's.
    expect(report.documentUri).toBe('file:///work/solution.dart');
    expect(report.clearedDiagnostics, 'the valid buffer never got an empty publish').toEqual([]);

    expect(vmRequests, 'the Dart worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });

  test('answers hover, completion with resolve, and definition', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Dart worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const report = await probe(page, OPTIONS);
    console.log(
      `[lsp-dart] completion=${JSON.stringify(report.completion.slice(0, 8))} ` +
        `resolved=${JSON.stringify(report.resolved)} hover=${JSON.stringify(report.hover).slice(0, 200)} ` +
        `definition=${JSON.stringify(report.definition)}`,
    );

    expect(report.completion.map((item) => item.label)).toContain('add(…)');
    expect(report.supportsResolve).toBe(true);
    expect(report.resolved?.documentation, JSON.stringify(report.resolved)).toBeTruthy();
    expect(report.resolved?.detail).toContain('void');
    expect(JSON.stringify(report.hover)).toContain('add');

    const target = report.definition[0];
    expect(target, 'the Dart server returned no definition').toBeDefined();
    expect(target.uri ?? target.targetUri).toContain('/sdk/lib/core/print.dart');

    expect(vmRequests, 'the Dart worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });
});
