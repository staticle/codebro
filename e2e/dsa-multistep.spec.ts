/**
 * Multistep regression for the DSA visualisations.
 *
 * The original bug class: operations were stateless demos that ignored the
 * current timeline state — popping a stack no push had filled, searching trees
 * no insert had grown. The UBC visualiser keeps a mutable instance and every
 * click composes onto the current state; these specs pin that down.
 *
 * Part 1 runs the first two operations of every catalogue entry to the end of
 * the timeline and asserts no page errors — the regression net across all 45
 * structures. Part 2 pins the composed semantics of the mutable structures:
 * the second operation must see the first one's result (popped values, found
 * keys, extracted roots, sorted bars, …).
 */
import { expect, test, type Page } from '@playwright/test';
import { DSA_SPECS } from '../src/dsa/catalog';

/** Click an operation, optionally filling custom values first, and wait for the end of the timeline. */
async function runOp(page: Page, label: string, values?: number[]) {
  if (values !== undefined) {
    await page.fill('input[placeholder*="Custom values"]', values.join(', '));
  }
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.waitForFunction(
    () => {
      const text = document.querySelector('[data-testid="dsa-counter"]')?.textContent ?? '';
      const [index, total] = text.split('/');
      return text !== '' && index === total && total !== '1';
    },
    undefined,
    { timeout: 60_000 },
  );
}

async function open(page: Page, id: string) {
  await page.goto(`/learning/dsa/${id}`);
  // exact: rec-queens has a "Solve 4×4" operation button next to the speed row.
  await page.getByRole('button', { name: '4×', exact: true }).click();
}

const caption = (page: Page) => page.getByTestId('dsa-caption').textContent();

const circleCount = (page: Page) =>
  page.evaluate(() => document.querySelectorAll('[data-kind="circle"]').length);

const cellLabels = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-kind="rect"]'), (element) => element.textContent ?? ''),
  );

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

test.describe('multistep regression: every structure chains operations', () => {
  for (const spec of DSA_SPECS) {
    test(`${spec.id}: the first operations compose onto the timeline`, async ({ page }) => {
      const errors = trackErrors(page);
      await open(page, spec.id);
      for (const operation of spec.operations.slice(0, 2)) {
        await runOp(page, operation.label);
      }
      expect(errors).toEqual([]);
    });
  }
});

