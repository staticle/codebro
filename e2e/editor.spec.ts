import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { seedProblems } from './problems';
import { LANGUAGES } from '../src/languages';

/**
 * The editor's partial read-only layout, driven through the real app.
 *
 * The solution sits between generated text: the driver's imports above it and
 * the driver below it, and inside the solution the signature and closing
 * delimiters are locked too. Scala has no language server, so this runs
 * without a guest.
 */

const SCALA = [
  'object Solution {',
  '  def twoSum(nums: Array[Int], target: Int): Array[Int] = {',
  '    // your code here',
  '    Array(0, 0)',
  '  }',
  '}',
  '',
].join('\n');

/** The same solution with every body line deleted: one empty body line. */
const SCALA_EMPTY = [
  'object Solution {',
  '  def twoSum(nums: Array[Int], target: Int): Array[Int] = {',
  '  }',
  '}',
  '',
].join('\n');

/** PHP's starter carries the open tag; it is program boilerplate, not code. */
const PHP = [
  '<?php',
  'function twoSum($nums, $target) {',
  '    // your code here',
  '',
  '}',
  '',
].join('\n');

/** The BEAM languages eval their driver scripts; the preview composes them. */
const ELIXIR = [
  'defmodule Solution do',
  '  def two_sum(nums, target) do',
  '    body-marker',
  '  end',
  'end',
  '',
].join('\n');

const ERLANG = [
  '-module(solution).',
  '-export([two_sum/2]).',
  '',
  'two_sum(Nums, Target) ->',
  '    body-marker.',
  '',
].join('\n');

/** Racket's starter carries the `#lang` line; the driver splices around it. */
const RACKET = [
  '#lang racket',
  '',
  '(define (two-sum nums target)',
  '  body-marker)',
  '',
].join('\n');

/** A problem with published solutions in two languages. */
const WITH_SOLUTIONS = {
  id: 90002,
  slug: 'solution-fixture',
  title: 'Solution Fixture',
  group: 'lcof',
  companies: ['Google', 'Amazon'],
  difficulty: 'Easy',
  description: 'Return the sum of two integers.',
  examples: [{ input: 'a = 1, b = 2', output: '3' }],
  functionName: 'add',
  params: [
    { name: 'a', type: 'int' },
    { name: 'b', type: 'int' },
  ],
  returns: 'int',
  testCases: [{ id: 'case-1', args: { a: '1', b: '2' }, expected: '3' }],
  languages: {
    cpp: { solution: 'class Solution {\npublic:\n    int add(int a, int b) { return a + b; }\n};\n' },
    python3: {
      solution: 'class Solution:\n    def add(self, a: int, b: int) -> int:\n        return a + b\n',
    },
  },
};

/** Seeds the persisted editor state so the app opens on this program. */
async function seed(page: Page, code: string, language = 'scala'): Promise<void> {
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
    { code, language },
  );
}

/** The editor's rendered text, one entry per line. */
function editorLines(page: Page): Promise<string[]> {
  return page.locator('.cm-line').allInnerTexts();
}

/** The line containing `text`, once the driver below the solution has loaded. */
function lineWith(page: Page, text: string) {
  return page.locator('.cm-line').filter({ hasText: text }).first();
}

async function openEditor(page: Page, code = SCALA, language = 'scala'): Promise<void> {
  await seed(page, code, language);
  await page.goto('/problems/two-sum');
  // The driver is built asynchronously and the editor opens on the writable
  // section below it, so the driver's first line is not necessarily rendered.
  // Wait for the driver by its effect on the document height, then scroll to
  // the solution for the tests that click its lines.
  await expect
    .poll(() => page.locator('.cm-scroller').first().evaluate((element) => element.scrollHeight))
    .toBeGreaterThan(1000);
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+End');
}

/**
 * Puts the cursor at column 0 of its line.
 *
 * CodeMirror's first Home stops at the first non-whitespace character; the
 * second moves to the line start.
 */
async function homeToColumnOne(page: Page): Promise<void> {
  await page.keyboard.press('Home');
  await page.keyboard.press('Home');
  await expect(page.getByText(/^Ln \d+, Col 1$/)).toBeVisible();
}

