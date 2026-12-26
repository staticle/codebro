/**
 * Parity tests against the UBC/USF data structures visualisation.
 *
 * The UBC bundle (visualization-1.0.tar.bz2, unpacked in /tmp) is the source of
 * truth: it defines which structures exist and what each algorithm must produce
 * for a given input. The bundle is an untracked artifact outside the repo, so
 * every test here skips itself when it is missing; run `npm run test:e2e` on a
 * host that has it unpacked to exercise parity.
 *
 * Three kinds of check:
 * - value parity: the same custom values are typed into both implementations
 *   (one value per click on UBC, one comma-separated run on ours) and the
 *   resulting data must be identical;
 * - algorithm parity: UBC's own array feeds ours and both sorts must agree;
 * - coverage: every UBC page maps to one of our structures, each route renders,
 *   and paired screenshots land in /tmp/parity-shots for visual review.
 */
import { createServer, type Server } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const UBC_DIR = '/tmp/dsa-viz/visualization';
const SHOT_DIR = '/tmp/parity-shots';

/** UBC page file → our structure id; every UBC DSA page must appear exactly once. */
const PAIRS: [string, string][] = [
  ['StackArray.html', 'stack-array'],
  ['SimpleStack.html', 'simple-stack'],
  ['StackLL.html', 'stack-linked'],
  ['QueueArray.html', 'queue-array'],
  ['QueueLL.html', 'queue-linked'],
  ['OpenHash.html', 'open-hash'],
  ['ClosedHash.html', 'closed-hash'],
  ['ClosedHashBucket.html', 'closed-hash-bucket'],
  ['ComparisonSort.html', 'comparison-sort'],
  ['HeapSort.html', 'heap-sort'],
  ['CountingSort.html', 'counting-sort'],
  ['BucketSort.html', 'bucket-sort'],
  ['RadixSort.html', 'radix-sort'],
  ['DPFib.html', 'dp-fib'],
  ['DPChange.html', 'dp-change'],
  ['DPLCS.html', 'dp-lcs'],
  ['BFS.html', 'bfs'],
  ['DFS.html', 'dfs'],
  ['Dijkstra.html', 'dijkstra'],
  ['Prim.html', 'prim'],
  ['Kruskal.html', 'kruskal'],
  ['Floyd.html', 'floyd'],
  ['TopoSortDFS.html', 'topo-dfs'],
  ['TopoSortIndegree.html', 'topo-indegree'],
  ['ConnectedComponent.html', 'connected-components'],
  ['DisjointSets.html', 'disjoint-sets'],
  ['Heap.html', 'binary-heap'],
  ['LeftistHeap.html', 'leftist-heap'],
  ['SkewHeap.html', 'skew-heap'],
  ['FibonacciHeap.html', 'fibonacci-heap'],
  ['BinomialQueue.html', 'binomial-queue'],
  ['BoyerMoore.html', 'boyer-moore'],
  ['KnuthMorrisPratt.html', 'knuth-morris-pratt'],
  ['Huffman.html', 'huffman'],
  ['RecFact.html', 'rec-fact'],
  ['RecReverse.html', 'rec-reverse'],
  ['RecQueens.html', 'rec-queens'],
  ['Search.html', 'search'],
  ['BST.html', 'bst'],
  ['AVLtree.html', 'avl'],
  ['RedBlack.html', 'redblack'],
  ['BTree.html', 'btree'],
  ['BPlusTree.html', 'bplus'],
  ['Trie.html', 'trie'],
  ['CompressedTrie.html', 'compressed-trie'],
  ['SplayTree.html', 'splay'],
  ['SkipList.html', 'skip-list'],
];

/**
 * Bundle pages that are not part of the canonical DSA visualisation set:
 * site chrome and the canvas coordinate demos.
 */
const NON_DSA = new Set([
  'Algorithms.html',
  'ChangingCoordinates2D.html',
  'ChangingCoordinates3D.html',
  'RotateScale2D.html',
  'RotateScale3D.html',
  'RotateTranslate2D.html',
  'about.html',
  'contact.html',
  'faq.html',
  'slideTest.html',
  'source.html',
  'template.html',
]);

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

/** Twelve values typed into both implementations in the value-parity tests. */
const VALUES = [42, 7, 19, 88, 3, 61, 24, 90, 11, 55, 2, 73];

