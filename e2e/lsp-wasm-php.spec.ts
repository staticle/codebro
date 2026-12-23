import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';
import { lineStarts, offsetMapper, positionAt } from '../src/engine/lsp/php/positions';

/**
 * The PHP language server in a Web Worker: nikic/php-parser on the already
 * shipped php-wasm runtime, diagnostics plus AST-based completion, hover and
 * definition, no unkernel guest.
 *
 * The browser tests drive the same `startLanguageServer` the editor uses
 * (through the harness): real parser errors with positions for a broken
 * buffer, an empty publish for a valid one, and completion/hover for names in
 * the buffer. No /vm/ asset may be requested and the boot timeline must stay
 * empty - the guest phpactor server is only a fallback and is exercised by
 * `lsp.spec.ts`.
 */

/**
 * A missing semicolon: php-parser reports the `return` it cannot attach. The
 * buffer has no opening tag, like the editor's starter code: the analyzer
 * opens it with `<?php` and must map the offsets back past that prefix.
 */
const INVALID = [
  'class Solution {',
  '    public function twoSum(array $nums, int $target): array {',
  '        $count = count($nums)',
  '        return [];',
  '    }',
  '}',
  '',
].join('\n');
const INVALID_RETURN_LINE = INVALID.split('\n').findIndex((line) => line.includes('return [];'));

/** The same program, fixed: a valid buffer must publish an empty list. */
const VALID = [
  '<?php',
  '',
  'class Solution {',
  '    public function twoSum(array $nums, int $target): array {',
  '        $count = count($nums);',
  '        return [$count];',
  '    }',
  '}',
  '',
].join('\n');

const VALID_LINES = VALID.split('\n');
const RETURN_LINE = VALID_LINES.findIndex((line) => line.includes('return [$count]'));
const COUNT_COLUMN = VALID_LINES[RETURN_LINE].indexOf('$count');
/** Right after the `$`: completion lists the variables declared so far. */
const COMPLETION = { line: RETURN_LINE, character: COUNT_COLUMN + 1 };
/** Inside `$count`: hover and definition resolve the name under the cursor. */
const INSIDE_COUNT = { line: RETURN_LINE, character: COUNT_COLUMN + 2 };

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

interface ProbeExtras {
  completion?: { line: number; character: number };
  hover?: { line: number; character: number };
  diagnosticsMs?: number;
}

/** Every guest asset URL (/vm/...) anything in the browser context requested. */
const vmRequests: string[] = [];

test.beforeAll(async ({ workerContext, workerPage }) => {
  workerContext.on('request', (request) => {
    // The guest's assets are served from /vm/; the page's own modules live
    // under /src/engine/vm/, which a plain substring match would confuse.
    if (new URL(request.url()).pathname.startsWith('/vm/')) vmRequests.push(request.url());
  });
  await openHarness(workerPage);
});

/** Opens the PHP buffer through the real LSP client and returns its answers. */
function probe(page: Page, code: string, extras: ProbeExtras = {}): Promise<ProbeResult> {
  return page.evaluate(
    (options) => window.e2e.lsp(options),
    { language: 'php' as const, code, ...extras },
  );
}

/** The worker path must leave the guest untouched. */
async function expectNoGuest(page: Page): Promise<void> {
  expect(vmRequests).toEqual([]);
  expect(await page.evaluate(() => window.e2e.timeline())).toEqual([]);
}

test('publishes parser errors with positions for a broken PHP buffer', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, INVALID);
  console.log(`[php lsp] invalid: ${result.ms}ms ${JSON.stringify(result.diagnostics)}`);

  expect(result.diagnostics.length).toBeGreaterThan(0);
  // Every entry is an error, not a hint or an info note.
  for (const diagnostic of result.diagnostics) expect(diagnostic.severity).toBe(1);
  const syntax = result.diagnostics.filter((diagnostic) =>
    diagnostic.message.includes('Syntax error'),
  );
  expect(syntax.length).toBeGreaterThan(0);
  // The parser cannot attach the incomplete statement, so it reports the
  // `return` on the next line rather than the missing semicolon itself. The
  // line is the editor's, not the prefixed parser input's.
  expect(syntax.map((diagnostic) => diagnostic.line)).toContain(INVALID_RETURN_LINE);

  await expectNoGuest(workerPage);
});