/** The footer's cursor readout, e.g. `Ln 5, Col 1`. */
function cursorReadout(page: Page) {
  return page.getByText(/^Ln \d+, Col \d+$/);
}

/** The computed background of the line containing `text`. */
function lineMark(page: Page, text: string): Promise<string> {
  return lineWith(page, text).evaluate((line) => getComputedStyle(line).backgroundColor);
}

test('backspace cannot join a locked line onto the editable text above it', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    const before = await editorLines(page);

    // The entry point's closing brace: the line after the body's last line.
    const closing = lineWith(page, 'Array(0, 0)').locator('xpath=following-sibling::*[1]');
    await closing.click();
    await homeToColumnOne(page);
    const atClosing = await cursorReadout(page).innerText();
    await page.keyboard.press('Backspace');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toEqual(before);
    // A blocked backspace keeps the cursor where it was instead of walking it
    // up into the locked line.
    await expect(cursorReadout(page)).toHaveText(atClosing);

    // The solution's first line is locked too.
    await lineWith(page, 'object Solution {').click();
    await homeToColumnOne(page);
    await page.keyboard.press('Backspace');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toEqual(before);

    // The body's first line must not merge into the signature above it.
    await lineWith(page, '// your code here').click();
    await homeToColumnOne(page);
    const atBodyStart = await cursorReadout(page).innerText();
    await page.keyboard.press('Backspace');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toEqual(before);
    await expect(cursorReadout(page)).toHaveText(atBodyStart);

    // Editable text still takes backspace.
    await lineWith(page, 'Array(0, 0)').click();
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).not.toEqual(before);
  } finally {
    await page.close();
  }
});

test('typing at the edge of a locked block is rejected', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    const before = await editorLines(page);

    // The first solution line borders the driver above and opens the signature
    // lock: typing or Enter there must not insert lines into the locked block.
    await lineWith(page, 'object Solution {').click();
    await homeToColumnOne(page);
    await page.keyboard.type('broken ');
    await page.keyboard.press('Enter');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toEqual(before);

    // A body line start is still editable, so the guard is not over-broad.
    await lineWith(page, '// your code here').click();
    await homeToColumnOne(page);
    await page.keyboard.type('// ');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).not.toEqual(before);
  } finally {
    await page.close();
  }
});

test('the PHP open tag is read-only', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    // PHP has a language server, so a guest may boot in the background; the
    // lock is decided without it and this test never waits for an answer.
    await seed(page, PHP, 'php');
    await page.goto('/problems/two-sum');
    await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30_000 });
    // The harness runs below the solution: scroll through it to prove the
    // driver loaded, then back to the top for the open tag.
    await page.locator('.cm-content').click();
    await page.keyboard.press('Control+End');
    await expect(lineWith(page, '$__codebro_cases = json_decode')).toBeVisible({
      timeout: 30_000,
    });
    await page.keyboard.press('Control+Home');

    const tag = lineWith(page, '<?php');
    await expect(tag).toHaveClass(/cm-locked/);
    await tag.click();
    await homeToColumnOne(page);
    await page.keyboard.type('broken ');
    await expect(tag).toHaveText('<?php');
  } finally {
    await page.close();
  }
});

test('the Elixir BEAM driver surrounds the solution as read-only text', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    // The setup script compiles the module above the solution; the per-case
    // runner calls it below. Both are the scripts the worker evals, shown
    // read-only like every other language's driver. The editor opens on the
    // solution, so the driver's boundary lines around it are rendered.
    await seed(page, ELIXIR, 'elixir');
    await page.goto('/problems/two-sum');
    await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, 'IO.puts("__CODEBRO_SETUP__"')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, 'IO.puts("__CODEBRO_SETUP__"')).toHaveClass(/cm-locked/);
    await expect(lineWith(page, 'codebro_case_id')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, 'codebro_case_id')).toHaveClass(/cm-locked/);
    // The body between the driver blocks stays editable; the module header
    // and entry line are signature locks, locked like every language's.
    await expect(lineWith(page, 'body-marker')).not.toHaveClass(/cm-locked/);
  } finally {
    await page.close();
  }
});

