import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { seedProblems } from './problems';

/**
 * The debugger dock end to end: the real app opens the dock, sets a
 * breakpoint through the UI, connects, pauses, steps and evaluates. The
 * per-language wasm suite (`dap-wasm-*.spec.ts`) covers every adapter; this
 * proves the UI wiring around the same client.
 */

const PYTHON = [
  'def compute(a, b):',
  '    total = a * b + 3',
  '    return total',
  '',
  '',
  'def main():',
  '    first = compute(6, 7)',
  '    second = compute(2, 5)',
  '    print(first, second)',
  '',
  '',
  'main()',
  '',
].join('\n');

/** Seeds the persisted editor state so the app opens on this program. */
async function seed(page: Page, language: string, code: string): Promise<void> {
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

/**
 * Clicks the editor's breakpoint gutter on the line containing `text`.
 *
 * The debugger runs the editor document itself, so the dot's stored line is
 * the editor line: the generated driver above the solution shifts it, and the
 * tests read the number back from the dock instead of hardcoding it.
 */
async function clickGutter(page: Page, text: string): Promise<void> {
  // The driver is generated asynchronously; its arrival rewrites the document
  // and detaches the lines, so wait for it before locating one.
  const line = page.locator('.cm-line').filter({ hasText: text }).first();
  await line.waitFor();
  // The driver prelude can push the line below the editor viewport; scroll it
  // into view so the gutter click lands on the visible row.
  await line.scrollIntoViewIfNeeded();
  const box = await line.boundingBox();
  const gutter = await page.locator('.cm-breakpoint-gutter').boundingBox();
  if (!box || !gutter) throw new Error(`No editor line containing ${JSON.stringify(text)}`);
  await page.mouse.click(gutter.x + gutter.width / 2, box.y + box.height / 2);
}

/** Waits until the generated driver is in the editor document. */
async function waitForDriver(page: Page, text: string): Promise<void> {
  await expect(page.locator('.cm-line').filter({ hasText: text }).first()).toBeVisible({
    timeout: 60_000,
  });
}

/** The editor line of the first breakpoint the dock lists. */
async function dockLine(page: Page): Promise<number> {
  const text = await page.getByText(/^Line \d+$/).first().textContent();
  const line = Number(text?.replace('Line ', ''));
  if (!Number.isFinite(line)) throw new Error(`No breakpoint line in the dock (${text ?? 'none'})`);
  return line;
}

test('the Debugger tab opens and closes the dock', async ({ workerContext }) => {
  test.setTimeout(60_000);
  const page = await workerContext.newPage();
  try {
    await seed(page, 'python', PYTHON);
    await page.goto('/problems/two-sum');
    const debuggerTab = page.getByRole('tab', { name: 'Debugger' });
    await expect(debuggerTab).toHaveAttribute('aria-selected', 'false');

    // The tab is the dock's switch: selecting it opens the session panel.
    await debuggerTab.click();
    await expect(debuggerTab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('idle', { exact: true })).toBeVisible();

    // Leaving the tab closes the dock instead of hiding an open session.
    await page.getByRole('tab', { name: 'Testcase' }).click();
    await expect(debuggerTab).toHaveAttribute('aria-selected', 'false');
    await expect(page.getByText('idle', { exact: true })).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test('debugs Python through the app UI', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  await seed(page, 'python', PYTHON);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  // Shortcuts obey the session state: F10 before connecting used to send a
  // step request and raise a "not connected" alert.
  await page.keyboard.press('F10');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('idle', { exact: true })).toBeVisible();

  // A dot clicked in the editor's gutter and the dock's breakpoint panel are
  // one list: the gutter click must show up in the dock before connecting, and
  // a line added in the dock must show up in the gutter.
  await waitForDriver(page, '__codebro_run');
  await clickGutter(page, 'total = a * b + 3');
  await expect(page.locator('.cm-breakpoint-dot:visible')).toHaveCount(1);
  // The solution sits below the generated driver, so the line is not 2: it is
  // whatever the document's line is, and the dock must agree with the gutter.
  const first = await dockLine(page);

  const breakpointInput = page.getByPlaceholder('Add line…');
  const fifth = first + 3;
  await breakpointInput.fill(String(fifth));
  await breakpointInput.press('Enter');
  await expect(page.getByText(`Line ${fifth}`, { exact: true })).toBeVisible();
  await expect(page.locator('.cm-breakpoint-dot:visible')).toHaveCount(2);

  await page.getByRole('button', { name: 'Connect' }).click();
  await expect(page.getByText('paused', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });

  // The call stack names the paused function and its source line. Each frame is
  // a list item whose accessible name combines the function and `file:line`;
  // the editor also renders the word `compute`, so scope to the frame row.
  await expect(
    page.getByRole('button', { name: new RegExp(`^compute /work/two-sum\\.py:${first}$`) }),
  ).toBeVisible();
  await expect(page.getByText(`/work/two-sum.py:${first}`, { exact: true })).toBeVisible();

  // Step over: the top frame moves to the return statement.
  await page.keyboard.press('F10');
  await expect(
    page.getByRole('button', { name: new RegExp(`^compute /work/two-sum\\.py:${first + 1}$`) }),
  ).toBeVisible({ timeout: 60_000 });

  // Evaluate through the dock's console prompt.
  const prompt = page.getByPlaceholder('Evaluate expression');
  await prompt.fill('a + b');
  await prompt.press('Enter');
  const consolePanel = prompt.locator('xpath=ancestor::div[3]');
  await expect(consolePanel.getByText('13', { exact: true })).toBeVisible({ timeout: 60_000 });

  // Removing a breakpoint in the dock removes its gutter dot too.
  await page.getByText(`Line ${fifth}`, { exact: true }).locator('..').getByRole('button').click();
  await expect(page.locator('.cm-breakpoint-dot:visible')).toHaveCount(1);

  // A breakpoint added while paused is honoured on continue: the second call
  // in main is the next stop.
  const eighth = first + 6;
  await breakpointInput.fill(String(eighth));
  await breakpointInput.press('Enter');
  await page.keyboard.press('F5');
  await expect(
    page.getByRole('button', { name: new RegExp(`^main /work/two-sum\\.py:${eighth}$`) }),
  ).toBeVisible({ timeout: 60_000 });

  // Stop disconnects the session.
  await page.locator('button:has(svg[data-testid="StopIcon"])').click();
  await expect(page.getByText('terminated', { exact: true })).toBeVisible({ timeout: 60_000 });

  await page.close();
});

/**
 * While a session owns the document the editor is read-only: the debugger runs
 * exactly what the editor shows, so a mid-session edit would desync
 * breakpoints, the execution line and the language server. Stopping unlocks.
 */
test('locks the editor while a debug session runs', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  await seed(page, 'python', PYTHON);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  const content = page.locator('.cm-content');
  await expect(content).toHaveAttribute('contenteditable', 'true');

  await waitForDriver(page, '__codebro_run');
  await clickGutter(page, 'total = a * b + 3');
  await page.getByRole('button', { name: 'Connect' }).click();
  await expect(page.getByText('paused', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });

  await expect(content).toHaveAttribute('contenteditable', 'false');

  await page.locator('button:has(svg[data-testid="StopIcon"])').click();
  await expect(page.getByText('terminated', { exact: true })).toBeVisible({ timeout: 60_000 });
  await expect(content).toHaveAttribute('contenteditable', 'true');

  await page.close();
});

/**
 * A breakpoint inside the generated driver: the debugger runs the document the
 * editor shows, driver included, so a dot on a driver line pauses there.
 */
test('breaks inside the generated driver', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  await seed(page, 'python', PYTHON);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  await waitForDriver(page, '__codebro_run');
  await clickGutter(page, 'print("__CODEBRO_CASE__"');
  const line = await dockLine(page);

  await page.getByRole('button', { name: 'Connect' }).click();
  await expect(page.getByText('paused', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });
  await expect(
    page.getByRole('button', { name: new RegExp(`^__codebro_run /work/two-sum\\.py:${line}$`) }),
  ).toBeVisible();

  await page.close();
});

