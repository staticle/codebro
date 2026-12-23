import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { LSP_SERVERS } from '../src/engine/vm/lsp';

/**
 * The C/C++ language server in a Web Worker: the prebuilt wasm clangd, with no
 * unkernel guest.
 *
 * The spec drives the same `startLanguageServer` -> `LspClient` path the
 * editor uses, in headless Chromium, and asserts real clangd answers: located
 * diagnostics for erroneous C and C++ buffers, an empty publish for a valid
 * one, and hover/completion/definition on a small function. It also pins that
 * the worker path never boots the guest: no /vm/ request, no boot stage.
 *
 * Until the shared registry selects the worker for C/C++ (LSP_SERVERS'
 * `runtime: 'worker'` plus the clangd worker in worker.ts), the test is
 * skipped: without that wiring startLanguageServer would boot the guest,
 * which this test is specifically about avoiding.
 */

const workerHosted =
  LSP_SERVERS.c?.runtime === 'worker' && LSP_SERVERS.cpp?.runtime === 'worker';

/** An undeclared identifier in C: clangd reports it at the return statement. */
const INVALID_C = [
  '#include <stdio.h>',
  '',
  'int main(void) {',
  '  int value = 1;',
  '  printf("%d\\n", value);',
  '  return undefined_variable;',
  '}',
  '',
].join('\n');

/** Valid C: stdio resolves through the mounted wasm sysroot, no diagnostics. */
const VALID_C = [
  '#include <stdio.h>',
  '',
  'int add(int a, int b) { return a + b; }',
  '',
  'int main(void) {',
  '  printf("%d\\n", add(1, 2));',
  '  return 0;',
  '}',
  '',
].join('\n');

/** A C++ type error: a vector cannot convert to a string. */
const INVALID_CPP = [
  '#include <string>',
  '#include <vector>',
  '',
  'int main() {',
  '  std::vector<int> values{1, 2, 3};',
  '  std::string text = values;',
  '  return 0;',
  '}',
  '',
].join('\n');

/** Hover, completion and definition around a user-defined function. */
const FEATURES_C = [
  'int square(int x) {',
  '  return x * x;',
  '}',
  '',
  'int main(void) {',
  '  int value = square(3);',
  '  int other = 0;',
  '  return value + other;',
  '}',
  '',
].join('\n');

/** Where `needle` starts, as an LSP position (0-based). */
function positionOf(code: string, needle: string, delta = 0) {
  const index = code.indexOf(needle) + delta;
  const before = code.slice(0, index);
  return { line: before.split('\n').length - 1, character: index - (before.lastIndexOf('\n') + 1) };
}

interface ProbeLocation {
  uri: string;
  range: { start: { line: number; character: number }; end: { line: number; character: number } };
}

/** Definitions at a position, through the same startLanguageServer path. */
function probeDefinition(
  page: Page,
  options: { language: string; code: string; position: { line: number; character: number } },
): Promise<ProbeLocation[]> {
  return page.evaluate(async (probe): Promise<ProbeLocation[]> => {
    // A variable specifier: the module is served by the dev server, not
    // resolved by the TypeScript compiler.
    const modulePath = '/src/engine/lsp/start.ts';
    const module = (await import(modulePath)) as {
      startLanguageServer(options: Record<string, unknown>): Promise<{
        definition(position: { line: number; character: number }): Promise<ProbeLocation[]>;
        dispose(): Promise<void>;
      }>;
    };
    const client = await module.startLanguageServer({
      language: probe.language,
      code: probe.code,
      timeoutMs: 300_000,
      onLog: (line: string) => console.log(`[lsp] ${line}`),
    });
    try {
      return await client.definition(probe.position);
    } finally {
      await client.dispose().catch(() => undefined);
    }
  }, options);
}

/** Records /vm/ requests during one test: a worker boot has none. */
function trackVmRequests(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) requests.push(request.url());
  });
  return requests;
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page, vmRequests: string[]): Promise<void> {
  expect(vmRequests, 'the clangd worker booted the guest').toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test.describe('C/C++ worker language server', () => {
  test('publishes a located error for an invalid C buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The clangd worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const result = await page.evaluate(
      (code) => window.e2e.lsp({ language: 'c', code, diagnosticsMs: 240_000 }),
      INVALID_C,
    );
    console.log(`[lsp-c] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);
    expect(result.diagnostics.length).toBeGreaterThan(0);
    const error = result.diagnostics.find((diagnostic) =>
      diagnostic.message.includes('undefined_variable'),
    );
    expect(error, JSON.stringify(result.diagnostics)).toBeDefined();
    expect(error?.severity).toBe(1);
    expect(error?.line).toBe(5);
    await expectNoGuest(page, vmRequests);
  });

  test('publishes an empty list for a valid C buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The clangd worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const result = await page.evaluate(
      (code) => window.e2e.lsp({ language: 'c', code, diagnosticsMs: 240_000 }),
      VALID_C,
    );
    console.log(`[lsp-c] valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);
    // An empty publish, not a missing one: the server answered for this buffer.
    expect(result.diagnostics).toEqual([]);
    await expectNoGuest(page, vmRequests);
  });

  test('publishes a type error for an invalid C++ buffer', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The clangd worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const result = await page.evaluate(
      (code) => window.e2e.lsp({ language: 'cpp', code, diagnosticsMs: 240_000 }),
      INVALID_CPP,
    );
    console.log(`[lsp-cpp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);
    expect(result.diagnostics.length).toBeGreaterThan(0);
    const error = result.diagnostics.find((diagnostic) =>
      diagnostic.message.toLowerCase().includes('viable conversion'),
    );
    expect(error, JSON.stringify(result.diagnostics)).toBeDefined();
    expect(error?.line).toBe(5);
    await expectNoGuest(page, vmRequests);
  });

  test('answers hover, completion and definition', async ({ workerPage: page }) => {
    test.skip(!workerHosted, 'The clangd worker is not wired into LSP_SERVERS yet');
    test.setTimeout(10 * 60_000);
    await openHarness(page);
    const vmRequests = trackVmRequests(page);
    const result = await page.evaluate(
      ({ code, completion, hover }) =>
        window.e2e.lsp({ language: 'c', code, completion, hover, diagnosticsMs: 240_000 }),
      {
        code: FEATURES_C,
        completion: positionOf(FEATURES_C, 'square(3)', 2),
        hover: positionOf(FEATURES_C, 'square(3)', 1),
      },
    );
    console.log(
      `[lsp-c] features completion=${JSON.stringify(result.completion.slice(0, 12))} ` +
        `hover=${JSON.stringify(result.hover).slice(0, 300)}`,
    );
    // clangd labels a function with its signature ("square(int x)"); the
    // exact spelling (leading space included) is clangd's, so match the name.
    expect(result.completion.some((label) => label.trim().startsWith('square'))).toBe(true);
    expect(result.hover).toContain('square');
    const definitions = await probeDefinition(page, {
      language: 'c',
      code: FEATURES_C,
      position: positionOf(FEATURES_C, 'square(3)', 1),
    });
    console.log(`[lsp-c] definition=${JSON.stringify(definitions)}`);
    expect(definitions).toHaveLength(1);
    expect(definitions[0].uri).toContain('solution.c');
    expect(definitions[0].range.start.line).toBe(0);
    await expectNoGuest(page, vmRequests);
  });
});
