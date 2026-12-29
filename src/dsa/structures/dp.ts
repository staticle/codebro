/** Dynamic programming: memoised Fibonacci, coin change, longest common subsequence and matrix chain multiply. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaField, DsaFieldValues, DsaHighlight, DsaObject, DsaOptionGroup, DsaOptions, DsaSpec, DsaStep } from '../types';
import { fieldNumbers, fieldText, optionChoice } from '../types';
import { circle, line, listRects, rect, snap, STAGE_H, STAGE_W, textObj, track, valuesOr } from '../steps';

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

/** Walk a call tree, then re-caption the final frame and append a contrast line against the table. */
function narrateTree(nodes: TreeNode[], rootCaption: string, contrast: string): DsaStep[] {
  const steps = walkTree(nodes, {}).steps;
  steps[steps.length - 1] = { ...steps[steps.length - 1], caption: rootCaption };
  steps.push(snap(steps[steps.length - 1].objects, contrast));
  return steps;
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
  ...requireDsaSpecMeta('dp-fib'),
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
    {
      question: 'How many cells does the memo table hold for fib(8)?',
      options: ['9 — one per subproblem 0..8', '8', '67'],
      answer: 0,
      explanation: 'Slots d0..d8 cover every subproblem; 67 is the naive call count, not the table size.',
    },
    {
      question: 'What does the naive fib(8) recursion tree contain?',
      options: ['67 calls, 34 of them base cases', '9 calls', '21 calls'],
      answer: 0,
      explanation: 'The demo counts the full tree: 67 calls where the table fill needs 9 cells.',
    },
    {
      question: 'Why is a memo lookup for fib(5) O(1)?',
      options: ['It reads dp[5] from the stored table — no recursion at all', 'The tree is shallow', 'It binary-searches the calls'],
      answer: 0,
      explanation: 'The cache-hit demo shows dp[5] = 5 as a direct read; the recursion tree never grows.',
    },
    {
      question: 'What are the base cases of the memo table?',
      options: ['dp[0] = 0 and dp[1] = 1', 'dp[0] = 1 and dp[1] = 1', 'dp[0] = 0 and dp[1] = 0'],
      answer: 0,
      explanation: 'The fill stores the bases first, then each dp[i] = dp[i-1] + dp[i-2] reads two stored cells.',
    },
    {
      question: 'Space used by memoised fib up to n?',
      options: ['O(n) — one cell per subproblem', 'O(2ⁿ)', 'O(1)'],
      answer: 0,
      explanation: 'The complexity table lists time O(n) and space O(n): a linear table replaces the exponential tree.',
    },
    {
      question: 'What makes top-down memoisation and bottom-up filling equivalent here?',
      options: ['Both compute each fib(k) exactly once and reuse it', 'Both sort the recursion tree', 'Both reduce recursion depth'],
      answer: 0,
      explanation: 'Either direction stores every subproblem once; the order of computation is the only difference.',
    },
  ],
  initial: { objects: fibScene(FIB_EMPTY), caption: 'An empty memo table for fib(8): one slot per subproblem.', opId: 0 },
};

/* -------------------------------- coin change ------------------------------ */

/**
 * UBC's two preset coin sets, plus the worked example the quiz narrates. UBC
 * offers these as a radio group; ours is the same control.
 */
const COIN_SETS: Record<string, number[]> = {
  basic: [1, 3, 4],
  usf25: [1, 5, 10, 25],
  usf10: [1, 4, 6, 10],
};

const COIN_GROUP: DsaOptionGroup = {
  id: 'coins',
  label: 'Coin set',
  choices: [
    { id: 'basic', label: '[1, 3, 4]' },
    { id: 'usf25', label: '[1, 5, 10, 25]' },
    { id: 'usf10', label: '[1, 4, 6, 10]' },
  ],
};

const AMOUNT_FIELD: DsaField = { id: 'amount', label: 'Amount', placeholder: '6', fallback: '6', numeric: true };

/** UBC caps the amount at 30; 20 keeps the table legible on the shared stage. */
const MAX_AMOUNT = 20;

function changeCoins(options: DsaOptions): number[] {
  return COIN_SETS[optionChoice(options, COIN_GROUP)] ?? COIN_SETS.basic;
}

function changeAmount(fields: DsaFieldValues): number {
  const typed = fieldNumbers(fields, AMOUNT_FIELD)[0];
  return Math.min(Math.max(Math.trunc(typed ?? 6), 0), MAX_AMOUNT);
}

/** dp[i][a]: fewest coins for amount a using the first i coin types; ∞ = unreachable. */
function changeTableFor(coins: number[], amount: number): number[][] {
  const table: number[][] = Array.from({ length: coins.length + 1 }, (_unused, row) =>
    Array.from({ length: amount + 1 }, (_unusedAmount, a) => (row === 0 && a === 0 ? 0 : Number.POSITIVE_INFINITY)),
  );
  for (let row = 1; row <= coins.length; row += 1) {
    const coin = coins[row - 1];
    for (let a = 0; a <= amount; a += 1) {
      let best = table[row - 1][a];
      if (a >= coin) best = Math.min(best, table[row][a - coin] + 1);
      table[row][a] = best;
    }
  }
  return table;
}

const CH_CH = 48;
const CH_GAP = 8;
const CH_X0 = 220;
const CH_Y0 = 160;

function changeLabel(value: number): string {
  return Number.isFinite(value) ? String(value) : '∞';
}

/** Cell width shrinks with the amount so a 20-column table still fits the stage. */
function changeCellWidth(amount: number): number {
  return Math.max(26, Math.min(80, Math.floor((STAGE_W - CH_X0 - 20) / (amount + 1)) - CH_GAP));
}

