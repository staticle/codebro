import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The Python language server in a Web Worker: pyright (the browser build)
 * with typeshed mounted, and no unkernel guest.
 *
 * The spec starts the same `startLanguageServer` the editor uses and checks
 * real pyright answers: errors for an erroneous buffer, an empty publish for a
 * valid one, and completion, hover and definition - including a jump into the
 * mounted stdlib stubs. It also proves the worker path never touches the
 * guest: no /vm/ asset is requested and the boot timeline stays empty.
 *
 * The harness's `window.e2e.lsp` does not expose definition, so the probe runs
 * in the page against the dev server's module graph instead; that is the same
 * client and transport the editor mounts. The preview build serves bundles
 * only, so the probe has no source modules to import there.
 */
test.skip(
  process.env.CODEBRO_E2E_PREVIEW === '1',
  'the probe imports the dev server module graph',
);

/** A type error on line 5 and an undefined name on line 6 (one-based). */
const INVALID = [
  'def compute(a: int, b: int) -> int:',
  '    total = a * b + 3',
  '    return total',
  '',
  'first = compute(6, "seven")',
  'print(first, missing_value)',
  '',
].join('\n');

/** Standard library only: math and collections resolve through typeshed. */
const VALID = [
  'import math',
  'from collections import Counter',
  '',
  'def compute(pairs: list[tuple[int, int]]) -> int:',
  '    total = sum(a * b for a, b in pairs)',
  '    counts = Counter(pairs)',
  '    return total + int(math.sqrt(4)) + len(counts)',
  '',
  'print(compute([(1, 2)]))',
  '',
].join('\n');

/** `math.sq` on line 7, with `add` defined on line 3 and called on line 6. */
const FEATURES = [
  'import math',
  '',
  'def add(a: int, b: int) -> int:',
  '    return a + b',
  '',
  'value = add(1, 2)',
  'root = math.sq',
  'exact = math.sqrt(4)',
].join('\n');

interface Position {
  line: number;
  character: number;
}

interface ProbeRequest {
  code: string;
  /** Sent with didChange after the first diagnostics publish. */
  changeTo?: string;
  completion?: Position;
  hover?: Position;
  /** One definition result list per position. */
  definitions?: Position[];
  /** How long to wait for each diagnostics publish. */
  diagnosticsMs?: number;
  /** Leaves the worker pooled after the session, for a second probe. */
  keepWorker?: boolean;
}

interface DiagnosticSummary {
  message: string;
  line: number;
  severity?: number;
}

interface LocationSummary {
  uri: string;
  line: number;
  character: number;
}

interface ProbeResult {
  ms: number;
  diagnostics: DiagnosticSummary[];
  /** The publish after didChange; `published` is false when it timed out. */
  changed: { published: boolean; diagnostics: DiagnosticSummary[] } | null;
  completion: string[];
  hover: string;
  definitions: LocationSummary[][];
  logs: string[];
}

