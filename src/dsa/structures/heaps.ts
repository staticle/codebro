/** Priority-queue heaps: binary, leftist, skew, Fibonacci and binomial. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, composeOrder, line, siftDown as siftDownHeap, textObj, track, treeXY, valuesFrom, valuesOr } from '../steps';

const R = 22;

/** Complete-tree layout: the array index drives depth and column, heap-array style. */
function heapScene(values: number[], tinted: number[] = []): DsaObject[] {
  const pos = values.map((_value, index) => treeXY(Math.floor(Math.log2(index + 1)), index, { y0: 56, hGap: 56, vGap: 66 }));
  const edges = pos.slice(1).map((point, offset) => {
    const parent = pos[Math.floor(offset / 2)];
    return line(`e${offset + 1}`, parent.x, parent.y, point.x, point.y);
  });
  const nodes = values.map((value, index) =>
    circle(`n${index}`, pos[index].x, pos[index].y, R, { label: String(value), highlight: tinted.includes(index) ? 'gold' : null }),
  );
  return [...edges, ...nodes];
}

/** Hand-placed tree: nodes are [id, key, x, y]; edges are index pairs into that list. */
function treeScene(nodes: Array<[string, number, number, number]>, edges: Array<[number, number]>): DsaObject[] {
  const lines = edges.map(([a, b], index) => line(`e${index}`, nodes[a][2], nodes[a][3], nodes[b][2], nodes[b][3]));
  const circles = nodes.map(([id, key, x, y]) => circle(id, x, y, R, { label: String(key) }));
  return [...lines, ...circles];
}

/** Fibonacci forest: a root list of trees; roots are unordered, children heap-ordered. */
function fibScene(roots: Array<{ key: number; kids: number[] }>, tinted: number[] = []): DsaObject[] {
  const edges: DsaObject[] = [];
  const nodes: DsaObject[] = [];
  roots.forEach((root, index) => {
    const x = 130 + index * 160;
    root.kids.forEach((kid, slot) => {
      const kx = x + (slot === 0 ? -60 : 60);
      edges.push(line(`e${index}-${slot}`, x, 130, kx, 260));
      nodes.push(circle(`k${index}-${slot}`, kx, 260, 20, { label: String(kid) }));
    });
    nodes.push(circle(`r${index}`, x, 130, R, { label: String(root.key), highlight: tinted.includes(index) ? 'accent' : null }));
  });
  return [textObj('rl', 40, 40, 620, 30, 'root list — each tree is a min-heap; the roots themselves are unordered'), ...edges, ...nodes];
}

/* ------------------------ mergeable-heap model helpers ------------------- */

/** A mergeable-heap node: leftist/skew use kids[0]/kids[1] as left/right; binomial uses kids as children. */
interface HeapNode {
  key: number;
  kids: HeapNode[];
}

type Merger = (a: HeapNode | null, b: HeapNode | null) => HeapNode | null;
type Reorder = (left: HeapNode | null, right: HeapNode | null) => HeapNode[];

function kidsOf(...nodes: Array<HeapNode | null>): HeapNode[] {
  return nodes.filter((node): node is HeapNode => node !== null);
}

/** Leftist rank: 1 + the right-spine length; the invariant keeps it O(log n). */
function rankOf(node: HeapNode | null): number {
  return node ? 1 + rankOf(node.kids[1] ?? null) : 0;
}

/** UBC's mergeable-heap merge: the smaller root wins, recurse into its right spine, then reorder. */
function mergeWith(a: HeapNode | null, b: HeapNode | null, reorder: Reorder): HeapNode | null {
  if (!a) return b;
  if (!b) return a;
  if (b.key < a.key) [a, b] = [b, a];
  const right = mergeWith(a.kids[1] ?? null, b, reorder);
  a.kids = reorder(a.kids[0] ?? null, right);
  return a;
}

const leftistOrder: Reorder = (left, right) =>
  rankOf(left) >= rankOf(right) ? kidsOf(left, right) : kidsOf(right, left);
const skewOrder: Reorder = (left, right) => kidsOf(right, left);

const mergeLeftist: Merger = (a, b) => mergeWith(a, b, leftistOrder);
const mergeSkew: Merger = (a, b) => mergeWith(a, b, skewOrder);

/** In-order layout of a forest: one column per node, tree depth drives the row. */
function forestScene(roots: HeapNode[], tinted: ReadonlyMap<HeapNode, DsaHighlight> = new Map()): DsaObject[] {
  const placed: Array<{ node: HeapNode; x: number; y: number }> = [];
  let column = 0;
  const visit = (node: HeapNode, depth: number) => {
    const [first, ...rest] = node.kids;
    if (first) visit(first, depth + 1);
    const { x, y } = treeXY(depth, column, { y0: 56, hGap: 56, vGap: 66 });
    placed.push({ node, x, y });
    column += 1;
    rest.forEach((kid) => visit(kid, depth + 1));
  };
  roots.forEach((root) => visit(root, 0));
  const at = new Map(placed.map((entry) => [entry.node, entry]));
  const edges: DsaObject[] = [];
  let edgeId = 0;
  placed.forEach(({ node, x, y }) => {
    node.kids.forEach((kid) => {
      const pos = at.get(kid);
      if (pos) edges.push(line(`e${edgeId++}`, x, y, pos.x, pos.y));
    });
  });
  const circles = placed.map(({ node, x, y }, index) =>
    circle(`m${index}`, x, y, R, { label: String(node.key), highlight: tinted.get(node) ?? null }),
  );
  return [...edges, ...circles];
}