function changeScene(
  coins: number[],
  amount: number,
  table: (number | null)[][],
  marks: Record<string, DsaHighlight> = {},
): DsaObject[] {
  const cw = changeCellWidth(amount);
  const objects: DsaObject[] = [
    textObj('title', 120, 84, 720, 30, 'dp[i][a] = fewest coins to make amount a from the first i coin types'),
  ];
  for (let a = 0; a <= amount; a += 1) {
    objects.push(textObj(`h${a}`, CH_X0 + a * (cw + CH_GAP), CH_Y0 - 34, cw, 24, String(a)));
  }
  for (let row = 0; row <= coins.length; row += 1) {
    objects.push(
      textObj(`r${row}`, CH_X0 - 108, CH_Y0 + row * (CH_CH + CH_GAP), 96, CH_CH, row === 0 ? 'none' : `coin ${coins[row - 1]}`),
    );
    for (let a = 0; a <= amount; a += 1) {
      const value = table[row][a];
      objects.push(
        rect(`d${row}-${a}`, CH_X0 + a * (cw + CH_GAP), CH_Y0 + row * (CH_CH + CH_GAP), cw, CH_CH, {
          label: value === null ? '' : changeLabel(value),
          highlight: marks[`${row}-${a}`] ?? null,
        }),
      );
    }
  }
  return objects;
}

function changeTableDemo(coins: number[], amount: number): DsaStep[] {
  const table = changeTableFor(coins, amount);
  const view: (number | null)[][] = table.map((row) => row.map(() => null));
  const marks: Record<string, DsaHighlight> = {};
  const t = track(changeScene(coins, amount, view));
  t.say(`Rows are coin types, columns are amounts 0..${amount}; the base row can only make 0.`);
  view[0] = [...table[0]];
  marks['0-0'] = 'green';
  t.replaceAll(changeScene(coins, amount, view, marks));
  t.say('dp[0][0] = 0; every other amount is unreachable without coins (∞).');
  for (let row = 1; row <= coins.length; row += 1) {
    view[row] = [...table[row]];
    for (let a = 0; a <= amount; a += 1) marks[`${row}-${a}`] = 'accent';
    t.replaceAll(changeScene(coins, amount, view, marks));
    t.say(`Coin ${coins[row - 1]}: dp[${row}][a] = min(dp[${row - 1}][a], dp[${row}][a − ${coins[row - 1]}] + 1).`);
    for (let a = 0; a <= amount; a += 1) marks[`${row}-${a}`] = 'green';
  }
  t.replaceAll(changeScene(coins, amount, view, marks));
  t.say('Every row is stored; the bottom-right cell answers the query.');
  return t.steps;
}

/**
 * Walk the finished table back from the answer cell to recover which coins the
 * optimum actually used — a table alone gives the count, not the change.
 */
function changeWitness(coins: number[], amount: number, table: number[][]): number[] {
  const picks: number[] = [];
  let row = coins.length;
  let a = amount;
  let guard = 0;
  while (row > 0 && a > 0 && guard < 256) {
    guard += 1;
    const coin = coins[row - 1];
    const viaCoin = a >= coin ? table[row][a - coin] + 1 : Infinity;
    if (table[row][a] === viaCoin) {
      picks.push(coin);
      a -= coin;
    } else {
      row -= 1;
    }
  }
  return picks;
}

function changeAnswerDemo(coins: number[], amount: number): DsaStep[] {
  const table = changeTableFor(coins, amount);
  const marks: Record<string, DsaHighlight> = {};
  for (let row = 0; row <= coins.length; row += 1) {
    for (let a = 0; a <= amount; a += 1) marks[`${row}-${a}`] = 'green';
  }
  const t = track(changeScene(coins, amount, table, marks));
  t.say('The table is full; the query answer sits in the bottom-right corner.');
  marks[`${coins.length}-${amount}`] = 'gold';
  t.replaceAll(changeScene(coins, amount, table, marks));
  const best = table[coins.length][amount];
  t.say(
    Number.isFinite(best)
      ? `dp[${coins.length}][${amount}] = ${best} — the fewest coins that make ${amount}.`
      : `dp[${coins.length}][${amount}] = ∞ — no combination of ${coins.join(', ')} makes ${amount}.`,
  );
  const picks = changeWitness(coins, amount, table);
  if (picks.length > 0) {
    t.say(`Walking back from dp[${coins.length}][${amount}]: the coins are ${picks.join(' + ')} = ${picks.reduce((a, b) => a + b, 0)}.`);
  }
  return t.steps;
}

function changeMemoDemo(coins: number[], amount: number): DsaStep[] {
  const memo: (number | null)[] = new Array(amount + 1).fill(null);
  const head: DsaObject[] = [
    textObj('title', 120, 100, 640, 30, 'Memoized: top-down recursion that stores each amount once.'),
    textObj('memo', 120, 144, 720, 30, `memo = [${'· '.repeat(amount + 1).trim()}]`),
  ];
  const t = track(head);
  t.say(`Memoized change on {${coins.join(', ')}}: recurse top-down, caching every amount it solves.`);
  const show = () => t.mark('memo', { label: `memo = [${memo.map((cell) => (cell === null ? '·' : cell)).join(' ')}]` });
  const solve = (a: number): number => {
    if (memo[a] !== null) {
      show();
      t.say(`change(${a}) is cached — reuse ${memo[a]} without re-searching.`);
      return memo[a] as number;
    }
    if (a === 0) {
      memo[0] = 0;
      show();
      return 0;
    }
    let best = Infinity;
    for (const coin of coins) {
      if (coin > a) continue;
      const sub = solve(a - coin);
      if (sub + 1 < best) best = sub + 1;
    }
    memo[a] = best;
    show();
    t.say(`change(${a}) = ${best}; stored so no later branch recomputes it.`);
    return best;
  };
  const answer = solve(amount);
  t.say(
    Number.isFinite(answer)
      ? `change(${amount}) = ${answer}. Every amount is computed once, so this matches the table's O(amount × coins).`
      : `change(${amount}) is unreachable with {${coins.join(', ')}} — the memo records ∞ once and never re-searches.`,
  );
  return t.steps;
}

