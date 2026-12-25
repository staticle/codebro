/** Dynamic programming: memoised Fibonacci, coin change and longest common subsequence. */
import type { DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, line, listRects, rect, snap, STAGE_W, textObj, track } from '../steps';

/* ------------------------------- shared trees ------------------------------ */

/** A node in the narration tree: `label` is drawn, `returnLabel` replaces it when the call finishes. */
interface TreeNode {
  label: string;
  parent: number;
  depth: number;
  order: number;
  returnLabel?: string;
  /** Narration shown when the call starts. */
  note: string;
}

/**
 * A call tree drawn top-down in the recursion.ts vocabulary: circles per call,
 * edges from parent to child. Only the top `maxDepth` levels are laid out; the
 * full call count lives in the captions and the counter text.
 */
function treeScene(nodes: TreeNode[], opts: TreeLayout = {}): DsaObject[] {
  const hGap = opts.hGap ?? 56;
  const vGap = opts.vGap ?? 84;
  const r = opts.r ?? 26;
  const rank = inOrderRanks(nodes);
  const objects: DsaObject[] = [];
  for (const node of nodes) {
    if (node.parent !== -1) {
      const p = nodes[node.parent];
      objects.push(
        line(
          `ce${node.order}`,
          (opts.x0 ?? 100) + rank[node.parent] * hGap,
          (opts.y0 ?? 60) + p.depth * vGap + r,
          (opts.x0 ?? 100) + rank[node.order] * hGap,
          (opts.y0 ?? 60) + node.depth * vGap - r,
        ),
      );
    }
    objects.push(
      circle(`cf${node.order}`, (opts.x0 ?? 100) + rank[node.order] * hGap, (opts.y0 ?? 60) + node.depth * vGap, r, {
        label: node.label,
        highlight: null,
      }),
    );
  }
  objects.push(textObj('cnt', 20, 480, 920, 26, 'calls so far: 0'));
  return objects;
}

interface TreeLayout {
  x0?: number;
  y0?: number;
  hGap?: number;
  vGap?: number;
  r?: number;
}

/**
 * In-order rank per node, indexed by pre-order `order`: siblings never overlap
 * and the root lands mid-tree. Children are discovered by parent pointer, so
 * the pre-order index and the rank are kept in separate arrays.
 */
function inOrderRanks(nodes: TreeNode[]): number[] {
  const children: number[][] = nodes.map(() => []);
  for (const node of nodes) {
    if (node.parent !== -1) children[node.parent].push(node.order);
  }
  const rankOf = new Array<number>(nodes.length).fill(0);
  let next = 0;
  const visit = (id: number) => {
    const kids = children[id];
    if (kids[0] !== undefined) visit(kids[0]);
    rankOf[id] = next++;
    for (const kid of kids.slice(1)) visit(kid);
  };
  visit(0);
  return rankOf;
}

/**
 * Pre-order walk of `nodes`: each call tints accent while it runs, returns
 * green once its children did, and the counter ticks per call. Returns the
 * steps with a final scene where the root is gold.
 */
function walkTree(nodes: TreeNode[], opts: { x0?: number; y0?: number; hGap?: number; vGap?: number; r?: number }) {
  const sceneOpts = { x0: opts.x0, y0: opts.y0, hGap: opts.hGap, vGap: opts.vGap, r: opts.r };
  const t = track(treeScene(nodes, sceneOpts));
  let calls = 0;
  t.say('The naive recursion: every call splits into sub-calls; the scene shows the top of the tree.');
  for (const node of nodes) {
    calls += 1;
    t.mark(`cf${node.order}`, { highlight: 'accent' });
    t.mark('cnt', { label: `calls so far: ${calls}` });
    t.say(node.note);
    if (node.returnLabel !== undefined) {
      t.mark(`cf${node.order}`, { label: node.returnLabel, highlight: 'green' });
    }
  }
  t.mark('cf0', { highlight: 'gold' });
  return t;
}

/** Memoised table fill: one cell per subproblem, then a read of the answer cell. */
function memoNarrate(
  rows: number,
  cols: number,
  // The scene builders take their own value/marks shapes; any keeps this generic over them.
  scene: (values: any, marks: any) => DsaObject[],
  table: number[][],
  marks: Record<string, DsaHighlight>,
  opts: {
    intro: string;
    base: (row: number) => string;
    cell: (row: number, col: number) => string;
    answer: (value: number) => string;
  },
): DsaStep[] {
  const view: (number | null)[][] = Array.from({ length: rows }, () => Array.from({ length: cols }, () => null));
  const t = track(scene(view, marks));
  t.say(opts.intro);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      view[row][col] = table[row][col];
      marks[`${row}-${col}`] = 'accent';
      t.replaceAll(scene(view, marks));
      t.say(opts.cell(row, col));
      marks[`${row}-${col}`] = 'green';
    }
    if (row === 0) t.say(opts.base(row));
  }
  marks[`${rows - 1}-${cols - 1}`] = 'gold';
  t.replaceAll(scene(view, marks));
  t.say(opts.answer(table[rows - 1][cols - 1]));
  return t.steps;
}