const MERGE_DEMO = [5, 2];
const smallestRootNote = (min: HeapNode) =>
  `Remove smallest: ${min.key} is the smallest — min-heaps keep it at the root.`;

/** Build one heap by merging each key as a singleton tree. */
function buildMerged(keys: number[], merge: Merger): HeapNode | null {
  let root: HeapNode | null = null;
  for (const key of keys) root = merge(root, { key, kids: [] });
  return root;
}

/** Merge two heaps built from the halves of `values`, falling back to `defaults`. */
function twoHeapMergeDemo(
  values: number[],
  defaults: [number[], number[]],
  merge: Merger,
  kind: string,
): DsaStep[] {
  const split = Math.ceil(values.length / 2);
  const [firstKeys, secondKeys] = values.length >= 2
    ? [values.slice(0, split), values.slice(split)]
    : defaults;
  const a = buildMerged(firstKeys, merge);
  const b = buildMerged(secondKeys, merge);
  const t = track(forestScene(kidsOf(a, b)));
  t.say(`Two ${kind} heaps: [${firstKeys.join(', ')}] and [${secondKeys.join(', ')}].`);
  const merged = merge(a, b);
  if (merged) {
    t.replaceAll(forestScene([merged], new Map<HeapNode, DsaHighlight>([[merged, 'green']])));
    t.say(`Merge: ${merged.key} wins the root; the merge walks the right spine and restores the ${kind} rule.`);
  }
  return t.steps;
}

/** Insert: rebuild the live scene's keys as one heap, then merge each new singleton in. */
function mergeInsertDemo(
  values: number[],
  base: DsaObject[],
  merge: Merger,
  rebuildNote: string,
  insertNote: (value: number) => string,
): DsaStep[] {
  const current = valuesFrom(base);
  let root: HeapNode | null = null;
  for (const key of current) root = merge(root, { key, kids: [] });
  const t = track(base);
  if (root) {
    t.replaceAll(forestScene([root]));
    t.say(rebuildNote);
  } else {
    t.say('The heap is empty — a singleton becomes the whole heap.');
  }
  for (const value of valuesOr(values, MERGE_DEMO)) {
    const fresh = { key: value, kids: [] };
    root = merge(root, fresh);
    if (root) t.replaceAll(forestScene([root], new Map<HeapNode, DsaHighlight>([[fresh, 'green']])));
    t.say(insertNote(value));
  }
  return t.steps;
}

/** Remove smallest: pop the root and merge its subtrees back, UBC's removeSmallest. */
function mergeRemoveDemo(
  base: DsaObject[],
  merge: Merger,
  removeNote: (min: HeapNode) => string,
  restoreNote: string,
): DsaStep[] {
  let root: HeapNode | null = null;
  for (const key of valuesFrom(base)) root = merge(root, { key, kids: [] });
  const t = track(base);
  if (!root) {
    t.say('The heap is empty — nothing to remove.');
    return t.steps;
  }
  const min = root;
  t.replaceAll(forestScene([min], new Map<HeapNode, DsaHighlight>([[min, 'gold']])));
  t.say(removeNote(min));
  if (min.kids.length === 0) {
    t.replaceAll(forestScene([]));
    t.say('It was the only key — the heap is empty.');
    return t.steps;
  }
  t.replaceAll(forestScene(min.kids));
  t.say(`Remove ${min.key}: the root leaves; its ${min.kids.length === 2 ? 'subtrees' : 'subtree'} will be merged back.`);
  const next = merge(min.kids[0] ?? null, min.kids[1] ?? null);
  t.replaceAll(forestScene(next ? [next] : []));
  t.say(next ? restoreNote : `Removing ${min.key} leaves nothing — the heap is empty.`);
  return t.steps;
}

/** The UBC Clear: drop every node; the empty scene differs per structure. */
function clearDemo(empty: DsaObject[], base: DsaObject[], unit: string): DsaStep[] {
  const count = valuesFrom(base).length;
  const t = track(base);
  if (count === 0) {
    t.say('The heap is empty — nothing to clear.');
    return t.steps;
  }
  t.replaceAll(empty);
  t.say(`Clear drops every ${unit} — ${count} gone.`);
  return t.steps;
}

const dropAllNodes = (_values: number[], base: DsaObject[]): DsaStep[] => clearDemo([], base, 'node');
const fibClear = (_values: number[], base: DsaObject[]): DsaStep[] => clearDemo(fibScene([]), base, 'tree or subtree');

/** The Is empty / Size queries over the live heap keys. */
function heapCountDemo(base: DsaObject[], report: (count: number) => string): DsaStep[] {
  const t = track(base);
  t.say(report(valuesFrom(base).length));
  return t.steps;
}

const heapIsEmpty = (_values: number[], base: DsaObject[]): DsaStep[] =>
  heapCountDemo(
    base,
    (count) =>
      count === 0
        ? 'The heap is empty — isEmpty returns true.'
        : `The heap holds ${count} key${count === 1 ? '' : 's'} — isEmpty returns false.`,
  );