/** The recursion tree for `change(amount)`, capped so the scene stays readable. */
function changeTree(coins: number[], amount: number): TreeNode[] {
  const nodes: TreeNode[] = [];
  const walk = (n: number, parent: number, depth: number) => {
    if (nodes.length >= 10 || depth >= 4) return;
    const order = nodes.length;
    const kids = coins.filter((coin) => coin <= n);
    const best = changeTableFor(coins, n)[coins.length][n];
    nodes.push({
      label: `change(${n})`,
      parent,
      depth,
      order,
      returnLabel: `change(${n}) = ${changeLabel(best)}`,
      note: kids.length > 0 ? `change(${n}): branch on every coin ≤ ${n} — ${kids.join(', ')}.` : `change(${n}): no coin fits, so this branch is a dead end.`,
    });
    for (const coin of kids) walk(n - coin, order, depth + 1);
  };
  walk(amount, -1, 0);
  return nodes;
}

function changeRecursiveDemo(coins: number[], amount: number): DsaStep[] {
  const best = changeTableFor(coins, amount)[coins.length][amount];
  return narrateTree(
    changeTree(coins, amount),
    `change(${amount}) = ${changeLabel(best)} — the tree keeps re-searching the same amounts on every branch.`,
    'Every branch recomputes the same amounts; the DP table stores each answer once instead of re-searching.',
  );
}

function greedyChangeDemo(coins: number[], amount: number): DsaStep[] {
  const title = textObj('title', 420, 120, 500, 30, 'Greedy: take the largest coin ≤ the remaining amount, again and again.');
  const t = track([]);
  t.say(`Greedy change on {${coins.join(', ')}}, amount ${amount}: each step grabs the biggest coin that fits.`);
  let remaining = amount;
  let taken = 0;
  const picks: number[] = [];
  const show = () => {
    t.replaceAll([
      textObj('rem', 120, 120, 260, 30, `amount remaining: ${remaining}`),
      textObj('cnt', 120, 164, 300, 30, `coins taken: ${taken}`),
      title,
      ...listRects(picks.slice(-10), { x: 420, y: 170, size: 44 }),
    ]);
  };
  show();
  for (const coin of [...coins].sort((a, b) => b - a)) {
    while (remaining >= coin) {
      remaining -= coin;
      taken += 1;
      picks.push(coin);
      show();
      t.say(`Take coin ${coin}: ${remaining === 0 ? 'the amount hits zero.' : `remaining ${remaining}.`}`);
    }
  }
  const optimal = changeTableFor(coins, amount)[coins.length][amount];
  t.replaceAll([
    textObj('rem', 120, 120, 260, 30, `amount remaining: ${remaining}`),
    textObj('cnt', 120, 164, 300, 30, `coins taken: ${taken} (greedy)`, { highlight: 'gold' }),
    title,
    ...listRects(picks.slice(-10), { x: 420, y: 170, size: 44 }),
  ]);
  t.say(
    remaining === 0
      ? `Greedy pays ${taken} coin${taken === 1 ? '' : 's'}; DP finds ${changeLabel(optimal)}. ${taken > optimal ? 'Largest-first is not optimal once denominations are arbitrary.' : 'Here largest-first happens to be optimal.'}`
      : `Greedy stalls at ${remaining} — no coin fits. DP reports ${changeLabel(optimal)}.`,
  );
  return t.steps;
}

export const changeSpec: DsaSpec = {
  ...requireDsaSpecMeta('dp-change'),
  complexity: [
    ['time', 'O(amount × coins)'],
    ['space', 'O(amount × coins)'],
  ],
  fields: [AMOUNT_FIELD],
  options: [COIN_GROUP],
  operations: [
    {
      id: 'table',
      label: 'Fill the DP table',
      code: 'dp[i][a] = min(dp[i-1][a], dp[i][a-coin] + 1);',
      demo: (_v: number[], _b: DsaObject[], options: DsaOptions, fields: DsaFieldValues) => changeTableDemo(changeCoins(options), changeAmount(fields)),
    },
    {
      id: 'answer',
      label: 'Read the answer',
      code: 'dp[coins][amount] // walk back for the coins',
      demo: (_v: number[], _b: DsaObject[], options: DsaOptions, fields: DsaFieldValues) => changeAnswerDemo(changeCoins(options), changeAmount(fields)),
    },
    {
      id: 'recursive',
      label: 'Recursive change',
      code: 'change(n) = min over coins ≤ n of change(n − coin) + 1;',
      demo: (_v: number[], _b: DsaObject[], options: DsaOptions, fields: DsaFieldValues) => changeRecursiveDemo(changeCoins(options), changeAmount(fields)),
    },
    {
      id: 'memo',
      label: 'Memoized change',
      code: 'memo[n] stores each amount once; reuse on a hit.',
      demo: (_v: number[], _b: DsaObject[], options: DsaOptions, fields: DsaFieldValues) => changeMemoDemo(changeCoins(options), changeAmount(fields)),
    },
    {
      id: 'greedy',
      label: 'Greedy change',
      code: 'for coin in coins reversed: while n >= coin: n -= coin;',
      demo: (_v: number[], _b: DsaObject[], options: DsaOptions, fields: DsaFieldValues) => greedyChangeDemo(changeCoins(options), changeAmount(fields)),
    },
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
    {
      question: 'What does dp[i][a] mean in the coin-change table?',
      options: ['Fewest coins for amount a using the first i coin types', 'The i-th cheapest way to make a', 'How many amounts are reachable with i coins'],
      answer: 0,
      explanation: 'Rows are coin types, columns are amounts; the bottom-right cell answers the query.',
    },
    {
      question: 'What does the base row dp[0][a] hold?',
      options: ['0 at a = 0 and ∞ everywhere else', 'All zeros', 'The coin values'],
      answer: 0,
      explanation: 'With no coin types available, only amount 0 is makeable; every other amount is unreachable.',
    },
    {
      question: 'Coins {1, 5, 10, 25}, amount 30 — greedy versus DP?',
      options: ['Both find 2 coins: 25 + 5', 'Greedy needs 6 coins', 'DP fails where greedy succeeds'],
      answer: 0,
      explanation: 'US-style denominations are greedy-friendly; the demo notes largest-first happens to be optimal here.',
    },
    {
      question: 'What is the recurrence for the change table?',
      options: ['dp[i][a] = min(dp[i-1][a], dp[i][a-coin] + 1)', 'dp[i][a] = dp[i-1][a-1] + coin', 'dp[i][a] = max(above, left)'],
      answer: 0,
      explanation: 'Skip the coin type or use it once more — the min of the two branches is optimal.',
    },
    {
      question: 'How does the demo recover the actual coins, not just the count?',
      options: ['Walking back from the answer cell through the table', 'Re-running greedy', 'Reading the column headers'],
      answer: 0,
      explanation: 'The witness walk follows where each cell got its value, listing the coins the optimum used.',
    },
    {
      question: 'Time complexity of the coin-change DP?',
      options: ['O(amount × coins)', 'O(2^amount)', 'O(amount + coins)'],
      answer: 0,
      explanation: 'One cell per (coin type, amount) pair; the complexity table lists exactly this.',
    },
    {
      question: 'What does ∞ in the table mean?',
      options: ['The amount is unreachable with the coins considered so far', 'The cell was never visited', 'The answer is infinite coins'],
      answer: 0,
      explanation: 'Unreachable amounts propagate as ∞ through min(); a finite cell proves makeability.',
    },
  ],
  initial: {
    objects: changeScene(COIN_SETS.basic, 6, changeTableFor(COIN_SETS.basic, 6).map((row) => row.map(() => null))),
    caption: 'A blank table: rows are coin types, columns are amounts 0..6.',
    opId: 0,
  },
};

