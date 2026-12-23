import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The Scala language server in a Web Worker: the shipped Scala 3 compiler
 * wasm, diagnostics only, no unkernel guest.
 *
 * The spec drives the same `startLanguageServer` the editor uses (through the
 * harness), and checks both sides of the worker path: real compiler errors
 * with positions for an erroneous buffer, an empty publish for a valid one,
 * and no guest boot at all - no /vm/ asset is requested and the boot timeline
 * stays empty.
 */

/** A type error (line 3) and an unresolved name (line 5), one-based. */
const INVALID = [
  'object Main:',
  '  def main(args: Array[String]): Unit =',
  '    val x: Int = "not an int"',
  '    println(x)',
  '    undefinedName',
  '',
].join('\n');

/** Standard library only: list operations the shipped classpath resolves. */
const VALID = [
  'object Main:',
  '  def main(args: Array[String]): Unit =',
  '    val values = List(1, 2, 3)',
  '    val doubled = values.map(_ * 2)',
  '    println(doubled.sum)',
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
    // Guest assets are served from /vm/; source modules under
    // /src/engine/vm/ are not guest assets.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/**
 * Opens the Scala buffer through the real LSP client and returns its publish.
 * The first compile of a session is cold (tens of seconds: the compiler wasm,
 * classpath and symbol scan), so the wait is generous and the test timeout
 * matches it.
 */
function probe(page: Page, code: string): Promise<ProbeResult> {
  return page.evaluate(
    (source) => window.e2e.lsp({ language: 'scala', code: source, diagnosticsMs: 180_000 }),
    code,
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes Scala compiler errors with positions for an erroneous buffer', async ({
  workerPage,
}) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, INVALID);
  console.log(`[scala lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is a compiler error, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const lines = result.diagnostics.map((diagnostic) => diagnostic.line);
  expect(lines).toContain(2); // val x: Int = "not an int"
  expect(lines).toContain(4); // undefinedName
  const messages = result.diagnostics.map((diagnostic) => diagnostic.message).join('\n');
  expect(messages).toContain('undefinedName');

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Scala buffer', async ({ workerPage }) => {
  test.setTimeout(6 * 60_000);
  const result = await probe(workerPage, VALID);
  console.log(`[scala lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  // An empty publish, not a missing one: the server answered for this buffer.
  // A wait that timed out also yields [], but it takes the full 180 s, so the
  // elapsed time tells the two apart.
  expect(result.diagnostics).toEqual([]);
  expect(result.ms).toBeLessThan(120_000);

  await expectNoGuest(workerPage);
});