const heapSize = (_values: number[], base: DsaObject[]): DsaStep[] =>
  heapCountDemo(base, (count) => `size returns ${count} — the heap holds ${count} key${count === 1 ? '' : 's'}.`);

/* ------------------------------ binary heap ------------------------------ */

function siftUp(arr: number[], start: number, tinted: number[] = []) {
  let i = start;
  while (i > 0 && arr[i] < arr[(i - 1) >> 1]) {
    [arr[i], arr[(i - 1) >> 1]] = [arr[(i - 1) >> 1], arr[i]];
    i = (i - 1) >> 1;
    tinted.push(i);
  }
}

/** Min-heap sift: the shared walker with `a < b` as the heap order. */
function siftDown(arr: number[], i: number, tinted: number[] = []) {
  siftDownHeap(arr, i, (a, b) => a < b, tinted);
}

function heapInsert(values: number[], base: DsaObject[]): DsaStep[] {
  const current = valuesFrom(base);
  const t = track(heapScene(current));
  t.say(current.length > 0 ? `The heap holds ${current.join(', ')}.` : 'The heap is empty.');
  const input = valuesOr(values, [2, 9, 7, 5]);
  for (const value of input) {
    const next = [...current, value];
    siftUp(next, next.length - 1);
    current.length = 0;
    current.push(...next);
    t.replaceAll(heapScene(current));
    t.say(`Insert ${value}: sift up restores heap order — root is now ${current[0]}.`);
  }
  return t.steps;
}

/** The empty-heap guard: one caption on an empty scene. */
function emptyHeapSteps(action: string): DsaStep[] {
  const t = track(heapScene([]));
  t.say(`The heap is empty — nothing to ${action}.`);
  return t.steps;
}

function heapExtract(_values: number[], base: DsaObject[]): DsaStep[] {
  const arr = composeOrder([], base, []);
  if (arr.length === 0) return emptyHeapSteps('extract');
  const t = track(heapScene(arr));
  t.say(`Extract min: the root ${arr[0]} is the minimum.`);
  const next = [...arr];
  next[0] = next.pop() as number;
  t.replaceAll(heapScene(next));
  t.say(`The last element ${next[0]} moves to the root and the heap shrinks by one.`);
  siftDown(next, 0);
  t.replaceAll(heapScene(next));
  t.say('Sift down restores the heap order.');
  return t.steps;
}

function heapPeek(_values: number[], base: DsaObject[]): DsaStep[] {
  const arr = composeOrder([], base, []);
  if (arr.length === 0) return emptyHeapSteps('peek');
  const t = track(heapScene(arr));
  t.say('Peek reads the root without removing it.');
  t.mark('n0', { highlight: 'green' });
  t.say(`Heap order puts the minimum at the root: peek returns ${arr[0]} in O(1).`);
  return t.steps;
}

const BUILD_DEMO = [1, 2, 3, 4, 5, 6];

/** UBC BuildHeap: fill the array, then sift every internal node down, bottom-up. */
function heapBuild(values: number[], _base: DsaObject[]): DsaStep[] {
  const arr = [...valuesOr(values, BUILD_DEMO)];
  const t = track(heapScene(arr));
  t.say(`Fill the array with ${arr.join(', ')} — a complete tree, not yet a heap.`);
  let moved = false;
  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i -= 1) {
    const value = arr[i];
    const tinted: number[] = [];
    siftDown(arr, i, tinted);
    if (tinted.length === 0) continue;
    moved = true;
    t.replaceAll(heapScene(arr, tinted));
    t.say(`Sift down index ${i}: ${value} sinks and ${arr[i]} takes its place.`);
  }
  if (moved) t.say('Heap built in O(n) — every parent is no larger than its children.');
  return t.steps;
}

