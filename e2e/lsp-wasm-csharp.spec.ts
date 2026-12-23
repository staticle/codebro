import type { Page, Request } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * The C# language server in headless Chromium: the Roslyn compiler API from
 * the .NET wasm runtime, hosted in a Web Worker by `startLanguageServer`
 * (the same path the editor uses), with no unkernel guest.
 *
 * The first probe boots the .NET runtime (tens of seconds); later probes reuse
 * the pooled worker. Assertions are on what Roslyn actually reports: error and
 * warning messages for a broken buffer, an empty publish for a valid one, and
 * the symbol features the wrapper answers.
 */

/** Two undefined names (CS0103) and one unused local (CS0219). */
const BROKEN = [
  'public class Solution',
  '{',
  '    public int Add(int a, int b)',
  '    {',
  '        int unused = 1;',
  '        return a + b2 + missing;',
  '    }',
  '}',
  '',
].join('\n');

/** Valid C#: the server must publish an empty diagnostics list. */
const CLEAN = [
  'using System;',
  'using System.Collections.Generic;',
  '',
  'public class Solution',
  '{',
  '    public int Add(int a, int b) => a + b;',
  '',
  '    public List<int> Double(List<int> values)',
  '    {',
  '        var result = new List<int>();',
  '        foreach (var value in values) result.Add(value * 2);',
  '        return result;',
  '    }',
  '',
  '    public int Compute() => Add(1, 2);',
  '}',
  '',
].join('\n');

/**
 * The completion probe is after `items.` on line 9; the hover probe is on
 * `Add` in the same line (both positions are 0-based).
 */
const FEATURES = [
  'using System.Collections.Generic;',
  '',
  'public class Solution',
  '{',
  '    public int Add(int a, int b) => a + b;',
  '',
  '    public int Compute()',
  '    {',
  '        var items = new List<int>();',
  '        items.Add(1);',
  '        return Add(1, 2);',
  '    }',
  '}',
  '',
].join('\n');

const DEFINITION = [
  'public class Solution',
  '{',
  '    public int Add(int a, int b) => a + b;',
  '',
  '    public int Compute()',
  '    {',
  '        return Add(1, 2);',
  '    }',
  '}',
  '',
].join('\n');

interface ClientDiagnostic {
  message: string;
  code?: string | number;
  severity?: number;
  line: number;
  character: number;
  endLine: number;
  endCharacter: number;
}

interface ClientSummary {
  published: boolean;
  diagnostics: ClientDiagnostic[];
}

/** Records every /vm/ request so a guest boot cannot hide in the worker path. */
function trackVmRequests(page: Page): string[] {
  const requests: string[] = [];
  const listener = (request: Request): void => {
    if (new URL(request.url()).pathname.startsWith('/vm/')) requests.push(request.url());
  };
  page.on('request', listener);
  return requests;
}

test('C# worker LSP publishes Roslyn diagnostics without a guest', async ({ workerPage }) => {
  test.setTimeout(10 * 60_000);
  await openHarness(workerPage);
  const vmRequests = trackVmRequests(workerPage);

  const broken = await workerPage.evaluate(
    (code) => window.e2e.lsp({ language: 'csharp', code, diagnosticsMs: 240_000 }),
    BROKEN,
  );
  console.log(
    `[lsp-csharp] broken ${broken.ms}ms diagnostics=${JSON.stringify(broken.diagnostics)}`,
  );
  const errors = broken.diagnostics.filter((diagnostic) => diagnostic.severity === 1);
  const messages = errors.map((diagnostic) => diagnostic.message).join('\n');
  expect(messages).toContain("'b2' does not exist in the current context");
  expect(messages).toContain("'missing' does not exist in the current context");
  const warnings = broken.diagnostics.filter((diagnostic) => diagnostic.severity === 2);
  expect(warnings.map((diagnostic) => diagnostic.message).join('\n')).toContain("'unused'");
  // b2/missing are on line 5, the unused local on line 4 (0-based).
  expect(errors.map((diagnostic) => diagnostic.line)).toEqual([5, 5]);

  const features = await workerPage.evaluate(
    (code) =>
      window.e2e.lsp({
        language: 'csharp',
        code,
        completion: { line: 9, character: 14 },
        hover: { line: 9, character: 15 },
      }),
    FEATURES,
  );
  console.log(
    `[lsp-csharp] features ${features.ms}ms completion=${JSON.stringify(features.completion.slice(0, 10))} hover=${JSON.stringify(features.hover)}`,
  );
  expect(features.completion).toContain('Add');
  expect(features.hover).toContain('Add');

  // Nothing may have touched the guest: no VM assets, no kernel handle.
  expect(vmRequests).toEqual([]);
  expect(
    await workerPage.evaluate(
      () => (window as unknown as { __codebroVm?: unknown }).__codebroVm,
    ),
  ).toBeUndefined();
});