/** Runs one client session in the page and returns everything it observed. */
function probe(page: Page, request: ProbeRequest): Promise<ProbeResult> {
  return page.evaluate(async (input) => {
    const started = performance.now();
    const startModule = '/src/engine/lsp/start.ts';
    const workerModule = '/src/engine/lsp/worker.ts';
    const { startLanguageServer } = await import(/* @vite-ignore */ startModule);
    const logs: string[] = [];
    const client = await startLanguageServer({
      language: 'python',
      code: input.code,
      timeoutMs: 300_000,
      onLog: (line: string) => logs.push(line),
    });
    const summarize = (
      diagnostics: {
        message: string;
        range: { start: { line: number } };
        severity?: number;
      }[],
    ) =>
      diagnostics.map((diagnostic) => ({
        message: diagnostic.message,
        line: diagnostic.range.start.line,
        severity: diagnostic.severity,
      }));
    /** Resolves with the next publish for the open document, or null. */
    const waitPublish = (
      timeoutMs: number,
    ): Promise<DiagnosticSummary[] | null> =>
      new Promise((resolve) => {
        const timer = setTimeout(() => {
          stop();
          resolve(null);
        }, timeoutMs);
        const stop = client.onDiagnostics(
          (params: { uri: string; diagnostics: Parameters<typeof summarize>[0] }) => {
            if (params.uri !== client.documentUri()) return;
            clearTimeout(timer);
            stop();
            resolve(summarize(params.diagnostics));
          },
        );
      });
    /** A server can answer empty until its first analysis ends; retry. */
    const retry = async <T>(
      request: () => Promise<T>,
      answered: (value: T) => boolean,
    ): Promise<T> => {
      const deadline = performance.now() + 120_000;
      for (;;) {
        const value = await request();
        if (answered(value) || performance.now() > deadline) return value;
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    };
    try {
      const diagnosticsMs = input.diagnosticsMs ?? 120_000;
      const diagnostics = client.diagnosticsPublished()
        ? summarize(client.diagnostics())
        : ((await waitPublish(diagnosticsMs)) ?? []);
      let changed: ProbeResult['changed'] = null;
      if (input.changeTo !== undefined) {
        // Subscribe first: the publish for the change can arrive before a
        // later subscription, and diagnosticsPublished() is already true.
        const pending = waitPublish(diagnosticsMs);
        client.didChange(input.changeTo);
        const published = await pending;
        changed = { published: published !== null, diagnostics: published ?? [] };
      }
      const completion = input.completion
        ? await retry(
            async () =>
              (await client.completion(input.completion)).map(
                (item: { label: string }) => item.label,
              ),
            (labels: string[]) => labels.length > 0,
          )
        : [];
      const hover = input.hover
        ? await retry(
            async () => JSON.stringify(await client.hover(input.hover)),
            (value: string) => value.length > 0 && value !== 'null',
          )
        : '';
      const definitions: LocationSummary[][] = [];
      for (const position of input.definitions ?? []) {
        definitions.push(
          await retry(
            async () =>
              (await client.definition(position)).map(
                (location: {
                  uri: string;
                  range: { start: { line: number; character: number } };
                }) => ({
                  uri: location.uri,
                  line: location.range.start.line,
                  character: location.range.start.character,
                }),
              ),
            (locations: LocationSummary[]) => locations.length > 0,
          ),
        );
      }
      return {
        ms: Math.round(performance.now() - started),
        diagnostics,
        changed,
        completion,
        hover,
        definitions,
        logs,
      };
    } finally {
      await client.dispose().catch(() => undefined);
      if (!input.keepWorker) {
        // Each test starts a cold pyright: a warm pooled worker would answer
        // with the previous session's mounted document.
        const { releaseWorkerServers } = await import(/* @vite-ignore */ workerModule);
        releaseWorkerServers();
      }
    }
  }, request);
}

/** Every guest asset URL (/vm/...) anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    // The guest's image, mirror and kernel live under /vm/; source modules
    // like /src/engine/vm/util.ts are the page's own code, not guest assets.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes pyright errors for an erroneous Python buffer', async ({ workerPage }) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, { code: INVALID, diagnosticsMs: 180_000 });
  console.log(`[python lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);
  console.log(`[python lsp] logs: ${result.logs.join(' | ')}`);

  expect(result.diagnostics.length).toBeGreaterThanOrEqual(2);
  const lines = result.diagnostics.map((diagnostic) => diagnostic.line);
  expect(lines).toContain(4); // compute(6, "seven")
  expect(lines).toContain(5); // missing_value
  const messages = result.diagnostics.map((diagnostic) => diagnostic.message).join('\n');
  expect(messages).toContain('missing_value');
  expect(messages).toMatch(/seven|str/);
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Python buffer', async ({ workerPage }) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, { code: VALID, diagnosticsMs: 180_000 });
  console.log(`[python lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);
  console.log(`[python lsp] logs: ${result.logs.join(' | ')}`);

  // An empty publish, not a missing one; a timed-out wait would take 180 s.
  expect(result.diagnostics).toEqual([]);
  expect(result.ms).toBeLessThan(120_000);

  await expectNoGuest(workerPage);
});

test('answers completion, hover and definition, including stdlib stubs', async ({
  workerPage,
}) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, {
    code: FEATURES,
    completion: { line: 6, character: 13 },
    hover: { line: 5, character: 9 },
    definitions: [
      { line: 5, character: 9 }, // add: the buffer's own definition
      { line: 7, character: 15 }, // math.sqrt: mounted typeshed
    ],
    diagnosticsMs: 180_000,
  });
  console.log(
    `[python lsp] features: ${result.ms}ms completion=${JSON.stringify(
      result.completion.slice(0, 10),
    )} hover=${result.hover} definitions=${JSON.stringify(result.definitions)}`,
  );

  expect(result.completion).toContain('sqrt');
  expect(result.hover).toMatch(/add/);
  expect(result.hover).toMatch(/int/);
  expect(result.definitions[0]?.length).toBeGreaterThan(0);
  expect(result.definitions[0][0].line).toBe(2);
  expect(result.definitions[1]?.[0]?.uri).toContain('typeshed/stdlib/math.pyi');

  await expectNoGuest(workerPage);
});

test('republishes after a full-document change', async ({ workerPage }) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, {
    code: INVALID,
    changeTo: VALID,
    diagnosticsMs: 180_000,
  });
  console.log(
    `[python lsp] change: ${result.ms}ms first=${JSON.stringify(
      result.diagnostics,
    )} second=${JSON.stringify(result.changed)}`,
  );

  expect(result.diagnostics.length).toBeGreaterThan(0);
  expect(result.changed?.published).toBe(true);
  expect(result.changed?.diagnostics).toEqual([]);

  await expectNoGuest(workerPage);
});

test('serves a second client from the pooled worker', async ({ workerPage }) => {
  test.setTimeout(6 * 60_000);
  // The first client keeps the worker pooled; LSP allows one initialize per
  // server, so the adapter must give the second client a fresh pyright.
  const first = await probe(workerPage, { code: INVALID, keepWorker: true, diagnosticsMs: 180_000 });
  const second = await probe(workerPage, { code: VALID, diagnosticsMs: 180_000 });
  console.log(
    `[python lsp] pooled: first=${JSON.stringify(first.diagnostics)} second=${JSON.stringify(
      second.diagnostics,
    )} ${second.ms}ms`,
  );

  expect(first.diagnostics.length).toBeGreaterThan(0);
  expect(second.diagnostics).toEqual([]);

  await expectNoGuest(workerPage);
});