export const binaryHeap: DsaSpec = {
  ...requireDsaSpecMeta('binary-heap'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n)'],
    ['extract-min', 'O(log n)'],
    ['peek', 'O(1)'],
    ['is-empty', 'O(1)'],
    ['size', 'O(1)'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'heap[size++] = v; siftUp(v);', demo: heapInsert },
    { id: 'extract', label: 'Extract min', code: 'swap(root, last); size--; siftDown(0);', demo: heapExtract },
    { id: 'peek', label: 'Peek min', code: 'return heap[0];', demo: heapPeek },
    { id: 'empty', label: 'Is empty', code: 'return size === 0;', demo: heapIsEmpty },
    { id: 'size', label: 'Size', code: 'return size;', demo: heapSize },
    { id: 'clear', label: 'Clear heap', code: 'heap.length = 0; size = 0;', demo: dropAllNodes },
    { id: 'build', label: 'Build heap from values', code: 'for (let i = size / 2 - 1; i >= 0; i--) siftDown(i);', demo: heapBuild },
  ],
  quiz: [
    {
      question: 'Where does a newly inserted element start in a binary heap?',
      options: ['At the root', 'At the next free leaf slot', 'At the deepest rightmost node'],
      answer: 1,
      explanation: 'Insertion appends at the next array slot — the next leaf position — then sifts up.',
    },
    {
      question: 'Why does sift-up cost O(log n)?',
      options: ['It scans the whole array', 'The tree height is log n', 'It rebuilds the heap'],
      answer: 1,
      explanation: 'A complete tree of n nodes has height floor(log2 n), so a swap chain is at most that long.',
    },
    {
      question: 'What order does a min-heap enforce?',
      options: ['Every parent ≤ its children', 'Siblings are sorted left to right', 'The tree is a binary search tree'],
      answer: 0,
      explanation: 'Heap order only relates parents to children; siblings and cousins need no order.',
    },
    {
      question: 'What does extract-min do first?',
      options: ['Move the last element to the root, then sift down', 'Sift the root down in place', 'Rebuild the whole heap'],
      answer: 0,
      explanation: 'The last leaf takes the root slot to keep the tree complete; one sift-down restores heap order.',
    },
    {
      question: 'Why is build-heap O(n) rather than O(n log n)?',
      options: ['Most nodes sit near the leaves and sift only short distances', 'It skips sorting entirely', 'It rebuilds the array repeatedly'],
      answer: 0,
      explanation: 'Sifting bottom-up costs proportional to depth, and half the nodes are at the bottom — the sum is linear.',
    },
    {
      question: 'What does peek() return, and at what cost?',
      options: ['The root — the minimum — in O(1)', 'The last element in O(1)', 'The minimum after a sift in O(log n)'],
      answer: 0,
      explanation: 'Heap order puts the minimum at the root, so reading it needs no work.',
    },
    {
      question: 'What structure backs the binary heap in this visualiser?',
      options: ['An array laid out as a complete tree', 'A linked list of nodes', 'A balanced BST'],
      answer: 0,
      explanation: 'Index arithmetic finds parents and children, so no pointers are stored.',
    },
  ],
  initial: { objects: heapScene([]), caption: 'Empty min-heap.', opId: 0 },
};

/* ----------------------------- leftist heap ------------------------------ */

const LEFTIST_NODES: Array<[string, number, number, number]> = [
  ['a0', 9, 220, 110],
  ['a1', 4, 140, 230],
  ['a2', 6, 300, 230],
  ['b0', 7, 740, 110],
  ['b1', 3, 660, 230],
  ['b2', 8, 820, 230],
];
const LEFTIST_EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [3, 4],
  [3, 5],
];

const leftistMerge = (values: number[]): DsaStep[] =>
  twoHeapMergeDemo(values, [[9, 4, 6], [7, 3, 8]], mergeLeftist, 'leftist');

function leftistInsert(values: number[], base: DsaObject[]): DsaStep[] {
  return mergeInsertDemo(
    values,
    base,
    mergeLeftist,
    'Rebuild as one leftist tree: every merge walks only right spines.',
    (value) => `Insert ${value}: the singleton merges; the rank swap keeps the right spine short.`,
  );
}

function leftistRemove(_values: number[], base: DsaObject[]): DsaStep[] {
  return mergeRemoveDemo(base, mergeLeftist, smallestRootNote, 'Merging the subtrees walks only right spines — O(log n).');
}

export const leftistHeap: DsaSpec = {
  ...requireDsaSpecMeta('leftist-heap'),
  acceptsValues: true,
  complexity: [
    ['merge', 'O(log n)'],
    ['insert', 'O(log n)'],
    ['delete-min', 'O(log n)'],
  ],
  operations: [
    { id: 'merge', label: 'Merge two heaps', code: 'merge(a, b): smaller root wins; swap if rank(left) < rank(right);', demo: (values) => leftistMerge(values) },
    { id: 'insert', label: 'Insert values', code: 'insert(v): root = merge(root, singleton(v));', demo: leftistInsert },
    { id: 'remove', label: 'Remove smallest', code: 'removeMin(): merge(root.left, root.right);', demo: leftistRemove },
    { id: 'clear', label: 'Clear heap', code: 'root = null;', demo: dropAllNodes },
  ],
  quiz: [
    {
      question: 'What does the leftist rank of a node measure?',
      options: ['Subtree size', 'Length of the right spine', 'Depth in the heap'],
      answer: 1,
      explanation: 'rank = 1 + rank(right child); keeping rank(left) ≥ rank(right) bounds the right spine to O(log n).',
    },
    {
      question: 'What invariant does a leftist heap maintain at every node?',
      options: ['rank(left) ≥ rank(right)', 'rank(right) ≥ rank(left)', 'Both children have equal rank'],
      answer: 0,
      explanation: 'The leftist property keeps the heavy side on the left, so right spines stay short.',
    },
    {
      question: 'How long is the right spine of a leftist heap with n nodes?',
      options: ['O(log n)', 'O(n)', 'O(1)'],
      answer: 0,
      explanation: 'Merging walks right spines only; the rank invariant caps their length at log n.',
    },
    {
      question: 'What happens during a leftist merge?',
      options: ['The smaller root wins, the merge recurses down its right spine, then children are reordered by rank', 'Both trees are concatenated and re-sorted', 'The larger root wins'],
      answer: 0,
      explanation: 'After the recursive merge, a rank swap restores rank(left) ≥ rank(right).',
    },
    {
      question: 'How is insert implemented on a leftist heap?',
      options: ['Merge the heap with a singleton tree', 'Append to an array and sift', 'Rotate the new node to the root'],
      answer: 0,
      explanation: 'Insert is just a merge against a one-node heap: O(log n).',
    },
    {
      question: 'How does delete-min work?',
      options: ['Remove the root and merge its two subtrees back together', 'Sift the root down', 'Detach the deepest node'],
      answer: 0,
      explanation: 'The minimum is the root; merging its subtrees restores a single heap in O(log n).',
    },
    {
      question: 'Why keep rank(left) ≥ rank(right)?',
      options: ['It bounds the right spine, which is the only path merges walk', 'It makes the tree a BST', 'It saves memory'],
      answer: 0,
      explanation: 'Short right spines are what make leftist merges O(log n).',
    },
  ],
  initial: { objects: treeScene(LEFTIST_NODES, LEFTIST_EDGES), caption: 'Two leftist heaps of three keys each.', opId: 0 },
};