test.describe('multistep regression: composed semantics', () => {
  test('stack-array pops back what it pushed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'stack-array');
    await runOp(page, 'Push values', [42, 7, 19]);
    await runOp(page, 'Peek');
    expect(await caption(page)).toContain('Peek reads 19');
    for (let pop = 0; pop < 3; pop += 1) await runOp(page, 'Pop');
    await runOp(page, 'Pop');
    expect(await caption(page)).toContain('The stack is empty — nothing to pop.');
    expect(errors).toEqual([]);
  });

  test('queue-array dequeues front-first', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'queue-array');
    await runOp(page, 'Enqueue values', [42, 7, 19]);
    await runOp(page, 'Peek');
    expect(await caption(page)).toContain('Peek reads the front (42)');
    for (let dequeue = 0; dequeue < 3; dequeue += 1) await runOp(page, 'Dequeue');
    await runOp(page, 'Dequeue');
    expect(await caption(page)).toContain('The queue is empty — nothing to dequeue.');
    expect(errors).toEqual([]);
  });

  test('stack-linked peeks the composed head', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'stack-linked');
    await runOp(page, 'Push values', [42, 7, 19]);
    await runOp(page, 'Peek');
    expect(await caption(page)).toContain('Peek reads the head (19)');
    for (let pop = 0; pop < 3; pop += 1) await runOp(page, 'Pop');
    await runOp(page, 'Pop');
    expect(await caption(page)).toContain('The list is empty — nothing to advance.');
    expect(errors).toEqual([]);
  });

  test('queue-linked dequeues the composed front', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'queue-linked');
    await runOp(page, 'Enqueue values', [42, 7, 19]);
    await runOp(page, 'Peek');
    expect(await caption(page)).toContain('Peek reads the head (42)');
    for (let dequeue = 0; dequeue < 3; dequeue += 1) await runOp(page, 'Dequeue');
    await runOp(page, 'Dequeue');
    expect(await caption(page)).toContain('The list is empty — nothing to advance.');
    expect(errors).toEqual([]);
  });

  test('open-hash searches a chain its insert built', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'open-hash');
    await runOp(page, 'Insert values', [42, 7, 19, 12]);
    await runOp(page, 'Search value', [12]);
    // 19 and 12 share bucket 5, so the walk must step over 19 first.
    expect(await caption(page)).toContain('Found 12 in the chain.');
    expect(errors).toEqual([]);
  });

  test('closed-hash searches keys its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'closed-hash');
    await runOp(page, 'Insert values', [42, 12, 22]);
    await runOp(page, 'Search value', [12]);
    expect(await caption(page)).toContain('Slot 3 holds 12 — found.');
    expect(errors).toEqual([]);
  });

  test('binary-heap extracts the composed minimum', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'binary-heap');
    await runOp(page, 'Insert 2, 9, 7, 5');
    await runOp(page, 'Extract min');
    await runOp(page, 'Peek min');
    // Inserting 2, 9, 7, 5 sifts to [2, 5, 7, 9]; extracting 2 moves the last
    // element (9) to the root, which sifts down past 5 — so the root is 5.
    expect(await caption(page)).toContain('peek returns 5');
    expect(errors).toEqual([]);
  });

  test('bst finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'bst');
    await runOp(page, 'Insert 50, 30, 70, 20, 40');
    await runOp(page, 'Search 40');
    expect(await caption(page)).toContain('Found 40 — the tree never branched twice the same way.');
    expect(errors).toEqual([]);
  });

  test('avl finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'avl');
    await runOp(page, 'Insert 30, 20, 10 → rotate');
    await runOp(page, 'Search 30');
    expect(await caption(page)).toContain('Found 30 — the rotation kept the depth at O(log n).');
    expect(errors).toEqual([]);
  });

  test('red-black finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'redblack');
    await runOp(page, 'Insert 10, 20, 30 → fix');
    await runOp(page, 'Search 30');
    expect(await caption(page)).toContain('Found 30 — colours are bookkeeping; the BST rule still guides the walk.');
    expect(errors).toEqual([]);
  });

  test('btree finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'btree');
    await runOp(page, 'Insert 10, 20, 30, 40, 50');
    await runOp(page, 'Search 30');
    expect(await caption(page)).toContain('Found 30 in the node — each level is one wide comparison.');
    expect(errors).toEqual([]);
  });

  test('bplus finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'bplus');
    await runOp(page, 'Insert 10, 20, 30, 40, 50');
    await runOp(page, 'Search 30');
    expect(await caption(page)).toContain('Found 30 — a range scan would keep walking the leaf chain.');
    expect(errors).toEqual([]);
  });

  test('trie search sees the words its insert grew', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'trie');
    await runOp(page, 'Insert cat, car, dog');
    await runOp(page, 'Search prefix "ca"');
    // root + c,a,t,r + dog: the search scene is rebuilt from the inserted words.
    expect(await circleCount(page)).toBeGreaterThanOrEqual(5);
    expect(errors).toEqual([]);
  });

  test('radix search sees the words its insert grew', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'compressed-trie');
    await runOp(page, 'Insert cat, car, dog');
    await runOp(page, 'Search prefix "ca"');
    // root + ca + t,r + dog: labels collapsed, but the words are all there.
    expect(await circleCount(page)).toBeGreaterThanOrEqual(4);
    expect(errors).toEqual([]);
  });

  test('splay splays a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'splay');
    await runOp(page, 'Insert 30, 20, 40, 10');
    await runOp(page, 'Splay 10 to root');
    expect(await caption(page)).toContain('10 is root');
    expect(errors).toEqual([]);
  });

  test('skip list finds a key its insert placed', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'skip-list');
    await runOp(page, 'Insert');
    await runOp(page, 'Search');
    expect(await caption(page)).toContain('found 35');
    expect(errors).toEqual([]);
  });

  test('skip list coin-flip field drives node heights', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'skip-list');
    await page.fill('input[placeholder="110100"]', '110');
    await runOp(page, 'Insert', [5]);
    // runOp lands on the last step: '11' promotes 5 to 3 levels, then the '0' stops.
    expect(await caption(page)).toContain("the flips '11' give it 3 levels");
    expect(errors).toEqual([]);
  });

  test('comparison sort is idempotent on sorted input', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'comparison-sort');
    // The sort composes onto the live scene (the default unsorted bars), so the
    // second run must sort the first run's sorted output to the same bars.
    await runOp(page, 'Run bubble sort');
    const first = await cellLabels(page);
    await runOp(page, 'Run bubble sort');
    expect(await cellLabels(page)).toEqual(first);
    expect(first).toEqual(['1', '2', '3', '4', '5']);
    expect(errors).toEqual([]);
  });

  test('merge sort terminates and sorts custom values', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'comparison-sort');
    // Regression: the merge loop post-incremented the value instead of the index,
    // so `i` never advanced and the demo hung the page on any input past one pair.
    await runOp(page, 'Run merge sort', [9, 4, 7, 1, 8]);
    expect(await cellLabels(page)).toEqual(['1', '4', '7', '8', '9']);
    expect(errors).toEqual([]);
  });

  test('transport: skip to end drains, rewind returns to the operation start', async ({ page }) => {
    const errors = trackErrors(page);
    await open(page, 'stack-array');
    await page.fill('input[placeholder*="Custom values"]', '42, 7, 19');
    await page.getByRole('button', { name: 'Push values', exact: true }).click();
    const counter = async () => (await page.getByTestId('dsa-counter').textContent())?.split('/').map(Number) ?? [];
    // Autoplay is mid-flight: skipping to end lands on the last step at once.
    await page.getByRole('button', { name: 'Skip forward to end' }).click();
    await expect.poll(async () => {
      const [index, total] = await counter();
      return index === total && total > 1;
    }).toBe(true);
    // Rewind is a no-op at the operation start, so step forward first.
    await page.getByRole('button', { name: 'Step back' }).click();
    await page.getByRole('button', { name: 'Skip back to operation start' }).click();
    const [index, total] = await counter();
    expect(index).toBe(2);
    expect(total).toBeGreaterThan(2);
    expect(errors).toEqual([]);
  });
});