type UbcPage = {
  currentAlg: {
    controls?: { disabled: boolean }[];
    arrayData: (string | number)[];
    oldData: (string | number)[];
    array_size: number;
    top: number;
    head: number;
    tail: number;
    animationManager: {
      SetSpeed(speed: number): void;
      skipForward(): void;
      currentlyAnimating: boolean;
      currentAnimation: number;
      AnimationSteps?: unknown[];
    };
  };
};

const ubcAvailable = existsSync(UBC_DIR);

let ubcServer: Server | null = null;
let ubcUrl = '';

test.beforeAll(async () => {
  if (!ubcAvailable) return;
  ubcServer = createServer((request, response) => {
    const name = decodeURIComponent((request.url ?? '/').split('?')[0] as string).slice(1);
    const file = join(UBC_DIR, name);
    if (!name || !file.startsWith(UBC_DIR) || !existsSync(file)) {
      response.writeHead(404).end('not found');
      return;
    }
    response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
    response.end(readFileSync(file));
  });
  await new Promise<void>((resolve) => ubcServer?.listen(0, '127.0.0.1', resolve));
  ubcUrl = `http://127.0.0.1:${(ubcServer.address() as AddressInfo).port}`;
});

test.afterAll(() => {
  ubcServer?.close();
});

test.describe.configure({ mode: 'serial' });

// The UBC bundle is untracked, so the parity suite only registers when it is present.
const paritySuite = ubcAvailable ? test.describe : null;