/* ------------------------------ skew heap -------------------------------- */

const SKEW_SINGLE: Array<[string, number, number, number]> = [
  ['s0', 9, 380, 150],
  ['s1', 7, 580, 150],
];

const skewMerge = (values: number[]): DsaStep[] =>
  twoHeapMergeDemo(values, [[9], [7, 5]], mergeSkew, 'skew');

function skewInsert(values: number[], base: DsaObject[]): DsaStep[] {
  return mergeInsertDemo(
    values,
    base,
    mergeSkew,
    'Rebuild as one skew tree: every merge swaps both children.',
    (value) => `Insert ${value}: the singleton merges; both children swap unconditionally.`,
  );
}

function skewRemove(_values: number[], base: DsaObject[]): DsaStep[] {
  return mergeRemoveDemo(base, mergeSkew, smallestRootNote, 'Merging swaps both children — no ranks, amortised O(log n).');
}

export const skewHeap: DsaSpec = {
  ...requireDsaSpecMeta('skew-heap'),
  acceptsValues: true,
  complexity: [
    ['merge', 'O(log n) amortised'],
    ['insert', 'O(log n) amortised'],
    ['delete-min', 'O(log n) amortised'],
  ],
  operations: [
    { id: 'merge', label: 'Merge two heaps', code: 'merge: smaller root wins; then swap(left, right) unconditionally.', demo: (values) => skewMerge(values) },
    { id: 'insert', label: 'Insert values', code: 'insert(v): root = merge(root, singleton(v));', demo: skewInsert },
    { id: 'remove', label: 'Remove smallest', code: 'removeMin(): merge(root.left, root.right);', demo: skewRemove },
    { id: 'clear', label: 'Clear heap', code: 'root = null;', demo: dropAllNodes },
  ],
  quiz: [
    {
      question: 'Why does a skew heap carry no node metadata?',
      options: ['Ranks are computed on demand', 'The unconditional child swap bounds the amortised cost', 'It stores trees in an array'],
      answer: 1,
      explanation: 'Unlike leftist heaps, skew heaps swap children on every merge; that self-adjustment keeps amortised merges at O(log n) without ranks.',
    },
    {
      question: 'What does a skew merge do at each node it visits?',
      options: ['The smaller root wins, then the two children are swapped unconditionally', 'It compares ranks before swapping', 'It does nothing but link roots'],
      answer: 0,
      explanation: 'The unconditional swap is the self-adjustment that replaces rank bookkeeping.',
    },
    {
      question: 'What is the cost of a single skew merge?',
      options: ['O(n) worst case; O(log n) amortised', 'O(log n) worst case', 'O(1) always'],
      answer: 0,
      explanation: 'One merge can walk a long spine; the amortised bound spreads that cost over a sequence.',
    },
    {
      question: 'How is insert performed on a skew heap?',
      options: ['Merge the heap with a singleton tree', 'Push onto a stack', 'Sift up from a leaf slot'],
      answer: 0,
      explanation: 'Insert is a merge against a one-node heap, same as leftist heaps.',
    },
    {
      question: 'What does remove-min do on a skew heap?',
      options: ['Merge the root left and right subtrees', 'Sift the root down', 'Delete the deepest node'],
      answer: 0,
      explanation: 'The root leaves; merging its two subtrees restores the heap with swaps along the way.',
    },
    {
      question: 'What is the key difference between skew and leftist heaps?',
      options: ['Skew stores no ranks and swaps children always; leftist stores ranks and swaps conditionally', 'They are identical', 'Leftist swaps unconditionally'],
      answer: 0,
      explanation: 'Both merge in amortised O(log n); they just pay for it differently — per-node ranks vs per-merge swaps.',
    },
    {
      question: 'Worst-case guarantee of a single skew merge versus a leftist merge?',
      options: ['Leftist is O(log n) worst case; skew is only amortised O(log n)', 'Both are O(log n) worst case', 'Skew is O(log n) worst case; leftist is amortised only'],
      answer: 0,
      explanation: 'Ranks bound every right spine, so leftist merges are worst-case logarithmic; skew relies on the amortised argument.',
    },
  ],
  initial: { objects: treeScene(SKEW_SINGLE, []), caption: 'Two singleton skew heaps.', opId: 0 },
};

/* ---------------------------- fibonacci heap ----------------------------- */

const FIB_INSERT_DEMO = [42, 7, 19];

