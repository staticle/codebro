import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { LSP_SERVERS } from '../src/engine/vm/lsp';

/**
 * The Kotlin worker language server, end to end: the K2 compiler image codebro
 * already ships for the Kotlin fast runner runs in a Web Worker and publishes
 * real compiler diagnostics for the open buffer. The test drives the same
 * `startLanguageServer` -> `LspClient` path the editor uses, in headless
 * Chromium, and asserts that no unkernel guest was booted and no /vm/ asset was
 * fetched: the whole point of the worker is that Kotlin diagnostics need no VM.
 *
 * The server is diagnostics-only (the image has no Analysis API), so
 * completion, hover and definition must answer empty/null - the spec checks
 * that too, because advertising more than is implemented is the failure mode a
 * diagnostics-only server has.
 *
 * Until the shared registry selects the worker for Kotlin (LSP_SERVERS'
 * `runtime: 'worker'` plus the worker module in start.ts), the test is skipped:
 * without that wiring startLanguageServer would boot the guest, which this
 * test is specifically about avoiding.
 */

interface LspDiagnostic {
  message: string;
  severity?: number;
  source?: string;
  range: { start: { line: number; character: number }; end: { line: number; character: number } };
}

interface ProbeReport {
  /** Wall time from starting the server to the first diagnostics publish. */
  ms: number;
  /** The first publish, or null when the server never published. */
  diagnostics: LspDiagnostic[] | null;
  completion: unknown[];
  hover: unknown;
  definition: unknown[];
  supportsResolve: boolean;
}

interface ProbePosition {
  line: number;
  character: number;
}

/** Starts a Kotlin server for `code`, waits for its first publish, probes it. */
async function probe(page: Page, code: string, position: ProbePosition): Promise<ProbeReport> {
  return page.evaluate(
    async (options): Promise<ProbeReport> => {
      interface Diagnostic {
        message: string;
        severity?: number;
        source?: string;
        range: {
          start: { line: number; character: number };
          end: { line: number; character: number };
        };
      }
      interface Client {
        diagnostics(): Diagnostic[];
        diagnosticsPublished(): boolean;
        onDiagnostics(listener: (params: { diagnostics: Diagnostic[] }) => void): () => void;
        completion(position: ProbePosition): Promise<unknown[]>;
        supportsCompletionResolve(): boolean;
        hover(position: ProbePosition): Promise<unknown>;
        definition(position: ProbePosition): Promise<unknown[]>;
        dispose(): Promise<void>;
      }

      const modulePath = '/src/engine/lsp/start.ts';
      const module = (await import(modulePath)) as {
        startLanguageServer(options: Record<string, unknown>): Promise<Client>;
      };
      const started = performance.now();
      const client = await module.startLanguageServer({
        language: 'kotlin',
        code: options.code,
        timeoutMs: 300_000,
        onLog: (line: string) => console.log(`[lsp] ${line}`),
      });
      try {
        const diagnostics = await new Promise<Diagnostic[] | null>((resolve) => {
          // A fast server can publish between didOpen and this subscription;
          // the client caches its last publish, so start from that.
          if (client.diagnosticsPublished()) {
            resolve(client.diagnostics());
            return;
          }
          const timer = setTimeout(() => {
            stop();
            resolve(null);
          }, 240_000);
          const stop = client.onDiagnostics(() => {
            clearTimeout(timer);
            stop();
            resolve(client.diagnostics());
          });
        });
        return {
          ms: performance.now() - started,
          diagnostics: diagnostics as LspDiagnostic[] | null,
          completion: await client.completion(options.position),
          hover: await client.hover(options.position),
          definition: await client.definition(options.position),
          supportsResolve: client.supportsCompletionResolve(),
        };
      } finally {
        await client.dispose().catch(() => undefined);
      }
    },
    { code, position },
  );
}