paritySuite?.('DSA parity against the UBC visualiser', () => {

  /** Opens a UBC page, pins speed to maximum and drains the initial animation. */
  async function openUbc(page: Page, file: string) {
    await page.goto(`${ubcUrl}/${file}`);
    await page.waitForFunction(() => !!(window as unknown as UbcPage).currentAlg);
    await page.evaluate(() => {
      (window as unknown as UbcPage).currentAlg.animationManager.SetSpeed(100);
    });
    await ubcSkip(page);
    await waitUbcIdle(page);
  }

  /**
   * Drains whatever animation queue is running. Some pages start with huge
   * initial queues (ComparisonSort opens with ~14k steps) that would otherwise
   * take minutes to play out at maximum speed.
   */
  async function ubcSkip(page: Page) {
    await page.evaluate(() => {
      (window as unknown as UbcPage).currentAlg.animationManager.skipForward();
    });
  }

  /**
   * Waits until the UBC animation queue is drained and its controls re-enable.
   * Polled from Node with evaluate: the legacy page starves waitForFunction's
   * in-page polling loop at maximum animation speed.
   */
  async function waitUbcIdle(page: Page) {
    let last = 'no state';
    for (let attempt = 0; attempt < 200; attempt += 1) {
      last = await page.evaluate(() => {
        const alg = (window as unknown as UbcPage).currentAlg;
        if (!alg) return 'no alg';
        const manager = alg.animationManager;
        const settled = manager.currentAnimation >= (manager.AnimationSteps?.length ?? 0);
        const controlsOk = (alg.controls ?? []).every((control) => !control.disabled);
        return `settled=${settled} controls=${controlsOk} cur=${manager.currentAnimation} steps=${manager.AnimationSteps?.length}`;
      });
      if (last.startsWith('settled=true controls=true')) return;
      await page.waitForTimeout(100);
    }
    throw new Error(`the UBC animation did not settle: ${last}`);
  }

  async function ubcType(page: Page, value: string) {
    await page.fill('#AlgorithmSpecificControls input[type=text]', value);
  }

  async function ubcClick(page: Page, label: string) {
    await page.click(`#AlgorithmSpecificControls input[type=button][value="${label}"]`);
  }

  /** Our custom-values field plus one operation, played at 4x to the last step. */
  async function runOurs(page: Page, id: string, operation: string, values: number[], timeoutMs = 60_000) {
    await page.goto(`/learning/dsa/${id}`);
    await page.getByRole('button', { name: '4×' }).click();
    await page.fill('input[placeholder*="Custom values"]', values.join(', '));
    await page.getByRole('button', { name: operation, exact: true }).click();
    await page.waitForFunction(
      () => {
        const text = document.querySelector('[data-testid="dsa-counter"]')?.textContent ?? '';
        const [index, total] = text.split('/');
        return text !== '' && index === total && total !== '1';
      },
      undefined,
      { timeout: timeoutMs },
    );
  }

  /** Cell labels in document order, skipping the empty slots of a ring buffer. */
  async function cellLabels(page: Page) {
    return page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-kind="rect"]'), (element) => element.textContent ?? '').filter(
        (label) => label !== '',
      ),
    );
  }

  test('stack-array: the same twelve pushes leave the same stack in both', async ({ page, context }) => {
    const ubc = await context.newPage();
    await openUbc(ubc, 'StackArray.html');
    for (const value of VALUES) {
      await ubcType(ubc, String(value));
      await ubcClick(ubc, 'Push');
      await waitUbcIdle(ubc);
    }
    const ubcStack = await ubc.evaluate(() => {
      const alg = (window as unknown as UbcPage).currentAlg;
      return alg.arrayData.slice(0, alg.top).map(String);
    });
    await ubc.close();

    await runOurs(page, 'stack-array', 'Push values', VALUES);
    expect(await cellLabels(page)).toEqual(VALUES.map(String));
    expect(ubcStack).toEqual(VALUES.map(String));
  });

  test('queue-array: the same twelve enqueues leave the same queue in both', async ({ page, context }) => {
    const ubc = await context.newPage();
    await openUbc(ubc, 'QueueArray.html');
    for (const value of VALUES) {
      await ubcType(ubc, String(value));
      await ubcClick(ubc, 'Enqueue');
      await waitUbcIdle(ubc);
    }
    const ubcQueue = await ubc.evaluate(() => {
      const alg = (window as unknown as UbcPage).currentAlg;
      const size = alg.arrayData.length;
      const out: string[] = [];
      for (let step = 0; step < size; step += 1) {
        const index = (alg.head + step) % size;
        const occupied = alg.head <= alg.tail ? index >= alg.head && index < alg.tail : index >= alg.head || index < alg.tail;
        if (occupied) out.push(String(alg.arrayData[index]));
      }
      return out;
    });
    await ubc.close();

    await runOurs(page, 'queue-array', 'Enqueue values', VALUES);
    expect(await cellLabels(page)).toEqual(VALUES.map(String));
    expect(ubcQueue).toEqual(VALUES.map(String));
  });

  test('comparison-sort: both sorts agree on the same input array', async ({ page, context }) => {
    const ubc = await context.newPage();
    await openUbc(ubc, 'ComparisonSort.html');
    // UBC has no custom sort input, so seed its data fields with the same
    // twelve values ours receives and narrow the sort range to match.
    await ubc.evaluate((values: number[]) => {
      const alg = (window as unknown as UbcPage).currentAlg;
      for (let index = 0; index < values.length; index += 1) {
        alg.arrayData[index] = values[index];
        alg.oldData[index] = values[index];
      }
      alg.array_size = values.length;
    }, VALUES);
    const input = VALUES;
    await ubcClick(ubc, 'Bubble Sort');
    await ubcSkip(ubc);
    await waitUbcIdle(ubc);
    const ubcSorted = await ubc.evaluate(() => {
      const alg = (window as unknown as UbcPage).currentAlg;
      return alg.arrayData.slice(0, alg.array_size).map(String);
    });
    await ubc.close();

    await runOurs(page, 'comparison-sort', 'Run bubble sort', input, 240_000);
    expect(await cellLabels(page)).toEqual([...input].sort((a, b) => a - b).map(String));
    expect(ubcSorted).toEqual([...input].sort((a, b) => a - b).map(String));
  });

  test('every UBC visualisation maps to a structure and renders here', async ({ page, context }) => {
    const ubcPages = readdirSync(UBC_DIR)
      .filter((name) => name.endsWith('.html') && !NON_DSA.has(name))
      .sort();
    expect(PAIRS.map(([file]) => file).sort()).toEqual(ubcPages);
    expect(new Set(PAIRS.map(([, id]) => id)).size).toBe(PAIRS.length);

    mkdirSync(SHOT_DIR, { recursive: true });
    const ubc = await context.newPage();
    for (const [file, id] of PAIRS) {
      await page.goto(`/learning/dsa/${id}`);
      await expect(page.getByRole('tab', { name: 'Operations' })).toBeVisible();
      await page.screenshot({ path: join(SHOT_DIR, `${id}-ours.png`) });

      await openUbc(ubc, file);
      await ubc.waitForTimeout(250);
      await ubc.screenshot({ path: join(SHOT_DIR, `${id}-ubc.png`) });
    }
    await ubc.close();
  });
});

test.describe('DSA structure routes', () => {
  test('every catalogued structure opens a workspace', async ({ page }) => {
    for (const [, id] of PAIRS) {
      await page.goto(`/learning/dsa/${id}`);
      await expect(page.getByRole('tab', { name: 'Operations' })).toBeVisible();
    }
  });
});