function fibInsert(values: number[], base: DsaObject[]): DsaStep[] {
  const existing = binomForestFromScene(base).map((root) => ({ key: root.key, kids: root.kids.map((kid) => kid.key) }));
  const t = track(fibScene(existing));
  t.say(existing.length > 0 ? `The forest holds ${existing.length} root${existing.length > 1 ? 's' : ''}.` : 'Empty forest.');
  t.say('Insert is O(1): make a singleton tree and link it to the root list.');
  let forest = [...existing];
  valuesOr(values, FIB_INSERT_DEMO).forEach((key) => {
    if (forest.some((root) => root.key === key)) return;
    forest = [...forest, { key, kids: [] }];
    t.replaceAll(fibScene(forest, [forest.length - 1]));
    t.say(`Insert ${key}: a new root — nothing percolates, unlike a binary heap.`);
  });
  return t.steps;
}

const fibDefaultA = [
  { key: 42, kids: [] },
  { key: 7, kids: [3, 9] },
];
const fibDefaultB = [
  { key: 19, kids: [] },
  { key: 5, kids: [] },
];

/** Extract-min from the forest supplied by `values` or the live scene, then consolidate. */
function fibExtractDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const fromScene = binomForestFromScene(base);
  const before: Array<{ key: number; kids: number[] }> = values.length > 0
    ? values.map((key) => ({ key, kids: [] }))
    : fromScene.length > 0
      ? fromScene.map((root) => ({ key: root.key, kids: root.kids.map((kid) => kid.key) }))
      : fibDefaultA.concat(fibDefaultB);
  const min = before.reduce((best, root) => (root.key < best.key ? root : best), before[0]);
  const t = track(fibScene(before));
  t.say(`Extract-min: the minimum must sit on the root list; here it is ${min.key}.`);
  const promoted: HeapNode[] = [
    ...before.filter((root) => root !== min).map((root) => ({ key: root.key, kids: root.kids.map((key) => ({ key, kids: [] })) })),
    ...min.kids.map((key) => ({ key, kids: [] })),
  ];
  t.say(
    `Remove ${min.key}${min.kids.length > 0 ? ` and promote its child${min.kids.length > 1 ? 'ren' : ''} ${min.kids.join(', ')}` : ''} — the root list holds ${promoted.length} tree${promoted.length === 1 ? '' : 's'}.`,
  );
  if (promoted.length === 0) {
    t.replaceAll(forestScene([]));
    t.say('It was the only key — the forest is empty.');
    return t.steps;
  }
  const first = promoted.reduce((best, root) => (root.key < best.key ? root : best), promoted[0]);
  t.replaceAll(forestScene(promoted, new Map<HeapNode, DsaHighlight>([[first, 'gold']])));
  const consolidated = binomCascade(promoted);
  const newMin = consolidated.reduce((best, root) => (root.key < best.key ? root : best), consolidated[0]);
  t.replaceAll(forestScene(consolidated, new Map<HeapNode, DsaHighlight>([[newMin, 'gold']])));
  t.say(`Consolidate: equal-order roots link until ${consolidated.length} tree${consolidated.length === 1 ? '' : 's'} remain — the new minimum is ${newMin.key}.`);
  return t.steps;
}

/** Splice two root lists in O(1): either the typed values or the two default forests. */
function fibMergeDemo(values: number[]): DsaStep[] {
  const split = Math.ceil(values.length / 2);
  const [a, b] = values.length >= 2
    ? [values.slice(0, split).map((key) => ({ key, kids: [] })), values.slice(split).map((key) => ({ key, kids: [] }))]
    : [fibDefaultA, fibDefaultB];
  const describe = (roots: Array<{ key: number; kids: number[] }>) =>
    roots.map((root) => (root.kids.length > 0 ? `${root.key}(${root.kids.join(', ')})` : String(root.key))).join(', ');
  const t = track(fibScene(a));
  t.say(`Forest A: roots ${describe(a)}.`);
  t.replaceAll(fibScene(b));
  t.say(`Forest B: roots ${describe(b)} — merging only touches the list headers.`);
  t.replaceAll(fibScene([...a, ...b], [...a, ...b].map((_root, index) => index)));
  t.say('Merged in O(1): the two root lists are spliced together. Roots stay unordered.');
  return t.steps;
}