test('the Erlang harness module and run call surround the solution', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await seed(page, ERLANG, 'erlang');
    await page.goto('/problems/two-sum');
    await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30_000 });
    // The harness module closes right above the solution; the run call the
    // worker evals sits right below it.
    await expect(lineWith(page, "handle_io(_) -> {{error, enotsup}, []}.")).toBeVisible({
      timeout: 30_000,
    });
    await expect(lineWith(page, "handle_io(_) -> {{error, enotsup}, []}.")).toHaveClass(
      /cm-locked/,
    );
    await expect(lineWith(page, 'codebro_fast_harness:run(')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, 'codebro_fast_harness:run(')).toHaveClass(/cm-locked/);
    // The body stays editable; the module header and function head are
    // signature locks, locked like every language's.
    await expect(lineWith(page, 'body-marker.')).not.toHaveClass(/cm-locked/);
  } finally {
    await page.close();
  }
});

test('the Racket driver loads even though the buffer carries the #lang line', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    // The driver splices the program into its own module without the `#lang`
    // line, so the split must find the stripped variant of the buffer.
    await seed(page, RACKET, 'racket');
    await page.goto('/problems/two-sum');
    await expect(page.locator('.cm-content')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, "[else '()]))")).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, "[else '()]))")).toHaveClass(/cm-locked/);
    await expect(lineWith(page, '(require json)')).toBeVisible({ timeout: 30_000 });
    await expect(lineWith(page, '(require json)')).toHaveClass(/cm-locked/);
    // The body stays editable; the `#lang` line and define head are signature
    // locks, locked like every language's.
    await expect(lineWith(page, 'body-marker')).not.toHaveClass(/cm-locked/);
  } finally {
    await page.close();
  }
});

test('a blank line at the start of a locked span tints its gutter too', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    // PHP keeps the harness below the solution, so the separator line right
    // after the closing brace is the first line of the trailing span. It is
    // blank, and the gutter mirror must lock it exactly like the content.
    await seed(page, PHP, 'php');
    await page.goto('/problems/two-sum');
    await page.locator('.cm-content').click();
    await page.keyboard.press('Control+End');
    await expect(lineWith(page, '$__codebro_cases = json_decode')).toBeVisible({
      timeout: 30_000,
    });
    const blank = lineWith(page, '}').locator('xpath=following-sibling::*[1]');
    await expect(blank).toHaveClass(/cm-locked/);
    // The dense gutters carry a child per line; the sparse fold gutter does
    // not, so only the dense ones are checked for the mirrored tint.
    const gutterRows = await blank.evaluate((line) => {
      const editor = line.closest('.cm-editor');
      const rect = line.getBoundingClientRect();
      if (!editor || !rect.height) return null;
      const mid = (rect.top + rect.bottom) / 2;
      return [...editor.querySelectorAll('.cm-gutter')]
        .filter((gutter) => !gutter.classList.contains('cm-foldGutter'))
        .map((gutter) => {
          const child = [...gutter.children].find((el) => {
            const cr = el.getBoundingClientRect();
            return cr.height && cr.top <= mid && mid <= cr.bottom;
          });
          return child?.classList.contains('cm-locked') ?? false;
        });
    });
    expect(gutterRows).not.toBeNull();
    expect(gutterRows?.length).toBeGreaterThan(0);
    expect(gutterRows?.every((locked) => locked)).toBe(true);
  } finally {
    await page.close();
  }
});