/* -------------------------------- fibonacci ------------------------------- */

const FIB_N = 8;

const FIB: number[] = (() => {
  const f = [0, 1];
  for (let i = 2; i <= FIB_N; i += 1) f.push(f[i - 1] + f[i - 2]);
  return f;
})();

const FIB_CELL_W = 64;
const FIB_CELL_H = 52;
const FIB_GAP = 8;
const FIB_GRID_W = (FIB_N + 1) * FIB_CELL_W + FIB_N * FIB_GAP;
const FIB_X0 = (STAGE_W - FIB_GRID_W) / 2;
const FIB_Y = 240;

const FIB_EMPTY: (number | null)[] = Array.from({ length: FIB_N + 1 }, () => null);

/** The memo as a row of cells `d0..d8`; `marks` tint individual slots. */
function fibScene(values: (number | null)[], marks: Record<number, DsaHighlight> = {}): DsaObject[] {
  const objects: DsaObject[] = [
    textObj('rec', FIB_X0, 150, FIB_GRID_W, 30, 'dp[i] = dp[i-1] + dp[i-2]   (base: dp[0] = 0, dp[1] = 1)'),
    textObj('ans', FIB_X0, FIB_Y + FIB_CELL_H + 26, FIB_GRID_W, 30, `fib(${FIB_N}) = ?`),
  ];
  for (let i = 0; i <= FIB_N; i += 1) {
    const x = FIB_X0 + i * (FIB_CELL_W + FIB_GAP);
    objects.push(textObj(`i${i}`, x, FIB_Y - 34, FIB_CELL_W, 24, String(i)));
    objects.push(
      rect(`d${i}`, x, FIB_Y, FIB_CELL_W, FIB_CELL_H, {
        label: values[i] === null ? '' : String(values[i]),
        highlight: marks[i] ?? null,
      }),
    );
  }
  return objects;
}

const fibFill: DsaStep[] = (() => {
  const values: (number | null)[] = [...FIB_EMPTY];
  const marks: Record<number, DsaHighlight> = {};
  const t = track(fibScene(values));
  t.say(`Memoise fib(${FIB_N}): one slot per subproblem, filled left to right.`);
  values[0] = 0;
  values[1] = 1;
  marks[0] = 'green';
  marks[1] = 'green';
  t.replaceAll(fibScene(values, marks));
  t.say('Base cases stored: dp[0] = 0, dp[1] = 1.');
  for (let i = 2; i <= FIB_N; i += 1) {
    values[i] = FIB[i];
    marks[i] = 'accent';
    t.replaceAll(fibScene(values, marks));
    t.say(`dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${FIB[i]}.`);
    marks[i] = 'green';
  }
  marks[FIB_N] = 'gold';
  t.replaceAll(fibScene(values, marks));
  t.mark('ans', { label: `fib(${FIB_N}) = ${FIB[FIB_N]}`, highlight: 'gold' });
  t.say(`fib(${FIB_N}) = ${FIB[FIB_N]} — a straight read from the memo; nothing is recomputed.`);
  return t.steps;
})();

const fibLookup: DsaStep[] = (() => {
  const marks: Record<number, DsaHighlight> = {};
  for (let i = 0; i <= FIB_N; i += 1) marks[i] = 'green';
  const t = track(fibScene(FIB, marks));
  t.say('A later query fib(5): the subproblem is already in the memo.');
  marks[5] = 'gold';
  t.replaceAll(fibScene(FIB, marks));
  t.say('dp[5] = 5 — a cache hit in O(1); the recursion tree never grows.');
  return t.steps;
})();

