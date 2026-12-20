import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { seedProblems } from './problems';
import type { LanguageId } from '../src/types';

/**
 * The language server through the real app UI. The JavaScript tests cover the
 * default path (the TypeScript language service in a Web Worker, no guest) and
 * the Python test covers its worker analyzer; the Go tests cover the
 * supervisor for in-guest servers: a start before the guest is online is
 * retried, and a server (or guest) that dies while the panel still shows it as
 * connected is started again, so the footer returns to "LSP" and diagnostics
 * come back without switching languages.
 */

declare global {
  interface Window {
    /** Kernel handle exposed by src/engine/vm/kernel.ts in dev and the e2e preview build. */
    __codebroVm?: {
      exec(command: string, args?: string[]): Promise<unknown>;
      stop(): Promise<void>;
    };
  }
}

/** Plain JS with one real error: a reassigned const. Untyped parameters are not errors in JS. */
const JAVASCRIPT_PLAIN = [
  'var twoSum = function(nums, target) {',
  '  const total = nums.length + target;',
  '  total = 0;',
  '  return total;',
  '};',
  '',
].join('\n');

/**
 * A private name outside a class: the editor's parser flags it, the JavaScript
 * server reports the same line differently, so the two lists do not overlap
 * and the parser's entry would stay visible next to the server's.
 */
const JAVASCRIPT_PARSER_ONLY = [
  'var twoSum = function(nums, target) {',
  '  return #nums;',
  '};',
  '',
].join('\n');

/** A reassigned const is a TypeScript diagnostic once the worker is up. */
const JAVASCRIPT = [
  'function compute(a, b) {',
  '  const total = a * b + 3;',
  '  total = 0;',
  '  return total;',
  '}',
  '',
  'const first = compute(6, 7);',
  'console.log(first);',
  '',
].join('\n');

/** A stray `)` is a parser error long before gopls is up in the guest. */
const GO_SYNTAX_ERROR = [
  'package main',
  '',
  'func main() {',
  '\tvar total int = )',
  '}',
  '',
].join('\n');

/** A reassigned const is a TypeScript diagnostic once the worker is up. */
const TYPESCRIPT = [
  'function compute(a: number, b: number): number {',
  '  const total = a * b + 3;',
  '  total = 0;',
  '  return total;',
  '}',
  '',
  'const first = compute(6, 7);',
  'console.log(first);',
  '',
].join('\n');

/** A type mismatch is a gopls diagnostic once the guest server is up. */
const GO = [
  'package main',
  '',
  'import "fmt"',
  '',
  'func main() {',
  '\tvar total int = "not a number"',
  '\tfmt.Println(total)',
  '}',
  '',
].join('\n');

/**
 * Tuple targets, chained assignments, multi-name imports and annotation-only
 * statements must not read as undefined names.
 */
const PYTHON_VALID = [
  'import math, os',
  'from math import sqrt, cos',
  '',
  'class Solution:',
  '    def compute(self, pairs):',
  '        total = 0',
  '        count: int',
  '        for a, b in pairs:',
  '            total += a * b',
  '        first = second = total',
  '        return first + second + math.pi + os.sep + sqrt(4) + cos(0)',
  '',
  'print(Solution().compute([(1, 2)]))',
  '',
].join('\n');

/** An undefined name is a pyflakes diagnostic once pylsp is up in the guest. */
const PYTHON = [
  'def compute(a, b):',
  '    total = a * b + 3',
  '    return total',
  '',
  'first = compute(6, 7)',
  'print(first, missing_value)',
  '',
].join('\n');

/** Seeds the persisted editor state so the app opens on this program. */
async function seed(page: Page, language: LanguageId, code: string): Promise<void> {
  await seedProblems(page);
  await page.addInitScript(
    (state) => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: state.language,
            codeByLang: { [state.language]: state.code },
            activeProblemId: 90001,
            solved: [],
            breakpoints: {},
          },
          version: 0,
        }),
      );
    },
    { language, code },
  );
}

/** Opens the app on the seeded program and waits for a working server. */
async function openWithServer(
  page: Page,
  language: LanguageId,
  code: string,
): Promise<number> {
  await seed(page, language, code);
  const started = Date.now();
  await page.goto('/problems/two-sum');
  await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });
  await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 5 * 60_000 });
  return Date.now() - started;
}