test('locked lines keep their own background instead of the active-line one', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);

    // The driver is read-only: a click in it must not paint the active line.
    await page.locator('.cm-content').click();
    await page.keyboard.press('Control+Home');
    const driver = lineWith(page, 'object __CodebroHarness:');
    await driver.click();
    await expect(page.locator('.cm-activeLine')).toHaveCount(0);
    const driverMark = await driver.evaluate((line) => getComputedStyle(line).backgroundColor);

    // The editable body still shows where the cursor is.
    await page.keyboard.press('Control+End');
    await lineWith(page, '// your code here').click();
    await expect(page.locator('.cm-activeLine')).toHaveCount(1);

    // The locked sections carry the fade-yellow read-only tint.
    expect(await page.locator('.cm-locked').count()).toBeGreaterThan(0);
    await expect
      .poll(async () =>
        page.locator('.cm-locked').first().evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .not.toBe('rgba(0, 0, 0, 0)');

    // One tint everywhere: the signature and the driver share the lock shade.
    const signatureMark = await lineMark(page, 'object Solution {');
    expect(signatureMark).not.toBe('rgba(0, 0, 0, 0)');
    expect(driverMark).toBe(signatureMark);
  } finally {
    await page.close();
  }
});

test('the read-only tint mirrors onto every gutter line for line', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    // The gutters do not carry one child per line - the number gutter keeps a
    // hidden spacer first and the fold gutter only renders marked lines - so
    // alignment is checked by vertical position against the content lines.
    const scroller = page.locator('.cm-scroller').first();
    for (const frac of [0, 0.5, 1]) {
      await scroller.evaluate((el, f) => el.scrollTo({ top: el.scrollHeight * f }), frac);
      await page.waitForTimeout(300);
      const mismatch = await page.evaluate(() => {
        const editor = document.querySelector('.cm-editor');
        if (!editor) return -1;
        const truth = [...editor.querySelectorAll('.cm-content > .cm-line')].map((line) => {
          const rect = line.getBoundingClientRect();
          return { top: rect.top, bottom: rect.bottom, locked: line.classList.contains('cm-locked') };
        });
        const lockedAt = (y: number): boolean | undefined =>
          truth.find((t) => y >= t.top && y <= t.bottom)?.locked;
        let bad = 0;
        for (const gutter of editor.querySelectorAll('.cm-gutter')) {
          for (const child of gutter.children) {
            const rect = child.getBoundingClientRect();
            if (!rect.height) continue;
            if (child.classList.contains('cm-locked') !== lockedAt((rect.top + rect.bottom) / 2)) bad++;
          }
        }
        return bad;
      });
      expect(mismatch, `gutter tint misaligned at scroll ${frac}`).toBe(0);
    }
  } finally {
    await page.close();
  }
});

test('a locked run without fold chevrons tints the fold gutter', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    const scroller = page.locator('.cm-scroller').first();
    await scroller.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await page.waitForTimeout(300);
    // The closing delimiters lock a run the sparse fold gutter has no chevron
    // for: the gutter marker renders an element for every locked line, and
    // the element carries the lock tint like the content line does.
    const rows = await page.evaluate(() => {
      const editor = document.querySelector('.cm-editor');
      const fold = editor?.querySelector('.cm-foldGutter');
      if (!editor || !fold) return null;
      return [...editor.querySelectorAll('.cm-content > .cm-line')]
        .map((line) => {
          const rect = line.getBoundingClientRect();
          const mid = rect.top + rect.height / 2;
          const kid = [...fold.children].find((child) => {
            const cr = child.getBoundingClientRect();
            return cr.height && cr.top <= mid && mid <= cr.bottom;
          });
          return {
            text: line.textContent ?? '',
            locked: line.classList.contains('cm-locked'),
            visible: rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight,
            hasChild: Boolean(kid),
            tinted: kid
              ? kid.classList.contains('cm-locked') &&
                !/^rgba\(0, 0, 0, 0\)$/.test(getComputedStyle(kid).backgroundColor)
              : false,
          };
        })
        .filter((row) => row.visible);
    });
    expect(rows).not.toBeNull();
    const closers = rows!.filter((row) => row.text.trim() === '}');
    expect(closers.length).toBe(2);
    for (const closer of closers) {
      expect(closer.locked).toBe(true);
      expect(closer.hasChild).toBe(true);
      expect(closer.tinted, `closing brace "${closer.text}" untinted`).toBe(true);
    }
    // The editable body between the signature and the closers stays white,
    // and a locked run that has chevrons tints its child like any other.
    for (const row of rows!) {
      if (row.text.includes('your code here') || row.text.includes('Array(0, 0)')) {
        expect(row.locked).toBe(false);
        expect(row.tinted).toBe(false);
      }
      if (row.text.startsWith('object Solution')) {
        expect(row.hasChild).toBe(true);
        expect(row.tinted).toBe(true);
      }
    }
  } finally {
    await page.close();
  }
});