/* ------------------------- longest common subsequence ------------------------ */

/** UBC caps both sequences at 15 characters; 10 keeps the table legible. */
const LCS_MAX = 10;

const S1_FIELD: DsaField = { id: 's1', label: 'S1', placeholder: 'TABLE', fallback: 'TABLE' };
const S2_FIELD: DsaField = { id: 's2', label: 'S2', placeholder: 'TAKE', fallback: 'TAKE' };

function lcsPair(fields: DsaFieldValues): [string, string] {
  const clean = (field: DsaField) => fieldText(fields, field).replace(/\s+/g, '').slice(0, LCS_MAX);
  return [clean(S1_FIELD), clean(S2_FIELD)];
}

/** dp[i][j]: LCS length of the prefixes X[:i] and Y[:j]. */
function lcsTableFor(x: string, y: string): number[][] {
  const table: number[][] = Array.from({ length: x.length + 1 }, () => Array.from({ length: y.length + 1 }, () => 0));
  for (let i = 1; i <= x.length; i += 1) {
    for (let j = 1; j <= y.length; j += 1) {
      table[i][j] = x[i - 1] === y[j - 1] ? table[i - 1][j - 1] + 1 : Math.max(table[i - 1][j], table[i][j - 1]);
    }
  }
  return table;
}

const LC_GAP = 8;
const LC_X0 = 260;
const LC_Y0 = 140;

/** Both axes shrink with the strings so a 10 × 10 table still fits the stage. */
function lcsCellSizes(x: string, y: string): { cw: number; ch: number } {
  return {
    cw: Math.max(30, Math.min(84, Math.floor((STAGE_W - LC_X0 - 20) / (y.length + 1)) - LC_GAP)),
    ch: Math.max(22, Math.min(46, Math.floor((STAGE_H - LC_Y0 - 60) / (x.length + 1)) - LC_GAP)),
  };
}

function lcsScene(x: string, y: string, table: (number | null)[][], marks: Record<string, DsaHighlight> = {}): DsaObject[] {
  const { cw, ch } = lcsCellSizes(x, y);
  const objects: DsaObject[] = [
    textObj('xy', LC_X0 - 132, 56, 600, 30, `X = ${x}    Y = ${y}`),
    textObj('ans', LC_X0 - 132, 470, 600, 30, 'LCS length = ?'),
  ];
  for (let j = 0; j <= y.length; j += 1) {
    objects.push(textObj(`c${j}`, LC_X0 + j * (cw + LC_GAP), LC_Y0 - 34, cw, 24, y.slice(0, j)));
  }
  for (let i = 0; i <= x.length; i += 1) {
    objects.push(textObj(`r${i}`, LC_X0 - 132, LC_Y0 + i * (ch + LC_GAP), 120, ch, x.slice(0, i)));
    for (let j = 0; j <= y.length; j += 1) {
      const value = table[i][j];
      objects.push(
        rect(`d${i}-${j}`, LC_X0 + j * (cw + LC_GAP), LC_Y0 + i * (ch + LC_GAP), cw, ch, {
          label: value === null ? '' : String(value),
          highlight: marks[`${i}-${j}`] ?? null,
        }),
      );
    }
  }
  return objects;
}

function lcsRowCaption(x: string, y: string, row: number): string {
  const ch = x[row - 1];
  const j = y.indexOf(ch);
  if (j === -1) return `Char '${ch}' matches nothing in Y: every cell carries max(above, left).`;
  return `Char '${ch}' matches Y[${j}]: dp[${row}][${j + 1}] = dp[${row - 1}][${j}] + 1; elsewhere carry the best of above and left.`;
}