// `@serial`: the budget below measures worker startup, so the test runs alone
// after the parallel groups. A second guest on the host inflates it past the
// budget even though the worker path itself did not change.
test('starts the language server without a guest @serial', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  try {
    const elapsed = await openWithServer(page, 'javascript', JAVASCRIPT);
    console.log(`worker LSP first diagnostic: ${elapsed}ms`);
    // The worker path answers in ~1.5s locally; a regression that boots the
    // guest or reloads the 10MB worker would blow this budget.
    expect(elapsed).toBeLessThan(8_000);
    // The worker path must not have booted the VM at all.
    const hasGuest = await page.evaluate(() => window.__codebroVm !== undefined);
    expect(hasGuest).toBe(false);
  } finally {
    await page.close();
  }
});

test('JavaScript gets JS errors without TypeScript lints', async ({ workerContext }) => {
  test.setTimeout(60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'javascript', JAVASCRIPT_PLAIN);
    await page.goto('/problems/two-sum');
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10_000 });
    // Exactly the reassigned const: no strict implicit-any errors, no TS
    // suggestions, and nothing on the read-only generated driver.
    await expect(page.locator('.cm-lintRange-error')).toHaveCount(1, { timeout: 10_000 });
    await expect(page.locator('.cm-lintRange-hint')).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test('hides the parser diagnostics once the server is attached', async ({
  workerContext,
}) => {
  test.setTimeout(60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'javascript', JAVASCRIPT_PARSER_ONLY);
    await page.goto('/problems/two-sum');
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10_000 });
    const underlines = page.locator('.cm-lintRange-error');
    await expect(underlines.first()).toBeVisible({ timeout: 10_000 });
    const tooltip = page.locator('.cm-tooltip-lint');

    // Hover every underline: after the server attached, no tooltip may show
    // the parser's `syntax` source. The poll re-hovers until the server has
    // published, and fails while a parser diagnostic is still listed.
    await expect
      .poll(
        async () => {
          let seen = 0;
          let syntax = 0;
          for (let index = 0; index < (await underlines.count()); index++) {
            const box = await underlines.nth(index).boundingBox();
            if (!box) continue;
            await page.mouse.move(0, 0);
            await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
            try {
              await tooltip.waitFor({ state: 'visible', timeout: 1_000 });
            } catch {
              continue;
            }
            seen += 1;
            const sources = await tooltip.locator('.cm-diagnosticSource').allTextContents();
            syntax += sources.filter((source) => source === 'syntax').length;
          }
          return seen > 0 && syntax === 0;
        },
        { timeout: 15_000 },
      )
      .toBe(true);
  } finally {
    await page.close();
  }
});

test('a diagnostic tooltip opens at the pointer, not the range start', async ({
  workerContext,
}) => {
  test.setTimeout(60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'javascript', JAVASCRIPT_PLAIN);
    await page.goto('/problems/two-sum');
    const underline = page.locator('.cm-lintRange-error').first();
    await expect(underline).toBeVisible({ timeout: 10_000 });
    const box = await underline.boundingBox();
    if (!box) throw new Error('the error underline has no box');

    // Hover the far end of the underlined token: the tooltip must anchor at
    // the pointer, not at the start of the diagnostic's range.
    await page.mouse.move(box.x + box.width - 4, box.y + box.height / 2);
    const tooltip = page.locator('.cm-tooltip-lint');
    await expect(tooltip).toBeVisible({ timeout: 2_000 });
    const tip = await tooltip.boundingBox();
    if (!tip) throw new Error('the tooltip has no box');
    expect(tip.x).toBeGreaterThan(box.x + box.width / 2);
  } finally {
    await page.close();
  }
});

test('shows a parser syntax error before the guest server is ready', async ({ workerContext }) => {
  test.setTimeout(5 * 60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'go', GO_SYNTAX_ERROR);
    const started = Date.now();
    await page.goto('/problems/two-sum');
    const underline = page.locator('.cm-lintRange-error').first();
    await expect(underline).toBeVisible({ timeout: 5_000 });
    console.log(`syntax error underline: ${Date.now() - started}ms`);
    // The source is the local parser, not gopls (which is still booting).
    await underline.hover();
    const tooltip = page.locator('.cm-tooltip-lint');
    await expect(tooltip).toBeVisible({ timeout: 2_000 });
    await expect(tooltip).toContainText('Syntax error');
    await expect(tooltip).toContainText('syntax');
  } finally {
    await page.close();
  }
});