test('the fold gutter collapses a section on click', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    const scroller = page.locator('.cm-scroller').first();
    await scroller.evaluate((el) => el.scrollTo(0, 0));
    // The first gutter child is the hidden spacer; the first visible chevron
    // sits on the solution's opening line.
    const chevron = page.locator('.cm-foldGutter .cm-gutterElement:visible svg').first();
    await expect(chevron).toBeVisible();
    const before = await scroller.evaluate((el) => el.scrollHeight);
    await chevron.click();
    await expect
      .poll(async () => scroller.evaluate((el) => el.scrollHeight))
      .toBeLessThan(before);
  } finally {
    await page.close();
  }
});

/** A JavaScript buffer whose body sits at the wrong indentation. */
const MISINDENTED_JS = [
  'var twoSum = function(nums, target) {',
  'const seen = new Map();',
  'for (let i = 0; i < nums.length; i++) {',
  'if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];',
  'seen.set(nums[i], i);',
  '}',
  '};',
  '',
].join('\n');

test('the format button re-indents the user code', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await seedProblems(page);
    await page.addInitScript((javascript) => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: 'javascript',
            codeByProblem: { 90001: { javascript } },
            activeProblemId: 90001,
            solved: [],
            breakpoints: {},
          },
          version: 3,
        }),
      );
    }, MISINDENTED_JS);
    await page.goto('/problems/two-sum');

    const body = lineWith(page, 'const seen = new Map();');
    await expect(body).toBeVisible();
    expect((await body.innerText()).startsWith('const')).toBe(true);

    // Formatting runs the language's indentation rules over the whole buffer.
    await page.getByRole('button', { name: 'Format code' }).click();
    await expect.poll(async () => (await body.innerText()).match(/^\s*/)?.[0].length).toBe(2);
    expect((await body.innerText()).trim()).toBe('const seen = new Map();');
  } finally {
    await page.close();
  }
});

/** A problem whose statement uses LaTeX math. */
const WITH_MATH = {
  id: 90003,
  slug: 'math-fixture',
  title: 'Math Fixture',
  group: 'leetcode',
  companies: ['Amazon'],
  difficulty: 'Easy',
  description: 'Compute $O(n^2)$ where $n = 10^9$ and $\\frac{1}{2}$.',
  examples: [],
  functionName: 'solve',
  params: [{ name: 'n', type: 'int' }],
  returns: 'int',
  testCases: [{ id: 'case-1', args: { n: '1' }, expected: '1' }],
};

test('a generated problem loads from its own lazy chunk', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await page.addInitScript(() => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: 'javascript',
            codeByProblem: {},
            activeProblemId: 1,
            solved: [],
            breakpoints: {},
          },
          version: 2,
        }),
      );
    });
    await page.goto('/problems/two-sum');
    await expect(page.getByRole('heading', { name: '1. Two Sum' })).toBeVisible();
  } finally {
    await page.close();
  }
});

test('math in the statement renders with KaTeX', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await seedProblems(page, [WITH_MATH]);
    await page.addInitScript(() => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: 'javascript',
            codeByProblem: {},
            activeProblemId: 90003,
            solved: [],
            breakpoints: {},
          },
          version: 2,
        }),
      );
    });
    await page.goto('/problems/math-fixture');
    await expect(page.locator('.katex')).toHaveCount(3);
  } finally {
    await page.close();
  }
});