function lcsTableDemo(x: string, y: string): DsaStep[] {
  const table = lcsTableFor(x, y);
  const view: (number | null)[][] = table.map((row) => row.map(() => null));
  const marks: Record<string, DsaHighlight> = {};
  const t = track(lcsScene(x, y, view));
  t.say(`A ${x.length + 1} × ${y.length + 1} table: dp[i][j] is the LCS length of the two prefixes.`);
  view[0] = [...table[0]];
  for (let j = 0; j <= y.length; j += 1) marks[`0-${j}`] = 'green';
  t.replaceAll(lcsScene(x, y, view, marks));
  t.say('Row 0: an empty prefix of X shares nothing — all zeros.');
  for (let row = 1; row <= x.length; row += 1) {
    view[row] = [...table[row]];
    for (let j = 0; j <= y.length; j += 1) marks[`${row}-${j}`] = 'accent';
    t.replaceAll(lcsScene(x, y, view, marks));
    t.say(lcsRowCaption(x, y, row));
    for (let j = 0; j <= y.length; j += 1) marks[`${row}-${j}`] = 'green';
  }
  t.replaceAll(lcsScene(x, y, view, marks));
  t.say('The table is complete; the corner holds the LCS length.');
  return t.steps;
}

function lcsAnswerDemo(x: string, y: string): DsaStep[] {
  const table = lcsTableFor(x, y);
  const marks: Record<string, DsaHighlight> = {};
  for (let i = 0; i <= x.length; i += 1) {
    for (let j = 0; j <= y.length; j += 1) marks[`${i}-${j}`] = 'green';
  }
  const t = track(lcsScene(x, y, table, marks));
  t.say('The bottom-right corner is the answer for the full strings.');
  marks[`${x.length}-${y.length}`] = 'gold';
  t.replaceAll(lcsScene(x, y, table, marks));
  const seq = lcsString(x, y, table);
  t.mark('ans', { label: `LCS length = ${table[x.length][y.length]} — "${seq}"`, highlight: 'gold' });
  t.say(`LCS length ${table[x.length][y.length]}: "${seq}" appears in both strings in order.`);
  return t.steps;
}

/** One move of the corner-to-origin back-trace. */
interface LcsStep {
  i: number;
  j: number;
  kind: 'match' | 'up' | 'left';
}

/**
 * The back-trace path itself, so both the length-only read and the animated
 * reconstruct walk one implementation instead of two copies of the loop.
 */
function lcsTrace(x: string, y: string, table: number[][]): LcsStep[] {
  const path: LcsStep[] = [];
  let i = x.length;
  let j = y.length;
  let guard = 0;
  while (i > 0 && j > 0 && guard < 256) {
    guard += 1;
    if (x[i - 1] === y[j - 1]) {
      path.push({ i, j, kind: 'match' });
      i -= 1;
      j -= 1;
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      path.push({ i, j, kind: 'up' });
      i -= 1;
    } else {
      path.push({ i, j, kind: 'left' });
      j -= 1;
    }
  }
  return path;
}

/** The subsequence itself: the match cells of the trace, read back to front. */
function lcsString(x: string, y: string, table: number[][]): string {
  return lcsTrace(x, y, table)
    .filter((step) => step.kind === 'match')
    .map((step) => x[step.i - 1])
    .reverse()
    .join('');
}

function lcsReconstructDemo(x: string, y: string, base: DsaObject[]): DsaStep[] {
  const table = lcsTableFor(x, y);
  const t = track(base.length > 0 ? base : lcsScene(x, y, table));
  const marks: Record<string, DsaHighlight> = {};
  t.say('Back-trace from the corner: diagonal on a match, otherwise follow the larger neighbour.');
  for (const step of lcsTrace(x, y, table)) {
    marks[`${step.i}-${step.j}`] = step.kind === 'match' ? 'gold' : 'accent';
    t.replaceAll(lcsScene(x, y, table, marks));
    t.say(
      step.kind === 'match'
        ? `X[${step.i - 1}] = '${x[step.i - 1]}' matches Y[${step.j - 1}] — take it and step diagonally.`
        : `Mismatch at (${step.i},${step.j}); the cell ${step.kind === 'up' ? 'above is at least as good — move up' : 'to the left is larger — move left'}.`,
    );
  }
  const seq = lcsString(x, y, table);
  t.mark('ans', { label: `LCS = "${seq}"`, highlight: 'gold' });
  t.say(`The subsequence is "${seq}" — length ${seq.length}, matching the corner.`);
  return t.steps;
}

/** The LCS call tree truncated to 3 levels; the full tree is 2^m − 1 calls. */
function lcsTree(x: string, y: string): TreeNode[] {
  const table = lcsTableFor(x, y);
  const nodes: TreeNode[] = [];
  const walk = (i: number, j: number, parent: number, depth: number, side?: string) => {
    if (nodes.length >= 8 || depth >= 3) return;
    const order = nodes.length;
    const from = parent === -1 ? 'the root call' : `the ${side} branch of lcs(${i + 1},${j + 1})`;
    nodes.push({
      label: `lcs(${i},${j})`,
      parent,
      depth,
      order,
      returnLabel: `lcs(${i},${j}) = ${table[i][j]}`,
      note: `lcs(${i},${j}) from ${from}: X[${i - 1}] = '${x[i - 1]}' vs Y[${j - 1}] = '${y[j - 1]}'.`,
    });
    if (i > 0 && j > 0) {
      walk(i - 1, j, order, depth + 1, 'left');
      walk(i, j - 1, order, depth + 1, 'right');
    }
  };
  walk(x.length, y.length, -1, 0);
  return nodes;
}

function lcsRecursiveDemo(x: string, y: string): DsaStep[] {
  const table = lcsTableFor(x, y);
  const calls = 2 ** x.length - 1;
  return narrateTree(
    lcsTree(x, y),
    `lcs(${x.length},${y.length}) = ${table[x.length][y.length]} — "${lcsString(x, y, table)}".`,
    `Each mismatch doubles the tree: the full recursion is about ${calls} calls where the table fills ${(x.length + 1) * (y.length + 1)} cells.`,
  );
}

