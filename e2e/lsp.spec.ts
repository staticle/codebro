import { test, expect, openHarness } from './fixtures';
import { debugCase, lineOf } from './languages';
import type { LanguageId } from '../src/types';
import { LSP_SERVERS } from '../src/engine/vm/lsp';

/**
 * Starts the in-VM language server the editor integrates for each language and
 * asserts it answers: a hover over a symbol, completion labels, or diagnostics
 * for the open buffer. The servers run inside the same unkernel guest as the
 * debuggers, through the same registry the app uses, so a missing package, a
 * broken launcher or a failed handshake fails here instead of in the editor.
 */

interface LspCase {
  language: LanguageId;
  /** 0-based position inside a `compute` symbol of the language's snippet. */
  hover: { line: number; character: number };
}

/**
 * `compute` is defined on the first line that mentions it in every snippet.
 * Next LS indexes call sites rather than definitions, so Elixir hovers the
 * call in the snippet's main body.
 */
function hoverOnCompute(language: LanguageId): { line: number; character: number } {
  const { code } = debugCase(language);
  const lines = code.split('\n');
  const line =
    language === 'elixir'
      ? lines.findIndex((text) => text.includes('Solution.compute'))
      : lineOf(code, 'compute') - 1;
  const text = lines[line];
  return { line, character: text.indexOf('compute') + 3 };
}

/**
 * Guest-hosted servers, plus the worker-hosted ones that answer hover.
 * Java, Kotlin and Swift run diagnostics-only workers now; their dedicated
 * specs (`lsp-wasm-*.spec.ts`) cover them, so they are not listed here: a
 * valid snippet yields no diagnostics and they have no hover to answer with.
 */
const LANGUAGES: LanguageId[] = [
  'javascript',
  'typescript',
  'dart',
  'elixir',
  'erlang',
  'racket',
];

/**
 * Dart's analysis server publishes only when the diagnostics list changes, so
 * a file that is valid from the start never gets a publish to wait for. The
 * case appends a function that cannot compile; the hover target on line 0 is
 * untouched.
 */
const LSP_CODE: Partial<Record<LanguageId, string>> = {
  dart: `${debugCase('dart').code}int broken() {\n  return "no";\n}\n`,
};

const only = (process.env.CODEBRO_E2E_LSP ?? '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const cases: LspCase[] =
  only.length > 0
    ? only.map((language) => ({ language: language as LanguageId, hover: hoverOnCompute(language as LanguageId) }))
    : LANGUAGES.map((language) => ({ language, hover: hoverOnCompute(language) }));

test.beforeAll(async ({ workerPage }) => {
  await openHarness(workerPage);
  const support = (await workerPage.evaluate(() => window.e2e.support())) as { ok: boolean };
  expect(support.ok).toBe(true);
  // A worker-hosted server needs no guest; booting one would hide that.
  const needsGuest = cases.some((entry) => LSP_SERVERS[entry.language]?.runtime !== 'worker');
  if (needsGuest) {
    await workerPage.evaluate(() => window.e2e.boot());
    // The image normally ships every server; a package the image predates is
    // installed from the local mirror instead of failing the run.
    for (const entry of cases) {
      await workerPage.evaluate((language) => window.e2e.ensureLsp(language), entry.language);
    }
  }
});

for (const entry of cases) {
  test(`language server answers for ${entry.language}`, async ({ workerPage }) => {
    test.setTimeout(30 * 60_000);
    const probe = {
      language: entry.language,
      code: LSP_CODE[entry.language] ?? debugCase(entry.language).code,
      hover: entry.hover,
    };
    const result = await workerPage.evaluate(
      (options) =>
        window.e2e.lsp({
          language: options.language,
          code: options.code,
          hover: options.hover,
        }),
      probe,
    );
    console.log(
      `[lsp] ${entry.language} ${result.ms}ms diagnostics=${JSON.stringify(result.diagnostics.slice(0, 5))} ` +
        `hover=${JSON.stringify(result.hover.slice(0, 400))}`,
    );
    // Any answer proves the server started, completed the handshake and
    // served the open document; an empty everything is a failed integration.
    expect(result.hover.length + result.diagnostics.length).toBeGreaterThan(0);
  });
}