/** The source text a diagnostic range covers, for exact-range assertions. */
function textAt(code: string, range: LspDiagnostic['range']): string {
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

const workerHosted = LSP_SERVERS.kotlin?.runtime === 'worker';

test.describe('Kotlin worker language server', () => {
  test('publishes located K2 diagnostics for an invalid buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Kotlin worker is not wired into LSP_SERVERS yet');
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

    const code = 'fun main() {\n    println(undefinedFunction(42))\n}\n';
    const report = await probe(page, code, positionOf(code, 'undefinedFunction'));
    console.log(`[lsp-kotlin] invalid buffer ${report.ms}ms ${JSON.stringify(report.diagnostics)}`);

    expect(report.diagnostics, 'the Kotlin server never published diagnostics').not.toBeNull();
    const unresolved = (report.diagnostics ?? []).find((diagnostic) =>
      diagnostic.message.includes("Unresolved reference 'undefinedFunction'"),
    );
    expect(unresolved, JSON.stringify(report.diagnostics)).toBeDefined();
    expect(unresolved?.severity).toBe(1);
    expect(unresolved?.source).toBe('kotlin');
    // The compiler's offsets are real spans, not just a position: the range
    // must cover exactly the unresolved name.
    expect(textAt(code, unresolved!.range)).toBe('undefinedFunction');

    // Advertised only what is implemented: no completion, hover or definition.
    expect(report.completion).toEqual([]);
    expect(report.hover).toBeNull();
    expect(report.definition).toEqual([]);
    expect(report.supportsResolve).toBe(false);

    expect(vmRequests, 'the Kotlin worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });

  test('drops a stale compile instead of publishing it', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Kotlin worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    // The first text is opened by startLanguageServer; the second arrives while
    // its compile is still running. A compile cannot be aborted, so the server
    // must drop the first result and publish only the second text.
    const firstCode = 'fun main() {\n    println(firstName(1))\n}\n';
    const secondCode = 'fun main() {\n    println(secondName(1))\n}\n';
    const published = await page.evaluate(
      async (options): Promise<{ version?: number; messages: string[] }[]> => {
        interface Diagnostic {
          message: string;
        }
        interface Publish {
          version?: number;
          diagnostics: Diagnostic[];
        }
        interface Client {
          didChange(code: string): void;
          onDiagnostics(listener: (params: Publish) => void): () => void;
          dispose(): Promise<void>;
        }

        const modulePath = '/src/engine/lsp/start.ts';
        const module = (await import(modulePath)) as {
          startLanguageServer(options: Record<string, unknown>): Promise<Client>;
        };
        const client = await module.startLanguageServer({
          language: 'kotlin',
          code: options.firstCode,
          timeoutMs: 300_000,
          onLog: (line: string) => console.log(`[lsp] ${line}`),
        });
        const publishes: { version?: number; messages: string[] }[] = [];
        const stop = client.onDiagnostics((params) =>
          publishes.push({
            version: params.version,
            messages: params.diagnostics.map((diagnostic) => diagnostic.message),
          }),
        );
        try {
          // Sent while the didOpen compile is still in flight (the worker
          // starts it synchronously and awaits the compiler): this change is
          // mid-flight by construction, even when a warm compile is fast.
          client.didChange(options.secondCode);
          const deadline = performance.now() + 240_000;
          while (
            !publishes.some((entry) => entry.messages.some((message) => message.includes('secondName'))) &&
            performance.now() < deadline
          ) {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          return publishes;
        } finally {
          stop();
          await client.dispose().catch(() => undefined);
        }
      },
      { firstCode, secondCode },
    );
    console.log(`[lsp-kotlin] mid-compile change ${JSON.stringify(published)}`);

    expect(published.length).toBeGreaterThan(0);
    // The first publish is the second text's: the stale compile was dropped.
    expect(published[0].version).toBe(2);
    expect(published[0].messages.join('\n')).toContain('secondName');
    expect(published.flatMap((entry) => entry.messages).join('\n')).not.toContain('firstName');
    expect(vmRequests, 'the Kotlin worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });

  test('publishes an empty list for a valid buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Kotlin worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);

    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    // A valid buffer always runs codegen, so this compile is the slow one; the
    // point is that a clean publish (an empty list) arrives instead of silence.
    const code = 'fun add(a: Int, b: Int): Int = a + b\n\nfun main() {\n    println(add(1, 2))\n}\n';
    const report = await probe(page, code, positionOf(code, 'add(1, 2)'));
    console.log(`[lsp-kotlin] valid buffer ${report.ms}ms ${JSON.stringify(report.diagnostics)}`);

    expect(report.diagnostics, 'the Kotlin server never published diagnostics').not.toBeNull();
    expect(report.diagnostics).toEqual([]);
    expect(vmRequests, 'the Kotlin worker booted the guest').toEqual([]);
    expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
  });
});
