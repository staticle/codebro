import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The Ruby language server in a Web Worker: Sorbet's wasm LSP build, no
 * unkernel guest.
 *
 * The spec drives the same `startLanguageServer` the editor uses (through the
 * harness or a direct import of the app module), and checks both sides of the
 * worker path: real type errors with positions for an erroneous buffer, an
 * empty publish once the buffer is valid, hover/completion/definition through
 * the same client, and no guest boot at all - no /vm/ asset is requested and
 * the boot timeline stays empty.
 *
 * The buffers carry no `# typed:` sigil on purpose: the worker injects
 * `# typed: true` and shifts Sorbet's line numbers back, so a wrong mapping
 * would put the asserted diagnostics on the wrong line.
 */

/** `x = 1; x.upcase`: an Integer has no upcase, on line 1 (0-based). */
const INVALID = ['x = 1', 'x.upcase', ''].join('\n');

/** Sig-free methods and core calls only: nothing for Sorbet to report. */
const VALID = ['def add(a, b)', '  a + b', 'end', '', 'puts add(1, 2)', ''].join('\n');

/** Hover on `x`, completion after `x.`. */
const FEATURES = ['def add(a, b)', '  a + b', 'end', '', 'x = 1', 'x.', 'add(1, 2)', ''].join('\n');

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

/** Every /vm/ URL anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    // Guest assets are served from /vm/; source modules under
    // /src/engine/vm/ are not guest assets.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens the Ruby buffer through the real LSP client and returns its probes. */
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
        language: 'ruby',
        code: source,
        diagnosticsMs: 60_000,
        ...(at?.hover ? { hover: at.hover } : {}),
        ...(at?.completion ? { completion: at.completion } : {}),
      }),
    { source: code, at: features },
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes Sorbet type errors with positions for an erroneous Ruby buffer', async ({
  workerPage,
}) => {
  const result = await probe(workerPage, INVALID);
  console.log(`[ruby lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is a Sorbet error, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const upcase = result.diagnostics.find((diagnostic) => diagnostic.message.includes('upcase'));
  expect(upcase).toBeDefined();
  expect(upcase?.line).toBe(1);

  await expectNoGuest(workerPage);
});

test('publishes clean and editable-filtered diagnostics across Ruby buffer changes', async ({
  workerPage,
}) => {
  // The harness probes one buffer per server; changes on the same client are
  // what prove the clean publish and the editable filter, so drive it here.
  const brokenAgain = ['x = 1', 'x.upcase # still broken', ''].join('\n');
  const brokenWide = ['x = 1', 'x.upcase # wide span', ''].join('\n');
  const publishes = await workerPage.evaluate(
    async ({ broken, fixed, again, wide }) => {
      const moduleUrl = '/src/engine/lsp/start.ts';
      const { startLanguageServer } = await import(/* @vite-ignore */ moduleUrl);
      const client = await startLanguageServer({
        language: 'ruby',
        code: broken,
        timeoutMs: 60_000,
        onLog: (line: string) => console.log(`[lsp] ${line}`),
      });
      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      type Found = { message: string; range: { start: { line: number } } };
      const summarize = (diagnostics: Found[]) =>
        diagnostics.map((diagnostic) => ({
          message: diagnostic.message,
          line: diagnostic.range.start.line,
        }));
      const next = () =>
        new Promise<{ message: string; line: number }[]>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('no publish')), 30_000);
          const stop = client.onDiagnostics((params: { diagnostics: Found[] }) => {
            clearTimeout(timer);
            stop();
            resolve(summarize(params.diagnostics));
          });
        });
      try {
        // The broken buffer's publish arrives right after didOpen.
        const deadline = performance.now() + 30_000;
        while (!(client.diagnosticsPublished() && client.diagnostics().length > 0)) {
          if (performance.now() > deadline) throw new Error('no diagnostics for the broken buffer');
          await wait(50);
        }
        const results = [summarize(client.diagnostics())];
        const change = async (code: string, editable?: { from: number; to: number }) => {
          const published = next();
          client.didChange(code, editable);
          results.push(await published);
        };
        // A valid buffer publishes an empty list, not silence.
        await change(fixed);
        // The editable span is the learner's writable text: an error outside
        // it (the upcase call on line 1) is dropped even though it is real.
        await change(again, { from: 0, to: 2 });
        // The same error is kept once the span covers it.
        await change(wide, { from: 0, to: wide.length });
        return results;
      } finally {
        await client.dispose().catch(() => undefined);
      }
    },
    { broken: INVALID, fixed: VALID, again: brokenAgain, wide: brokenWide },
  );
  console.log(`[ruby lsp] publishes: ${JSON.stringify(publishes)}`);

  expect(publishes[1]).toEqual([]);
  expect(publishes[2]).toEqual([]);
  for (const publish of [publishes[0], publishes[3]]) {
    const upcase = publish.find((diagnostic) => diagnostic.message.includes('upcase'));
    expect(upcase).toBeDefined();
    expect(upcase?.line).toBe(1);
  }

  await expectNoGuest(workerPage);
});

test('answers hover and completion for a Ruby buffer', async ({ workerPage }) => {
  const result = await probe(workerPage, FEATURES, {
    hover: { line: 4, character: 1 },
    completion: { line: 5, character: 2 },
  });
  console.log(
    `[ruby lsp] features: ${result.ms}ms hover=${JSON.stringify(result.hover)} completion=${result.completion.slice(0, 5).join(',')}`,
  );

  // `x = 1` is an Integer: Sorbet names its type at the hover.
  expect(result.hover).toContain('Integer(1)');
  // Completion after `x.` lists Integer's methods with documentation.
  expect(result.completion.length).toBeGreaterThan(20);
  expect(result.completion).toContain('abs');

  await expectNoGuest(workerPage);
});

test('answers definition for a Ruby method call', async ({ workerPage }) => {
  const locations = await workerPage.evaluate(async (source) => {
    // The harness exposes no definition probe; drive the same client directly.
    const moduleUrl = '/src/engine/lsp/start.ts';
    const { startLanguageServer } = await import(/* @vite-ignore */ moduleUrl);
    const client = await startLanguageServer({
      language: 'ruby',
      code: source,
      timeoutMs: 60_000,
      onLog: (line: string) => console.log(`[lsp] ${line}`),
    });
    try {
      return (await client.definition({ line: 4, character: 0 })).map((location: { uri: string; range: { start: { line: number } } }) => ({
        uri: location.uri,
        line: location.range.start.line,
      }));
    } finally {
      await client.dispose().catch(() => undefined);
    }
  }, ['def add(a, b)', '  a + b', 'end', '', 'add(1, 2)', ''].join('\n'));
  console.log(`[ruby lsp] definition: ${JSON.stringify(locations)}`);

  expect(locations.length).toBeGreaterThan(0);
  expect(locations[0].uri).toContain('solution.rb');
  // `def add` is on line 0 of the editor document.
  expect(locations[0].line).toBe(0);

  await expectNoGuest(workerPage);
});