export const fibHeap: DsaSpec = {
  ...requireDsaSpecMeta('fibonacci-heap'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(1)'],
    ['extract-min', 'O(log n) amortised'],
    ['merge', 'O(1)'],
  ],
  operations: [
    { id: 'insert', label: 'Insert', code: 'forest.rootList.push(newTree(v));', demo: fibInsert },
    { id: 'extract', label: 'Extract min', code: 'min = rootList.min; remove(min); promote(min.children); consolidate();', demo: (values, base) => fibExtractDemo(values, base) },
    { id: 'merge', label: 'Merge forests', code: 'splice(rootListA, rootListB);', demo: (values) => fibMergeDemo(values) },
    { id: 'clear', label: 'Clear heap', code: 'rootList = null;', demo: fibClear },
  ],
  quiz: [
    {
      question: 'Where does insert attach a new key in a Fibonacci heap?',
      options: ['At the root of the smallest tree', 'To the root list, as a singleton tree', 'It sifts down from the root'],
      answer: 1,
      explanation: 'Insert links a new singleton onto the root list in O(1); all restructuring is deferred.',
    },
    {
      question: 'When does consolidation happen?',
      options: ['On every insert', 'At extract-min, and it is deferred for the amortised bound', 'Never'],
      answer: 1,
      explanation: 'Extract-min cuts children loose and merges equal-degree roots; spreading that work over extracts keeps amortised costs low.',
    },
    {
      question: 'What does merging two Fibonacci heaps cost?',
      options: ['O(1) — the two root lists are spliced together', 'O(log n)', 'O(n)'],
      answer: 0,
      explanation: 'Merge only touches the list headers; roots stay unordered and trees untouched.',
    },
    {
      question: 'What happens on extract-min?',
      options: ['Remove the minimum root, promote its children to the root list, then consolidate', 'Sift the root down', 'Delete the whole forest'],
      answer: 0,
      explanation: 'Promoting children keeps every tree a min-heap; consolidation then merges equal-degree roots.',
    },
    {
      question: 'What does consolidation do?',
      options: ['Merges roots of equal degree until no two share a degree', 'Sorts the root list by key', 'Deletes empty trees'],
      answer: 0,
      explanation: 'The cascade bounds the root list to O(log n) trees, which is what makes extract amortised logarithmic.',
    },
    {
      question: 'Why is Fibonacci insert O(1)?',
      options: ['It just links a singleton onto the root list; restructuring is deferred', 'It sifts up like a binary heap', 'It rebuilds the forest'],
      answer: 0,
      explanation: 'All the work is pushed to extract-min, where the amortised accounting pays for it.',
    },
    {
      question: 'Where must the minimum live in a Fibonacci heap?',
      options: ['On the root list', 'At the deepest leaf', 'Inside the largest tree'],
      answer: 0,
      explanation: 'Each tree is a min-heap but roots are unordered, so the global minimum is always one of the roots.',
    },
  ],
  initial: { objects: fibScene([]), caption: 'Empty forest.', opId: 0 },
};

/* ---------------------------- binomial queue ----------------------------- */

const BINOM_PAIR: Array<[string, number, number, number]> = [
  ['a0', 6, 300, 120],
  ['a1', 9, 300, 250],
  ['b0', 3, 660, 120],
  ['b1', 8, 660, 250],
];
const binomMerge = (values: number[]): DsaStep[] => {
  const split = Math.ceil(values.length / 2);
  const [aKeys, bKeys] = values.length >= 2 ? [values.slice(0, split), values.slice(split)] : [[6, 9], [3, 8]];
  const singletons = (keys: number[]) => keys.map((key) => ({ key, kids: [] as HeapNode[] }));
  const a = binomCascade(singletons(aKeys));
  const b = binomCascade(singletons(bKeys));
  const before = [...a, ...b];
  const t = track(forestScene(before));
  t.say(`Two binomial forests: [${aKeys.join(', ')}] and [${bKeys.join(', ')}]. Equal orders link like carries in binary addition.`);
  const merged = binomCascade(before);
  const roots = merged.reduce((best, root) => (root.key < best.key ? root : best), merged[0]);
  t.replaceAll(forestScene(merged, new Map<HeapNode, DsaHighlight>([[roots, 'gold']])));
  t.say(`Link and cascade: ${merged.length} tree${merged.length === 1 ? '' : 's'} remain, rooted at orders ${merged.map(orderOf).join(', ')} — smallest root is ${roots.key}.`);
  return t.steps;
};

/** Insert values one at a time: a B0 singleton, then the carry cascade. */
function binomInsert(values: number[], base: DsaObject[]): DsaStep[] {
  let forest = binomForestFromScene(base);
  const t = track(base);
  valuesOr(values, [2]).forEach((key) => {
    forest = [...forest, { key, kids: [] }];
    t.replaceAll(forestScene(forest));
    t.say(`Insert ${key}: a new order-0 tree joins the roots.`);
    const before = forest.length;
    forest = binomCascade(forest);
    if (forest.length !== before) {
      t.replaceAll(forestScene(forest));
      t.say(
        `Carry: ${before} trees merged into ${forest.length} — equal orders combine like carries in binary addition.`,
      );
    }
  });
  return t.steps;
}

/** A binomial tree's order: 1 + the largest child order; leaves are order 0. */
function orderOf(node: HeapNode): number {
  return node.kids.length === 0 ? 0 : 1 + Math.max(...node.kids.map(orderOf));
}

/** Link two equal-order trees: the larger root hangs under the smaller. */
function binomLink(a: HeapNode, b: HeapNode): HeapNode {
  const [top, bottom] = a.key < b.key ? [a, b] : [b, a];
  top.kids = [bottom, ...top.kids];
  return top;
}

/** Merge equal orders until none remain — the carry cascade of binary addition. */
function binomCascade(forest: HeapNode[]): HeapNode[] {
  const trees = [...forest].sort((a, b) => orderOf(a) - orderOf(b));
  let merged = true;
  while (merged) {
    merged = false;
    for (let index = 0; index + 1 < trees.length; index += 1) {
      if (orderOf(trees[index]) === orderOf(trees[index + 1])) {
        trees[index] = binomLink(trees[index], trees[index + 1]);
        trees.splice(index + 1, 1);
        merged = true;
        break;
      }
    }
  }
  return trees;
}