/** The fib(8) call tree truncated to 3 levels; `FIB_CALLS`/`FIB_BASE` are the full-tree counts. */
function fibTree(): TreeNode[] {
  const nodes: TreeNode[] = [];
  const walk = (n: number, parent: number, depth: number, side?: 'left' | 'right') => {
    const order = nodes.length;
    const from = parent === -1 ? 'the root call' : `the ${side} branch of fib(${nodes[parent].label.slice(4, -1)})`;
    nodes.push({
      label: `fib(${n})`,
      parent,
      depth,
      order,
      note: `call #${order + 1}: fib(${n}) from ${from} — it splits into fib(${n - 1}) and fib(${n - 2}); each child recomputes what its sibling already did.`,
    });
    if (depth < 3) {
      walk(n - 1, order, depth + 1, 'left');
      walk(n - 2, order, depth + 1, 'right');
    }
  };
  walk(FIB_N, -1, 0);
  return nodes;
}

const FIB_CALLS = 67;
const FIB_BASE = 34;

/** Walk a call tree, then re-caption the final frame and append a contrast line against the table. */
function narrateTree(nodes: TreeNode[], rootCaption: string, contrast: string): DsaStep[] {
  const steps = walkTree(nodes, {}).steps;
  steps[steps.length - 1] = { ...steps[steps.length - 1], caption: rootCaption };
  steps.push(snap(steps[steps.length - 1].objects, contrast));
  return steps;
}

const fibRecursive: DsaStep[] = narrateTree(
  fibTree(),
  `The root returns fib(8) = ${FIB[FIB_N]} — the tree holds ${FIB_CALLS} calls, ${FIB_BASE} of them base cases.`,
  `Naive recursion recomputes the same fib(k) exponentially often: ${FIB_CALLS} calls where the table fill needs ${FIB_N + 1} cells.`,
);

/** memoNarrate expects a two-dimensional table scene; fib's table is one column wide. */
const fibMemoScene = (values: (number | null)[][], marks: Record<string, DsaHighlight>): DsaObject[] =>
  fibScene(
    values.map((row) => row[0]),
    Object.fromEntries(Object.entries(marks).map(([key, value]) => [Number(key.split('-')[0]), value])),
  );

const fibMemo: DsaStep[] = memoNarrate(FIB_N + 1, 1, fibMemoScene, FIB.map((value) => [value]), {}, {
  intro: `Memoised fib(${FIB_N}): each cell is computed once, then reused — the tree never grows.`,
  base: () => 'Base cases stored: dp[0] = 0, dp[1] = 1.',
  cell: (row) => (row === 1 ? 'dp[1] = 1 — base cases need no recursion.' : `dp[${row}] = dp[${row - 1}] + dp[${row - 2}] = ${FIB[row]} — computed once.`),
  answer: (value) => `fib(${FIB_N}) = ${value} — the answer is a read, not a recomputation.`,
});

export const fibSpec: DsaSpec = {
  id: 'dp-fib',
  title: 'Fibonacci (memoised DP)',
  category: 'DP',
  blurb: 'Store each fib(k) once and the exponential recursion collapses to a linear table fill.',
  complexity: [
    ['time', 'O(n)'],
    ['space', 'O(n)'],
  ],
  operations: [
    { id: 'fill', label: 'Fill the memo table', code: 'for (let i = 2; i <= 8; i++) memo[i] = memo[i-1] + memo[i-2];', demo: () => fibFill },
    { id: 'lookup', label: 'Cache hit for fib(5)', code: 'memo[5] // 5 — no recursion', demo: () => fibLookup },
    { id: 'recursive', label: 'Recursive fib', code: 'fib(n) = n <= 1 ? n : fib(n-1) + fib(n-2);', demo: () => fibRecursive },
    { id: 'memo', label: 'Memoized fib', code: 'memo[n] ??= n <= 1 ? n : memo[n-1] + memo[n-2];', demo: () => fibMemo },
  ],
  quiz: [
    {
      question: 'Why does memoisation turn exponential fib into O(n)?',
      options: ['It sorts the recursion tree', 'Each subproblem fib(k) is computed once and reused', 'It reduces the depth of recursion'],
      answer: 1,
      explanation: 'Naive recursion recomputes the same fib(k) exponentially often; the memo stores each result once, so only n cells are filled.',
    },
    {
      question: 'What does dp[8] hold after the fill?',
      options: ['13', '21', '34'],
      answer: 1,
      explanation: 'dp[8] = dp[7] + dp[6] = 13 + 8 = 21.',
    },
  ],
  initial: { objects: fibScene(FIB_EMPTY), caption: 'An empty memo table for fib(8): one slot per subproblem.', opId: 0 },
};

/* -------------------------------- coin change ------------------------------ */

const COINS = [1, 3, 4];
const AMOUNT = 6;