function lcsMemoDemo(x: string, y: string): DsaStep[] {
  const table = lcsTableFor(x, y);
  return memoNarrate(x.length + 1, y.length + 1, lcsScene.bind(null, x, y), table, {}, {
    intro: `Memoised LCS of "${x}" and "${y}": each (i, j) subproblem is stored once and reused.`,
    base: () => 'Row 0: an empty prefix of X shares nothing — every cell is 0, computed once.',
    cell: (row, col) => `dp[${row}][${col}]: X[:${row}] vs Y[:${col}] — computed once, then reused by every parent.`,
    answer: (value) => `LCS length ${value} — a table read, not ${2 ** x.length - 1} recursive calls.`,
  });
}

export const lcsSpec: DsaSpec = {
  ...requireDsaSpecMeta('dp-lcs'),
  complexity: [
    ['time', 'O(m × n)'],
    ['space', 'O(m × n)'],
  ],
  fields: [S1_FIELD, S2_FIELD],
  operations: [
    {
      id: 'table',
      label: 'Fill the LCS table',
      code: 'if x[i] == y[j]: dp[i][j] = dp[i-1][j-1] + 1; else max(above, left);',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, fields: DsaFieldValues) => {
        const [x, y] = lcsPair(fields);
        return lcsTableDemo(x, y);
      },
    },
    {
      id: 'answer',
      label: 'Read the LCS',
      code: 'dp[m][n] // then back-trace for the subsequence',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, fields: DsaFieldValues) => {
        const [x, y] = lcsPair(fields);
        return lcsAnswerDemo(x, y);
      },
    },
    {
      id: 'reconstruct',
      label: 'Reconstruct the LCS',
      code: 'back-trace the table from dp[m][n]',
      demo: (values: number[], base: DsaObject[], _o: DsaOptions, fields: DsaFieldValues) => {
        const [x, y] = lcsPair(fields);
        return lcsReconstructDemo(x, y, values.length > 0 ? base : lcsScene(x, y, lcsTableFor(x, y)));
      },
    },
    {
      id: 'recursive',
      label: 'Recursive lcs',
      code: 'lcs(i,j) = x[i]==y[j] ? lcs(i-1,j-1)+1 : max(lcs(i-1,j), lcs(i,j-1));',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, fields: DsaFieldValues) => {
        const [x, y] = lcsPair(fields);
        return lcsRecursiveDemo(x, y);
      },
    },
    {
      id: 'memo',
      label: 'Memoized lcs',
      code: 'memo[i][j] ??= solve(i, j); // each cell once',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, fields: DsaFieldValues) => {
        const [x, y] = lcsPair(fields);
        return lcsMemoDemo(x, y);
      },
    },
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
    {
      question: 'What does dp[i][j] store in the LCS table?',
      options: ['The LCS length of the prefixes X[:i] and Y[:j]', 'The LCS of the full strings', 'The number of matches in row i'],
      answer: 0,
      explanation: 'Every cell answers a prefix pair; the corner dp[m][n] is the answer for the full strings.',
    },
    {
      question: 'On a mismatch, what does the cell take?',
      options: ['max(above, left) — the better prefix pair', '0', 'dp[i-1][j-1] + 1'],
      answer: 0,
      explanation: 'Dropping either last character keeps the best subsequence found so far; a match is the only +1 case.',
    },
    {
      question: 'How is the LCS string itself recovered from the table?',
      options: ['Back-tracing from the corner: diagonal on matches, up/left otherwise', 'Re-reading row m', 'Sorting both strings'],
      answer: 0,
      explanation: 'The reconstruct demo walks the trace path; match cells contribute characters, reversed at the end.',
    },
    {
      question: 'What do row 0 and column 0 of the LCS table hold?',
      options: ['All zeros — an empty prefix shares nothing', 'The first characters', '∞'],
      answer: 0,
      explanation: 'LCS with an empty string is the empty subsequence: length 0 along both edges.',
    },
    {
      question: 'Time complexity of LCS DP?',
      options: ['O(m × n) — one cell per prefix pair', 'O(2^m)', 'O(m + n)'],
      answer: 0,
      explanation: 'The table has (m+1)(n+1) cells, each filled in O(1); naive recursion would be exponential.',
    },
    {
      question: 'Why is naive recursive LCS exponential?',
      options: ['Each mismatch doubles the call tree without sharing results', 'It sorts the strings first', 'It recurses on both characters always'],
      answer: 0,
      explanation: 'The demo contrasts ~2^m − 1 recursive calls against (m+1)(n+1) table cells.',
    },
  ],
  initial: {
    objects: lcsScene('TABLE', 'TAKE', lcsTableFor('TABLE', 'TAKE').map((row) => row.map(() => null))),
    caption: 'A blank 6 × 5 table for X = TABLE and Y = TAKE.',
    opId: 0,
  },
};

/* ------------------------- matrix chain multiply -------------------------- */

/**
 * UBC's DPMatrixMultiply.js is a broken DPLCS fork, so this spec is written
 * from the recurrence: m[i][j] is the least cost of multiplying Ai..Aj and
 * splits as m[i][k] + m[k+1][j] + d[i]·d[k+1]·d[j+1].
 */
const MATRIX_DIMS = [10, 20, 30, 40];
/** More than 6 matrices overflows the shared stage; the dimension list is clipped. */
const MAX_MATRIX_DIMS = 7;

interface Chain {
  dims: number[];
  n: number;
}

function chainOf(values: number[]): Chain {
  const typed = valuesOr(values, MATRIX_DIMS);
  const dims = typed.length >= 2 ? typed.slice(0, MAX_MATRIX_DIMS) : MATRIX_DIMS;
  return { dims, n: dims.length - 1 };
}

const emptyView = (n: number): (number | null)[][] =>
  Array.from({ length: n }, () => Array.from({ length: n }, () => null));

/** The m and s tables, filled by increasing chain length so both halves of a split are stored. */
function chainTable(dims: number[]): { m: number[][]; s: number[][] } {
  const n = dims.length - 1;
  const m = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  const s = Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
  for (let len = 2; len <= n; len += 1) {
    for (let i = 0; i + len - 1 < n; i += 1) {
      const j = i + len - 1;
      let best = Number.POSITIVE_INFINITY;
      for (let k = i; k < j; k += 1) {
        const cost = m[i][k] + m[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1];
        if (cost < best) {
          best = cost;
          s[i][j] = k;
        }
      }
      m[i][j] = best;
    }
  }
  return { m, s };
}

