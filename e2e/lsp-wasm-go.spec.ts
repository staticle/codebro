import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The Go language server in a Web Worker: go/parser + go/types compiled to
 * wasm from the Go toolchain's own front end, with the stdlib's type
 * information served as precompiled export data. Diagnostics only, no
 * unkernel guest.
 *
 * The spec drives the same `startLanguageServer` the editor uses (through the
 * harness), and checks both sides of the worker path: real go/types errors
 * with positions for an erroneous buffer, an empty publish for a valid one
 * that imports the standard library, and no guest boot at all - no /vm/ asset
 * is requested and the boot timeline stays empty. The in-guest gopls remains
 * the fallback in `start.ts` and is exercised by `lsp.spec.ts`.
 */

/** Two real go/types errors: a type mismatch (line 5) and an unknown symbol (line 6). */
const INVALID = [
  'package main',
  '',
  'import "fmt"',
  '',
  'func main() {',
  '\tvar total int = "not a number"',
  '\tfmt.Println(missing)',
  '}',
  '',
].join('\n');

/** Valid, and imports stdlib packages so the export-data importer is exercised. */
const VALID = [
  'package main',
  '',
  'import (',
  '\t"fmt"',
  '\t"sort"',
  '\t"strings"',
  ')',
  '',
  'func main() {',
  '\twords := []string{"go", "wasm", "lsp"}',
  '\tsort.Strings(words)',
  '\tfmt.Println(strings.Join(words, " "))',
  '}',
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
}

/** Every /vm/ URL anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    // Match the guest's asset root, not dev-server module paths that happen
    // to contain a `vm` directory (src/engine/vm/...).
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens the Go buffer through the real LSP client and returns its publish. */
function probe(page: Page, code: string, diagnosticsMs = 120_000): Promise<ProbeResult> {
  return page.evaluate(
    (options) => window.e2e.lsp({ language: 'go', code: options.code, diagnosticsMs: options.diagnosticsMs }),
    { code, diagnosticsMs },
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes go/types errors with positions for an erroneous Go buffer', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, INVALID);
  console.log(`[go lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is an error from the Go front end, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const messages = result.diagnostics.map((diagnostic) => diagnostic.message);
  expect(messages.some((message) => message.includes('cannot use'))).toBe(true);
  expect(messages.some((message) => message.includes('undefined: missing'))).toBe(true);

  const lines = result.diagnostics.map((diagnostic) => diagnostic.line);
  expect(lines).toContain(5); // var total int = "not a number"
  expect(lines).toContain(6); // fmt.Println(missing)

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Go buffer that imports the stdlib', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, VALID, 30_000);
  console.log(`[go lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  // An empty publish, not a missing one: the erroneous buffer above proves
  // the same path publishes, so [] here means the checker accepted the file.
  expect(result.diagnostics).toEqual([]);

  await expectNoGuest(workerPage);
});
