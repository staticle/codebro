import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { seedProblems } from './problems';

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
function lineBackground(page: Page, text: string): Promise<string> {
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
    const driverTint = await driver.evaluate(
      (line) => getComputedStyle(line).backgroundColor,
    );

    // The editable body still shows where the cursor is.
    await page.keyboard.press('Control+End');
    await lineWith(page, '// your code here').click();
    await expect(page.locator('.cm-activeLine')).toHaveCount(1);

    // The locked sections are tinted, but no longer bordered.
    expect(await page.locator('.cm-locked').count()).toBeGreaterThan(0);
    await expect(page.locator('.cm-locked-first')).toHaveCount(0);

    // One tint everywhere: the signature and the driver are the same shade.
    const signatureTint = await lineBackground(page, 'object Solution {');
    expect(signatureTint).not.toBe('rgba(0, 0, 0, 0)');
    expect(driverTint).toBe(signatureTint);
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

    // Both fixture problems are listed.
    await expect(page.getByRole('button', { name: /Solution Fixture/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Math Fixture/ })).toBeVisible();

    // The set filter narrows the list to the LeetCode group.
    await page.getByRole('button', { name: 'Filter by problem set' }).click();
    await page.getByRole('menuitem', { name: 'LeetCode' }).click();
    await expect(page.getByRole('button', { name: /Math Fixture/ })).toBeVisible();
    await expect(page.getByRole('button', { name: /Solution Fixture/ })).toHaveCount(0);

    // The company filter narrows it to problems the company asks.
    await page.getByRole('button', { name: 'Filter by problem set' }).click();
    await page.getByRole('menuitem', { name: 'All sets' }).click();
    await page.getByPlaceholder('Filter by company').fill('Google');
    await page.getByRole('option', { name: 'Google' }).click();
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
    await expect(page).toHaveURL('/problemset/');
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