const MX_CHIP_W = 132;
const MX_PITCH = 140;
const MX_CELL_W = 84;
const MX_CELL_H = 44;
const MX_GAP = 6;
const MX_X0 = 200;
const MX_Y0 = 190;

/** Matrix chips on top, the m-table below; cells with i > j stay blank. */
function matrixScene(chain: Chain, view: (number | null)[][], marks: Record<string, DsaHighlight>): DsaObject[] {
  const objects: DsaObject[] = [];
  for (let i = 0; i < chain.n; i += 1) {
    objects.push(
      rect(`a${i}`, 60 + i * MX_PITCH, 60, MX_CHIP_W, 44, { label: `A${i + 1}  ${chain.dims[i]}×${chain.dims[i + 1]}` }),
    );
  }
  objects.push(textObj('mlbl', 60, 128, 800, 26, 'm[i][j] = least scalar multiplications for Ai..Aj (blank where i > j)'));
  for (let j = 0; j < chain.n; j += 1) {
    objects.push(textObj(`ch${j}`, MX_X0 + j * (MX_CELL_W + MX_GAP), MX_Y0 - 30, MX_CELL_W, 22, `j=${j}`));
  }
  for (let i = 0; i < chain.n; i += 1) {
    objects.push(textObj(`rh${i}`, MX_X0 - 64, MX_Y0 + i * (MX_CELL_H + MX_GAP), 56, MX_CELL_H, `i=${i}`));
    for (let j = 0; j < chain.n; j += 1) {
      const value = view[i][j];
      objects.push(
        rect(`m${i}-${j}`, MX_X0 + j * (MX_CELL_W + MX_GAP), MX_Y0 + i * (MX_CELL_H + MX_GAP), MX_CELL_W, MX_CELL_H, {
          label: value === null || j < i ? '' : String(value),
          highlight: marks[`${i}-${j}`] ?? null,
        }),
      );
    }
  }
  return objects;
}

function matrixTableDemo(values: number[]): DsaStep[] {
  const chain = chainOf(values);
  const { m, s } = chainTable(chain.dims);
  const view = emptyView(chain.n);
  const marks: Record<string, DsaHighlight> = {};
  const t = track(matrixScene(chain, view, marks));
  t.say(`Chain ${chain.dims.join(' × ')}: ${chain.n} matrices; the table fills by increasing chain length.`);
  for (let i = 0; i < chain.n; i += 1) {
    view[i][i] = 0;
    marks[`${i}-${i}`] = 'green';
  }
  t.replaceAll(matrixScene(chain, view, marks));
  t.say('The diagonal: one matrix needs no multiplication, so m[i][i] = 0.');
  for (let len = 2; len <= chain.n; len += 1) {
    for (let i = 0; i + len - 1 < chain.n; i += 1) {
      const j = i + len - 1;
      view[i][j] = m[i][j];
      marks[`${i}-${j}`] = 'accent';
      t.replaceAll(matrixScene(chain, view, marks));
      t.say(
        `m[${i}][${j}] = ${m[i][j]} — best split k = ${s[i][j]}: the product costs ${chain.dims[i]}×${chain.dims[s[i][j] + 1]}×${chain.dims[j + 1]}, on top of both halves.`,
      );
      marks[`${i}-${j}`] = 'green';
    }
  }
  marks[`0-${chain.n - 1}`] = 'gold';
  t.replaceAll(matrixScene(chain, view, marks));
  t.say(`m[0][${chain.n - 1}] = ${m[0][chain.n - 1]} — the least number of scalar multiplications for the whole chain.`);
  return t.steps;
}

/** The naive m(i, j) call tree truncated to 3 levels / 15 nodes; the full tree has 3^(n−1) calls. */
function matrixTree(chain: Chain): TreeNode[] {
  const { m } = chainTable(chain.dims);
  const nodes: TreeNode[] = [];
  const walk = (i: number, j: number, parent: number, depth: number, side?: 'left' | 'right') => {
    if (nodes.length >= 15 || depth >= 3) return;
    const order = nodes.length;
    const from = parent === -1 ? 'the root call' : `the ${side} branch of m(${nodes[parent].label.slice(2, -1)})`;
    nodes.push({
      label: `m(${i},${j})`,
      parent,
      depth,
      order,
      returnLabel: i === j ? '0' : `m(${i},${j}) = ${m[i][j]}`,
      note:
        i === j
          ? `m(${i},${j}) from ${from}: a single matrix — no multiplication.`
          : `m(${i},${j}) from ${from}: try every split k = ${i}..${j - 1}; each split recurses into two sub-chains.`,
    });
    for (let k = i; k < j; k += 1) {
      walk(i, k, order, depth + 1, 'left');
      walk(k + 1, j, order, depth + 1, 'right');
    }
  };
  walk(0, chain.n - 1, -1, 0);
  return nodes;
}

function matrixRecursiveDemo(values: number[]): DsaStep[] {
  const chain = chainOf(values);
  const { m } = chainTable(chain.dims);
  const calls = 3 ** (chain.n - 1);
  const base = chain.n === 1 ? 1 : 2 * 3 ** (chain.n - 2);
  return narrateTree(
    matrixTree(chain),
    `The root returns m[0][${chain.n - 1}] = ${m[0][chain.n - 1]} — the tree holds ${calls} calls, ${base} of them base cases.`,
    `Naive recursion re-derives the same m(i, j) exponentially often: ${calls} calls where the table fills ${(chain.n * (chain.n + 1)) / 2} cells.`,
  );
}