/**
 * Regression: a breakpoint clicked in the editor gutter used to live in the
 * store while the dock's panel kept its own list, so Connect launched with no
 * breakpoints and the program ran to completion (`terminated`). Go is the
 * reported case and also covers the dock's adapter that builds before launch.
 */
test('pauses on a Go gutter breakpoint', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  // The generated driver owns the package clause, the imports and `main`, so
  // the seeded buffer is the solution function alone (as the template is).
  const goCode = [
    'func twoSum(nums []int, target int) []int {',
    '\tfirst := nums[0] + target',
    '\tsecond := first + 1',
    '\treturn []int{first, second}',
    '}',
    '',
  ].join('\n');
  await seed(page, 'go', goCode);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  // CodeMirror renders only the lines around the viewport, and the long Go
  // driver sits above the solution: scroll to the end, then wait for the
  // driver's last line, which is directly above the marker.
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+End');
  await waitForDriver(page, 'func main() { __codebroMain() }');
  await clickGutter(page, 'first := nums[0] + target');
  const line = await dockLine(page);

  await page.getByRole('button', { name: 'Connect' }).click();
  await expect(page.getByText('paused', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });
  await expect(
    page.getByRole('button', { name: new RegExp(`^twoSum /work/two-sum\\.go:${line}$`) }),
  ).toBeVisible();

  await page.close();
});

