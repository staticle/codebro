import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { parseSwiftDiagnostics } from '../src/engine/lsp/swift/diagnostics';

/**
 * The Swift language server in a Web Worker: the shipped wasm Swift frontend
 * (`swift-frontend.wasm`), compiler diagnostics plus a stopgap symbol
 * completion, no unkernel guest.
 *
 * The browser tests drive the same `startLanguageServer` the editor uses
 * (through the harness): real frontend errors with positions for an erroneous
 * buffer, an empty publish for a valid one, symbol completion from the buffer
 * (the frontend has no completion mode), and no guest boot at all - no /vm/
 * asset is requested and the boot timeline stays empty.
 *
 * Neither buffer uses Foundation: the shipped sysroot is the `core` profile
 * and has no Foundation module, so `import Foundation` would report "no such
 * module" and suppress every later error (documented in
 * `src/engine/lsp/swift/frontend.ts`).
 */

/** Real frontend errors: a type mismatch (line 0), a bad call (line 2), an unknown name (line 3). */
const INVALID = [
  'let total: Int = "not a number"',
  'func double(_ value: Int) -> Int { value * 2 }',
  'let doubled = double("two")',
  'print(undefinedName)',
  '',
].join('\n');

/** Standard library only: no Foundation, no driver. */
const VALID = [
  'func sum(_ values: [Int]) -> Int {',
  '    values.reduce(0, +)',
  '}',
  'let total = sum([1, 2, 3])',
  'print("total: \\(total)")',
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
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens the Swift buffer through the real LSP client and returns its publish. */
function probe(
  page: Page,
  code: string,
  completion?: { line: number; character: number },
): Promise<ProbeResult> {
  return page.evaluate(
    (options) =>
      window.e2e.lsp({
        language: 'swift',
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

test('publishes frontend errors with positions for an erroneous Swift buffer', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, INVALID);
  console.log(`[swift lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is a frontend error, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const lines = result.diagnostics.map((diagnostic) => diagnostic.line);
  expect(lines).toContain(0); // let total: Int = "not a number"
  expect(lines).toContain(2); // double("two")
  expect(lines).toContain(3); // undefinedName
  expect(
    result.diagnostics.some((diagnostic) => diagnostic.message.includes('cannot convert value')),
  ).toBe(true);
  expect(
    result.diagnostics.some((diagnostic) => diagnostic.message.includes("cannot find 'undefinedName'")),
  ).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Swift buffer', async ({ workerPage }) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, VALID);
  console.log(`[swift lsp] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  // An empty publish, not a missing one: the server answered for this buffer.
  expect(result.diagnostics).toEqual([]);

  await expectNoGuest(workerPage);
});

test('completes a declared symbol from the buffer', async ({ workerPage }) => {
  test.setTimeout(3 * 60_000);
  const lines = VALID.split('\n');
  const line = lines.findIndex((text) => text.includes('sum'));
  // Cursor inside `sum`: the prefix `s` must pull the declared function.
  const result = await probe(workerPage, VALID, {
    line,
    character: lines[line].indexOf('sum') + 1,
  });
  console.log(`[swift lsp] completion: ${JSON.stringify(result.completion)}`);

  expect(result.completion).toContain('sum');

  await expectNoGuest(workerPage);
});

/**
 * swift-frontend reports 1-based UTF-8 byte columns, while LSP positions are
 * UTF-16 code units. A non-ASCII character before the error shifts the two
 * apart (an emoji is 4 bytes but 2 UTF-16 units), so this pins the conversion
 * to the position the editor would underline.
 */
test('maps UTF-8 byte columns to UTF-16 positions', () => {
  const line = 'let emoji = "😀"; let x: Int = "hello"';
  const text = `${line}\n`;
  const target = line.indexOf('"hello"');
  // The compiler's column is 1-based over the UTF-8 bytes before the token.
  const byteColumn = new TextEncoder().encode(line.slice(0, target)).length + 1;
  const stderr = [
    `/build/main.swift:1:${byteColumn}: error: cannot convert value of type 'String' to specified type 'Int'`,
    line,
    `${' '.repeat(target)}^~~~~~~`,
    '',
  ].join('\n');

  const [diagnostic] = parseSwiftDiagnostics(stderr, text, '/build/main.swift');
  expect(diagnostic.range.start).toEqual({ line: 0, character: target });
  expect(diagnostic.range.end).toEqual({ line: 0, character: target + '"hello"'.length });
  expect(diagnostic.severity).toBe(1);
});
