import { test, expect } from './fixtures';
import { seedProblems } from './problems';

/**
 * The guest warm-up.
 *
 * The first VM-backed action pays for the boot and the guest's first command,
 * so the app boots the guest in the background once the user starts working on
 * a problem page. JavaScript's language server runs in a browser worker, so
 * nothing else on this page boots the guest and the test can attribute the
 * boot to the warm-up alone.
 */
test('warms the guest in the background after an interaction', async ({ workerContext }) => {
  test.setTimeout(10 * 60_000);
  const page = await workerContext.newPage();
  try {
    await seedProblems(page);
    await page.addInitScript(() => {
      localStorage.setItem(
        'codebro-state',
        JSON.stringify({
          state: {
            language: 'javascript',
            codeByLang: { javascript: 'const answer = 42;\nconsole.log(answer);\n' },
            activeProblemId: 90001,
            solved: [],
            breakpoints: {},
          },
          version: 0,
        }),
      );
    });
    await page.goto('/problems/two-sum');
    await expect(page.getByText('LSP', { exact: true })).toBeVisible({ timeout: 60_000 });

    // Reading the page does not boot a 2 GiB guest.
    expect(await page.evaluate(() => window.__codebroVm !== undefined)).toBe(false);

    // Working in the editor arms the warm-up.
    await page.locator('.cm-content').click();
    await expect
      .poll(() => page.evaluate(() => window.__codebroVm !== undefined), { timeout: 120_000 })
      .toBe(true);
  } finally {
    await page.close();
  }
});
