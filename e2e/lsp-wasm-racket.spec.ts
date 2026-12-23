import type { Page } from '@playwright/test';
import { LSP_SERVERS } from '../src/engine/vm/lsp';
import { test, expect, openHarness } from './fixtures';

/**
 * The Racket language server in a Web Worker: codebro's analysis loop on the
 * Racket CS wasm runtime the runner already ships, no unkernel guest.
 *
 * The spec drives the same `startLanguageServer` the editor uses (through the
 * harness, or a direct import for definition), and checks both sides of the
 * worker path: a located read error and a located unbound-identifier error for
 * erroneous buffers, an empty publish for a valid one, completion and hover
 * through the same client, and no guest boot at all - no /vm/ asset is
 * requested and the boot timeline does not grow.
 */

/** An unbound name (line 4) inside an otherwise valid definition. */
const UNBOUND = [
  '(define (add a b)',
  '  (+ a b))',
  '',
  '(define (broken x)',
  '  (+ x nope))',
  '',
].join('\n');

/** An unclosed form: the reader reports it instead of a later form. */
const UNCLOSED = ['(define (add a b)', '  (+ a b)', ''].join('\n');

/** Valid Racket: definitions plus a call into the standard library. */
const VALID = ['(define (add a b)', '  (+ a b))', '', '(displayln (add 1 2))', ''].join('\n');

/**
 * A buffer larger than one text chunk (the worker sends text in 8k chunks the
 * Racket loop acknowledges): 350 two-line definitions, then a reference to an
 * undefined name at the very end. If any chunk were lost or reordered, the
 * read would fail or the final line would move.
 */
const LARGE = [
  ...Array.from({ length: 350 }, (_, index) => `(define (helper-${index} x)\n  (+ x ${index}))`),
  '',
  '(helper-0 nope)',
  '',
].join('\n');

interface DiagnosticSummary {
  message: string;
  line: number;
  severity?: number;
}

interface ProbeResult {
  ms: number;
  diagnostics: DiagnosticSummary[];
  completion: string[];
  hover: string;
}

/** The worker must be registered for the language, or there is nothing to drive. */
const workerHosted = LSP_SERVERS.racket?.runtime === 'worker';

test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
});

/** Opens a Racket buffer through the real LSP client and returns its probes. */
function probe(
  page: Page,
  code: string,
  features?: {
    hover?: { line: number; character: number };
    completion?: { line: number; character: number };
  },
): Promise<ProbeResult> {
  return page.evaluate(
    ({ source, at }) =>
      window.e2e.lsp({
        language: 'racket',
        code: source,
        diagnosticsMs: 120_000,
        ...(at?.hover ? { hover: at.hover } : {}),
        ...(at?.completion ? { completion: at.completion } : {}),
      }),
    { source: code, at: features },
  );
}

/** No guest may boot for a worker-hosted server: no /vm/ fetch, no boot stage. */
async function expectNoGuest(
  page: Page,
  vmRequests: string[],
  bootStagesBefore: number,
): Promise<void> {
  expect(vmRequests, 'the Racket worker booted the guest').toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline().length)).toBe(bootStagesBefore);
}