test('the solutions tab lists verified languages and copies one into the editor', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    await seedProblems(page, [WITH_SOLUTIONS]);
    await page.addInitScript(() => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: 'javascript',
            codeByProblem: {},
            activeProblemId: 90002,
            solved: [],
            breakpoints: {},
          },
          version: 2,
        }),
      );
    });
    await page.goto('/problems/solution-fixture');
    await expect(page).toHaveURL('/problems/solution-fixture/description');
    await page.getByRole('tab', { name: 'Solutions' }).click();

    // The tab defaults to the first language with a solution, and the URL
    // names it instead of staying on the bare tab.
    await expect(page).toHaveURL('/problems/solution-fixture/solutions/cpp');
    await expect(page.locator('.cm-content').nth(0)).toContainText('int add(int a, int b)');
    await expect(page.getByText('Python3', { exact: true })).toBeVisible();

    // Picking a language is a history entry; back returns to the previous one.
    await page.getByText('Python3', { exact: true }).click();
    await expect(page).toHaveURL('/problems/solution-fixture/solutions/python3');
    await expect(page.locator('.cm-content').nth(0)).toContainText('def add(self, a: int, b: int)');
    await page.goBack();
    await expect(page).toHaveURL('/problems/solution-fixture/solutions/cpp');

    // Copying it into the editor switches language and buffer.
    await page.getByRole('button', { name: /Use in editor/ }).click();
    await expect(page.locator('.cm-content').nth(1)).toContainText('int add(int a, int b)');
  } finally {
    await page.close();
  }
});

test('an emptied body keeps its line and stays writable', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page, SCALA_EMPTY);

    // With every body line deleted the body is a single empty line. Backspace
    // at the start of the closing brace must not eat it and pull the brace up.
    const closing = lineWith(page, 'def twoSum').locator('xpath=following-sibling::*[1]');
    await closing.click();
    await homeToColumnOne(page);
    const before = await editorLines(page);
    const atClosing = await cursorReadout(page).innerText();
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toEqual(before);
    await expect(cursorReadout(page)).toHaveText(atClosing);

    // The empty body still takes text: the closing line keeps its own line and
    // the typed characters stay editable rather than joining the lock.
    await page.keyboard.type('xy');
    await expect.poll(() => editorLines(page), { timeout: 2_000 }).toContain('xy  }');
  } finally {
    await page.close();
  }
});

test('a line number toggles its breakpoint, and the dot column is left of it', async ({
  workerContext,
}) => {
  const page = await workerContext.newPage();
  try {
    await openEditor(page);
    const dots = page.locator('.cm-breakpoint-dot:visible');
    await expect(dots).toHaveCount(0);

    const body = await lineWith(page, '// your code here').boundingBox();
    const numbers = await page.locator('.cm-lineNumbers').boundingBox();
    if (!body || !numbers) throw new Error('editor layout missing');

    // Clicking the number itself, not the dot column, sets the breakpoint.
    const numberX = numbers.x + numbers.width / 2;
    const lineY = body.y + body.height / 2;
    await page.mouse.click(numberX, lineY);
    await expect(dots).toHaveCount(1);

    // Clicking it again removes the breakpoint.
    await page.mouse.click(numberX, lineY);
    await expect(dots).toHaveCount(0);

    // The dot column sits left of the line numbers, as in VS Code.
    const dotGutter = await page.locator('.cm-breakpoint-gutter').boundingBox();
    if (!dotGutter) throw new Error('breakpoint gutter missing');
    expect(dotGutter.x + dotGutter.width).toBeLessThanOrEqual(numbers.x);
  } finally {
    await page.close();
  }
});