/**
 * A breakpoint the adapter rejects - a method declaration has no executable
 * statement - must not keep looking armed. The gutter dot and the dock row go
 * hollow and carry the adapter's reason, and the program still runs to the end
 * (`terminated`) instead of stalling in `running`.
 */
test('marks a rejected breakpoint instead of leaving it armed', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  const javaCode = [
    'class Solution {',
    '    public int[] twoSum(int[] nums, int target) {',
    '        int first = nums[0] + target;',
    '        int second = first + 1;',
    '        return new int[]{first, second};',
    '    }',
    '}',
    '',
  ].join('\n');
  await seed(page, 'java', javaCode);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  // The solution sits below the long Java driver: scroll to the end first.
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+End');
  await waitForDriver(page, 'static <K, V> Map<K, V> __cbMap(');
  await clickGutter(page, 'public int[] twoSum(int[] nums, int target) {');
  const line = await dockLine(page);

  await page.getByRole('button', { name: 'Connect' }).click();

  const gutterDot = page.locator('.cm-breakpoint-dot-rejected');
  await expect(gutterDot).toHaveCount(1, { timeout: 10 * 60_000 });
  await expect(gutterDot).toHaveAttribute('title', /No executable Java statement/);
  const rowDot = page
    .getByText(`Line ${line}`, { exact: true })
    .locator('..')
    .locator('div')
    .first();
  await expect(rowDot).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await rowDot.hover();
  await expect(page.getByRole('tooltip')).toContainText('No executable Java statement');

  // The rejected breakpoint does not keep the program from finishing.
  await expect(page.getByText('terminated', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });

  await page.close();
});

/**
 * The same regression for Rust, whose adapter rejects a breakpoint on a
 * declaration with "No statement at or after line N": the Miri run must still
 * reach `terminated` instead of stalling in `running`.
 */
test('marks a rejected Rust breakpoint and terminates', async ({ workerContext }) => {
  test.setTimeout(20 * 60_000);
  const page = await workerContext.newPage();
  page.on('pageerror', (error) => console.log(`[app pageerror] ${error.message}`));

  const rustCode = [
    'impl Solution {',
    '    pub fn twoSum(nums: Vec<i32>, target: i32) {',
    '        // write code below',
    '',
    '        // write code above',
    '    }',
    '}',
    '',
  ].join('\n');
  await seed(page, 'rust', rustCode);
  await page.goto('/problems/two-sum');
  await page.getByRole('button', { name: 'Open debugger' }).click();

  // The solution sits below the long Rust driver: scroll to the end first.
  await page.locator('.cm-content').click();
  await page.keyboard.press('Control+End');
  await waitForDriver(page, '__codebro_case(');
  await clickGutter(page, 'pub fn twoSum(');
  const line = await dockLine(page);

  await page.getByRole('button', { name: 'Connect' }).click();

  const gutterDot = page.locator('.cm-breakpoint-dot-rejected');
  await expect(gutterDot).toHaveCount(1, { timeout: 10 * 60_000 });
  await expect(gutterDot).toHaveAttribute('title', /No statement at or after line/);
  const rowDot = page
    .getByText(`Line ${line}`, { exact: true })
    .locator('..')
    .locator('div')
    .first();
  await expect(rowDot).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  // The rejected breakpoint does not keep the Miri run from finishing.
  await expect(page.getByText('terminated', { exact: true })).toBeVisible({ timeout: 10 * 60_000 });

  await page.close();
});