test('publishes nothing for a valid PHP buffer and answers completion and hover', async ({
  workerPage,
}) => {
  test.setTimeout(3 * 60_000);
  const result = await probe(workerPage, VALID, {
    completion: COMPLETION,
    hover: INSIDE_COUNT,
    diagnosticsMs: 30_000,
  });
  console.log(
    `[php lsp] valid: ${result.ms}ms diagnostics=${JSON.stringify(result.diagnostics)} ` +
      `completion=${JSON.stringify(result.completion)} hover=${JSON.stringify(result.hover)}`,
  );

  // An empty publish, not a missing one: the server answered for this buffer.
  expect(result.diagnostics).toEqual([]);
  // Completion after `$` lists the variables declared before it: the two
  // parameters and the local assignment.
  expect(result.completion).toEqual(expect.arrayContaining(['nums', 'target', 'count']));
  // Hover names the symbol and its kind, resolved from the AST.
  expect(result.hover).toContain('$count');
  expect(result.hover).toContain('variable');

  await expectNoGuest(workerPage);
});

interface DefinitionClient {
  definition(position: {
    line: number;
    character: number;
  }): Promise<{ uri: string; range: { start: { line: number; character: number } } }[]>;
  dispose(): Promise<void>;
}

interface WorkerLspModule {
  startWorkerLanguageServer(options: {
    languageId: string;
    code: string;
    documentUri: string;
    rootUri: string;
    worker: unknown;
  }): Promise<DefinitionClient>;
  PHP_WORKER: unknown;
}

/**
 * The emoji before `$count` is four UTF-8 bytes but two UTF-16 units: if the
 * parser's byte offsets leaked into LSP positions, the declaration column
 * would be two larger than the editor's.
 */
const UNICODE = [
  '<?php',
  'function combine(): string {',
  "    $emoji = '😀'; $count = 3;",
  '    return $emoji . $count;',
  '}',
  '',
].join('\n');
const UNICODE_LINES = UNICODE.split('\n');
const DECLARATION_LINE = 2;
const DECLARATION_COLUMN = UNICODE_LINES[DECLARATION_LINE].indexOf('$count');
const USE_POSITION = { line: 3, character: UNICODE_LINES[3].indexOf('$count') + 2 };

test('resolves a definition to the declaration inside the buffer', async ({ workerPage }) => {
  test.setTimeout(3 * 60_000);
  // The harness's lsp() probe has no definition field, so this starts the same
  // worker client the harness uses directly from the dev server's modules.
  test.skip(
    process.env.CODEBRO_E2E_PREVIEW === '1',
    'source modules are not importable from a preview build',
  );
  const locations = await workerPage.evaluate(
    async ({ code, position }) => {
      // A dynamic specifier keeps the dev-server path out of the bundle graph.
      const load = (path: string): Promise<unknown> => import(/* @vite-ignore */ path);
      const module = (await load('/src/engine/lsp/worker.ts')) as WorkerLspModule;
      const client = await module.startWorkerLanguageServer({
        languageId: 'php',
        code,
        documentUri: 'file:///work/solution.php',
        rootUri: 'file:///work',
        worker: module.PHP_WORKER,
      });
      try {
        return await client.definition(position);
      } finally {
        await client.dispose();
      }
    },
    { code: UNICODE, position: USE_POSITION },
  );
  console.log(`[php lsp] definition: ${JSON.stringify(locations)}`);

  expect(locations.length).toBe(1);
  expect(locations[0].uri).toBe('file:///work/solution.php');
  // The `$count` of the assignment above the use, at the editor's column.
  expect(locations[0].range.start.line).toBe(DECLARATION_LINE);
  expect(locations[0].range.start.character).toBe(DECLARATION_COLUMN);

  await expectNoGuest(workerPage);
});

/**
 * php-parser reports UTF-8 byte offsets while LSP positions are UTF-16 code
 * units. An emoji is four bytes but two units, so a naive mapping would shift
 * every position after it. The analyzer reported the `{` of `broken(` at byte
 * 56 in this buffer; the editor must see the UTF-16 column.
 */
test('maps parser byte offsets to UTF-16 positions', () => {
  const text = ['<?php', '// 😀 comment', 'function ok() {}', 'function broken( {}', ''].join('\n');
  const mapper = offsetMapper(text);
  const starts = lineStarts(text);
  const errorByte = 56;
  const position = positionAt(starts, mapper.toUtf16(errorByte));
  expect(position.line).toBe(3);
  expect(position.character).toBe(text.split('\n')[3].indexOf('{'));
  // The emoji is 4 UTF-8 bytes but 2 UTF-16 units.
  expect(mapper.toUtf16(errorByte)).toBe(errorByte - 2);
  expect(mapper.toByte(errorByte - 2)).toBe(errorByte);
  // A CJK character is 3 bytes but 1 unit.
  const cjk = '// 漢 x';
  expect(offsetMapper(cjk).toUtf16(8)).toBe(6);
});