/** dp[i][a]: fewest coins for amount a using the first i coin types; ∞ = unreachable. */
const CHANGE_DP: number[][] = (() => {
  const table: number[][] = Array.from({ length: COINS.length + 1 }, (_unused, row) =>
    Array.from({ length: AMOUNT + 1 }, (_unusedAmount, amount) => (row === 0 && amount === 0 ? 0 : Number.POSITIVE_INFINITY)),
  );
  for (let row = 1; row <= COINS.length; row += 1) {
    const coin = COINS[row - 1];
    for (let amount = 0; amount <= AMOUNT; amount += 1) {
      let best = table[row - 1][amount];
      if (amount >= coin) best = Math.min(best, table[row][amount - coin] + 1);
      table[row][amount] = best;
    }
  }
  return table;
})();

const CH_CW = 80;
const CH_CH = 48;
const CH_GAP = 8;
const CH_X0 = 220;
const CH_Y0 = 160;

const CHANGE_EMPTY: (number | null)[][] = CHANGE_DP.map((row) => row.map(() => null));

function changeLabel(value: number): string {
  return Number.isFinite(value) ? String(value) : '∞';
}

function changeScene(table: (number | null)[][], marks: Record<string, DsaHighlight> = {}): DsaObject[] {
  const objects: DsaObject[] = [
    textObj('title', 120, 84, 720, 30, 'dp[i][a] = fewest coins to make amount a from the first i coin types'),
  ];
  for (let amount = 0; amount <= AMOUNT; amount += 1) {
    objects.push(textObj(`h${amount}`, CH_X0 + amount * (CH_CW + CH_GAP), CH_Y0 - 34, CH_CW, 24, String(amount)));
  }
  for (let row = 0; row <= COINS.length; row += 1) {
    objects.push(
      textObj(`r${row}`, CH_X0 - 108, CH_Y0 + row * (CH_CH + CH_GAP), 96, CH_CH, row === 0 ? 'none' : `coin ${COINS[row - 1]}`),
    );
    for (let amount = 0; amount <= AMOUNT; amount += 1) {
      const value = table[row][amount];
      objects.push(
        rect(`d${row}-${amount}`, CH_X0 + amount * (CH_CW + CH_GAP), CH_Y0 + row * (CH_CH + CH_GAP), CH_CW, CH_CH, {
          label: value === null ? '' : changeLabel(value),
          highlight: marks[`${row}-${amount}`] ?? null,
        }),
      );
    }
  }
  return objects;
}

const changeTable: DsaStep[] = (() => {
  const view: (number | null)[][] = CHANGE_DP.map((row) => row.map(() => null));
  const marks: Record<string, DsaHighlight> = {};
  const t = track(changeScene(view));
  t.say('Rows are coin types, columns are amounts 0..6; the base row can only make 0.');
  view[0] = [...CHANGE_DP[0]];
  marks['0-0'] = 'green';
  t.replaceAll(changeScene(view, marks));
  t.say('dp[0][0] = 0; every other amount is unreachable without coins (∞).');
  for (let row = 1; row <= COINS.length; row += 1) {
    const coin = COINS[row - 1];
    view[row] = [...CHANGE_DP[row]];
    for (let amount = 0; amount <= AMOUNT; amount += 1) marks[`${row}-${amount}`] = 'accent';
    t.replaceAll(changeScene(view, marks));
    t.say(`Coin ${coin}: dp[${row}][a] = min(dp[${row - 1}][a], dp[${row}][a − ${coin}] + 1).`);
    for (let amount = 0; amount <= AMOUNT; amount += 1) marks[`${row}-${amount}`] = 'green';
  }
  t.replaceAll(changeScene(view, marks));
  t.say('Every row is stored; the bottom-right cell answers the query.');
  return t.steps;
})();

/**
 * Walk the finished table back from the answer cell to recover which coins the
 * optimum actually used — a table alone gives the count, not the change.
 */
function changeWitness(): number[] {
  const picks: number[] = [];
  let row = COINS.length;
  let amount = AMOUNT;
  let guard = 0;
  while (row > 0 && amount > 0 && guard < 64) {
    guard += 1;
    const coin = COINS[row - 1];
    const viaCoin = amount >= coin ? CHANGE_DP[row][amount - coin] + 1 : Infinity;
    if (CHANGE_DP[row][amount] === viaCoin) {
      picks.push(coin);
      amount -= coin;
    } else {
      row -= 1;
    }
  }
  return picks;
}