// `@serial` for the same reason: worker reuse is measured against a budget
// that only holds on an idle host.
test('reuses the worker across a JavaScript to TypeScript switch @serial', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  try {
    await seedProblems(page);
    await page.addInitScript(
      (state) => {
        localStorage.setItem(
          'codebro-state',
          JSON.stringify({
            state: {
              language: 'javascript',
              codeByLang: { javascript: state.javascript, typescript: state.typescript },
              activeProblemId: 90001,
              solved: [],
              breakpoints: {},
            },
            version: 0,
          }),
        );
      },
      { javascript: JAVASCRIPT, typescript: TYPESCRIPT },
    );
    await page.goto('/problems/two-sum');
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 60_000 });
    await page.getByRole('combobox', { name: 'Programming language' }).click();
    const started = Date.now();
    await page.getByRole('option', { name: 'TypeScript' }).click();
    // The editor is recreated for the new language, so this underline comes
    // from the TypeScript server, not the JavaScript one.
    await expect(page.getByRole('button', { name: 'Run TypeScript code' })).toBeVisible();
    await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 10_000 });
    const elapsed = Date.now() - started;
    console.log(`worker LSP after JS→TS switch: ${elapsed}ms`);
    // A fresh worker would pay the ~1.5s module load again; the pooled one
    // should attach well under that.
    expect(elapsed).toBeLessThan(5_000);
  } finally {
    await page.close();
  }
});

// Both editor languages share the hybrid: `python3` must not fall through to
// the in-guest server and boot the VM on open.
for (const language of ['python', 'python3'] as const) {
  test(`analyzes ${language} without booting the guest`, async ({ workerContext }) => {
    test.setTimeout(60_000);
    const page = await workerContext.newPage();
    try {
      await seed(page, language, PYTHON);
      const started = Date.now();
      await page.goto('/problems/two-sum');
      await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 5_000 });
      console.log(`${language} worker diagnostic: ${Date.now() - started}ms`);
      // Diagnostics must not start the guest; only an explicit completion does.
      const hasGuest = await page.evaluate(() => window.__codebroVm !== undefined);
      expect(hasGuest).toBe(false);
    } finally {
      await page.close();
    }
  });
}

test('does not flag tuple targets, chained assignments, imports or annotations', async ({
  workerContext,
}) => {
  test.setTimeout(60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'python', PYTHON_VALID);
    await page.goto('/problems/two-sum');
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10_000 });
    // The worker publishes on open; a false positive would underline a name.
    await page.waitForTimeout(1_000);
    await expect(page.locator('.cm-lintRange-error')).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test('starts pylsp only on an explicit completion', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'python', PYTHON);
    await page.goto('/problems/two-sum');
    await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 5_000 });
    expect(await page.evaluate(() => window.__codebroVm !== undefined)).toBe(false);
    // Typing opens the worker's completion list and must not boot the guest.
    // The editor shows the generated driver read-only below the solution, so
    // click a solution line: a click in the middle of `.cm-content` lands in
    // that locked block, where keystrokes are filtered.
    const line = page.locator('.cm-line').filter({ hasText: 'return total' }).first();
    await line.click();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await page.keyboard.type('pri');
    await expect(page.locator('.cm-tooltip-autocomplete')).toBeVisible({ timeout: 10_000 });
    // Give a start the keystrokes could have triggered time to show up.
    await page.waitForTimeout(2_000);
    expect(await page.evaluate(() => window.__codebroVm !== undefined)).toBe(false);
    // Ctrl+Space is explicit: the worker answers now and the guest starts behind it.
    await page.keyboard.press('Control+Space');
    await expect
      .poll(() => page.evaluate(() => window.__codebroVm !== undefined), { timeout: 60_000 })
      .toBe(true);
  } finally {
    await page.close();
  }
});

test('restarts the language server after it exits', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  try {
    await openWithServer(page, 'go', GO);

    await page.evaluate(() => window.__codebroVm?.exec('pkill', ['-f', 'gopls']));
    // The panel drops the dead client (status leaves "LSP") and starts another.
    await expect(page.getByText('LSP', { exact: true })).toHaveCount(0, { timeout: 2 * 60_000 });
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });
    await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 5 * 60_000 });
  } finally {
    await page.close();
  }
});

test('restarts the language server when the guest exits', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  try {
    await openWithServer(page, 'go', GO);

    await page.evaluate(() => window.__codebroVm?.stop());
    // The guest is gone: the panel retries until a new guest boots and answers.
    await expect(page.getByText('LSP', { exact: true })).toHaveCount(0, { timeout: 2 * 60_000 });
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });
    await expect(page.locator('.cm-lintRange-error').first()).toBeVisible({ timeout: 5 * 60_000 });
  } finally {
    await page.close();
  }
});