function matrixMemoDemo(values: number[]): DsaStep[] {
  const chain = chainOf(values);
  const memo = emptyView(chain.n);
  const marks: Record<string, DsaHighlight> = {};
  const t = track(matrixScene(chain, memo, marks));
  t.say('Memoised top-down: m(0, n−1) splits once, then each half recurses until a cached cell answers.');
  const solve = (i: number, j: number): number => {
    const hit = memo[i][j];
    if (hit !== null) {
      t.replaceAll(matrixScene(chain, memo, marks));
      t.say(`m[${i}][${j}] = ${hit} — cache hit, no recursion.`);
      return hit;
    }
    if (i === j) {
      memo[i][j] = 0;
      marks[`${i}-${i}`] = 'green';
      t.replaceAll(matrixScene(chain, memo, marks));
      t.say(`m[${i}][${j}] = 0 — a single matrix needs no multiplication.`);
      return 0;
    }
    let best = Number.POSITIVE_INFINITY;
    let at = i;
    for (let k = i; k < j; k += 1) {
      const cost = solve(i, k) + solve(k + 1, j) + chain.dims[i] * chain.dims[k + 1] * chain.dims[j + 1];
      if (cost < best) {
        best = cost;
        at = k;
      }
    }
    memo[i][j] = best;
    marks[`${i}-${j}`] = 'accent';
    t.replaceAll(matrixScene(chain, memo, marks));
    t.say(`m[${i}][${j}] = ${best} — split at k = ${at}; stored so no branch recomputes it.`);
    marks[`${i}-${j}`] = 'green';
    return best;
  };
  solve(0, chain.n - 1);
  marks[`0-${chain.n - 1}`] = 'gold';
  t.replaceAll(matrixScene(chain, memo, marks));
  t.say(`m[0][${chain.n - 1}] = ${memo[0][chain.n - 1]} — the memo collapses the ${3 ** (chain.n - 1)}-call recursion tree.`);
  return t.steps;
}

const matrixInitialChain = chainOf([]);

export const matrixSpec: DsaSpec = {
  ...requireDsaSpecMeta('dp-matrix'),
  acceptsValues: true,
  complexity: [
    ['time', 'O(n³)'],
    ['space', 'O(n²)'],
  ],
  operations: [
    {
      id: 'table',
      label: 'Fill the DP table',
      code: 'm[i][j] = min over k of m[i][k] + m[k+1][j] + d[i]·d[k+1]·d[j+1];',
      demo: matrixTableDemo,
    },
    {
      id: 'recursive',
      label: 'Recursive (naive)',
      code: 'm(i,j) = i == j ? 0 : min over k of m(i,k) + m(k+1,j) + d[i]·d[k+1]·d[j+1];',
      demo: matrixRecursiveDemo,
    },
    {
      id: 'memo',
      label: 'Memoized',
      code: 'memo[i][j] ??= solve(i,k) + solve(k+1,j) + d[i]·d[k+1]·d[j+1];',
      demo: matrixMemoDemo,
    },
  ],
  quiz: [
    {
      question: 'Dimensions 10, 20, 30, 40 — the least scalar multiplications?',
      options: ['18000', '32000', '24000'],
      answer: 0,
      explanation:
        '((A1A2)A3) costs 10·20·30 + 10·30·40 = 6000 + 12000 = 18000; the other association costs 20·30·40 + 10·20·40 = 32000.',
    },
    {
      question: 'Why does the table fill by increasing chain length?',
      options: [
        'So both halves of every split are already stored when m[i][j] is computed',
        'So the s table stays sorted',
        'Because the diagonal is filled last',
      ],
      answer: 0,
      explanation: 'A chain of length len splits into two strictly shorter chains; filling by length guarantees m[i][k] and m[k+1][j] are in the table.',
    },
    {
      question: 'What does m[i][j] store in matrix chain multiply?',
      options: ['The least scalar multiplications to multiply Ai..Aj', 'The number of matrices in the chain', 'The dimension of the product'],
      answer: 0,
      explanation: 'One cell per sub-chain; the answer for the whole chain sits at m[1][n].',
    },
    {
      question: 'What is the base case of the m-table?',
      options: ['m[i][i] = 0 — one matrix needs no multiplication', 'm[i][j] = 1', 'The diagonal is ∞'],
      answer: 0,
      explanation: 'A single matrix is already the product; costs only arise when combining two or more.',
    },
    {
      question: 'Dimensions 10, 20, 30, 40 — what does A1·A2 cost alone?',
      options: ['10 × 20 × 30 = 6000 scalar multiplications', '20 × 30 × 40', '10 × 40'],
      answer: 0,
      explanation: 'Multiplying a 10×20 by a 20×30 costs 10·20·30; the result is 10×30.',
    },
    {
      question: 'What does the split point k represent?',
      options: ['Where the chain Ai..Aj breaks into Ai..Ak and Ak+1..Aj', 'A matrix dimension', 'The number of multiplications'],
      answer: 0,
      explanation: 'The min over k tries every parenthesisation break; the cost adds both sub-costs plus the final product.',
    },
    {
      question: 'Time complexity of matrix chain DP?',
      options: ['O(n³) — one cell per sub-chain, min over k per cell', 'O(n²)', 'O(2ⁿ)'],
      answer: 0,
      explanation: 'The complexity table lists O(n³) time and O(n²) space; naive recursion is exponential in associativity choices.',
    },
    {
      question: 'Why can the table not be filled row by row like LCS?',
      options: ['m[i][j] needs shorter sub-chains on both sides, so length order is required', 'Rows do not exist', 'It must be filled randomly'],
      answer: 0,
      explanation: 'Filling by increasing chain length guarantees every split candidate is already stored.',
    },
  ],
  initial: {
    objects: matrixScene(matrixInitialChain, emptyView(matrixInitialChain.n), {}),
    caption: 'Empty m-table for 10 × 20 × 30 × 40: three matrices, one cell per sub-chain Ai..Aj.',
    opId: 0,
  },
};

export const DP_SPECS: DsaSpec[] = [fibSpec, changeSpec, lcsSpec, matrixSpec];