import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The BEAM language server in a Web Worker: the shipped AtomVM bundle
 * (`public/wasm/beam`), a partial LSP for Elixir and Erlang, no unkernel guest.
 *
 * The browser tests drive the same `startLanguageServer` the editor uses
 * (through the harness): real syntax and compile diagnostics with positions for
 * erroneous buffers, an empty publish for valid ones, completion from loaded
 * modules, and no guest boot at all - no /vm/ asset is requested and the boot
 * timeline stays empty.
 *
 * The last test drives the client directly to prove the hang containment: a
 * non-terminating BEAM program wedges AtomVM, the LSP worker's hard timeout
 * terminates the runtime worker, and the next document is analyzed by a fresh
 * one. The hang table lives in `src/engine/lsp/beam-worker.ts`.
 */

/** A syntax error inside a module: `x =` with no expression, on line 2 (0-based). */
const INVALID_SYNTAX = [
  'defmodule Solution do',
  '  def broken do',
  '    x =',
  '  end',
  'end',
  '',
].join('\n');

/** A plain expression buffer (no module): `nope` is an undefined variable. */
const INVALID_SEMANTIC = ['total = 1 + nope', 'total', ''].join('\n');

/** Parsed only: the module compiler's warning paths hang AtomVM. */
const VALID = [
  'defmodule Solution do',
  '  def double(x), do: x * 2',
  'end',
  '',
].join('\n');

/** Completion is requested after the dot. */
const COMPLETION = ['Enum.ma', ''].join('\n');

const INVALID_ERLANG = [
  '-module(solution).',
  '-export([f/0]).',
  'f() ->',
  '    X + 1.',
  '',
].join('\n');

const VALID_ERLANG = [
  '-module(solution).',
  '-export([double/1]).',
  'double(X) ->',
  '    X * 2.',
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

/** Every /vm/ URL anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens a buffer through the real LSP client and returns its probe. */
function probe(
  page: Page,
  language: 'elixir' | 'erlang',
  code: string,
  completion?: { line: number; character: number },
): Promise<ProbeResult> {
  return page.evaluate(
    ({ languageId, source, at }) =>
      window.e2e.lsp({
        language: languageId,
        code: source,
        diagnosticsMs: 120_000,
        ...(at ? { completion: at } : {}),
      }),
    { languageId: language, source: code, at: completion },
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes Elixir syntax errors with positions', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'elixir', INVALID_SYNTAX);
  console.log(`[beam lsp] elixir syntax: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  // The error is on the `x =` line (2), never on line 0.
  expect(result.diagnostics.some((diagnostic) => diagnostic.line >= 2)).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes Elixir compile errors for an expression buffer', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'elixir', INVALID_SEMANTIC);
  console.log(`[beam lsp] elixir semantic: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  expect(
    result.diagnostics.some((diagnostic) => diagnostic.message.includes('nope')),
  ).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Elixir module', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'elixir', VALID);
  console.log(`[beam lsp] elixir valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  // An empty publish, not a missing one; a wait that timed out also yields [].
  expect(result.diagnostics).toEqual([]);
  expect(result.ms).toBeLessThan(90_000);

  await expectNoGuest(workerPage);
});

test('completes Enum functions after a module dot', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'elixir', COMPLETION, { line: 0, character: 7 });
  console.log(
    `[beam lsp] elixir completion: ${result.ms}ms ${result.completion.slice(0, 8).join(',')}`,
  );

  expect(result.completion.some((label) => label.startsWith('map/'))).toBe(true);

  await expectNoGuest(workerPage);
});

test('completes Erlang functions after a module colon', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'erlang', 'lists:', { line: 0, character: 6 });
  console.log(
    `[beam lsp] erlang completion: ${result.ms}ms ${result.completion.slice(0, 8).join(',')}`,
  );

  // `lists` is an OTP module, so its exports come from module_info(:exports).
  expect(result.completion.some((label) => label.startsWith('map/'))).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes Erlang lint errors with positions', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'erlang', INVALID_ERLANG);
  console.log(`[beam lsp] erlang invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  expect(result.diagnostics.some((diagnostic) => diagnostic.line >= 3)).toBe(true);

  await expectNoGuest(workerPage);
});

test('publishes no diagnostics for a valid Erlang module', async ({ workerPage }) => {
  test.setTimeout(5 * 60_000);
  const result = await probe(workerPage, 'erlang', VALID_ERLANG);
  console.log(`[beam lsp] erlang valid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics).toEqual([]);
  expect(result.ms).toBeLessThan(90_000);

  await expectNoGuest(workerPage);
});

interface Publish {
  version?: number;
  diagnostics: DiagnosticSummary[];
}

/**
 * The hang containment: a non-terminating BEAM program blocks the wasm, the
 * runtime worker is terminated on the hard timeout, and the next document is
 * answered by a freshly booted one.
 */
test('recycles the BEAM runtime after a wedged program', async ({ workerPage }) => {
  test.setTimeout(10 * 60_000);
  const result = await workerPage.evaluate(async () => {
    // A runtime URL: the page resolves it, so TypeScript cannot, and the type
    // comes from the real module instead of an any-typed import.
    const moduleUrl = '/src/engine/lsp/start.ts';
    const { startLanguageServer } = (await import(/* @vite-ignore */ moduleUrl)) as typeof import(
      '../src/engine/lsp/start'
    );
    const client = await startLanguageServer({
      language: 'elixir',
      code: '1 + 1',
      timeoutMs: 300_000,
      onLog: () => undefined,
    });
    const publishFor = (version: number): Promise<Publish> =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          stop();
          reject(new Error(`no publish for version ${version}`));
        }, 240_000);
        const stop = client.onDiagnostics((params) => {
          if (params.version !== version) return;
          clearTimeout(timer);
          stop();
          resolve({
            version: params.version,
            diagnostics: params.diagnostics.map((diagnostic) => ({
              message: diagnostic.message,
              line: diagnostic.range.start.line,
              severity: diagnostic.severity,
            })),
          });
        });
      });
    try {
      // Version 2: a program that never returns (a receive with no sender).
      // The BEAM call never settles, so the runtime worker is terminated by
      // the hard timeout instead of wedging the language server.
      const wedged = publishFor(2);
      client.didChange(['receive do', '  :never -> :ok', 'end', ''].join('\n'));
      const wedgedPublish = await wedged;
      // Version 3: after the recycle this is a plain syntax error.
      const recovered = publishFor(3);
      client.didChange(['defmodule A do', '  x =', 'end', ''].join('\n'));
      const recoveredPublish = await recovered;
      return { wedgedPublish, recoveredPublish };
    } finally {
      await client.dispose().catch(() => undefined);
    }
  });
  console.log(`[beam lsp] recycle: ${JSON.stringify(result)}`);

  // The wedged program was cut off by the hard timeout, not answered.
  expect(result.wedgedPublish.diagnostics.length).toBeGreaterThan(0);
  expect(result.wedgedPublish.diagnostics[0].message).toContain('did not finish');
  // The restarted runtime answers the next document.
  expect(result.recoveredPublish.diagnostics.length).toBeGreaterThan(0);

  await expectNoGuest(workerPage);
});