const changeAnswer: DsaStep[] = (() => {
  const marks: Record<string, DsaHighlight> = {};
  for (let row = 0; row <= COINS.length; row += 1) {
    for (let amount = 0; amount <= AMOUNT; amount += 1) marks[`${row}-${amount}`] = 'green';
  }
  const t = track(changeScene(CHANGE_DP, marks));
  t.say('The table is full; the query answer sits in the bottom-right corner.');
  marks[`${COINS.length}-${AMOUNT}`] = 'gold';
  t.replaceAll(changeScene(CHANGE_DP, marks));
  t.say('dp[3][6] = 2 — make 6 with two coins (greedy 4 + 1 + 1 would take three).');
  // Walk back from the answer cell so the demo reports the change, not just its size.
  const picks = changeWitness();
  t.say(`Walking back from dp[3][6]: the coins are ${picks.join(' + ')} = ${picks.reduce((a, b) => a + b, 0)}.`);
  return t.steps;
})();

const changeMemo: DsaStep[] = (() => {
  const memo: (number | null)[] = new Array(AMOUNT + 1).fill(null);
  const objects: DsaObject[] = [
    textObj('title', 120, 100, 640, 30, 'Memoized: top-down recursion that stores each amount once.'),
    textObj('memo', 120, 144, 560, 30, 'memo = [ · · · · · · · ]'),
  ];
  const t = track(objects);
  t.say('Memoized change on {1, 3, 4}: recurse top-down, caching every amount it solves.');
  const show = () => t.mark('memo', { label: `memo = [${memo.map((cell) => (cell === null ? '·' : cell)).join(' ')}]` });
  const solve = (amount: number): number => {
    if (memo[amount] !== null) {
      show();
      t.say(`change(${amount}) is cached — reuse ${memo[amount]} without re-searching.`);
      return memo[amount] as number;
    }
    if (amount === 0) {
      memo[0] = 0;
      show();
      return 0;
    }
    let best = Infinity;
    for (const coin of COINS) {
      if (coin > amount) continue;
      const sub = solve(amount - coin);
      if (sub + 1 < best) best = sub + 1;
    }
    memo[amount] = best;
    show();
    t.say(`change(${amount}) = ${best}; stored so no later branch recomputes it.`);
    return best;
  };
  const answer = solve(AMOUNT);
  t.say(`change(${AMOUNT}) = ${answer}. Every amount is computed once, so this matches the table's O(amount × coins).`);
  return t.steps;
})();

const CHANGE_TREE: TreeNode[] = [
  { label: 'change(6)', parent: -1, depth: 0, order: 0, returnLabel: 'change(6) = 2', note: 'change(6): try every coin — take coin 4, or skip to the next type.' },
  { label: 'change(2)', parent: 0, depth: 1, order: 1, returnLabel: 'change(2) = 2', note: 'Take 4: change(6−4) = change(2). Only 1 + 1 can finish it.' },
  { label: 'change(1)', parent: 1, depth: 2, order: 2, returnLabel: 'change(1) = 1', note: 'Take 1: change(2−1) = change(1).' },
  { label: 'change(0) = 0', parent: 2, depth: 3, order: 3, note: 'change(0) = 0 — the base case; the coins used so far are the answer.' },
  { label: 'change(3)', parent: 0, depth: 1, order: 4, returnLabel: 'change(3) = 1', note: 'Skip 4, take 3: change(6−3) = change(3).' },
  { label: 'change(0) = 0', parent: 4, depth: 2, order: 5, note: 'change(0) = 0 again — one coin of 3 finishes the amount.' },
];

const changeRecursive: DsaStep[] = narrateTree(
  CHANGE_TREE,
  'change(6) = 2 — two coins of 3 on one branch; the tree keeps re-searching the same amounts.',
  'Every branch recomputes the same amounts; the DP table stores each answer once instead of re-searching.',
);

const greedyChange: DsaStep[] = (() => {
  const objects: DsaObject[] = [
    textObj('rem', 120, 120, 260, 30, 'amount remaining: 6'),
    textObj('cnt', 120, 164, 260, 30, 'coins taken: 0'),
    textObj('title', 420, 120, 500, 30, 'Greedy: take the largest coin ≤ the remaining amount, again and again.'),
  ];
  const t = track(objects);
  t.say('Greedy change on {1, 3, 4}, amount 6: each step grabs the biggest coin that fits.');
  let remaining = AMOUNT;
  let taken = 0;
  const picks: number[] = [];
  for (const coin of [...COINS].sort((a, b) => b - a)) {
    while (remaining >= coin) {
      remaining -= coin;
      taken += 1;
      picks.push(coin);
      t.mark('rem', { label: `amount remaining: ${remaining}` });
      t.mark('cnt', { label: `coins taken: ${taken}` });
      t.replaceAll([...objects, ...listRects(picks, { x: 420, y: 170, size: 44 })]);
      t.say(`Take coin ${coin}: ${remaining === 0 ? 'the amount hits zero.' : `remaining ${remaining}.`}`);
    }
  }
  t.mark('cnt', { label: `coins taken: ${taken} (greedy)`, highlight: 'gold' });
  t.say('Greedy pays 3 coins — 4 + 1 + 1 — for an amount DP makes with 2: 3 + 3. Largest-first is not optimal once denominations are arbitrary.');
  return t.steps;
})();