test('the problem list filters by problem set and company', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await seedProblems(page, [WITH_SOLUTIONS, WITH_MATH]);
    await page.goto('/problems/solution-fixture');
    await page.getByRole('button', { name: 'Problem List' }).click();

    // The catalog is long and virtualised, so pin the list to the fixtures
    // before asserting on them.
    await page.getByPlaceholder('Search problems').fill('Fixture');
    await expect(page.getByRole('button', { name: /Solution Fixture/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Math Fixture/ })).toBeVisible();

    // The set filter narrows the list to the LeetCode group. The drawer keeps
    // its filters in one popover: difficulty, topic, problem set, company.
    await page.getByRole('button', { name: 'Filter problems' }).click();
    // The popover is a modal: MUI hides the drawer behind it, so dismiss it
    // before asserting on the list.
    const problemSet = page.locator('.MuiPopover-root').getByRole('combobox').nth(2);
    await problemSet.click();
    await page.getByRole('option', { name: 'LeetCode', exact: true }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: /Math Fixture/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Solution Fixture/ })).toHaveCount(0);

    // The company filter narrows it to problems the company asks.
    await page.getByRole('button', { name: 'Filter problems' }).click();
    await problemSet.click();
    await page.getByRole('option', { name: 'All sets' }).click();
    await page.getByPlaceholder('Filter by company').fill('Google');
    await page.getByRole('option', { name: 'Google' }).click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: /Solution Fixture/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Math Fixture/ })).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test('the app opens the problemset page, then the first ingested problem', async ({ workerContext }) => {
  const page = await workerContext.newPage();
  try {
    await page.addInitScript(() => localStorage.clear());
    await page.goto('/');
    // A first visit lands on the problemset page, not directly in the editor.
    await expect(page).toHaveURL('/problemset');
    await expect(page.getByText('Trending Companies', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: /^1\. Two Sum/ }).first().click();
    await expect(page).toHaveURL('/problems/two-sum/description');
    await expect(page.getByRole('heading', { name: /Two Sum/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Previous problem' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Next problem' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Shuffle problem' })).toBeEnabled();
    await expect(page.getByRole('button', { name: /^Run .+ code$/ })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Submit' })).toBeEnabled();

    // The problem list opens on the ingested set.
    await page.getByRole('button', { name: 'Problem List' }).click();
    await expect(page.getByText(/0\/\d+ Solved/)).toBeVisible();
  } finally {
    await page.close();
  }
});

/** Every language: the document's first line is inside a locked span. */
const FIRST_LINE_LOCKED = LANGUAGES.map(({ id, label }) => ({ id, label }));

test('a locked line keeps its tint in every gutter while it is the active line', async ({
  workerContext,
}) => {
  test.setTimeout(5 * 60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'scala', SCALA);
    await page.goto('/problems/two-sum');
    // The regression: a locked line that becomes the active line lost the
    // read-only tint in the gutters, the sparse fold gutter included. Every
    // language's first document line sits in a locked span, so putting the
    // cursor there exercises the active-locked-line case for all of them.
    for (const language of FIRST_LINE_LOCKED) {
      await page.getByRole('combobox', { name: 'Programming language' }).click();
      await page.getByRole('option', { name: language.label, exact: true }).click();
      await page.keyboard.press('Control+Home');
      const line = page.locator('.cm-content .cm-line').first();
      await expect(line).toHaveClass(/cm-locked/, { timeout: 30_000 });
      const tints = await page.evaluate(() => {
        const editor = document.querySelector('.cm-editor');
        const content = editor?.querySelector('.cm-content .cm-line');
        const rect = content?.getBoundingClientRect();
        if (!editor || !content || !rect) return null;
        const mid = rect.top + rect.height / 2;
        const gutterTint = (name: string): string => {
          const gutter = [...editor.querySelectorAll('.cm-gutter')].find((element) =>
            element.classList.contains(name),
          );
          const kid = gutter
            ? [...gutter.children].find((child) => {
                const cr = child.getBoundingClientRect();
                return cr.height > 0 && cr.top <= mid && mid <= cr.bottom;
              })
            : undefined;
          return kid
            ? `${kid.className}|${getComputedStyle(kid).backgroundColor}`
            : 'missing|transparent';
        };
        return {
          content: `${content.className}|${getComputedStyle(content).backgroundColor}`,
          numbers: gutterTint('cm-lineNumbers'),
          fold: gutterTint('cm-foldGutter'),
        };
      });
      expect(tints, `${language.id} first line`).not.toBeNull();
      for (const [gutter, tint] of Object.entries(tints!)) {
        expect(tint, `${language.id} ${gutter}`).toContain('cm-locked');
        expect(tint, `${language.id} ${gutter}`).not.toContain('rgba(0, 0, 0, 0)');
      }
    }
  } finally {
    await page.close();
  }
});