/** Read a tree forest back from a scene: lines join circle centres, so edges give the structure. */
function binomForestFromScene(objects: DsaObject[]): HeapNode[] {
  const nodes = objects
    .filter((object) => object.kind === 'circle')
    .map((object) => ({ key: Number(object.label), x: object.x, y: object.y, kids: [] as HeapNode[] }));
  const byPos = new Map(nodes.map((node) => [`${node.x},${node.y}`, node]));
  const roots = new Set<HeapNode>(nodes);
  for (const edge of objects) {
    if (edge.kind !== 'line') continue;
    const parent = byPos.get(`${edge.x},${edge.y}`);
    const child = byPos.get(`${edge.x2},${edge.y2}`);
    if (parent && child) {
      parent.kids.push(child);
      roots.delete(child);
    }
  }
  return nodes.filter((node) => roots.has(node));
}

/** UBC removeSmallest: the minimum is a root; its child subtrees rejoin the forest and cascade. */
function binomRemove(_values: number[], base: DsaObject[]): DsaStep[] {
  const forest = binomForestFromScene(base);
  const t = track(base);
  if (forest.length === 0) {
    t.say('The queue is empty — nothing to remove.');
    return t.steps;
  }
  let min = forest[0];
  for (const root of forest) if (root.key < min.key) min = root;
  t.replaceAll(forestScene(forest, new Map<HeapNode, DsaHighlight>([[min, 'gold']])));
  t.say(`The smallest root is ${min.key} — the minimum never hides inside a tree.`);
  const leftover = [...forest.filter((root) => root !== min), ...min.kids];
  t.replaceAll(forestScene(leftover));
  t.say(
    min.kids.length === 0
      ? `Remove ${min.key}: a lone tree — the forest just loses it.`
      : `Remove ${min.key}: its ${min.kids.length} child subtree${min.kids.length === 1 ? '' : 's'} rejoin${min.kids.length === 1 ? 's' : ''} the forest.`,
  );
  const cascaded = binomCascade(leftover);
  if (cascaded.length !== leftover.length) {
    t.replaceAll(forestScene(cascaded));
    t.say('Equal orders cascade — like carries in binary addition.');
  }
  return t.steps;
}

export const binomialQueue: DsaSpec = {
  ...requireDsaSpecMeta('binomial-queue'),
  complexity: [
    ['insert', 'O(log n) amortised'],
    ['merge', 'O(log n)'],
    ['find-min', 'O(log n)'],
  ],
  acceptsValues: true,
  operations: [
    { id: 'merge', label: 'Merge two forests', code: 'link(a, b): larger root becomes a child of the smaller; cascade equal orders.', demo: (values) => binomMerge(values) },
    { id: 'insert', label: 'Insert values', code: 'queue = merge(queue, singleton); while (two of same order) merge;', demo: binomInsert },
    { id: 'remove', label: 'Remove smallest', code: 'min = smallest root; remove(min); cascade(min.children);', demo: binomRemove },
    { id: 'clear', label: 'Clear heap', code: 'forest = [];', demo: dropAllNodes },
  ],
  quiz: [
    {
      question: 'Merging two order-k binomial trees yields?',
      options: ['Two order-k trees', 'One order-(k+1) tree', 'One order-k tree'],
      answer: 1,
      explanation: 'The larger root becomes a child of the smaller, producing a single B(k+1) with 2^(k+1) keys.',
    },
    {
      question: 'Why is insert amortised O(log n) despite the cascade?',
      options: ['Cascades never happen', 'Each carry doubles an order, and orders are bounded by log n', 'Insert rebuilds the whole queue'],
      answer: 1,
      explanation: 'A carry chain visits each order at most once per insert, and there are only log n orders — the same accounting as binary increment.',
    },
    {
      question: 'How many keys does a binomial tree Bk hold?',
      options: ['2^k', 'k + 1', 'k²'],
      answer: 0,
      explanation: 'Each order doubles the key count: B0 has 1, B1 has 2, B2 has 4.',
    },
    {
      question: 'What does a binomial forest look like?',
      options: ['At most one tree per order, mirroring the binary representation of n', 'Many trees of the same order', 'A single complete tree'],
      answer: 0,
      explanation: 'Orders present are exactly the 1-bits of n — that is why merging behaves like binary addition.',
    },
    {
      question: 'How does find-min work on a binomial queue?',
      options: ['Scan the roots — there are at most log n of them', 'Descend the tallest tree', 'Walk every node'],
      answer: 0,
      explanation: 'The minimum is always a root, and the forest holds at most log n roots.',
    },
    {
      question: 'What happens on remove-smallest?',
      options: ['The minimum root leaves; its child subtrees rejoin the forest and cascade', 'The whole queue is rebuilt', 'The deepest node is removed'],
      answer: 0,
      explanation: 'Removing a Bk root exposes B(k−1)…B0 subtrees; equal orders then link like carries.',
    },
    {
      question: 'What is the link rule when two equal-order trees merge?',
      options: ['The larger root becomes a child of the smaller root', 'The smaller root becomes a child of the larger', 'They are concatenated'],
      answer: 0,
      explanation: 'Min-heap order keeps the smaller key on top, producing one B(k+1) with 2^(k+1) keys.',
    },
  ],
  initial: { objects: treeScene(BINOM_PAIR, [[0, 1], [2, 3]]), caption: 'Two order-1 binomial trees.', opId: 0 },
};

export const HEAP_SPECS: DsaSpec[] = [binaryHeap, leftistHeap, skewHeap, fibHeap, binomialQueue];