export const changeSpec: DsaSpec = {
  id: 'dp-change',
  title: 'Coin change (minimum coins)',
  category: 'DP',
  blurb: 'Fewest coins to make an amount, filling a 2D table row by row over coin types.',
  complexity: [
    ['time', 'O(amount × coins)'],
    ['space', 'O(amount × coins)'],
  ],
  operations: [
    { id: 'table', label: 'Fill the DP table', code: 'dp[i][a] = min(dp[i-1][a], dp[i][a-coin] + 1);', demo: () => changeTable },
    { id: 'answer', label: 'Read the answer', code: 'dp[coins][amount] // 2 → 3 + 3', demo: () => changeAnswer },
    { id: 'recursive', label: 'Recursive change', code: 'change(n) = min over coins ≤ n of change(n − coin) + 1;', demo: () => changeRecursive },
    { id: 'memo', label: 'Memoized change', code: 'memo[n] stores each amount once; reuse on a hit.', demo: () => changeMemo },
    { id: 'greedy', label: 'Greedy change', code: 'for coin in coins reversed: while n >= coin: n -= coin;', demo: () => greedyChange },
  ],
  quiz: [
    {
      question: 'Coins {1, 3, 4}, amount 6 — minimum coins?',
      options: ['3', '2', '6'],
      answer: 1,
      explanation: '3 + 3 uses two coins; greedy 4 + 1 + 1 would take three.',
    },
    {
      question: 'Why is greedy coin change wrong for {1, 3, 4} and amount 6?',
      options: [
        'It takes the largest coin first: 4 + 1 + 1 = 3 coins, but 3 + 3 = 2',
        'Greedy cannot use coin 1',
        'Greedy needs the coins sorted',
      ],
      answer: 0,
      explanation: 'Taking the largest coin each step is not optimal once denominations are arbitrary; DP checks both the use-it and skip-it branches.',
    },
  ],
  initial: { objects: changeScene(CHANGE_EMPTY), caption: 'A blank table: rows are coin types, columns are amounts 0..6.', opId: 0 },
};

/* ------------------------- longest common subsequence ------------------------ */

const LCS_X = 'TABLE';
const LCS_Y = 'TAKE';

