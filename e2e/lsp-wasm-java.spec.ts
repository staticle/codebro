import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The Java language server in a Web Worker: javac from the shipped TeaVM
 * WasmGC toolchain, no unkernel guest.
 *
 * The spec drives the same `startLanguageServer` the editor uses (through the
 * harness), and checks both sides of the worker path: real javac errors with
 * positions for an erroneous buffer, an empty publish for a valid one, symbol
 * completion from the buffer (the javac facade has no Analysis API), and no
 * guest boot at all - no /vm/ asset is requested and the boot timeline stays
 * empty.
 */

/** Two real javac errors: a type mismatch (line 2) and an unknown symbol (line 3). */
const INVALID = [
  'public class Main {',
  '    public static void main(String[] args) {',
  '        int total = "not a number";',
  '        System.out.println(missing);',
  '    }',
  '}',
  '',
].join('\n');

/** java.base only: the shipped SDK has no other packages. */
const VALID = [
  'import java.util.ArrayList;',
  'import java.util.List;',
  '',
  'public class Main {',
  '    public static void main(String[] args) {',
  '        List<Integer> values = new ArrayList<>();',
  '        values.add(1);',
  '        int total = 0;',
  '        for (int value : values) {',
  '            total += value;',
  '        }',
  '        System.out.println(total);',
  '    }',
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
  completion: string[];
}

/** Every /vm/ URL anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    // Guest assets live under /vm/; the page's modules do not.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens the Java buffer through the real LSP client and returns its publish. */
function probe(
  page: Page,
  code: string,
  completion?: { line: number; character: number },
): Promise<ProbeResult> {
  return page.evaluate(
    (options) =>
      window.e2e.lsp({
        language: 'java',
        code: options.code,
        diagnosticsMs: 120_000,
        completion: options.completion,
      }),
    { code, completion },
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes javac errors with positions for an erroneous Java buffer', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, INVALID);
  console.log(`[java lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is a javac error, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const lines = result.diagnostics.map((diagnostic) => diagnostic.line);
  expect(lines).toContain(2); // int total = "not a number";
  expect(lines).toContain(3); // missing
  expect(
    result.diagnostics.some((diagnostic) => diagnostic.message.includes('incompatible types')),
  ).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Java buffer', async ({ workerPage }) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, VALID);
  console.log(`[java lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  // An empty publish, not a missing one: the server answered for this buffer.
  expect(result.diagnostics).toEqual([]);

  await expectNoGuest(workerPage);
});

test('completes a declared symbol from the buffer', async ({ workerPage }) => {
  test.setTimeout(3 * 60_000);
  const lines = VALID.split('\n');
  const line = lines.findIndex((text) => text.includes('values'));
  // Cursor inside `values`: the prefix `val` must pull the declared variable.
  const result = await probe(workerPage, VALID, {
    line,
    character: lines[line].indexOf('values') + 3,
  });
  console.log(`[java lsp] completion: ${JSON.stringify(result.completion)}`);

  expect(result.completion).toContain('values');

  await expectNoGuest(workerPage);
});