// The direct client path imports the dev server's module graph, so it is only
// registered outside the preview build; the harness test above covers both.
if (process.env.CODEBRO_E2E_PREVIEW !== '1') {
  test('C# worker LSP publishes an empty list for valid code and defines symbols', async ({
    workerPage,
  }) => {
    test.setTimeout(10 * 60_000);
    await openHarness(workerPage);

    const result = await workerPage.evaluate(
      async (buffers) => {
        const modulePath = '/src/engine/lsp/start.ts';
        const { startLanguageServer } = (await import(/* @vite-ignore */ modulePath)) as {
          startLanguageServer(options: {
            language: string;
            code: string;
            timeoutMs?: number;
          }): Promise<{
            diagnosticsPublished(): boolean;
            diagnostics(): {
              message: string;
              code?: string | number;
              severity?: number;
              range: {
                start: { line: number; character: number };
                end: { line: number; character: number };
              };
            }[];
            definition(position: { line: number; character: number }): Promise<unknown>;
            dispose(): Promise<void>;
          }>;
        };
        const open = async (code: string) => {
          const client = await startLanguageServer({ language: 'csharp', code, timeoutMs: 300_000 });
          const deadline = Date.now() + 240_000;
          while (!client.diagnosticsPublished() && Date.now() < deadline) {
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          return client;
        };
        const summarize = (client: {
          diagnosticsPublished(): boolean;
          diagnostics(): {
            message: string;
            code?: string | number;
            severity?: number;
            range: {
              start: { line: number; character: number };
              end: { line: number; character: number };
            };
          }[];
        }): ClientSummary => ({
          published: client.diagnosticsPublished(),
          diagnostics: client.diagnostics().map((diagnostic) => ({
            message: diagnostic.message,
            code: diagnostic.code,
            severity: diagnostic.severity,
            line: diagnostic.range.start.line,
            character: diagnostic.range.start.character,
            endLine: diagnostic.range.end.line,
            endCharacter: diagnostic.range.end.character,
          })),
        });

        const brokenClient = await open(buffers.broken);
        const broken = summarize(brokenClient);
        await brokenClient.dispose();
        const cleanClient = await open(buffers.clean);
        const clean = summarize(cleanClient);
        await cleanClient.dispose();
        const definitionClient = await open(buffers.definition);
        let definitions: unknown = [];
        try {
          definitions = await definitionClient.definition({ line: 6, character: 16 });
        } finally {
          await definitionClient.dispose();
        }
        return { broken, clean, definitions };
      },
      { broken: BROKEN, clean: CLEAN, definition: DEFINITION },
    );

    console.log(`[lsp-csharp] exact=${JSON.stringify(result)}`);
    expect(result.broken.published).toBe(true);
    expect(result.broken.diagnostics.map((diagnostic) => diagnostic.code)).toEqual([
      'CS0219',
      'CS0103',
      'CS0103',
    ]);
    expect(result.broken.diagnostics.map((diagnostic) => diagnostic.severity)).toEqual([2, 1, 1]);
    // The unused local is on line 4; both undefined names on line 5.
    expect(result.broken.diagnostics.map((diagnostic) => diagnostic.line)).toEqual([4, 5, 5]);

    expect(result.clean.published).toBe(true);
    expect(result.clean.diagnostics).toEqual([]);

    expect(result.definitions).toEqual([
      {
        uri: 'file:///work/solution.cs',
        range: { start: { line: 2, character: 15 }, end: { line: 2, character: 18 } },
      },
    ]);
  });
}