/** dp[i][j]: LCS length of the prefixes X[:i] and Y[:j]. */
const LCS_DP: number[][] = (() => {
  const table: number[][] = Array.from({ length: LCS_X.length + 1 }, () =>
    Array.from({ length: LCS_Y.length + 1 }, () => 0),
  );
  for (let i = 1; i <= LCS_X.length; i += 1) {
    for (let j = 1; j <= LCS_Y.length; j += 1) {
      table[i][j] =
        LCS_X[i - 1] === LCS_Y[j - 1] ? table[i - 1][j - 1] + 1 : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  return table;
})();

const LC_CW = 84;
const LC_CH = 46;
const LC_GAP = 8;
const LC_X0 = 260;
const LC_Y0 = 140;

const LCS_EMPTY: (number | null)[][] = LCS_DP.map((row) => row.map(() => null));

function lcsScene(table: (number | null)[][], marks: Record<string, DsaHighlight> = {}): DsaObject[] {
  const objects: DsaObject[] = [
    textObj('xy', LC_X0 - 132, 56, 600, 30, `X = ${LCS_X}    Y = ${LCS_Y}`),
    textObj('ans', LC_X0 - 132, 470, 600, 30, 'LCS length = ?'),
  ];
  for (let j = 0; j <= LCS_Y.length; j += 1) {
    objects.push(textObj(`c${j}`, LC_X0 + j * (LC_CW + LC_GAP), LC_Y0 - 34, LC_CW, 24, LCS_Y.slice(0, j)));
  }
  for (let i = 0; i <= LCS_X.length; i += 1) {
    objects.push(textObj(`r${i}`, LC_X0 - 132, LC_Y0 + i * (LC_CH + LC_GAP), 120, LC_CH, LCS_X.slice(0, i)));
    for (let j = 0; j <= LCS_Y.length; j += 1) {
      const value = table[i][j];
      objects.push(
        rect(`d${i}-${j}`, LC_X0 + j * (LC_CW + LC_GAP), LC_Y0 + i * (LC_CH + LC_GAP), LC_CW, LC_CH, {
          label: value === null ? '' : String(value),
          highlight: marks[`${i}-${j}`] ?? null,
        }),
      );
    }
  }
  return objects;
}

function lcsRowCaption(row: number): string {
  const ch = LCS_X[row - 1];
  const j = LCS_Y.indexOf(ch);
  if (j === -1) return `Char '${ch}' matches nothing in Y: every cell carries max(above, left).`;
  return `Char '${ch}' matches Y[${j}]: dp[${row}][${j + 1}] = dp[${row - 1}][${j}] + 1; elsewhere carry the best of above and left.`;
}

const lcsTable: DsaStep[] = (() => {
  const view: (number | null)[][] = LCS_DP.map((row) => row.map(() => null));
  const marks: Record<string, DsaHighlight> = {};
  const t = track(lcsScene(view));
  t.say('A 6 × 5 table: dp[i][j] is the LCS length of the two prefixes.');
  view[0] = [...LCS_DP[0]];
  for (let j = 0; j <= LCS_Y.length; j += 1) marks[`0-${j}`] = 'green';
  t.replaceAll(lcsScene(view, marks));
  t.say('Row 0: an empty prefix of X shares nothing — all zeros.');
  for (let row = 1; row <= LCS_X.length; row += 1) {
    view[row] = [...LCS_DP[row]];
    for (let j = 0; j <= LCS_Y.length; j += 1) marks[`${row}-${j}`] = 'accent';
    t.replaceAll(lcsScene(view, marks));
    t.say(lcsRowCaption(row));
    for (let j = 0; j <= LCS_Y.length; j += 1) marks[`${row}-${j}`] = 'green';
  }
  t.replaceAll(lcsScene(view, marks));
  t.say('The table is complete; the corner holds the LCS length.');
  return t.steps;
})();

const lcsAnswer: DsaStep[] = (() => {
  const marks: Record<string, DsaHighlight> = {};
  for (let i = 0; i <= LCS_X.length; i += 1) {
    for (let j = 0; j <= LCS_Y.length; j += 1) marks[`${i}-${j}`] = 'green';
  }
  const t = track(lcsScene(LCS_DP, marks));
  t.say('The bottom-right corner is the answer for the full strings.');
  marks[`${LCS_X.length}-${LCS_Y.length}`] = 'gold';
  t.replaceAll(lcsScene(LCS_DP, marks));
  t.mark('ans', { label: 'LCS length = 3 — "TAE"', highlight: 'gold' });
  t.say('LCS length 3: "TAE" — T, A and E appear in both strings in order.');
  return t.steps;
})();

/**
 * Back-trace the filled table from the corner to recover the actual
 * subsequence. A table alone gives the length; UBC's Print walks the arrows.
 */
function lcsReconstruct(_values: number[], base: DsaObject[]): DsaStep[] {
  const t = track(base.length > 0 ? base : lcsScene(LCS_DP));
  const marks: Record<string, DsaHighlight> = {};
  const taken: string[] = [];
  let i = LCS_X.length;
  let j = LCS_Y.length;
  let guard = 0;
  t.say('Back-trace from the corner: diagonal on a match, otherwise follow the larger neighbour.');
  while (i > 0 && j > 0 && guard < 64) {
    guard += 1;
    if (LCS_X[i - 1] === LCS_Y[j - 1]) {
      taken.push(LCS_X[i - 1]);
      marks[`${i}-${j}`] = 'gold';
      t.replaceAll(lcsScene(LCS_DP, marks));
      t.say(`X[${i - 1}] = '${LCS_X[i - 1]}' matches Y[${j - 1}] — take it and step diagonally.`);
      i -= 1;
      j -= 1;
    } else if (LCS_DP[i - 1][j] >= LCS_DP[i][j - 1]) {
      marks[`${i}-${j}`] = 'accent';
      t.replaceAll(lcsScene(LCS_DP, marks));
      t.say(`Mismatch at (${i},${j}); the cell above is at least as good — move up.`);
      i -= 1;
    } else {
      marks[`${i}-${j}`] = 'accent';
      t.replaceAll(lcsScene(LCS_DP, marks));
      t.say(`Mismatch at (${i},${j}); the cell to the left is larger — move left.`);
      j -= 1;
    }
  }
  const seq = [...taken].reverse().join('');
  t.mark('ans', { label: `LCS = "${seq}"`, highlight: 'gold' });
  t.say(`The subsequence is "${seq}" — length ${seq.length}, matching the corner.`);
  return t.steps;
}

/** The LCS(5,4) call tree truncated to 3 levels; the full tree is 2^5 − 1 = 255 calls. */
const LCS_TREE: TreeNode[] = [
  { label: 'lcs(5,4)', parent: -1, depth: 0, order: 0, returnLabel: 'lcs(5,4) = 3', note: 'lcs(5,4): compare X[4] = E with Y[3] = E — they match, so extend lcs(4,3) by one.' },
  { label: 'lcs(4,4)', parent: 0, depth: 1, order: 1, returnLabel: 'lcs(4,4) = 2', note: 'X[3] = A vs Y[3] = E — a mismatch: the call splits into lcs(3,4) and lcs(4,3).' },
  { label: 'lcs(3,4)', parent: 1, depth: 2, order: 2, returnLabel: 'lcs(3,4) = 2', note: 'Mismatch again: split into lcs(2,4) and lcs(3,3).' },
  { label: 'lcs(4,3)', parent: 1, depth: 2, order: 3, returnLabel: 'lcs(4,3) = 2', note: 'The sibling branch recomputes much of what lcs(3,4) already explored.' },
];

const lcsRecursive: DsaStep[] = narrateTree(
  LCS_TREE,
  'lcs(5,4) = 3 — "TAE"; the root matched E and extended lcs(4,3).',
  'Each mismatch doubles the tree: the full recursion is 2⁵ − 1 = 255 calls where the table fills 30 cells.',
);

const lcsMemo: DsaStep[] = memoNarrate(LCS_X.length + 1, LCS_Y.length + 1, lcsScene, LCS_DP, {}, {
  intro: `Memoised LCS of "${LCS_X}" and "${LCS_Y}": each (i, j) subproblem is stored once and reused.`,
  base: () => 'Row 0: an empty prefix of X shares nothing — every cell is 0, computed once.',
  cell: (row, col) => `dp[${row}][${col}]: X[:${row}] vs Y[:${col}] — computed once, then reused by every parent.`,
  answer: (value) => `LCS length ${value} — a table read, not ${2 ** LCS_X.length - 1} recursive calls.`,
});

export const lcsSpec: DsaSpec = {
  id: 'dp-lcs',
  title: 'Longest common subsequence',
  category: 'DP',
  blurb: 'Length of the longest subsequence shared by two strings, via a 2D prefix table.',
  complexity: [
    ['time', 'O(m × n)'],
    ['space', 'O(m × n)'],
  ],
  operations: [
    { id: 'table', label: 'Fill the LCS table', code: 'if x[i] == y[j]: dp[i][j] = dp[i-1][j-1] + 1; else max(above, left);', demo: () => lcsTable },
    { id: 'answer', label: 'Read the LCS', code: 'dp[m][n] // 3 → "TAE"', demo: () => lcsAnswer },
    { id: 'reconstruct', label: 'Reconstruct the LCS', code: 'back-trace the table from dp[m][n]', demo: lcsReconstruct },
    { id: 'recursive', label: 'Recursive lcs', code: 'lcs(i,j) = x[i]==y[j] ? lcs(i-1,j-1)+1 : max(lcs(i-1,j), lcs(i,j-1));', demo: () => lcsRecursive },
    { id: 'memo', label: 'Memoized lcs', code: 'memo[i][j] ??= solve(i, j); // each cell once', demo: () => lcsMemo },
  ],
  quiz: [
    {
      question: 'When x[i] == y[j], what does the LCS table store?',
      options: ['max(above, left)', 'dp[i-1][j-1] + 1', '0'],
      answer: 1,
      explanation: 'A matching pair always extends the best subsequence of the shorter prefixes by one.',
    },
    {
      question: 'LCS of "TABLE" and "TAKE"?',
      options: ['"TA"', '"TAE"', '"TAK"'],
      answer: 1,
      explanation: 'T, A and E appear in both strings in order; "TAK" needs a K that TABLE lacks.',
    },
  ],
  initial: { objects: lcsScene(LCS_EMPTY), caption: 'A blank 6 × 5 table for X = TABLE and Y = TAKE.', opId: 0 },
};

export const DP_SPECS: DsaSpec[] = [fibSpec, changeSpec, lcsSpec];