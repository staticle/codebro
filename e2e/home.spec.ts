import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures';
import { seedProblems } from './problems';

/**
 * The problemset page: topic and company filters, progress tracking and
 * opening a problem into the workspace. No guest is needed.
 */
test('the problemset page filters and opens a problem', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/');
  await expect(page).toHaveURL('/problemset/');

  await expect(page.getByText('Trending Companies', { exact: true })).toBeVisible();
  await expect(page.getByText('Progress', { exact: true })).toBeVisible();

  const count = page.getByText(/^\d+ problems$/);
  const all = Number((await count.textContent())?.split(' ')[0]);

  // The topic pill is a button whose name is the topic plus its count, so
  // the topic prefix is the locator.
  await page.getByRole('button', { name: /^Array/ }).first().click();
  const byTopic = Number((await count.textContent())?.split(' ')[0]);
  expect(byTopic).toBeLessThan(all);

  await page.getByRole('button', { name: 'Filter problems' }).click();
  await page.getByPlaceholder('Filter by company').fill('Google');
  await page.getByRole('option', { name: 'Google' }).click();
  const byCompany = Number((await count.textContent())?.split(' ')[0]);
  expect(byCompany).toBeLessThan(byTopic);
  await expect(page.getByText('Reset', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: /^1\. Two Sum/ }).first().click();
  await expect(page).toHaveURL('/problems/two-sum/description');
  await expect(page.getByRole('button', { name: 'Back to problems' })).toBeVisible();

  await page.getByRole('button', { name: 'Back to problems' }).click();
  await expect(page).toHaveURL('/problemset/');
  await expect(page.getByText('Trending Companies', { exact: true })).toBeVisible();
});

test('a problem has its own URL and the history follows it', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/problemset/');

  // A row is a real link to the problem's URL.
  const row = page.getByRole('link', { name: /^1\. Two Sum/ }).first();
  await expect(row).toHaveAttribute('href', '/problems/two-sum/description');
  await row.click();
  await expect(page).toHaveURL('/problems/two-sum/description');
  await expect(page.getByRole('heading', { name: /Two Sum/ })).toBeVisible();

  // Back returns to the problemset, forward to the same problem.
  await page.goBack();
  await expect(page).toHaveURL('/problemset/');
  await expect(page.getByText('Trending Companies', { exact: true })).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL('/problems/two-sum/description');
  await expect(page.getByRole('heading', { name: /Two Sum/ })).toBeVisible();

  // The URL alone is enough to open a problem.
  await page.goto('/problems/two-sum');
  await page.reload();
  await expect(page.getByRole('heading', { name: /Two Sum/ })).toBeVisible();

  // A stale slug falls back to the problemset instead of a blank workspace.
  await page.goto('/problems/no-such-problem');
  await expect(page).toHaveURL('/problemset/');
  await expect(page.getByText('Trending Companies', { exact: true })).toBeVisible();

  // So does any other path that is not a page.
  await page.goto('/not-a-page');
  await expect(page).toHaveURL('/problemset/');
});

test('the panel tabs are part of the problem URL', async ({ page }) => {
  await seedProblems(page);
  await page.goto('/problems/two-sum');
  await expect(page).toHaveURL('/problems/two-sum/description');

  await page.getByRole('tab', { name: 'Notes' }).click();
  await expect(page).toHaveURL('/problems/two-sum/notes');

  // History follows the tabs like any other navigation.
  await page.goBack();
  await expect(page).toHaveURL('/problems/two-sum/description');
  await expect(page.getByRole('tab', { name: 'Description' })).toHaveAttribute(
    'aria-selected',
    'true',
  );

  // A deep link opens its tab directly.
  await page.goto('/problems/two-sum/review');
  await expect(page.getByRole('tab', { name: 'Review' })).toHaveAttribute('aria-selected', 'true');

  // An unknown tab falls back to Description instead of a blank panel.
  await page.goto('/problems/two-sum/not-a-tab');
  await expect(page).toHaveURL('/problems/two-sum/description');
  await expect(page.getByRole('tab', { name: 'Description' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
});

test('the problemset page keeps progress visible on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedProblems(page);
  await page.goto('/');
  await expect(page).toHaveURL('/problemset/');

  await expect(page.getByText(/^0\/\d+ Solved$/)).toBeVisible();
  await expect(page.getByText('Trending Companies', { exact: true })).toBeHidden();
  await expect(page.getByPlaceholder('Search questions')).toBeVisible();
});

test('the Editorial tab only appears when a Pro lesson covers the problem', async ({ page }) => {
  const fixture = JSON.parse(
    readFileSync(new URL('./fixtures/two-sum.json', import.meta.url), 'utf8'),
  ) as Record<string, unknown>;
  // The fixture's slug has an imported Pro lesson; the same problem under a
  // slug with no editorial file and no lesson is the "no editorial" case.
  await seedProblems(page, [
    fixture,
    { ...fixture, id: 90002, slug: 'no-editorial-fixture', title: 'No Editorial Fixture' },
  ]);

  await page.goto('/problems/two-sum');
  await expect(page.getByRole('tab', { name: 'Editorial' })).toBeVisible();

  // Without a lesson the tab is gone instead of opening an empty editorial.
  await page.goto('/problems/no-editorial-fixture');
  await expect(page.getByRole('tab', { name: 'Description' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Solutions' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Editorial' })).toHaveCount(0);
});