test.describe('Racket worker language server', () => {
  test('publishes a located unbound-identifier diagnostic', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const result = await probe(page, UNBOUND);
    console.log(`[racket lsp] unbound: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

    expect(result.diagnostics.length).toBeGreaterThan(0);
    const nope = result.diagnostics.find((diagnostic) => diagnostic.message.includes('nope'));
    expect(nope, JSON.stringify(result.diagnostics)).toBeDefined();
    // The reference's own line, not the top of the buffer.
    expect(nope?.line).toBe(4);
    for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('publishes a located read error for an unclosed form', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const result = await probe(page, UNCLOSED);
    console.log(`[racket lsp] unclosed: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

    expect(result.diagnostics.length).toBeGreaterThan(0);
    // The reader's own message for the missing `)`, not a placeholder.
    expect(result.diagnostics[0].message).toContain('read-syntax');
    expect(result.diagnostics[0].severity).toBe(1);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('publishes no diagnostics for a valid buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const result = await probe(page, VALID);
    console.log(`[racket lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

    // An empty publish, not a missing one: the erroneous buffers above prove
    // the same path publishes, and a timeout would take the full 120 s.
    expect(result.diagnostics).toEqual([]);
    expect(result.ms).toBeLessThan(120_000);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('answers completion and hover', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const result = await probe(page, VALID, {
      // `dis` on the displayln line completes from the Racket namespace.
      completion: { line: 3, character: 5 },
      // `add` in its own definition: the document definition answers.
      hover: { line: 0, character: 9 },
    });
    console.log(
      `[racket lsp] features: ${result.ms}ms hover=${JSON.stringify(result.hover)} completion=${result.completion.slice(0, 5).join(',')}`,
    );

    expect(result.hover).toContain('define (add a b)');
    expect(result.completion).toContain('displayln');

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('answers definition for a document-defined function', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    // The harness exposes no definition probe; drive the same client directly.
    const locations = await page.evaluate(async (source) => {
      const moduleUrl = '/src/engine/lsp/start.ts';
      const { startLanguageServer } = await import(/* @vite-ignore */ moduleUrl);
      const client = await startLanguageServer({
        language: 'racket',
        code: source,
        timeoutMs: 300_000,
        onLog: (line: string) => console.log(`[lsp] ${line}`),
      });
      try {
        const found = await client.definition({ line: 3, character: 12 });
        return found.map((location: { uri: string; range: { start: { line: number } } }) => ({
          uri: location.uri,
          line: location.range.start.line,
        }));
      } finally {
        await client.dispose().catch(() => undefined);
      }
    }, VALID);
    console.log(`[racket lsp] definition: ${JSON.stringify(locations)}`);

    expect(locations.length).toBeGreaterThan(0);
    expect(locations[0].uri).toContain('solution.rkt');
    // `(define (add a b)` is on line 0 of the editor document.
    expect(locations[0].line).toBe(0);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('analyzes a buffer larger than one text chunk', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const result = await probe(page, LARGE);
    console.log(`[racket lsp] large: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

    expect(LARGE.length).toBeGreaterThan(8_000);
    const nope = result.diagnostics.find((diagnostic) => diagnostic.message.includes('nope'));
    expect(nope, JSON.stringify(result.diagnostics)).toBeDefined();
    // 350 two-line definitions, a blank line, then the reference: line 701.
    expect(nope?.line).toBe(701);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });

  test('reanalyzes after a debounced change', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The Racket worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    const vmRequests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
    });
    const bootStagesBefore = await page.evaluate(() => window.e2e.timeline().length);

    const publishes = await page.evaluate(
      async ({ broken, fixed }) => {
        const moduleUrl = '/src/engine/lsp/start.ts';
        const { startLanguageServer } = await import(/* @vite-ignore */ moduleUrl);
        const client = await startLanguageServer({
          language: 'racket',
          code: broken,
          timeoutMs: 300_000,
          onLog: (line: string) => console.log(`[lsp] ${line}`),
        });
        type Found = { message: string; range: { start: { line: number } } };
        const summarize = (diagnostics: Found[]) =>
          diagnostics.map((diagnostic) => ({
            message: diagnostic.message,
            line: diagnostic.range.start.line,
          }));
        const next = () =>
          new Promise<{ message: string; line: number }[]>((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('no publish')), 60_000);
            const stop = client.onDiagnostics((params: { diagnostics: Found[] }) => {
              clearTimeout(timer);
              stop();
              resolve(summarize(params.diagnostics));
            });
          });
        try {
          // The broken buffer's publish arrives right after didOpen.
          const deadline = performance.now() + 60_000;
          while (!(client.diagnosticsPublished() && client.diagnostics().length > 0)) {
            if (performance.now() > deadline) throw new Error('no diagnostics for the broken buffer');
            await new Promise((resolve) => setTimeout(resolve, 50));
          }
          const results = [summarize(client.diagnostics())];
          const changed = next();
          client.didChange(fixed);
          results.push(await changed);
          return results;
        } finally {
          await client.dispose().catch(() => undefined);
        }
      },
      { broken: UNBOUND, fixed: VALID },
    );
    console.log(`[racket lsp] publishes: ${JSON.stringify(publishes)}`);

    expect(publishes[0].some((diagnostic) => diagnostic.message.includes('nope'))).toBe(true);
    // The changed buffer is valid: an empty publish, not a stale error.
    expect(publishes[1]).toEqual([]);

    await expectNoGuest(page, vmRequests, bootStagesBefore);
  });
});
