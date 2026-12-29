/** Tree structures: binary search trees, self-balancing variants, B-trees and tries. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaField, DsaFieldValues, DsaHighlight, DsaObject, DsaOptionGroup, DsaOptions, DsaSpec, DsaStep } from '../types';
import { fieldText, optionChoice } from '../types';
import { circle, line, rect, textObj, track, treeXY, valuesOr, STAGE_W } from '../steps';

/* ------------------------------ shared helpers ------------------------------ */

const NODE_R = 22;
const RED_FILL = '#c75b52';
const BLACK_FILL = '#5f6f7e';
const SEPARATOR_FILL = '#7a6bb0';

/** A binary-tree node: depth and in-order rank fully determine its position. */
interface BNode {
  key: number;
  depth: number;
  /** In-order index; siblings never overlap at the same rank. */
  rank: number;
  parent?: number;
  color?: 'red' | 'black';
  tint?: DsaHighlight;
}

interface TreeLayout {
  hGap: number;
  vGap: number;
  /** Horizontal offset that centres the node ranks in the stage. */
  shift: number;
  /** Draw the phantom NIL leaves CLRS red-black trees are defined over. */
  nulls?: boolean;
}

/** Centre `nodes`' rank span in the stage so small trees do not hug the left. */
function layoutFor(nodes: BNode[], hGap = 140, vGap = 72, nulls = false): TreeLayout {
  const ranks = nodes.map((node) => node.rank);
  const lo = 40 + Math.min(...ranks) * hGap;
  const hi = 40 + Math.max(...ranks) * hGap;
  return { hGap, vGap, shift: (STAGE_W - (hi - lo)) / 2 - lo, nulls };
}

function nodeXY(node: BNode, layout: TreeLayout) {
  const at = treeXY(node.depth, node.rank, { y0: 60, hGap: layout.hGap, vGap: layout.vGap });
  return { x: at.x + layout.shift, y: at.y };
}

/**
 * A binary tree as circles plus parent→child edges, keyed `n<key>` / `e<key>`
 * so a rotation animates nodes sliding to their new slots.
 */
function btreeScene(nodes: BNode[], layout: TreeLayout): DsaObject[] {
  const out: DsaObject[] = [];
  for (const node of nodes) {
    if (node.parent === undefined) continue;
    const parent = nodes.find((entry) => entry.key === node.parent);
    if (!parent) continue;
    const from = nodeXY(parent, layout);
    const to = nodeXY(node, layout);
    out.push(line(`e${node.key}`, from.x, from.y, to.x, to.y));
  }
  for (const node of nodes) {
    const { x, y } = nodeXY(node, layout);
    out.push(
      circle(`n${node.key}`, x, y, NODE_R, {
        label: String(node.key),
        highlight: node.tint ?? null,
        fill: node.color === 'red' ? RED_FILL : node.color === 'black' ? BLACK_FILL : undefined,
      }),
    );
  }
  if (layout.nulls) out.push(...nullLeafObjects(nodes, layout));
  return out;
}

const NIL_FILL = '#2b3440';
const NIL_R = 9;

/**
 * The phantom leaves: a missing child of every node, drawn halfway between the
 * node and its in-order neighbour on the row below. CLRS defines red-black
 * trees over explicit NIL leaves — the black-height rule counts them — so this
 * is what makes "every path has the same black-height" visible.
 */
function nullLeafObjects(nodes: BNode[], layout: TreeLayout): DsaObject[] {
  const out: DsaObject[] = [];
  for (const node of nodes) {
    const kids = nodes.filter((entry) => entry.parent === node.key);
    for (const side of [-1, 1] as const) {
      const present = kids.some((kid) => (side < 0 ? kid.rank < node.rank : kid.rank > node.rank));
      if (present) continue;
      const at = treeXY(node.depth + 1, node.rank + side * 0.5, { y0: 60, hGap: layout.hGap, vGap: layout.vGap });
      out.push(circle(`nil${node.key}${side < 0 ? 'l' : 'r'}`, at.x + layout.shift, at.y, NIL_R, { label: '∅', fill: NIL_FILL }));
    }
  }
  return out;
}

/* ----------------------------------- BST ----------------------------------- */

/** A mutable BST node for insert composition. */
interface BSTNode {
  key: number;
  left?: BSTNode;
  right?: BSTNode;
}

/** Read a binary-tree scene back into a BSTNode forest by key. */
function nodesFromScene(objects: DsaObject[]): BSTNode | undefined {
  const cells = objects
    .filter((object): object is DsaObject & { kind: 'circle' } => object.kind === 'circle')
    .map((object) => ({ key: Number(object.label), x: object.x, y: object.y }))
    .filter((cell) => Number.isFinite(cell.key));
  if (cells.length === 0) return undefined;
  // The layout places nodes by (depth, in-order rank): sort by y then x.
  const sorted = [...cells].sort((a, b) => a.y - b.y || a.x - b.x);
  const depths = [...new Set(sorted.map((cell) => cell.y))].sort((a, b) => a - b);
  const depthOf = new Map(depths.map((y, index) => [y, index]));
  const ranks = [...new Set(sorted.map((cell) => cell.x))].sort((a, b) => a - b);
  const rankOf = new Map(ranks.map((x, index) => [x, index]));
  // Rebuild the tree: root is the shallowest node; split in-order by root rank.
  const nodes = sorted.map((cell) => ({
    key: cell.key,
    depth: depthOf.get(cell.y) as number,
    rank: rankOf.get(cell.x) as number,
  }));
  return buildTree(nodes);
}

/** Rebuild a BSTNode tree from (depth, rank) pairs: root = min depth, split in-order. */
function buildTree(nodes: Array<{ key: number; depth: number; rank: number }>): BSTNode | undefined {
  if (nodes.length === 0) return undefined;
  const root = nodes.reduce((best, node) => (node.depth < best.depth ? node : best), nodes[0]);
  const left = nodes.filter((node) => node.rank < root.rank && node.depth > root.depth);
  const right = nodes.filter((node) => node.rank > root.rank && node.depth > root.depth);
  const result: BSTNode = { key: root.key };
  if (left.length > 0) result.left = buildTree(left);
  if (right.length > 0) result.right = buildTree(right);
  return result;
}

/**
 * Flatten a BSTNode tree into BNode[] with depth and in-order rank for layout.
 * `parent` rides along because the scene builder needs it twice: to draw the
 * edges, and to tell which children are missing when null leaves are shown.
 */
function flattenTree(node: BSTNode | undefined, depth = 0, parent?: number): BNode[] {
  if (!node) return [];
  const left = flattenTree(node.left, depth + 1, node.key);
  const self: BNode = { key: node.key, depth, rank: left.length, parent };
  const right = flattenTree(node.right, depth + 1, node.key).map((n) => ({ ...n, rank: n.rank + left.length + 1 }));
  return [...left, self, ...right];
}

/**
 * Paint one tinted frame of a binary tree. `colour` (red-black scenes) reads
 * node colours back from the model so the fills survive the re-render.
 */
function treeScenePainter(root: BSTNode, colour?: (key: number) => 'red' | 'black' | undefined, nulls = false) {
  return (key: number | undefined, tint: DsaHighlight): DsaObject[] => {
    let flat = flattenTree(root);
    if (colour) flat = flat.map((node) => ({ ...node, color: colour(node.key) }));
    return btreeScene(
      flat.map((node) => ({ ...node, tint: node.key === key ? tint : undefined })),
      layoutFor(flat, 140, 72, nulls),
    );
  };
}

/** Open a composed binary-tree operation: the live scene when the base holds a tree. */
function treeTrack(base: DsaObject[], layout: TreeLayout): { t: ReturnType<typeof track>; existing: BSTNode | undefined } {
  const existing = nodesFromScene(base);
  return { t: track(existing ? base : btreeScene([], layout)), existing };
}

/**
 * Print: walk the tree in order and dump its contents, the way UBC's Print
 * button lists them. Visited nodes stay gold so the traversal order is legible.
 */
function traversalDemo(base: DsaObject[], layout: TreeLayout, label: string): DsaStep[] {
  const { t, existing } = treeTrack(base, layout);
  if (!existing) {
    t.say(`Print: the ${label} is empty.`);
    return t.steps;
  }
  const nodes = flattenTree(existing);
  // rank is the in-order index, so sorting by it is the in-order sequence.
  const order = [...nodes].sort((a, b) => a.rank - b.rank);
  t.say(`Print ${label}: left subtree, then the node, then the right subtree.`);
  const seen: number[] = [];
  for (const node of order) {
    seen.push(node.key);
    const tinted = nodes.map((entry) => ({
      ...entry,
      tint: entry.key === node.key ? ('green' as DsaHighlight) : seen.includes(entry.key) ? ('gold' as DsaHighlight) : undefined,
    }));
    t.replaceAll(btreeScene(tinted, layoutFor(nodes)));
    t.say(`Visited ${node.key} — so far: ${seen.join(' ')}`);
  }
  t.say(`Printed in order: ${order.map((node) => node.key).join(' ')}`);
  return t.steps;
}

/**
 * Shared BST search walk: tint the visited node, compare, descend. Every
 * binary-tree search narrates the same walk; only the scene and notes differ.
 */
function bstSearchWalk(
  t: ReturnType<typeof track>,
  root: BSTNode,
  target: number,
  scene: (key: number | undefined, tint: DsaHighlight) => DsaObject[],
  notes: { start: string; found: string },
): DsaStep[] {
  t.say(notes.start);
  let current: BSTNode | undefined = root;
  while (current) {
    t.replaceAll(scene(current.key, 'gold'));
    if (target === current.key) {
      t.replaceAll(scene(target, 'green'));
      t.say(notes.found);
      return t.steps;
    }
    t.say(`${target} ${target < current.key ? '<' : '>'} ${current.key} — go ${target < current.key ? 'left' : 'right'}.`);
    current = target < current.key ? current.left : current.right;
    if (!current) {
      t.say(`${target} is not in the tree.`);
      return t.steps;
    }
  }
  return t.steps;
}

/**
 * Plain BST insert: walk left/right by key, attach as leaf. A BST holds
 * distinct keys (the AVL and red-black inserts refuse duplicates too), so a
 * key already present is a no-op reported via `inserted: false`. Returns the
 * new root and the parent key.
 */
function bstInsertKey(root: BSTNode | undefined, key: number): { root: BSTNode; parent?: number; inserted: boolean } {
  if (!root) return { root: { key }, parent: undefined, inserted: true };
  if (containsKey(root, key)) return { root, inserted: false };
  const copy = cloneBST(root);
  let current = copy;
  let parent: BSTNode = copy;
  while (true) {
    if (key < current.key) {
      if (!current.left) {
        current.left = { key };
        return { root: copy, parent: parent.key, inserted: true };
      }
      parent = current;
      current = current.left;
    } else {
      if (!current.right) {
        current.right = { key };
        return { root: copy, parent: parent.key, inserted: true };
      }
      parent = current;
      current = current.right;
    }
  }
}

const BST_LAYOUT = layoutFor([{ key: 0, depth: 0, rank: 0 }, { key: 0, depth: 0, rank: 1 }]);

/**
 * Insert each value into the live tree, narrating as we go. A key already
 * present is a no-op; `note` renders the success caption for an inserted
 * value (the parent it landed under, or a structure-specific aside).
 */
function insertValues(
  t: ReturnType<typeof track>,
  existing: BSTNode | undefined,
  values: number[],
  note: (value: number, parent: number | undefined) => string,
): void {
  let current = existing;
  values.forEach((value) => {
    const { root, parent, inserted } = bstInsertKey(current, value);
    if (!inserted) {
      t.say(`Insert ${value} — already in the tree; a BST holds distinct keys.`);
      return;
    }
    current = root;
    const nodes = flattenTree(root);
    t.replaceAll(btreeScene(nodes, layoutFor(nodes)));
    t.say(note(value, parent));
  });
}

function bstInsert(values: number[], base: DsaObject[]): DsaStep[] {
  const { t, existing: seeded } = treeTrack(base, BST_LAYOUT);
  t.say(seeded ? 'The tree holds some nodes.' : 'An empty binary search tree.');
  insertValues(t, seeded, valuesOr(values, [50, 30, 70, 20, 40]), (value, parent) =>
    parent !== undefined ? `Insert ${value} — it lands under ${parent}.` : `Insert ${value} — it becomes the root.`,
  );
  return t.steps;
}

function bstSearch(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [40])[0];
  const { t, existing } = treeTrack(base, BST_LAYOUT);
  if (!existing) {
    t.say(`Search ${target}: the tree is empty.`);
    return t.steps;
  }
  return bstSearchWalk(t, existing, target, treeScenePainter(existing), {
    start: `Search ${target}: start at the root.`,
    found: `Found ${target} — the tree never branched twice the same way.`,
  });
}

/** Delete a key from a BST, reporting the structural case for narration. */
function removeKey(node: BSTNode | undefined, key: number): { node: BSTNode | undefined; caseNote?: string } {
  if (!node) return { node: undefined };
  if (key < node.key) {
    const left = removeKey(node.left, key);
    return { node: { ...node, left: left.node }, caseNote: left.caseNote };
  }
  if (key > node.key) {
    const right = removeKey(node.right, key);
    return { node: { ...node, right: right.node }, caseNote: right.caseNote };
  }
  const left = node.left;
  const right = node.right;
  if (!left && !right) return { node: undefined, caseNote: 'it is a leaf — detach it.' };
  const only = left ?? right;
  if (!left || !right) return { node: only, caseNote: `it has one child — ${only?.key} splices into its place.` };
  let succ = right;
  while (succ.left) succ = succ.left;
  const successor = succ.key;
  const rightAfter = removeKey(right, successor);
  return { node: { key: successor, left, right: rightAfter.node }, caseNote: `it has two children — in-order successor ${successor} takes its key.` };
}

/** Deep-copy a subtree so a demo never mutates the seeded scene. */
function cloneBST(node: BSTNode): BSTNode {
  return {
    key: node.key,
    left: node.left ? cloneBST(node.left) : undefined,
    right: node.right ? cloneBST(node.right) : undefined,
  };
}

/** The leftmost node of a subtree. */
function minNode(node: BSTNode): BSTNode {
  let current = node;
  while (current.left) current = current.left;
  return current;
}

/** Remove the minimum node of a subtree; `onTheWayUp` rebalances as recursion unwinds. */
function deleteMinWith(node: BSTNode, onRemoved: () => void, onTheWayUp: (n: BSTNode) => BSTNode = (n) => n): BSTNode | undefined {
  if (!node.left) {
    onRemoved();
    return node.right;
  }
  node.left = deleteMinWith(node.left, onRemoved, onTheWayUp);
  return onTheWayUp(node);
}

/**
 * The shared BST remove: descend, splice out (successor for two children).
 * `onTheWayUp` lets AVL rebalance each node as the recursion unwinds; the
 * red-black delete tracks the spliced node itself for its fix-up instead.
 */
function spliceRemove(root: BSTNode, key: number, onTheWayUp: (node: BSTNode) => BSTNode = (n) => n): { root: BSTNode | undefined; removed: boolean } {
  let removed = false;
  const onRemoved = () => {
    removed = true;
  };
  const del = (node: BSTNode): BSTNode | undefined => {
    if (key < node.key) {
      if (node.left) node.left = del(node.left);
    } else if (key > node.key) {
      if (node.right) node.right = del(node.right);
    } else {
      const left = node.left;
      const right = node.right;
      if (!left && !right) {
        onRemoved();
        return undefined;
      }
      const only = left ?? right;
      if (!left || !right) return only;
      node.key = minNode(right).key;
      node.right = deleteMinWith(right, onRemoved, onTheWayUp);
    }
    return onTheWayUp(node);
  };
  const out = del(root);
  return { root: out, removed };
}

function bstDelete(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [30])[0];
  const { t, existing } = treeTrack(base, BST_LAYOUT);
  if (!existing) {
    t.say(`Delete ${target}: the tree is empty.`);
    return t.steps;
  }
  const paint = treeScenePainter(existing);
  t.say(`Delete ${target}: descend to the node, then splice it out.`);
  let current: BSTNode | undefined = existing;
  let found = false;
  while (current) {
    t.replaceAll(paint(current.key, 'gold'));
    if (current.key === target) {
      found = true;
      break;
    }
    t.say(`${target} ${target < current.key ? '<' : '>'} ${current.key} — go ${target < current.key ? 'left' : 'right'}.`);
    current = target < current.key ? current.left : current.right;
  }
  if (!found) {
    t.say(`${target} is not in the tree — nothing to delete.`);
    return t.steps;
  }
  t.replaceAll(paint(target, 'green'));
  const result = removeKey(existing, target);
  const nodes = flattenTree(result.node);
  t.replaceAll(btreeScene(nodes, layoutFor(nodes)));
  t.say(result.caseNote ? `Delete ${target}: ${result.caseNote}` : `Delete ${target}: done.`);
  return t.steps;
}

export const bst: DsaSpec = {
  ...requireDsaSpecMeta('bst'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n) average'],
    ['search', 'O(log n) average'],
    ['delete', 'O(log n) average'],
    ['height', 'O(n) worst'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'root = insert(root, v);', demo: bstInsert },
    { id: 'search', label: 'Search value', code: 'node = search(root, key);', demo: bstSearch },
    { id: 'print', label: 'Print in order', code: 'inorder(root); // dump the keys', demo: (_v, base) => traversalDemo(base, BST_LAYOUT, 'tree') },
    { id: 'delete', label: 'Delete value', code: 'leaf: detach; one child: splice; two: successor takes the key;', demo: bstDelete },
  ],
  quiz: [
    {
      question: 'Inserting 1, 2, 3 in order into an empty BST gives what shape?',
      options: ['A balanced tree', 'A right-leaning chain', 'A left-leaning chain'],
      answer: 1,
      explanation: 'Every new key is larger than the last, so each insert lands as the rightmost child.',
    },
    {
      question: 'An in-order traversal of a binary search tree visits keys in?',
      options: ['Ascending order', 'Insertion order', 'Depth order'],
      answer: 0,
      explanation: 'Left, node, right recurses into exactly the in-order definition of the BST invariant.',
    },
    {
      question: 'How does a BST search route at each node?',
      options: ['Left if the key is smaller, right if larger', 'Always left first', 'Random side'],
      answer: 0,
      explanation: 'The invariant makes one comparison per level decisive; the demo tints the descent path.',
    },
    {
      question: 'How is a node with two children deleted?',
      options: ['The in-order successor takes its key, then is spliced out', 'Both subtrees are dropped', 'The tree is rebuilt'],
      answer: 0,
      explanation: 'The successor — smallest key in the right subtree — preserves the BST invariant when it moves up.',
    },
    {
      question: 'How is a leaf deleted?',
      options: ['Detached — the parent pointer is cleared', 'Replaced with its successor', 'Merged with a sibling'],
      answer: 0,
      explanation: 'The delete demo lists the cases: leaf detaches, one child splices, two children promote the successor.',
    },
    {
      question: 'Worst-case height of a BST with n nodes?',
      options: ['O(n) — sorted input degenerates to a chain', 'O(log n)', 'O(√n)'],
      answer: 0,
      explanation: 'The complexity table lists height O(n) worst; average insert/search stay O(log n) on random input.',
    },
    {
      question: 'What does printing in order of a BST produce?',
      options: ['The keys in ascending order', 'The keys in insertion order', 'The keys level by level'],
      answer: 0,
      explanation: 'In-order visits left subtree, node, right subtree — exactly the sorted sequence the invariant guarantees.',
    },
    {
      question: 'Why does inserting sorted values hurt a plain BST?',
      options: ['Every insert lands as the rightmost child, building a chain of height n', 'Inserts become O(1)', 'The tree self-balances anyway'],
      answer: 0,
      explanation: 'That degenerate shape is why balanced variants — AVL, red-black, splay — exist.',
    },
  ],
  initial: { objects: [], caption: 'An empty binary search tree.', opId: 0 },
};

/* ----------------------------------- AVL ----------------------------------- */

const AVL_LAYOUT = layoutFor([{ key: 0, depth: 0, rank: 0 }, { key: 0, depth: 0, rank: 1 }]);

function height(node: BSTNode | undefined): number {
  return node ? 1 + Math.max(height(node.left), height(node.right)) : 0;
}

function balanceOf(node: BSTNode): number {
  return height(node.left) - height(node.right);
}

function rotateRight<T extends BSTNode>(y: T): T {
  const x = y.left as T;
  y.left = x.right;
  x.right = y;
  return x;
}

function rotateLeft<T extends BSTNode>(x: T): T {
  const y = x.right as T;
  x.right = y.left;
  y.left = x;
  return y;
}

/** The four AVL cases; `heavyLeft`/`heavyRight` pick which side takes a single rotation. */
function avlRebalanceWith(
  node: BSTNode,
  heavyLeft: (child: BSTNode) => boolean,
  heavyRight: (child: BSTNode) => boolean,
): { root: BSTNode; note?: string } {
  const balance = balanceOf(node);
  if (balance > 1) {
    const left = node.left as BSTNode;
    if (heavyLeft(left)) return { root: rotateRight(node), note: `rotate right at ${node.key}` };
    node.left = rotateLeft(left);
    return { root: rotateRight(node), note: `rotate left-right at ${node.key}` };
  }
  if (balance < -1) {
    const right = node.right as BSTNode;
    if (heavyRight(right)) return { root: rotateLeft(node), note: `rotate left at ${node.key}` };
    node.right = rotateRight(right);
    return { root: rotateLeft(node), note: `rotate right-left at ${node.key}` };
  }
  return { root: node };
}

/** Insert-time rebalance: the removed/inserted key picks the rotation direction. */
function avlRebalance(node: BSTNode, key: number): { root: BSTNode; note?: string } {
  return avlRebalanceWith(node, (child) => key < child.key, (child) => key > child.key);
}

/** AVL insert with rebalancing; returns the new root and a rotation note. */
function avlInsertKey(root: BSTNode | undefined, key: number): { root: BSTNode; rotated?: string } {
  const copy = root ? cloneBST(root) : { key };
  if (!root) return { root: copy };
  let rotated: string | undefined;
  const insert = (node: BSTNode): BSTNode => {
    if (key < node.key) {
      node.left = insert(node.left ?? { key });
    } else if (key > node.key) {
      node.right = insert(node.right ?? { key });
    } else {
      return node; // duplicate: leave as is
    }
    const rebalanced = avlRebalance(node, key);
    if (rebalanced.note) rotated = rebalanced.note;
    return rebalanced.root;
  };
  return { root: insert(copy), rotated };
}

function avlRotate(values: number[], base: DsaObject[]): DsaStep[] {
  let existing = nodesFromScene(base);
  const t = track(existing ? base : btreeScene([], AVL_LAYOUT));
  t.say(existing ? 'The AVL tree holds some nodes.' : 'An empty AVL tree.');
  valuesOr(values, [30, 20, 10]).forEach((value) => {
    const { root, rotated } = avlInsertKey(existing, value);
    existing = root;
    const nodes = flattenTree(root);
    t.replaceAll(btreeScene(nodes, layoutFor(nodes)));
    t.say(rotated ? `Insert ${value} — ${rotated} to rebalance.` : `Insert ${value} — the tree stays balanced.`);
  });
  return t.steps;
}

function avlSearch(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [30])[0];
  const existing = nodesFromScene(base);
  const t = track(existing ? base : btreeScene([], AVL_LAYOUT));
  if (!existing) {
    t.say(`Search ${target}: the tree is empty.`);
    return t.steps;
  }
  return bstSearchWalk(t, existing, target, treeScenePainter(existing), {
    start: `Search ${target} in the balanced tree.`,
    found: `Found ${target} — the rotation kept the depth at O(log n).`,
  });
}

/** Rebalance direction for deletes: read the child's balance instead of the removed key. */
function avlRebalanceDelete(node: BSTNode): { root: BSTNode; note?: string } {
  return avlRebalanceWith(node, (child) => balanceOf(child) >= 0, (child) => balanceOf(child) <= 0);
}

/** AVL delete: splice (successor for two children), then rebalance on the way up. */
function avlDeleteKey(root: BSTNode | undefined, key: number): { root: BSTNode | undefined; removed: boolean; rotated?: string } {
  if (!root) return { root: undefined, removed: false };
  const copy = cloneBST(root);
  let rotated: string | undefined;
  const onTheWayUp = (node: BSTNode): BSTNode => {
    const rebalanced = avlRebalanceDelete(node);
    if (rebalanced.note) rotated = rebalanced.note;
    return rebalanced.root;
  };
  const { root: out, removed } = spliceRemove(copy, key, onTheWayUp);
  return { root: out, removed, rotated };
}

function avlDelete(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [10])[0];
  const { t, existing } = treeTrack(base, AVL_LAYOUT);
  if (!existing) {
    t.say(`Delete ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Delete ${target}: splice it out, then rebalance on the way up.`);
  const { root, removed, rotated } = avlDeleteKey(existing, target);
  if (!removed) {
    t.say(`${target} is not in the tree — nothing to delete.`);
    return t.steps;
  }
  const nodes = flattenTree(root);
  t.replaceAll(btreeScene(nodes, layoutFor(nodes)));
  t.say(`Delete ${target}: ${rotated ? `${rotated} keeps the heights balanced.` : 'the tree stays balanced without a rotation.'}`);
  return t.steps;
}

export const avl: DsaSpec = {
  ...requireDsaSpecMeta('avl'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n)'],
    ['search', 'O(log n)'],
    ['delete', 'O(log n)'],
    ['rotate', 'O(1)'],
  ],
  operations: [
    { id: 'rotate', label: 'Insert values → rotate', code: 'if (balanceFactor(node) === 2) rotateRightAt(node);', demo: avlRotate },
    { id: 'search', label: 'Search value', code: 'search(root, key);', demo: avlSearch },
    { id: 'print', label: 'Print in order', code: 'inorder(root); // dump the keys', demo: (_v, base) => traversalDemo(base, AVL_LAYOUT, 'tree') },
    { id: 'delete', label: 'Delete value', code: 'splice; rotate while |balance| > 1 on the way up;', demo: avlDelete },
  ],
  quiz: [
    {
      question: "A node's balance factor is?",
      options: ['height(left) − height(right)', 'keys minus children', 'depth minus height'],
      answer: 0,
      explanation: 'AVL tracks the height difference of the two subtrees; ±2 triggers a rotation.',
    },
    {
      question: 'What does one AVL rotation cost?',
      options: ['O(1) — a constant number of pointer changes', 'O(log n)', 'O(n)'],
      answer: 0,
      explanation: 'A single or double rotation re-links at most three nodes regardless of tree size.',
    },
    {
      question: 'What balance factor value triggers a rotation?',
      options: ['±2 — the subtree heights differ by more than one', '±1', '0'],
      answer: 0,
      explanation: 'AVL keeps |balance| ≤ 1; the rotate demo fires when the factor reaches 2.',
    },
    {
      question: 'What does one rotation preserve?',
      options: ['The in-order (sorted) sequence of keys', 'The tree height', 'Node colours'],
      answer: 0,
      explanation: 'Rotations re-link subtrees without violating BST order, so an in-order dump is unchanged.',
    },
    {
      question: 'Why does AVL keep search O(log n)?',
      options: ['Rebalancing bounds the height by O(log n)', 'Nodes store depth counts', 'It uses hashing'],
      answer: 0,
      explanation: 'The balance invariant caps how sparse a subtree can get, which caps height — unlike a plain BST.',
    },
    {
      question: 'What is the cost of rebalancing after an insert?',
      options: ['O(1) rotations along the path — at most one per level', 'A full tree rebuild', 'O(n) re-insertion'],
      answer: 0,
      explanation: 'Each rotation is O(1) and there are at most O(log n) of them on the way up; the demo shows the fix locally.',
    },
    {
      question: 'How does AVL delete rebalance?',
      options: ['Splice the node, then rotate while |balance| > 1 on the way up', 'Delete and rebuild the tree', 'Nothing — deletes never unbalance'],
      answer: 0,
      explanation: 'The delete demo narrates exactly this: splice, then fix unbalanced ancestors bottom-up.',
    },
  ],
  initial: { objects: [], caption: 'An empty AVL tree.', opId: 0 },
};

/* ------------------------------- Red-black tree ------------------------------ */

const RB_LAYOUT = layoutFor([{ key: 0, depth: 0, rank: 0 }, { key: 0, depth: 0, rank: 1 }]);

/**
 * UBC's red-black page has a "Show Null Leaves" checkbox: CLRS defines the
 * tree over explicit NIL leaves, and the black-height rule counts them, so
 * drawing them makes "every path has the same number of blacks" checkable.
 */
const RB_NULL_GROUP: DsaOptionGroup = {
  id: 'nulls',
  label: 'Show null leaves',
  choices: [
    { id: 'off', label: 'Off' },
    { id: 'on', label: 'On' },
  ],
};

const showNulls = (options: DsaOptions): boolean => optionChoice(options, RB_NULL_GROUP) === 'on';

/**
 * UBC's BTree page has a Preemptive Split checkbox: split a full node before
 * descending into it, rather than splitting an overfull node after the fact.
 * Same final tree, different order of events.
 */
const B_PREEMPT_GROUP: DsaOptionGroup = {
  id: 'preemptive',
  label: 'Preemptive split',
  choices: [
    { id: 'off', label: 'Off' },
    { id: 'on', label: 'On' },
  ],
};

const preemptiveSplits = (options: DsaOptions, offered: boolean): boolean =>
  offered && optionChoice(options, B_PREEMPT_GROUP) === 'on';

/** A red-black frame: coloured nodes, plus the phantom leaves when asked for. */
function rbScene(nodes: BNode[], nulls: boolean): DsaObject[] {
  return btreeScene(nodes, layoutFor(nodes, 140, 72, nulls));
}

interface RBNode {
  key: number;
  color: 'red' | 'black';
  left?: RBNode;
  right?: RBNode;
}

function cloneRB(node: RBNode): RBNode {
  return {
    key: node.key,
    color: node.color,
    left: node.left ? cloneRB(node.left) : undefined,
    right: node.right ? cloneRB(node.right) : undefined,
  };
}

/** Read colours back from a scene's node fills (red-black scenes paint them). */
function coloursFromScene(objects: DsaObject[]): Map<number, 'red' | 'black'> {
  const colours = new Map<number, 'red' | 'black'>();
  for (const object of objects) {
    if (object.kind !== 'circle') continue;
    const key = Number(object.label);
    if (!Number.isFinite(key)) continue;
    if (object.fill === RED_FILL) colours.set(key, 'red');
    else if (object.fill === BLACK_FILL) colours.set(key, 'black');
  }
  return colours;
}

function rbFromScene(objects: DsaObject[]): RBNode | undefined {
  const nodes = nodesFromScene(objects);
  if (!nodes) return undefined;
  const colours = coloursFromScene(objects);
  const assign = (node: BSTNode): RBNode => ({
    key: node.key,
    color: colours.get(node.key) ?? 'black',
    left: node.left ? assign(node.left) : undefined,
    right: node.right ? assign(node.right) : undefined,
  });
  return assign(nodes);
}

/** Insert `key` as a red leaf; returns the new node, or undefined when it already exists. */
function rbInsertRed(copy: RBNode, key: number): RBNode | undefined {
  let current: RBNode = copy;
  while (true) {
    if (key < current.key) {
      if (!current.left) {
        current.left = { key, color: 'red' };
        return current.left;
      }
      current = current.left;
    } else if (key > current.key) {
      if (!current.right) {
        current.right = { key, color: 'red' };
        return current.right;
      }
      current = current.right;
    } else {
      return undefined;
    }
  }
}

/** Parent map for the fix-up walk, rebuilt after every structural change. */
function rbParentMap(root: RBNode): Map<RBNode, RBNode | undefined> {
  const parentOf = new Map<RBNode, RBNode | undefined>();
  const walk = (node: RBNode | undefined, parent: RBNode | undefined) => {
    if (!node) return;
    parentOf.set(node, parent);
    walk(node.left, node);
    walk(node.right, node);
  };
  walk(root, undefined);
  return parentOf;
}

/** The parent/grandparent/uncle around a red `fix` whose parent is red, or undefined when the walk ends. */
interface RbContext {
  parent: RBNode;
  grandparent: RBNode;
  side: 'left' | 'right';
  uncle?: RBNode;
}

function rbContext(fix: RBNode, parentOf: Map<RBNode, RBNode | undefined>): RbContext | undefined {
  const parent = parentOf.get(fix);
  if (!parent || parent.color === 'black') return undefined;
  const grandparent = parentOf.get(parent);
  if (!grandparent) return undefined;
  const side = grandparent.left === parent ? 'left' : 'right';
  return {
    parent,
    grandparent,
    side,
    uncle: side === 'left' ? grandparent.right : grandparent.left,
  };
}

/**
 * Classic red-black insert fix-up: recolour when the uncle is red, rotate at
 * the parent to expose the outer case when the fix node sits on the inner
 * side, then recolour and rotate at the grandparent. The parent map is
 * rebuilt after every rotation so later iterations see the real shape.
 */
function rbFixUp(copy: RBNode, fix: RBNode, parentOf: Map<RBNode, RBNode | undefined>, key: number): { root: RBNode; note: string } {
  let note = `Insert ${key} as red.`;
  let guard = 0;
  let parents = parentOf;
  let root = copy;
  while (guard < 64) {
    guard += 1;
    const ctx = rbContext(fix, parents);
    if (!ctx) break;
    const { parent, grandparent, side, uncle } = ctx;
    if (uncle?.color === 'red') {
      parent.color = 'black';
      uncle.color = 'black';
      grandparent.color = 'red';
      note = `Insert ${key}: recolour around ${grandparent.key}.`;
      fix = grandparent;
      continue;
    }
    const xSide = parent.left === fix ? 'left' : 'right';
    let working = fix;
    if (xSide !== side) {
      // Case 2 (inner): the fix node becomes the parent, then rotate at the
      // old parent; case 3 finishes in this same iteration, CLRS-style.
      working = parent;
      parents = rbExposeInner(root, parent, grandparent, xSide);
    }
    // Case 3 (outer): recolour and rotate at the working node's grandparent.
    const finished = rbFixOuter(root, working, parents);
    root = finished.root;
    note = `Insert ${key}: rotate at ${finished.pivot.key} to restore balance.`;
    break;
  }
  root.color = 'black';
  return { root, note };
}

/** Case 2 (inner): rotate at the old parent so the fix node inherits its slot. */
function rbExposeInner(root: RBNode, parent: RBNode, grandparent: RBNode, xSide: 'left' | 'right'): Map<RBNode, RBNode | undefined> {
  const exposed = xSide === 'left' ? rotateRight(parent) : rotateLeft(parent);
  if (grandparent.left === parent) grandparent.left = exposed;
  else grandparent.right = exposed;
  return rbParentMap(root);
}

/** Case 3 (outer): recolour the working chain and rotate at the grandparent. */
function rbFixOuter(root: RBNode, working: RBNode, parents: Map<RBNode, RBNode | undefined>): { root: RBNode; pivot: RBNode } {
  const wParent = parents.get(working) as RBNode;
  const wGp = parents.get(wParent) as RBNode;
  wParent.color = 'black';
  wGp.color = 'red';
  const rotated = wGp.left === wParent ? rotateRight(wGp) : rotateLeft(wGp);
  if (wGp === root) return { root: rotated, pivot: wParent };
  const gpParent = parents.get(wGp);
  if (gpParent) {
    if (gpParent.left === wGp) gpParent.left = rotated;
    else gpParent.right = rotated;
  }
  return { root, pivot: wParent };
}

/** Insert as red, then fix violations with recolour + rotate (the classic fix-up). */
function rbInsertKey(root: RBNode | undefined, key: number): { root: RBNode; note: string } {
  if (!root) return { root: { key, color: 'black' }, note: `Insert ${key} — the root is always black.` };
  const copy = cloneRB(root);
  const inserted = rbInsertRed(copy, key);
  if (!inserted) return { root: copy, note: `Insert ${key}: already present.` };
  return rbFixUp(copy, inserted, rbParentMap(copy), key);
}

function rbInsert(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  let existing = rbFromScene(base);
  const nulls = showNulls(options);
  const t = track(existing ? base : btreeScene([], RB_LAYOUT));
  t.say(existing ? 'The red-black tree holds some nodes.' : 'An empty red-black tree; the first root would be black.');
  valuesOr(values, [10, 20, 30]).forEach((value) => {
    const { root, note } = rbInsertKey(existing, value);
    existing = root;
    const nodes = flattenTree(root).map((node) => ({ ...node, color: findColor(root, node.key) }));
    t.replaceAll(rbScene(nodes, nulls));
    t.say(note);
  });
  return t.steps;
}

function findColor(node: RBNode | undefined, key: number): 'red' | 'black' | undefined {
  if (!node) return undefined;
  if (node.key === key) return node.color;
  return findColor(node.left, key) ?? findColor(node.right, key);
}

/** Open an RB demo: target, live tree, and the empty-tree bail-out in one place. */
function rbOpen(values: number[], base: DsaObject[], action: string): { target: number; existing: RBNode | undefined; t: ReturnType<typeof track>; steps: DsaStep[] } {
  const target = valuesOr(values, [30])[0];
  const existing = rbFromScene(base);
  const t = track(existing ? base : btreeScene([], RB_LAYOUT));
  if (!existing) t.say(`${action} ${target}: the tree is empty.`);
  return { target, existing, t, steps: t.steps };
}

function rbSearch(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  const { target, existing, t, steps } = rbOpen(values, base, 'Search');
  if (!existing) return steps;
  return bstSearchWalk(t, existing, target, treeScenePainter(existing, (key) => findColor(existing, key), showNulls(options)), {
    start: `Search ${target}: start at the black root.`,
    found: `Found ${target} — colours are bookkeeping; the BST rule still guides the walk.`,
  });
}

/** A missing child is a black leaf; so is the delete fix-up's double-black marker. */
const rbBlack = (color: RBNode['color'] | undefined): boolean => color !== 'red';

/** Put `rotated` where `old` sat (or take over as root) using the pre-rotation map. */
function reseat(root: RBNode, old: RBNode, rotated: RBNode, parents: Map<RBNode, RBNode | undefined>): RBNode {
  const oldParent = parents.get(old);
  if (!oldParent) return rotated;
  if (oldParent.left === old) oldParent.left = rotated;
  else oldParent.right = rotated;
  return root;
}

/**
 * The CLRS delete fix-up: `x` is the double-black marker left where a black
 * leaf was spliced out. The four cases push the extra blackness up with
 * recolours and rotations until it reaches the root — the same repair UBC
 * performs with phantom leaves, in textbook form.
 */
type DbCase = 'red-sib' | 'push-up' | 'near-red' | 'outer-red' | 'none';

/** Classify the marker's sibling situation for one fix-up iteration. */
function rbDbCase(sib: RBNode | undefined, isLeft: boolean): DbCase {
  if (!sib) return 'none';
  if (sib.color === 'red') return 'red-sib';
  if (rbBlack(sib.left?.color) && rbBlack(sib.right?.color)) return 'push-up';
  const far = isLeft ? sib.right?.color : sib.left?.color;
  return rbBlack(far) ? 'near-red' : 'outer-red';
}

/** Red sibling: recolour and rotate it above the parent; the deficit stays at the marker. */
function rbDbRedSib(out: RBNode, p: RBNode, sib: RBNode, isLeft: boolean, parents: Map<RBNode, RBNode | undefined>): RBNode {
  sib.color = 'black';
  p.color = 'red';
  return reseat(out, p, isLeft ? rotateLeft(p) : rotateRight(p), parents);
}

/** Black sibling with black nephews: a red parent absorbs the deficit; false means it inherits the climb. */
function rbDbPushUp(p: RBNode, sib: RBNode | undefined): boolean {
  if (sib) sib.color = 'red';
  if (p.color === 'red') {
    p.color = 'black';
    return true;
  }
  return false;
}

/** Red near nephew, black far nephew: rotate the sibling into its own slot. */
function rbDbNearRed(p: RBNode, sib: RBNode, isLeft: boolean): void {
  sib.color = 'red';
  const near = isLeft ? sib.left : sib.right;
  if (near) near.color = 'black';
  if (isLeft) p.right = rotateRight(sib);
  else p.left = rotateLeft(sib);
}

/** Red outer nephew: one rotation and a recolour finish the fix-up. */
function rbDbOuterRed(out: RBNode, p: RBNode, sib: RBNode, isLeft: boolean, parents: Map<RBNode, RBNode | undefined>): RBNode {
  sib.color = p.color;
  p.color = 'black';
  const outer = isLeft ? sib.right : sib.left;
  if (outer) outer.color = 'black';
  return reseat(out, p, isLeft ? rotateLeft(p) : rotateRight(p), parents);
}

/** One fix-up iteration: apply the case and report the next carrier (or done). */
function rbDbStep(out: RBNode, parents: Map<RBNode, RBNode | undefined>, x: RBNode): { out: RBNode; parents: Map<RBNode, RBNode | undefined>; x: RBNode; done: boolean } {
  const p = parents.get(x);
  if (!p) return { out, parents, x, done: true }; // the marker left the tree
  const isLeft = p.left === x;
  const sib = isLeft ? p.right : p.left;
  const kase = rbDbCase(sib, isLeft);
  if (kase === 'red-sib') {
    const next = rbDbRedSib(out, p, sib as RBNode, isLeft, parents);
    return { out: next, parents: rbParentMap(next), x, done: false };
  }
  if (kase === 'push-up') {
    if (rbDbPushUp(p, sib)) return { out, parents, x, done: true };
    return { out, parents: rbParentMap(out), x: p, done: false };
  }
  if (kase === 'near-red') {
    rbDbNearRed(p, sib as RBNode, isLeft);
    return { out, parents: rbParentMap(out), x, done: false };
  }
  if (kase === 'outer-red') {
    return { out: rbDbOuterRed(out, p, sib as RBNode, isLeft, parents), parents, x, done: true };
  }
  return { out, parents, x, done: true };
}

function rbFixDoubleBlack(root: RBNode, marker: RBNode): RBNode {
  let out = root;
  let parents = rbParentMap(out);
  let x = marker;
  let guard = 0;
  while (guard < 64) {
    guard += 1;
    if (x === out) {
      out.color = 'black'; // the deficit dies at the root
      break;
    }
    const step = rbDbStep(out, parents, x);
    out = step.out;
    parents = step.parents;
    x = step.x;
    if (step.done) break;
  }
  return out;
}

/**
 * Red-black delete: splice the node (successor for two children), then repair
 * the rules — a red victim needs nothing, a black victim with one child hands
 * its place to the red child, and a black leaf runs the CLRS fix-up.
 */
function rbDeleteKey(root: RBNode | undefined, key: number): { root: RBNode | undefined; removed: boolean } {
  if (!root) return { root: undefined, removed: false };
  const copy = cloneRB(root);
  const found = rbVictim(copy, key);
  if (!found) return { root: copy, removed: false };
  const { victim, parent } = found;
  const only = victim.left ?? victim.right;
  if (victim.color !== 'red' && !only) {
    return { root: rbDeleteBlackLeaf(copy, victim, parent), removed: true };
  }
  let out: RBNode | undefined = copy;
  const replaceVictim = (replacement: RBNode | undefined) => {
    if (!parent) out = replacement;
    else if (parent.left === victim) parent.left = replacement;
    else parent.right = replacement;
  };
  replaceVictim(only);
  // A black node's single child is always red; it turns black and is done.
  if (only) only.color = 'black';
  return { root: out, removed: true };
}

/** Descend to the key; for two children, copy the successor's key up and target the successor. */
function rbVictim(root: RBNode, key: number): { victim: RBNode; parent: RBNode | undefined } | undefined {
  let current: RBNode | undefined = root;
  let parent: RBNode | undefined;
  while (current && current.key !== key) {
    parent = current;
    current = key < current.key ? current.left : current.right;
  }
  if (!current) return undefined;
  let victim = current;
  let vParent = parent;
  if (victim.left && victim.right) {
    let sp = current;
    let node = victim.right;
    while (node.left) {
      sp = node;
      node = node.left;
    }
    victim.key = node.key;
    victim = node;
    vParent = sp;
  }
  return { victim, parent: vParent };
}

/** Black-leaf delete: plant a double-black marker, run the fix-up, unlink it. */
function rbDeleteBlackLeaf(out: RBNode | undefined, victim: RBNode, parent: RBNode | undefined): RBNode | undefined {
  const marker: RBNode = { key: victim.key, color: 'black' };
  if (!parent) out = marker;
  else if (parent.left === victim) parent.left = marker;
  else parent.right = marker;
  if (out) out = rbFixDoubleBlack(out, marker);
  return rbUnlinkMarker(out, marker);
}

/** Unlink the resolved marker; a rotation may have left it one child deep. */
function rbUnlinkMarker(out: RBNode | undefined, marker: RBNode): RBNode | undefined {
  const markerParent = out ? rbParentMap(out).get(marker) : undefined;
  if (!markerParent) return undefined;
  const heir = marker.left ?? marker.right;
  if (markerParent.left === marker) markerParent.left = heir;
  else markerParent.right = heir;
  if (heir) heir.color = 'black';
  return out;
}

function rbDelete(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  const { target, existing, t, steps } = rbOpen(values, base, 'Delete');
  if (!existing) return steps;
  t.say(`Delete ${target}: splice it out (successor for two children), then fix the colours.`);
  const { root, removed } = rbDeleteKey(existing, target);
  if (!removed) {
    t.say(`${target} is not in the tree — nothing to delete.`);
    return t.steps;
  }
  const nodes = flattenTree(root).map((node) => ({ ...node, color: findColor(root, node.key) }));
  t.replaceAll(rbScene(nodes, showNulls(options)));
  t.say(`Delete ${target}: the fix-up restores the red-black rules — the same double-black repair UBC performs with phantom leaves.`);
  return t.steps;
}

export const redblack: DsaSpec = {
  ...requireDsaSpecMeta('redblack'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n)'],
    ['search', 'O(log n)'],
    ['delete', 'O(log n)'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values → fix', code: 'insertAsRed(k); while (parentIsRed) fixUp();', demo: rbInsert },
    { id: 'search', label: 'Search value', code: 'search(root, key);', demo: rbSearch },
    { id: 'print', label: 'Print in order', code: 'inorder(root); // dump the keys', demo: (_v, base) => traversalDemo(base, RB_LAYOUT, 'tree') },
    { id: 'delete', label: 'Delete value', code: 'splice with successor; recolour to keep black-heights;', demo: rbDelete },
  ],
  options: [RB_NULL_GROUP],
  quiz: [
    {
      question: 'Which rule bounds a red-black tree’s height?',
      options: ['No two red nodes in a row', 'The root is always red', 'Every leaf stores a value'],
      answer: 0,
      explanation: 'With equal black-heights, no red-red adjacency caps the longest path at twice the shortest: O(log n).',
    },
    {
      question: 'A new red node sits under a red parent with a red uncle. What do you do?',
      options: ['Recolour parent/uncle black, push the fix up', 'Rotate immediately', 'Drop the new key'],
      answer: 0,
      explanation: 'Recolouring moves the double-red problem to the grandparent, which is then rotated if needed.',
    },
    {
      question: 'In the CLRS definition, the null leaves count as…',
      options: ['Black', 'Red', 'Whatever colour their parent is'],
      answer: 0,
      explanation: 'Counting nulls as black is what makes "every path has the same black-height" a statement about real nodes too.',
    },
    {
      question: 'What colour is the root of a red-black tree?',
      options: ['Black', 'Red', 'Whatever colour it was inserted as'],
      answer: 0,
      explanation: 'The root rule forces black; the empty-tree caption notes the first root would be black.',
    },
    {
      question: 'In what colour is a newly inserted node added?',
      options: ['Red', 'Black', 'Either, chosen at random'],
      answer: 0,
      explanation: 'Insert-as-red keeps black-heights intact; only red-red violations can appear, and fixUp handles them.',
    },
    {
      question: 'What is the height bound of a red-black tree with n nodes?',
      options: ['At most 2·log₂(n+1) — longest path is twice the shortest', 'Exactly log₂ n', 'O(n)'],
      answer: 0,
      explanation: 'Equal black-heights plus no red-red adjacency means the longest path stays within 2× the shortest.',
    },
    {
      question: 'A new red node under a red parent with a BLACK uncle. What now?',
      options: ['Rotate (single or double) and recolour to fix the double-red', 'Recolour parent and uncle black', 'Delete the new node'],
      answer: 0,
      explanation: 'With a black uncle the violation is directional: a rotation plus recolouring restores all rules.',
    },
    {
      question: 'Why does red-black insert never violate the black-height rule directly?',
      options: ['New nodes go in red, so every path gains no black node', 'The rule is checked after every rotation', 'Null leaves absorb the imbalance'],
      answer: 0,
      explanation: 'Inserting red can only create red-red adjacency; black-heights are untouched until fixUp recolours.',
    },
    {
      question: 'What does the "Show Null Leaves" option draw?',
      options: ['The CLRS NIL leaves, making black-height checkable by eye', 'Deleted nodes', 'The root twice'],
      answer: 0,
      explanation: 'Counting nulls as black is a rule about paths to NIL; drawing them makes "same black-height per path" visible.',
    },
  ],
  initial: { objects: [], caption: 'An empty red-black tree; the first root would be black.', opId: 0 },
};

/* ---------------------------------- B-tree ---------------------------------- */

interface BSlot {
  id: string;
  keys: number[];
  cx: number;
  y: number;
  parent?: string;
  tint?: DsaHighlight;
  /** B+ separator nodes are drawn in a distinct fill. */
  role?: 'separator';
}

const B_KEY_W = 34;
const B_NODE_H = 46;

/** B-tree/B+ tree nodes as key-labelled rects with parent edges; optional leaf chain. */
function bslotScene(slots: BSlot[], chain = false): DsaObject[] {
  const out: DsaObject[] = [];
  for (const slot of slots) {
    if (slot.parent === undefined) continue;
    const parent = slots.find((entry) => entry.id === slot.parent);
    if (!parent) continue;
    out.push(line(`e${slot.id}`, parent.cx, parent.y + B_NODE_H, slot.cx, slot.y));
  }
  for (const slot of slots) {
    const w = slot.keys.length * B_KEY_W + 24;
    out.push(
      rect(`n${slot.id}`, slot.cx - w / 2, slot.y, w, B_NODE_H, {
        label: slot.keys.join(' · '),
        highlight: slot.tint ?? null,
        fill: slot.role === 'separator' ? SEPARATOR_FILL : undefined,
      }),
    );
  }
  if (chain) {
    const leaves = slots.filter((slot) => slot.y > 200).sort((a, b) => a.cx - b.cx);
    for (let index = 0; index < leaves.length - 1; index += 1) {
      const left = leaves[index];
      const right = leaves[index + 1];
      out.push(
        line(`ch${index}`, left.cx + (left.keys.length * B_KEY_W + 24) / 2, left.y + B_NODE_H / 2, right.cx - (right.keys.length * B_KEY_W + 24) / 2, right.y + B_NODE_H / 2),
      );
    }
  }
  return out;
}

/** Read B-tree slots back from a scene: rect labels are `k1 · k2 · …`, ids encode hierarchy. */
function slotsFromScene(objects: DsaObject[]): BSlot[] {
  const slots: BSlot[] = [];
  for (const object of objects) {
    if (object.kind !== 'rect' || !object.id.startsWith('n')) continue;
    const id = object.id.slice(1);
    const keys = (object.label ?? '').split(' · ').filter((part) => part !== '').map(Number).filter(Number.isFinite);
    slots.push({ id, keys, cx: object.x + object.w / 2, y: object.y });
  }
  // Re-derive parent links from the edge lines: `e<childId>` runs from parent to child.
  const parentOf = new Map<string, string>();
  for (const object of objects) {
    if (object.kind !== 'line' || !object.id.startsWith('e')) continue;
    const child = object.id.slice(1);
    // The edge starts at the parent's bottom centre and ends at the child's top centre.
    const parent = slots.find((slot) => Math.abs(slot.cx - object.x) < 2 && Math.abs(slot.y + B_NODE_H - object.y) < 2);
    if (parent) parentOf.set(child, parent.id);
  }
  for (const slot of slots) {
    const parent = parentOf.get(slot.id);
    if (parent) slot.parent = parent;
  }
  return slots;
}

/**
 * UBC exposes a Max Degree radio (3–7); a node of order m holds at most m − 1
 * keys, so the radio maps straight onto the overflow threshold.
 */
const B_DEGREES = [3, 4, 5, 6, 7] as const;
const B_ORDER_GROUP: DsaOptionGroup = {
  id: 'degree',
  label: 'Max degree',
  choices: B_DEGREES.map((degree) => ({ id: String(degree), label: String(degree) })),
};

/** The overflow threshold (keys per node) for the chosen degree. */
function maxKeysFor(options: DsaOptions): number {
  return Number(optionChoice(options, B_ORDER_GROUP)) - 1;
}

/** "order-5 B-tree" — the caption fragment every demo quotes. */
function orderLabel(options: DsaOptions): string {
  return `order-${optionChoice(options, B_ORDER_GROUP)}`;
}

/** The next free slot id: extend the candidate with 'r' until it is unique. */
function uniqueSlotId(slots: BSlot[], candidate: string): string {
  let id = candidate;
  while (slots.some((slot) => slot.id === id)) id += 'r';
  return id;
}

/** The child index for `value` among `kids` ordered by subtree minimum. */
function routeIndex(kids: BSlot[], mins: Map<string, number>, value: number): number {
  const j = kids.findIndex((kid) => value < (mins.get(kid.id) ?? Infinity));
  return j === -1 ? kids.length - 1 : j <= 0 ? 0 : j - 1;
}

/** Descend from `root` to the leaf that will hold `value`, recording the path. */
function descendInsert(copy: BSlot[], root: BSlot, value: number): { leaf: BSlot; path: BSlot[] } {
  let node = root;
  const path: BSlot[] = [root];
  while (true) {
    const kids = orderedKids(copy, node.id);
    if (kids.length === 0) break;
    // Route by subtree minima: separators are display-only and drift after splits.
    node = kids[routeIndex(kids, slotMins(copy), value)] ?? kids[kids.length - 1];
    path.push(node);
  }
  return { leaf: node, path };
}

/** One split step: overflow `current`, promote the middle, link the right sibling. */
function splitOverflow(
  copy: BSlot[],
  current: BSlot,
  path: BSlot[],
  level: number,
  value: number,
): { current: BSlot; level: number; note: string; done: boolean } {
  const mid = Math.floor(current.keys.length / 2);
  const promoted = current.keys[mid];
  const leftKeys = current.keys.slice(0, mid);
  const right: BSlot = {
    id: uniqueSlotId(copy, `${current.id}r`),
    keys: current.keys.slice(mid + 1),
    cx: current.cx + 140,
    y: current.y,
    parent: level > 0 ? path[level - 1].id : undefined,
  };
  // An internal split must move the upper children across too — leaves split
  // with no children, so this is a no-op there.
  const kids = orderedKids(copy, current.id);
  for (const kid of kids.slice(mid + 1)) kid.parent = right.id;
  // Leaves hold the data: the promoted key is copied up, so the left leaf keeps
  // keys[0..mid] and only internal nodes drop the median.
  current.keys = kids.length === 0 ? current.keys.slice(0, mid + 1) : leftKeys;
  if (level === 0) {
    // The root split: a new root appears above. Right joins the copy first so
    // the root id scan cannot pick the id it just took.
    copy.push(right);
    const rootId = uniqueSlotId(copy, 'r2');
    current.parent = rootId;
    right.parent = rootId;
    copy.push({ id: rootId, keys: [promoted], cx: 480, y: current.y - 120 });
    return { current, level, note: `Insert ${value}: the root overflowed — ${promoted} promoted.`, done: true };
  }
  const parent = path[level - 1];
  parent.keys.push(promoted);
  parent.keys.sort((a, b) => a - b);
  copy.push(right);
  return { current: parent, level: level - 1, note: `Insert ${value}: ${current.id} overflowed — ${promoted} promoted.`, done: false };
}

function btreeInsertSlots(slots: BSlot[], value: number, max: number): { slots: BSlot[]; note: string } {
  if (slots.length === 0) {
    return { slots: [{ id: 'r', keys: [value], cx: 480, y: 200 }], note: `Insert ${value} — the root holds it.` };
  }
  // Work on a deep copy so the caller's slots are never mutated.
  const copy: BSlot[] = slots.map((slot) => ({ ...slot, keys: [...slot.keys] }));
  const root = copy.reduce((best, slot) => (slot.y < best.y ? slot : best), copy[0]);
  const { leaf, path } = descendInsert(copy, root, value);
  leaf.keys.push(value);
  leaf.keys.sort((a, b) => a - b);
  let current = leaf;
  let level = path.length - 1;
  let note = `Insert ${value} into the leaf.`;
  // Split up the path while a node overflows.
  while (current.keys.length > max) {
    const step = splitOverflow(copy, current, path, level, value);
    current = step.current;
    level = step.level;
    note = step.note;
    if (step.done) break;
  }
  // Separators are copies of leaf keys. Rebuild them from the leaves' minima:
  // a split pushes a promoted key into a parent whose existing separators may
  // no longer match its children, and the next promotion then duplicates one.
  return { slots: rebuildSeparators(copy), note };
}

/** Descend one level toward `target`: the child slot for the separator index, undefined at a leaf. */
function descendBslot(existing: BSlot[], node: BSlot, target: number): { next?: BSlot; index: number } {
  const kids = orderedKids(existing, node.id);
  if (kids.length === 0) return { next: undefined, index: -1 };
  const index = routeIndex(kids, slotMins(existing), target);
  const next = kids[index];
  return { next: next && next.keys.length ? next : undefined, index };
}

/**
 * Preemptive split (UBC's checkbox): split every full node on the descent path
 * *before* inserting, so the insert itself never meets an overfull node. A
 * promotion can refill the parent, so the sweep repeats until the path is clear
 * — the same reason UBC only offers this with even degrees.
 */
function preemptiveSweep(slots: BSlot[], value: number, max: number, notes: string[]): BSlot[] {
  if (slots.length === 0) return slots;
  const copy = slots.map((slot) => ({ ...slot, keys: [...slot.keys] }));
  for (let round = 0; round < 16; round += 1) {
    let node = topSlot(copy);
    const path: BSlot[] = [node];
    while (orderedKids(copy, node.id).length > 0) {
      const kids = orderedKids(copy, node.id);
      node = kids[routeIndex(kids, slotMins(copy), value)] ?? kids[kids.length - 1];
      path.push(node);
    }
    // `path` runs root-first, so the first full node is the shallowest one.
    const level = path.findIndex((slot) => slot.keys.length >= max);
    if (level === -1) break;
    const step = splitOverflow(copy, path[level], path, level, value);
    notes.push(step.note);
    if (step.done) break;
  }
  return copy;
}

/** Insert the demo values one by one, repainting the slot scene after each. */
function insertSlotValues(t: ReturnType<typeof track>, first: BSlot[], values: number[], chain: boolean, max: number, preemptive: boolean): void {
  let slots = first;
  valuesOr(values, [10, 20, 30, 40, 50]).forEach((value) => {
    const notes: string[] = [];
    const swept = preemptive ? preemptiveSweep(slots, value, max, notes) : slots;
    const { slots: next, note } = btreeInsertSlots(swept, value, max);
    slots = next;
    t.replaceAll(bslotScene(slots, chain));
    t.say(notes.length > 0 ? `${notes.join(' ')} ${note}` : note);
  });
}

/** What separates the B-tree demo from the B+ one: the leaf chain and the name. */
interface SlotFlavour {
  chain: boolean;
  title: string;
  /** How the empty-tree caption describes where the keys live. */
  empty: string;
  /** Whether the structure offers UBC's Preemptive Split checkbox. */
  preemptive: boolean;
}

/** Insert demo shared by the B-tree and B+ specs. */
function insertSlotDemo(values: number[], base: DsaObject[], flavour: SlotFlavour, options: DsaOptions): DsaStep[] {
  const existing = slotsFromScene(base);
  const max = maxKeysFor(options);
  const t = track(existing.length > 0 ? base : bslotScene([], flavour.chain));
  t.say(
    existing.length > 0
      ? `The ${flavour.title} holds some ${flavour.chain ? 'leaves' : 'nodes'}; degree ${optionChoice(options, B_ORDER_GROUP)} caps a node at ${max} keys.`
      : `A ${orderLabel(options)} ${flavour.title} ${flavour.empty}.`,
  );
  insertSlotValues(t, existing, values, flavour.chain, max, preemptiveSplits(options, flavour.preemptive));
  return t.steps;
}

function btreeInsert(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  return insertSlotDemo(values, base, { chain: false, title: 'B-tree', empty: 'holds at most one key fewer than its degree', preemptive: true }, options);
}

/** Shared B-tree/B+ descent: gold-tint each visited node, green on a hit. */
function descendSearch(
  t: ReturnType<typeof track>,
  existing: BSlot[],
  target: number,
  chain: boolean,
  foundCaption: string,
  descendCaption: (index: number, node: BSlot) => string,
): DsaStep[] {
  const root = existing.reduce((best, slot) => (slot.y < best.y ? slot : best), existing[0]);
  let node = root;
  const tinted = (id: string, tint: DsaHighlight) =>
    bslotScene(existing.map((slot) => ({ ...slot, tint: slot.id === id ? tint : undefined })), chain);
  t.replaceAll(tinted(node.id, 'gold'));
  while (true) {
    if (node.keys.includes(target)) {
      t.replaceAll(tinted(node.id, 'green'));
      t.say(foundCaption);
      return t.steps;
    }
    const { next, index } = descendBslot(existing, node, target);
    if (!next) {
      t.say(`${target} is not in the tree.`);
      return t.steps;
    }
    t.say(descendCaption(index, node));
    node = next;
    t.replaceAll(tinted(node.id, 'gold'));
  }
}

function btreeSearch(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [30])[0];
  const existing = slotsFromScene(base);
  const t = track(existing.length > 0 ? base : bslotScene([]));
  if (existing.length === 0) {
    t.say(`Search ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Search ${target}: compare at the root.`);
  return descendSearch(
    t,
    existing,
    target,
    false,
    `Found ${target} in the node — each level is one wide comparison.`,
    (index) => `Descend to the ${index === -1 ? 'rightmost' : 'next'} child.`,
  );
}

/** The shallowest slot — the root of the slot tree. */
function topSlot(slots: BSlot[]): BSlot {
  return slots.reduce((best, slot) => (slot.y < best.y ? slot : best), slots[0]);
}

/**
 * Delete a key from the slot model: splice it from the owning leaf, then
 * redistribute so every node holds between one and `max` keys, then rebuild
 * separators from leaf minima and relayout.
 */
function bslotDelete(slots: BSlot[], value: number): { slots: BSlot[]; note: string; removed: boolean } {
  const copy = slots.map((slot) => ({ ...slot, keys: [...slot.keys] }));
  // Separators are copies of data keys; only a leaf can own the key.
  const owner = copy.find((slot) => !copy.some((entry) => entry.parent === slot.id) && slot.keys.includes(value));
  if (!owner) return { slots: copy, note: `${value} is not in the tree.`, removed: false };
  owner.keys = owner.keys.filter((key) => key !== value);
  redistribute(copy);
  let out = rebuildSeparators(copy);
  // Rebuild can re-empty internal nodes left with a single kid; redistribute
  // and rebuild again until the shape stops changing.
  for (let round = 0; round < 32; round += 1) {
    const before = out.map((slot) => `${slot.id}:${slot.keys.join()}:${slot.parent}`).join('|');
    redistribute(out);
    out = rebuildSeparators(out);
    const after = out.map((slot) => `${slot.id}:${slot.keys.join()}:${slot.parent}`).join('|');
    if (before === after) break;
  }
  return { slots: out, note: `Remove ${value}; underfull nodes merge away, separators rebuild.`, removed: true };
}

/**
 * Delete cleanup: splice every empty non-root node. A leaf with no keys is
 * simply removed; an empty internal node lifts its kids onto the grandparent.
 * Separators are rebuilt from leaf minima afterwards, so no key ever moves
 * between nodes — the data only ever shrinks by the one deleted key.
 */
function redistribute(slots: BSlot[]): void {
  if (slots.length === 0) return;
  for (let round = 0; round < 256; round += 1) {
    const under = slots.find((slot) => slot !== topSlot(slots) && slot.keys.length === 0);
    if (!under) break;
    for (const kid of slots.filter((entry) => entry.parent === under.id)) kid.parent = under.parent;
    slots.splice(slots.indexOf(under), 1);
  }
  const root = topSlot(slots);
  if (root.keys.length === 0) {
    const kids = slots.filter((entry) => entry.parent === root.id);
    if (kids.length === 1) {
      kids[0].parent = undefined;
      slots.splice(slots.indexOf(root), 1);
    } else {
      slots.length = 0;
    }
  }
}

/** Subtree minimum per slot, computed deepest-first so kids are seen before parents. */
function slotMins(slots: BSlot[]): Map<string, number> {
  const order = [...slots].sort((a, b) => b.y - a.y);
  const min = new Map<string, number>();
  for (const slot of order) {
    const kids = slots.filter((entry) => entry.parent === slot.id);
    if (kids.length === 0) {
      min.set(slot.id, slot.keys[0]);
      continue;
    }
    let best = Infinity;
    for (const kid of kids) {
      const m = min.get(kid.id);
      if (m !== undefined && m < best) best = m;
    }
    min.set(slot.id, best);
  }
  return min;
}

/** A slot's children in key order — by subtree minimum, never by stale cx. */
function orderedKids(slots: BSlot[], id: string): BSlot[] {
  const mins = slotMins(slots);
  return slots
    .filter((slot) => slot.parent === id)
    .sort((a, b) => (mins.get(a.id) ?? 0) - (mins.get(b.id) ?? 0));
}

/** Re-derive internal separators from leaf minima and re-layout every slot. */
function rebuildSeparators(slots: BSlot[]): BSlot[] {
  const mins = slotMins(slots);
  const rebuilt = slots.map((slot) => {
    const kids = orderedKids(slots, slot.id);
    if (kids.length === 0) return slot;
    return { ...slot, keys: kids.slice(1).map((kid) => mins.get(kid.id) as number) };
  });
  return relayoutSlots(rebuilt, mins);
}

/** Re-space the tree after deletes: leaves evenly across the stage, depth-compressed rows. */
function relayoutSlots(slots: BSlot[], mins: Map<string, number>): BSlot[] {
  if (slots.length === 0) return slots;
  const leaves = slots
    .filter((slot) => !slots.some((entry) => entry.parent === slot.id))
    .sort((a, b) => (mins.get(a.id) ?? 0) - (mins.get(b.id) ?? 0));
  const gap = leaves.length > 1 ? Math.min(140, (STAGE_W - 240) / (leaves.length - 1)) : 0;
  const cxOf = new Map<string, number>();
  leaves.forEach((leaf, index) => cxOf.set(leaf.id, 120 + index * gap));
  const depth = new Map<string, number>();
  const root = topSlot(slots);
  depth.set(root.id, 0);
  let frontier = [root];
  let d = 0;
  while (frontier.length > 0) {
    d += 1;
    const next: BSlot[] = [];
    for (const slot of frontier) {
      for (const kid of slots.filter((entry) => entry.parent === slot.id)) {
        depth.set(kid.id, d);
        next.push(kid);
      }
    }
    frontier = next;
  }
  const maxDepth = Math.max(1, d - 1);
  const rowGap = Math.min(120, 400 / maxDepth);
  for (const slot of slots) {
    const kids = slots.filter((entry) => entry.parent === slot.id);
    const own = cxOf.get(slot.id);
    if (own === undefined && kids.length > 0) {
      const kidCxs = kids.map((kid) => cxOf.get(kid.id) ?? 0);
      cxOf.set(slot.id, (Math.min(...kidCxs) + Math.max(...kidCxs)) / 2);
    }
    slot.cx = cxOf.get(slot.id) ?? slot.cx;
    slot.y = 90 + (depth.get(slot.id) ?? 0) * rowGap;
  }
  return slots;
}

/**
 * Print: list the leaves left to right. In this model every key lives in a
 * leaf, so the leaf order is the tree's key order.
 */
function slotDumpDemo(base: DsaObject[], chain: boolean, label: string): DsaStep[] {
  const slots = slotsFromScene(base);
  const t = track(slots.length > 0 ? base : bslotScene([], chain));
  if (slots.length === 0) {
    t.say(`Print: the ${label} is empty.`);
    return t.steps;
  }
  const mins = slotMins(slots);
  const leaves = slots
    .filter((slot) => !slots.some((entry) => entry.parent === slot.id))
    .sort((a, b) => (mins.get(a.id) ?? 0) - (mins.get(b.id) ?? 0));
  t.say(`Print ${label}: leaves hold every key, read left to right.`);
  const seen: number[] = [];
  for (const leaf of leaves) {
    seen.push(...leaf.keys);
    const tinted = slots.map((slot) => ({ ...slot, tint: slot.id === leaf.id ? ('green' as DsaHighlight) : undefined }));
    t.replaceAll(bslotScene(tinted, chain));
    t.say(`Leaf [${leaf.keys.join(', ')}] — so far: ${seen.join(' ')}`);
  }
  t.say(`Printed: ${seen.join(' ')}`);
  return t.steps;
}

/** Delete demo shared by the B-tree and B+ specs. */
function deleteSlotDemo(values: number[], base: DsaObject[], chain: boolean, title: string): DsaStep[] {
  const target = valuesOr(values, [30])[0];
  const existing = slotsFromScene(base);
  const t = track(existing.length > 0 ? base : bslotScene([], chain));
  if (existing.length === 0) {
    t.say(`Delete ${target}: the ${title.toLowerCase()} is empty.`);
    return t.steps;
  }
  t.say(`Delete ${target}: splice it out, then merge underfull nodes.`);
  const { slots, note, removed } = bslotDelete(existing, target);
  t.replaceAll(bslotScene(slots, chain));
  t.say(removed ? note : `${target} is not in the tree — nothing to delete.`);
  return t.steps;
}

function btreeDelete(values: number[], base: DsaObject[]): DsaStep[] {
  return deleteSlotDemo(values, base, false, 'B-tree');
}

function bplusDelete(values: number[], base: DsaObject[]): DsaStep[] {
  return deleteSlotDemo(values, base, true, 'B+ tree');
}

/** Clear demo shared by the B-tree and B+ specs. */
function clearSlotsDemo(base: DsaObject[], chain: boolean, title: string): DsaStep[] {
  const t = track(base.length > 0 ? base : bslotScene([], chain));
  t.say(`Clear ${title.toLowerCase()}: drop every node.`);
  t.replaceAll(bslotScene([], chain));
  t.say(`${title} cleared — an empty scene.`);
  return t.steps;
}

function btreeClear(_values: number[], base: DsaObject[]): DsaStep[] {
  return clearSlotsDemo(base, false, 'The B-tree');
}

function bplusClear(_values: number[], base: DsaObject[]): DsaStep[] {
  return clearSlotsDemo(base, true, 'The B+ tree');
}

export const btree: DsaSpec = {
  ...requireDsaSpecMeta('btree'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n)'],
    ['search', 'O(log n)'],
    ['split', 'O(1) per node'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'if (node.full) splitAndPromote(node);', demo: btreeInsert },
    { id: 'search', label: 'Search value', code: 'search(root, key); // compare per node, descend', demo: btreeSearch },
    { id: 'print', label: 'Print leaves', code: 'walk the leaves left to right;', demo: (_v, base) => slotDumpDemo(base, false, 'tree') },
    { id: 'delete', label: 'Delete value', code: 'splice; merge underfull nodes; rebuild separators;', demo: btreeDelete },
    { id: 'clear', label: 'Clear tree', code: 'drop every node;', demo: btreeClear },
  ],
  options: [B_ORDER_GROUP, B_PREEMPT_GROUP],
  quiz: [
    {
      question: 'How many keys can a node of order 3 hold?',
      options: ['2', '3', '4'],
      answer: 0,
      explanation: 'Order m caps a node at m − 1 keys; the moment a third arrives the node splits.',
    },
    {
      question: 'When a B-tree node overflows, what happens?',
      options: ['It splits and promotes the middle key', 'It merges with a sibling', 'The whole tree is rebuilt'],
      answer: 0,
      explanation: 'Splitting keeps every leaf at the same depth, which is what bounds the tree height.',
    },
    {
      question: 'Raising the degree from 3 to 7 does what to the tree’s height?',
      options: ['Shallows it — height ≈ log m n', 'Deepens it', 'Leaves it unchanged'],
      answer: 0,
      explanation: 'More keys per node means each level covers more of the key space, so the same n needs fewer levels.',
    },
    {
      question: 'What is the minimum number of keys in a non-root B-tree node of order m?',
      options: ['⌈m/2⌉ − 1', '0', 'm − 1'],
      answer: 0,
      explanation: 'Nodes stay at least half full; underfull nodes are merged or borrowed from on delete.',
    },
    {
      question: 'Where do all leaves of a B-tree sit?',
      options: ['At the same depth', 'At varying depths', 'Only at the root'],
      answer: 0,
      explanation: 'Split-on-overflow keeps the tree perfectly balanced — every leaf is one level below the root path.',
    },
    {
      question: 'What does a B-tree search compare at each node?',
      options: ['The key against the node keys, then descends the matching child range', 'Only the first key', 'A hash of the key'],
      answer: 0,
      explanation: 'Each node is a small sorted array; the comparison locates the child interval to descend into.',
    },
    {
      question: 'What happens on delete in a B-tree?',
      options: ['Splice the key; underfull nodes merge or borrow, separators rebuild', 'The whole tree is rebuilt', 'Nothing — deletes are ignored'],
      answer: 0,
      explanation: 'The delete demo narrates splice, merge underfull nodes, and separator rebuilds.',
    },
    {
      question: 'Why do B-trees fan out so wide?',
      options: ['Fewer levels means fewer node accesses — the design target is block storage', 'To keep the tree unbalanced', 'To store values in internal nodes'],
      answer: 0,
      explanation: 'High fan-out (order 3–7 in the demo) minimises tree height, which is what databases read in blocks.',
    },
  ],
  initial: { objects: [], caption: 'An empty B-tree — pick a max degree, then insert.', opId: 0 },
};

/* ---------------------------------- B+ tree --------------------------------- */

/** B+ insert: same split as the B-tree, but the promoted key is copied up and leaves chain. */
function bplusInsert(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  return insertSlotDemo(
    values,
    base,
    { chain: true, title: 'B+ tree', empty: 'stores every value in the leaves; internal nodes only guide', preemptive: false },
    options,
  );
}

function bplusSearch(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [30])[0];
  const existing = slotsFromScene(base);
  const t = track(existing.length > 0 ? base : bslotScene([], true));
  if (existing.length === 0) {
    t.say(`Search ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Search ${target}: separators route, leaves answer.`);
  return descendSearch(
    t,
    existing,
    target,
    true,
    `Found ${target} — a range scan would keep walking the leaf chain.`,
    (index, node) => `Follow separator ${node.keys[index === -1 ? node.keys.length - 1 : index]} to the ${index === -1 ? 'rightmost' : 'next'} leaf.`,
  );
}

export const bplus: DsaSpec = {
  ...requireDsaSpecMeta('bplus'),
  acceptsValues: true,
  complexity: [
    ['insert', 'O(log n)'],
    ['search', 'O(log n)'],
    ['range scan', 'O(log n + k)'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'leaf.insert(k); if (leaf.full) splitAndCopyUp(leaf);', demo: bplusInsert },
    { id: 'search', label: 'Search value', code: 'leaf = descend(root, key); // separators only', demo: bplusSearch },
    { id: 'print', label: 'Print leaves', code: 'walk the leaves left to right;', demo: (_v, base) => slotDumpDemo(base, true, 'tree') },
    { id: 'delete', label: 'Delete value', code: 'splice the leaf; merge underfull leaves;', demo: bplusDelete },
    { id: 'clear', label: 'Clear tree', code: 'drop every node and the leaf chain;', demo: bplusClear },
  ],
  options: [B_ORDER_GROUP],
  quiz: [
    {
      question: 'Where does a B+ tree store all values?',
      options: ['In the leaves only', 'In internal nodes only', 'In every node'],
      answer: 0,
      explanation: 'Internal nodes are pure separators, so every search walks the same depth to a leaf.',
    },
    {
      question: 'Why are B+ tree leaves linked into a chain?',
      options: ['Range scans can walk leaf to leaf', 'To balance the tree', 'To speed up splits'],
      answer: 0,
      explanation: 'Once the first key in a range is found, the chain makes the rest of the scan sequential.',
    },
    {
      question: 'What do B+ tree internal nodes store?',
      options: ['Separator keys only — no values', 'All values', 'Node colours'],
      answer: 0,
      explanation: 'Internal nodes are pure routing; every value lives in a leaf, so searches always walk to the same depth.',
    },
    {
      question: 'Cost of a B+ tree range scan for k keys?',
      options: ['O(log n + k)', 'O(n)', 'O(k log n)'],
      answer: 0,
      explanation: 'One descent finds the first key; the leaf chain then makes the remaining k−1 steps sequential.',
    },
    {
      question: 'When a B+ leaf overflows on insert, what is promoted up?',
      options: ['A copy of the splitting key — the leaf keeps it too', 'The key, moved out of the leaf', 'Nothing'],
      answer: 0,
      explanation: 'B+ splits copy the separator upward (splitAndCopyUp); the B-tree proper moves it.',
    },
    {
      question: 'Why does every B+ search end at a leaf?',
      options: ['Values live only in leaves; internal nodes only route', 'Leaves are the only nodes drawn', 'Searches are depth-limited'],
      answer: 0,
      explanation: 'Separators guide the descent; the leaf holds the answer, which also equalises search cost.',
    },
    {
      question: 'What does B+ delete do to an underfull leaf?',
      options: ['Merge it with a sibling (or redistribute), rebuilding separators', 'Delete the whole subtree', 'Leave it underfull'],
      answer: 0,
      explanation: 'The delete demo splices the leaf, then merges underfull leaves to keep occupancy sane.',
    },
  ],
  initial: { objects: [], caption: 'An empty B+ tree.', opId: 0 },
};

/* ----------------------------------- Trie ----------------------------------- */

interface TNode {
  id: string;
  label: string;
  x: number;
  y: number;
  parent?: string;
  tint?: DsaHighlight;
}

/** The demo words a blank Words field falls back to, UBC-style. */
const WORDS_FIELD: DsaField = { id: 'words', label: 'Words', placeholder: 'cat car dog', fallback: 'cat car dog' };

/** The Words field split into words; the fallback applies when it is blank. */
function wordsOf(fields: DsaFieldValues): string[] {
  return fieldText(fields, WORDS_FIELD)
    .split(/[\s,]+/)
    .filter((word) => word !== '');
}

/** Trie/radix nodes as letter-labelled circles with parent edges. */
function trieScene(nodes: TNode[], radius: number): DsaObject[] {
  const out: DsaObject[] = [];
  for (const node of nodes) {
    if (node.parent === undefined) continue;
    const parent = nodes.find((entry) => entry.id === node.parent);
    if (!parent) continue;
    out.push(line(`e${node.id}`, parent.x, parent.y, node.x, node.y));
  }
  for (const node of nodes) {
    out.push(circle(`n${node.id}`, node.x, node.y, radius, { label: node.label, highlight: node.tint ?? null }));
  }
  return out;
}

const TRIE_LAYOUT = { x0: 90, y0: 270, dx: 140, dy: 110 };

/** Build trie nodes from a word list, laying each path out by depth and branch. */
function buildTrie(words: string[]): TNode[] {
  const nodes: TNode[] = [{ id: 'root', label: '∅', x: TRIE_LAYOUT.x0, y: TRIE_LAYOUT.y0 }];
  const childOf = (parent: string, ch: string) => nodes.find((node) => node.parent === parent && node.label === ch);
  for (const word of words) {
    let parent = 'root';
    for (let depth = 0; depth < word.length; depth += 1) {
      const ch = word[depth];
      const existing = childOf(parent, ch);
      if (existing) {
        parent = existing.id;
        continue;
      }
      const siblings = nodes.filter((node) => node.parent === parent);
      const id = `${parent}.${ch}`;
      nodes.push({
        id,
        label: ch,
        x: TRIE_LAYOUT.x0 + (depth + 1) * TRIE_LAYOUT.dx,
        y: TRIE_LAYOUT.y0 + (siblings.length - siblings.length / 2) * TRIE_LAYOUT.dy,
        parent,
      });
      parent = id;
    }
    const end = nodes.find((node) => node.id === parent);
    if (end) end.tint = 'green';
  }
  return nodes;
}

/**
 * Read the words back from a trie scene. Node ids encode the path (`root.c.a.t`),
 * so a word is the id suffix of any leaf node.
 */
function trieWordsFromScene(objects: DsaObject[]): string[] {
  const ids = objects
    .filter((object) => object.kind === 'circle')
    .map((object) => object.id.slice(1))
    .filter((id) => id !== 'root');
  const words: string[] = [];
  for (const id of ids) {
    const extended = ids.some((other) => other !== id && other.startsWith(`${id}.`));
    if (!extended) words.push(id.split('.').slice(1).join(''));
  }
  return words.filter((word) => word !== '');
}

/**
 * Read the words back from a radix scene. Node ids do not encode full words, so
 * walk the edge structure and concatenate the labels along each root-to-leaf path.
 */
function radixWordsFromScene(objects: DsaObject[]): string[] {
  const circles = objects.filter((object) => object.kind === 'circle');
  const labelOf = new Map(circles.map((object) => [object.id.slice(1), object.label ?? '']));
  const edges = objects.filter((object) => object.kind === 'line' && object.id.startsWith('e'));
  const parentOf = new Map<string, string>();
  for (const edge of edges) {
    const child = edge.id.slice(1);
    const parent = circles.find(
      (object) => Math.abs(object.x - edge.x) < 2 && Math.abs(object.y - edge.y) < 2,
    );
    if (parent) parentOf.set(child, parent.id.slice(1));
  }
  const pathOf = new Map<string, string>();
  for (const circle of circles) {
    const id = circle.id.slice(1);
    if (id === 'root') {
      pathOf.set(id, '');
      continue;
    }
    const parent = parentOf.get(id);
    const label = labelOf.get(id) ?? '';
    pathOf.set(id, parent ? `${pathOf.get(parent) ?? ''}${label}` : label);
  }
  const hasChild = new Set(parentOf.values());
  return circles
    .filter((circle) => !hasChild.has(circle.id.slice(1)) && circle.id.slice(1) !== 'root')
    .map((circle) => pathOf.get(circle.id.slice(1)) ?? '')
    .filter((word) => word !== '');
}

/** Insert the given words one by one, skipping ones already held; rebuild the scene each time. */
function insertWordsDemo(
  t: ReturnType<typeof track>,
  existing: string[],
  build: (words: string[]) => TNode[],
  radius: number,
  words: string[],
  caption: (word: string) => string,
): void {
  let current = [...existing];
  for (const word of words) {
    if (current.includes(word)) continue;
    current = [...current, word];
    t.replaceAll(trieScene(build(current), radius));
    t.say(caption(word));
  }
}

function trieInsert(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const existing = trieWordsFromScene(base);
  const t = track(base.length > 0 ? base : trieScene(buildTrie([]), 22));
  t.say(existing.length > 0 ? `The trie holds ${existing.join(', ')}.` : 'An empty trie: just the root.');
  insertWordsDemo(t, existing, buildTrie, 22, wordsOf(fields), (word) => `Insert "${word}": walk the path and mark the end.`);
  return t.steps;
}

function trieSearch(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const prefix = wordsOf(fields)[0] ?? '';
  const nodes = buildTrie(trieWordsFromScene(base));
  const t = track(trieScene(nodes, 22));
  // Node ids encode the path one character per segment (`root.c.a.t`), so the
  // prefix's path is the chain of ids built one character at a time.
  const pathIds = new Set<string>();
  let cursor = 'root';
  for (const ch of prefix) {
    cursor += `.${ch}`;
    pathIds.add(cursor);
  }
  const onPath = nodes.filter((node) => pathIds.has(node.id));
  t.say(`Prefix search "${prefix}": walk its characters and see where the walk lands.`);
  if (onPath.length === 0) {
    t.say(`"${prefix}" does not prefix any stored word — the walk fell off the trie.`);
    return t.steps;
  }
  t.replaceAll(
    trieScene(
      nodes.map((node) => ({ ...node, tint: onPath.some((entry) => entry.id === node.id) ? ('gold' as const) : node.tint })),
      22,
    ),
  );
  t.say(`"${prefix}" prefixes the words that share it; no word-end mark was needed.`);
  return t.steps;
}

function trieRemove(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const existing = trieWordsFromScene(base);
  const t = track(base.length > 0 ? base : trieScene(buildTrie([]), 22));
  const word = wordsOf(fields).find((candidate) => existing.includes(candidate));
  if (!word) {
    t.say('Remove: none of the typed words is in the trie — nothing to unlink.');
    return t.steps;
  }
  const rest = existing.filter((held) => held !== word);
  t.replaceAll(trieScene(buildTrie(rest), 22));
  t.say(
    `Remove "${word}": unmark the word-end and prune the dead path — ${rest.length > 0 ? `${rest.join(', ')} remain.` : 'the trie is empty again.'}`,
  );
  return t.steps;
}

export const trie: DsaSpec = {
  ...requireDsaSpecMeta('trie'),
  fields: [WORDS_FIELD],
  complexity: [
    ['insert', 'O(m)'],
    ['search', 'O(m)'],
    ['remove', 'O(m)'],
    ['prefix search', 'O(m)'],
  ],
  operations: [
    { id: 'insert', label: 'Insert words', code: 'for (const ch of word) node = node.children[ch] ??= new Node();', demo: trieInsert },
    { id: 'search', label: 'Search prefix', code: 'walk(prefix) lands on a node → the prefix exists;', demo: trieSearch },
    { id: 'remove', label: 'Remove word', code: 'walk the word, unmark the end, prune dead nodes;', demo: trieRemove },
  ],
  quiz: [
    {
      question: 'What does searching a length-m word in a trie cost?',
      options: ['O(m) — one node per character', 'O(m log n)', 'O(n) in the number of words'],
      answer: 0,
      explanation: 'The walk descends exactly m levels; the word count never enters the cost.',
    },
    {
      question: 'When does a prefix search succeed?',
      options: ['When the character walk lands on an existing node', 'Only when a word-end mark is found', 'Only from the root’s children'],
      answer: 0,
      explanation: 'Word-end marks distinguish full words from prefixes; the prefix itself just needs the walk to land.',
    },
    {
      question: 'How do "cat" and "car" share structure in a trie?',
      options: ['They share the c→a→ path and branch at the last character', 'They share nothing', 'They share the root only'],
      answer: 0,
      explanation: 'Common prefixes are stored once; the divergence point is where the child nodes split.',
    },
    {
      question: 'What marks that a node completes a word?',
      options: ['A word-end mark on the node', 'A special ∅ character', 'Its depth'],
      answer: 0,
      explanation: 'Without the mark, "car" and the prefix "ca" would be indistinguishable; insert sets it, remove clears it.',
    },
    {
      question: 'What does removing a word do to dead nodes?',
      options: ['Prunes nodes that no longer end or prefix any word', 'Keeps them forever', 'Rebuilds the whole trie'],
      answer: 0,
      explanation: 'The remove demo unmarks the end, then prunes dead nodes so the trie does not accumulate garbage.',
    },
    {
      question: 'Insert cost for a word of length m?',
      options: ['O(m) — one node walk per character', 'O(m log n)', 'O(total characters stored)'],
      answer: 0,
      explanation: 'The walk descends one level per character, creating nodes only where the path is new.',
    },
    {
      question: 'What is the main memory cost of a plain trie?',
      options: ['One node per character prefix — sparse chains multiply nodes', 'Nodes store full words', 'It stores no prefixes'],
      answer: 0,
      explanation: 'Single-child chains are the waste a compressed (radix) trie collapses away.',
    },
  ],
  initial: { objects: trieScene(buildTrie([]), 22), caption: 'An empty trie: just the root.', opId: 0 },
};

/* ----------------------------- Compressed trie ------------------------------ */

/** Length of the shared prefix between two labels. */
function radixSharedPrefix(a: string, b: string): number {
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared += 1;
  return shared;
}

/** Hang a fresh labelled child under `parent` for the word remainder. */
function radixCreateNode(nodes: TNode[], parent: string, remaining: string): string {
  const siblings = nodes.filter((node) => node.parent === parent);
  const id = `${parent}.${remaining[0]}`;
  nodes.push({
    id,
    label: remaining,
    x: 90 + nodes.length * 60,
    y: 270 + (siblings.length - siblings.length / 2) * 90,
    parent,
    tint: 'green',
  });
  return id;
}

/** The word ends inside a longer label: shrink the label and hang the tail below it. */
function radixShrinkLabel(nodes: TNode[], existing: TNode, remaining: string, shared: number): void {
  nodes.push({
    id: `${existing.id}.tail`,
    label: existing.label.slice(shared),
    x: existing.x + 60,
    y: existing.y + 50,
    parent: existing.id,
  });
  existing.label = remaining;
  existing.tint = 'green';
}

/** Partial overlap: split the label at the shared prefix and hang both remainders below. */
function radixSplitOverlap(nodes: TNode[], existing: TNode, remaining: string, shared: number): string {
  const tailLabel = existing.label.slice(shared);
  existing.label = existing.label.slice(0, shared);
  nodes.push({
    id: `${existing.id}.tail`,
    label: tailLabel,
    x: existing.x + 60,
    y: existing.y + 50,
    parent: existing.id,
  });
  const fresh: TNode = {
    id: `${existing.id}.${remaining[shared]}`,
    label: remaining.slice(shared),
    x: existing.x + 60,
    y: existing.y - 50,
    parent: existing.id,
    tint: 'green',
  };
  nodes.push(fresh);
  return fresh.id;
}

type RadixChildLookup = (parent: string, ch: string) => TNode | undefined;

/** Place one word: descend while labels are prefixes, split or create at the first divergence. */
function radixPlaceWord(nodes: TNode[], childOf: RadixChildLookup, word: string): void {
  let parent = 'root';
  let depth = 0;
  let placed = false;
  while (!placed) {
    const remaining = word.slice(depth);
    const existing = childOf(parent, remaining[0]);
    if (!existing) {
      parent = radixCreateNode(nodes, parent, remaining);
      placed = true;
      continue;
    }
    const shared = radixSharedPrefix(existing.label, remaining);
    if (shared === existing.label.length && shared === remaining.length) {
      // Exact match: the word ends here.
      existing.tint = 'green';
      parent = existing.id;
      placed = true;
    } else if (shared === existing.label.length) {
      // The existing label is a prefix of the new word: descend.
      parent = existing.id;
      depth += shared;
    } else if (shared === remaining.length) {
      // The new word is a prefix of the existing label: split off the tail.
      radixShrinkLabel(nodes, existing, remaining, shared);
      parent = existing.id;
      placed = true;
    } else {
      parent = radixSplitOverlap(nodes, existing, remaining, shared);
      placed = true;
    }
  }
}

/** Build a radix tree from words: shared prefixes collapse into one labelled node. */
function buildRadix(words: string[]): TNode[] {
  const nodes: TNode[] = [{ id: 'root', label: '∅', x: 90, y: 270 }];
  const childOf: RadixChildLookup = (parent, ch) => nodes.find((node) => node.parent === parent && node.label[0] === ch);
  for (const word of words) radixPlaceWord(nodes, childOf, word);
  return nodes;
}

function radixInsert(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const existing = radixWordsFromScene(base);
  const t = track(base.length > 0 ? base : trieScene(buildRadix([]), 26));
  t.say(existing.length > 0 ? `The radix tree holds ${existing.join(', ')}.` : 'An empty radix tree: just the root.');
  insertWordsDemo(t, existing, buildRadix, 26, wordsOf(fields), (word) => `Insert "${word}": shared prefixes collapse into one node.`);
  return t.steps;
}

function radixSearch(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const prefix = wordsOf(fields)[0] ?? '';
  const words = radixWordsFromScene(base);
  const nodes = buildRadix(words);
  const t = track(trieScene(nodes, 26));
  t.say(`Prefix "${prefix}": match it against the node labels in as few hops as the tree has.`);
  if (!words.some((word) => word.startsWith(prefix))) {
    t.say(`"${prefix}" does not prefix any stored word — no label matches.`);
    return t.steps;
  }
  // A label on the path either extends past the prefix or is a prefix of it.
  const onPath = nodes.filter((node) => node.id !== 'root' && (node.label.startsWith(prefix) || prefix.startsWith(node.label)));
  t.replaceAll(
    trieScene(
      nodes.map((node) => ({ ...node, tint: onPath.some((entry) => entry.id === node.id) ? ('gold' as const) : node.tint })),
      26,
    ),
  );
  t.say('Radix tries trade node count for longer labels; lookups stay O(m).');
  return t.steps;
}

function radixRemove(_values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const existing = radixWordsFromScene(base);
  const t = track(base.length > 0 ? base : trieScene(buildRadix([]), 26));
  const word = wordsOf(fields).find((candidate) => existing.includes(candidate));
  if (!word) {
    t.say('Remove: none of the typed words is in the radix tree — nothing to unlink.');
    return t.steps;
  }
  const rest = existing.filter((held) => held !== word);
  t.replaceAll(trieScene(buildRadix(rest), 26));
  t.say(
    `Remove "${word}": unmark the word-end and rebuild the collapsed labels — ${rest.length > 0 ? `${rest.join(', ')} remain.` : 'the tree is empty again.'}`,
  );
  return t.steps;
}

export const compressedTrie: DsaSpec = {
  ...requireDsaSpecMeta('compressed-trie'),
  fields: [WORDS_FIELD],
  complexity: [
    ['insert', 'O(m)'],
    ['search', 'O(m)'],
    ['memory', 'fewer nodes than a trie'],
  ],
  operations: [
    { id: 'insert', label: 'Insert words', code: 'insert(word); then merge single-child chains;', demo: radixInsert },
    { id: 'search', label: 'Search prefix', code: 'match the prefix against labels in one hop;', demo: radixSearch },
    { id: 'remove', label: 'Remove word', code: 'unmark the end; merge labels that lose their branch;', demo: radixRemove },
  ],
  quiz: [
    {
      question: 'What does a radix trie compress?',
      options: ['Chains of single-child nodes into multi-character labels', 'Words into bitmasks', 'Leaves into a sorted array'],
      answer: 0,
      explanation: 'Merging unary chains cuts node count while keeping prefix lookups proportional to word length.',
    },
    {
      question: 'What does a radix trie edge label hold?',
      options: ['A multi-character string for a collapsed single-child chain', 'One character', 'A word frequency'],
      answer: 0,
      explanation: 'Unary chains become one labelled edge, so a walk consumes several characters per hop.',
    },
    {
      question: 'Search cost for a length-m word in a radix trie?',
      options: ['O(m) — label matching, never more hops than characters', 'O(m²)', 'O(number of words)'],
      answer: 0,
      explanation: 'The complexity table lists insert/search O(m); collapsing chains cuts nodes, not the asymptotics.',
    },
    {
      question: 'What happens to labels when a word is removed?',
      options: ['Labels that lose their branch are merged or split back', 'Labels stay untouched', 'The tree is rebuilt from all words'],
      answer: 0,
      explanation: 'The remove demo unmarks the end, then rebuilds collapsed labels — a branch point may need re-splitting.',
    },
    {
      question: 'When is a compressed trie worth it over a plain trie?',
      options: ['When many words share long prefixes and node count matters', 'When words are all one character', 'Never'],
      answer: 0,
      explanation: 'Merging unary chains cuts the memory the complexity table calls "fewer nodes than a trie".',
    },
    {
      question: 'What does a prefix search match against?',
      options: ['Edge labels, one hop per label', 'Individual characters only', 'The word list'],
      answer: 0,
      explanation: 'The search demo matches the prefix against labels in one hop each; landing on a node means the prefix exists.',
    },
    {
      question: 'Do "cat" and "cot" share a label in a radix trie of {cat, cot, dog}?',
      options: ['No — they diverge at the second character, so labels split there', 'Yes, one shared "c" label only', 'They share "ca"'],
      answer: 0,
      explanation: 'The shared prefix is "c"; after collapsing, the branch at position 1 forces separate labels "at" and "ot".',
    },
  ],
  initial: { objects: trieScene(buildRadix([]), 26), caption: 'An empty radix tree: just the root.', opId: 0 },
};

/* -------------------------------- Splay tree -------------------------------- */

const SPLAY_LAYOUT = layoutFor([{ key: 0, depth: 0, rank: 0 }, { key: 0, depth: 0, rank: 1 }]);

const sameShape = (a: BSTNode | undefined, b: BSTNode | undefined): boolean => {
  if (!a || !b) return a === b;
  return a.key === b.key && sameShape(a.left, b.left) && sameShape(a.right, b.right);
};

/**
 * One rotation lifting the pivot's `side` child above the pivot; returns the
 * new root. Rotations preserve BST order, so the pivot is found by key.
 */
function liftChild(root: BSTNode, pivotKey: number, side: 'left' | 'right'): BSTNode {
  let pivotParent: BSTNode | undefined;
  let pivot: BSTNode | undefined = root;
  while (pivot) {
    if (pivot.key === pivotKey) break;
    pivotParent = pivot;
    pivot = pivotKey < pivot.key ? pivot.left : pivot.right;
  }
  if (!pivot) return root;
  const child = side === 'left' ? pivot.left : pivot.right;
  if (!child) return root;
  if (side === 'left') {
    pivot.left = child.right;
    child.right = pivot;
  } else {
    pivot.right = child.left;
    child.left = pivot;
  }
  if (!pivotParent) return child;
  if (pivotParent.left === pivot) pivotParent.left = child;
  else pivotParent.right = child;
  return root;
}

/**
 * Splay `key` to the root with real rotations: zig-zig/zig-zag pairs (rotate
 * at the grandparent, then at the parent) and a final single zig when the
 * parent is the root. Same in-order sequence, the tree's actual splay shape —
 * not a rebuilt canonical chain.
 */
/** Walk the BST search path for `key`; `path` holds the ancestors, `hit` the node. */
function searchPath(root: BSTNode, key: number): { path: BSTNode[]; hit: BSTNode } {
  const path: BSTNode[] = [];
  let cursor: BSTNode | undefined = root;
  while (cursor && cursor.key !== key) {
    path.push(cursor);
    cursor = key < cursor.key ? cursor.left : cursor.right;
  }
  return { path, hit: cursor as BSTNode };
}

/** One splay step: lift the hit one level pair with the right rotation order. */
function splayStep(out: BSTNode, path: BSTNode[], hit: BSTNode): BSTNode {
  const parent = path[path.length - 1];
  if (path.length === 1) {
    // Zig: the parent is the root, one rotation lifts the hit.
    return liftChild(out, parent.key, parent.left === hit ? 'left' : 'right');
  }
  const grand = path[path.length - 2];
  const hitOnLeft = parent.left === hit;
  const parentOnLeft = grand.left === parent;
  if (hitOnLeft === parentOnLeft) {
    // Zig-zig: the grandparent rotation lifts the parent over the
    // grandparent, then the parent rotation lifts the hit over the parent.
    const lifted = liftChild(out, grand.key, parentOnLeft ? 'left' : 'right');
    return liftChild(lifted, parent.key, hitOnLeft ? 'left' : 'right');
  }
  // Zig-zag: the parent rotation lifts the hit over the parent, then the
  // grandparent rotation lifts the parent over the grandparent.
  const lifted = liftChild(out, parent.key, hitOnLeft ? 'left' : 'right');
  return liftChild(lifted, grand.key, parentOnLeft ? 'left' : 'right');
}

function splayKey(root: BSTNode | undefined, key: number): { root: BSTNode | undefined; found: boolean; moved: boolean } {
  if (!root) return { root: undefined, found: false, moved: false };
  if (!containsKey(root, key)) return { root, found: false, moved: false };
  if (root.key === key) return { root: cloneBST(root), found: true, moved: false };

  let out = cloneBST(root);
  // Each round lifts the hit one level pair; every step strictly reduces the
  // hit's depth, so this terminates with the hit at the root.
  for (;;) {
    const { path, hit } = searchPath(out, key);
    if (path.length === 0) break; // the hit is the root
    out = splayStep(out, path, hit);
  }
  return { root: out, found: true, moved: !sameShape(root, out) };
}

function containsKey(node: BSTNode | undefined, key: number): boolean {
  let cursor = node;
  while (cursor) {
    if (cursor.key === key) return true;
    cursor = key < cursor.key ? cursor.left : cursor.right;
  }
  return false;
}



function splayInsert(values: number[], base: DsaObject[]): DsaStep[] {
  const existing = nodesFromScene(base);
  const t = track(existing ? base : btreeScene([], SPLAY_LAYOUT));
  t.say(existing ? 'The splay tree holds some nodes.' : 'An empty splay tree.');
  insertValues(t, existing, valuesOr(values, [30, 20, 40, 10]), (value) => `Insert ${value} — plain BST insert; the splay happens on access.`);
  return t.steps;
}

function splayToRoot(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [10])[0];
  const { t, existing } = treeTrack(base, SPLAY_LAYOUT);
  if (!existing) {
    t.say(`Splay ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Splay(${target}): rotate it to the root.`);
  const { found, moved } = splayAndShow(t, existing, target);
  t.say(
    !found
      ? `${target} is not in the tree, so there is nothing to splay.`
      : moved
        ? `${target} is root; the in-order sequence is untouched, and recently used keys sit near the top.`
        : `${target} was already the root.`,
  );
  return t.steps;
}

/** Splay `target` to the root and repaint, tinting the hit. Reports whether it was found and moved. */
function splayAndShow(t: ReturnType<typeof track>, existing: BSTNode, target: number): { found: boolean; moved: boolean } {
  const { root, found, moved } = splayKey(existing, target);
  const nodes = flattenTree(root);
  t.replaceAll(btreeScene(nodes.map((node) => ({ ...node, tint: node.key === target ? 'green' : undefined })), layoutFor(nodes)));
  return { found, moved };
}

/** A lookup descends like a BST search, then splays the hit to the root — the access that defines a splay tree. */
function splaySearch(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [10])[0];
  const { t, existing } = treeTrack(base, SPLAY_LAYOUT);
  if (!existing) {
    t.say(`Search ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Search ${target}: compare at each node on the way down.`);
  const { found } = splayAndShow(t, existing, target);
  t.say(
    found
      ? `Found ${target} — splayed to the root, so the next access to it is O(1).`
      : `${target} is not in the tree, so there is nothing to splay.`,
  );
  return t.steps;
}

function splayDelete(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [10])[0];
  const { t, existing } = treeTrack(base, SPLAY_LAYOUT);
  if (!existing) {
    t.say(`Delete ${target}: the tree is empty.`);
    return t.steps;
  }
  t.say(`Delete ${target}: splay it to the root first, so the splice only touches the root.`);
  const { root, found } = splayKey(existing, target);
  if (!root || !found) {
    t.say(`${target} is not in the splay tree — nothing to delete.`);
    return t.steps;
  }
  // The splayed root holds the key: drop it and join its two subtrees.
  const left = root.left;
  const right = root.right;
  let newRoot = left;
  let note: string;
  if (!right) {
    note = 'the root has no right subtree — the left subtree takes over.';
  } else if (!left) {
    newRoot = right;
    note = `the root has no left subtree — ${right.key} becomes the new root.`;
  } else {
    let walker = left;
    while (walker.right) walker = walker.right;
    walker.right = right;
    note = `the right subtree hangs off ${walker.key}, the rightmost node of the left subtree.`;
  }
  const nodes = flattenTree(newRoot);
  t.replaceAll(btreeScene(nodes, layoutFor(nodes)));
  t.say(`Delete ${target}: ${note}`);
  return t.steps;
}

export const splay: DsaSpec = {
  ...requireDsaSpecMeta('splay'),
  acceptsValues: true,
  complexity: [
    ['search', 'O(log n) amortised'],
    ['insert', 'O(log n) amortised'],
    ['delete', 'O(log n) amortised'],
    ['splay', 'O(log n) amortised'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'root = insert(root, v); // plain BST inserts', demo: splayInsert },
    { id: 'search', label: 'Search value', code: 'splay(root, key); // descend, then lift the hit to the root', demo: splaySearch },
    { id: 'print', label: 'Print in order', code: 'inorder(root); // dump the keys', demo: (_v, base) => traversalDemo(base, SPLAY_LAYOUT, 'tree') },
    { id: 'splay', label: 'Splay value to root', code: 'splay(root, key); // rotate at parent, then at root', demo: splayToRoot },
    { id: 'delete', label: 'Delete value', code: 'splay(root, key); then splice the root out.', demo: splayDelete },
  ],
  quiz: [
    {
      question: 'What happens to a node after it is accessed in a splay tree?',
      options: ['It is splayed to the root', 'It stays exactly where it was', 'It is deleted and reinserted'],
      answer: 0,
      explanation: 'Bottom-up rotations lift the accessed node to the root, caching it for the next access.',
    },
    {
      question: 'What is the per-operation cost of a splay tree?',
      options: ['O(log n) amortised', 'O(n) per operation', 'O(1) per operation'],
      answer: 0,
      explanation: 'Individual splays can be O(n), but the amortised cost over any sequence is O(log n).',
    },
    {
      question: 'What do splay rotations preserve?',
      options: ['The in-order (sorted) key sequence', 'Tree height', 'Node depths'],
      answer: 0,
      explanation: 'Rotations are BST-order preserving; the demo notes the same in-order sequence, just a new shape.',
    },
    {
      question: 'Which rotation pattern lifts a node whose parent is the root?',
      options: ['Zig — a single rotation', 'Zig-zig', 'Zig-zag'],
      answer: 0,
      explanation: 'The splay code special-cases the root parent as a zig; deeper hits use zig-zig or zig-zag pairs.',
    },
    {
      question: 'Why is a splay tree called self-adjusting?',
      options: ['Every access restructures the tree toward the root', 'It rebalances on a timer', 'It stores balance factors'],
      answer: 0,
      explanation: 'Access itself is the rebalancing signal — recently used keys end up near the root with no metadata.',
    },
    {
      question: 'What metadata does a splay tree store per node?',
      options: ['None — no ranks, colours or balance factors', 'Black/red colours', 'Height counts'],
      answer: 0,
      explanation: 'The complexity and rotation logic need only keys and pointers; structure comes from the splay itself.',
    },
    {
      question: 'How does splay delete work?',
      options: ['Splay the key to the root, then splice the root out', 'Delete in place with rotations', 'Rebuild without the key'],
      answer: 0,
      explanation: 'The delete demo splays first so the target is the root, where splicing is a simple two-child merge.',
    },
  ],
  initial: { objects: [], caption: 'An empty splay tree.', opId: 0 },
};

/* --------------------------------- Skip list -------------------------------- */

const SKIP_BOTTOM = 400;
const SKIP_ROW_STEP = 100;
const SKIP_TOWER_H = 320;
const SKIP_X0 = 170;
const SKIP_W = 96;
const SKIP_GAP = 54;

/** Column pitch and cell width for a bottom row of `count` cells, so the row fits. */
function skipPitch(count: number) {
  return Math.min(SKIP_W + SKIP_GAP, (STAGE_W - SKIP_X0 - SKIP_W) / Math.max(1, count - 1));
}
function skipCellWidth(count: number) {
  return Math.min(SKIP_W, skipPitch(count) - 8);
}
function skipX(index: number, pitch: number) {
  return SKIP_X0 + index * pitch;
}

/** Row y for a level. The gap shrinks so a deep tower still fits the stage. */
function skipRowY(level: number, rows: number) {
  return SKIP_BOTTOM - level * Math.min(SKIP_ROW_STEP, SKIP_TOWER_H / Math.max(1, rows - 1));
}

/** UBC reads a user-typed bit string: each '1' promotes, each '0' stops. */
const SKIP_FLIPS_FIELD: DsaField = {
  id: 'flips',
  label: 'Coin flips',
  placeholder: '110100',
  fallback: '',
};

interface SkipNode {
  value: number;
  /** How many levels the node participates in (top level = levels − 1). */
  levels: number;
  tint?: DsaHighlight;
}

/** Skip list as per-level rows of cells with horizontal hop edges and a head tower. */
function skipScene(nodes: SkipNode[]): DsaObject[] {
  const rows = Math.max(1, ...nodes.map((node) => node.levels));
  const out: DsaObject[] = [rect('head', 40, skipRowY(rows - 1, rows), 70, skipRowY(0, rows) + 40 - skipRowY(rows - 1, rows), { label: 'H' })];
  for (let level = 0; level < rows; level += 1) {
    const y = skipRowY(level, rows);
    out.push(textObj(`lab${level}`, 2, y + 8, 34, 24, `L${level}`));
    const row = nodes.filter((node) => node.levels > level);
    const pitch = skipPitch(Math.max(1, nodes.length));
    const cellW = skipCellWidth(Math.max(1, nodes.length));
    let leftX = 110;
    row.forEach((node, index) => {
      const x = skipX(index, pitch);
      out.push(line(`h${level}-${index === 0 ? 'h' : index - 1}`, leftX, y + 20, x, y + 20));
      out.push(
        rect(`s${node.value}-${level}`, x, y, cellW, 40, {
          label: String(node.value),
          highlight: node.tint ?? null,
        }),
      );
      leftX = x + cellW;
    });
  }
  return out;
}

/** Read the skip list back from a scene: bottom-row cells give value + levels. */
function skipNodesFromScene(objects: DsaObject[]): SkipNode[] {
  const byValue = new Map<number, number>();
  for (const object of objects) {
    if (object.kind !== 'rect' || !object.id.startsWith('s')) continue;
    const match = /^s(-?\d+)-(\d+)$/.exec(object.id);
    if (!match) continue;
    const value = Number(match[1]);
    const level = Number(match[2]);
    byValue.set(value, Math.max(byValue.get(value) ?? 0, level + 1));
  }
  return [...byValue.entries()]
    .map(([value, levels]) => ({ value, levels }))
    .sort((a, b) => a.value - b.value);
}

/** A deterministic coin flip so the same value always gets the same height. */
function coinLevels(value: number): number {
  // Deterministic pseudo-coin: spread values across levels with a simple mix.
  let levels = 1;
  let mix = (value * 7 + 3) % 11;
  while (levels < 4 && mix % 3 === 0) {
    levels += 1;
    mix = Math.floor(mix / 3);
  }
  return levels;
}

/**
 * Consume the next level decision from the flips bit string: promote while the
 * bit is '1', stop on '0'. A null result means the string ran out and the
 * caller should fall back to the deterministic mix, as UBC falls back to
 * Math.random().
 */
function flipLevels(flips: string, cursor: number): { levels: number | null; cursor: number } {
  let levels = 1;
  let index = cursor;
  while (index < flips.length && flips[index] === '1') {
    levels += 1;
    index += 1;
  }
  if (index >= flips.length) return { levels: null, cursor };
  return { levels, cursor: index + 1 };
}

function skipInsert(values: number[], base: DsaObject[], _options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const existing = skipNodesFromScene(base);
  const t = track(existing.length > 0 ? base : skipScene([]));
  t.say(existing.length > 0 ? `The skip list holds ${existing.map((node) => node.value).join(', ')}.` : 'An empty skip list: the head tower only.');
  const flips = fieldText(fields, SKIP_FLIPS_FIELD).replace(/[^01]/g, '');
  let cursor = 0;
  let current = [...existing];
  valuesOr(values, [5, 15, 25, 35, 45]).forEach((value) => {
    if (current.some((node) => node.value === value)) return;
    const flip = flipLevels(flips, cursor);
    // Report only the promoting run: the bit that stopped it is not a promotion.
    const used = flips.slice(cursor, flip.levels === null ? cursor : flip.cursor - 1);
    cursor = flip.cursor;
    const levels = flip.levels ?? coinLevels(value);
    current = [...current, { value, levels }].sort((a, b) => a.value - b.value);
    t.replaceAll(skipScene(current.map((node) => ({ ...node, tint: node.value === value ? ('gold' as const) : undefined }))));
    t.say(
      `Insert ${value} — ${flip.levels === null ? 'no flips left, so a deterministic coin' : `the flips '${used}'`} give it ${levels} level${levels > 1 ? 's' : ''}.`,
    );
  });
  return t.steps;
}

function skipSearch(values: number[], base: DsaObject[], _options: DsaOptions, _fields: DsaFieldValues): DsaStep[] {
  const target = valuesOr(values, [35])[0];
  const nodes = skipNodesFromScene(base);
  const t = track(skipScene(nodes));
  t.say(`Search ${target}: start at the head on the top level.`);
  const path = (tinted: Record<number, DsaHighlight>) =>
    skipScene(nodes.map((node) => ({ ...node, tint: tinted[node.value] })));
  // Hop right on high levels, drop when the next hop would overshoot.
  const tinted: Record<number, DsaHighlight> = {};
  let level = Math.max(0, ...nodes.map((node) => node.levels)) - 1;
  let found = false;
  while (level >= 0) {
    const row = nodes.filter((node) => node.levels > level);
    let last: SkipNode | undefined;
    for (const node of row) {
      if (node.value < target) {
        tinted[node.value] = 'gold';
        last = node;
      } else if (node.value === target) {
        tinted[node.value] = 'green';
        found = true;
        break;
      } else {
        break;
      }
    }
    t.replaceAll(path({ ...tinted }));
    if (found) {
      t.say(`L${level}: found ${target} — ${last ? `hopped past ${last.value}, ` : ''}landed in one drop.`);
      return t.steps;
    }
    level -= 1;
  }
  t.say(`${target} is not in the skip list.`);
  return t.steps;
}

function skipRemove(values: number[], base: DsaObject[], _options: DsaOptions, _fields: DsaFieldValues): DsaStep[] {
  const target = valuesOr(values, [25])[0];
  const nodes = skipNodesFromScene(base);
  const t = track(skipScene(nodes));
  const found = nodes.find((node) => node.value === target);
  if (!found) {
    t.say(`Remove ${target}: the hop-and-drop walk never lands on it — nothing to unlink.`);
    return t.steps;
  }
  t.replaceAll(skipScene(nodes.map((node) => ({ ...node, tint: node.value === target ? ('green' as const) : undefined }))));
  t.say(`Remove ${target}: landed on the bottom-level walk — unlink it from all ${found.levels} level${found.levels > 1 ? 's' : ''}.`);
  t.replaceAll(skipScene(nodes.filter((node) => node.value !== target)));
  t.say(`Remove ${target}: gone — every hop re-links around the gap.`);
  return t.steps;
}

export const skipList: DsaSpec = {
  ...requireDsaSpecMeta('skip-list'),
  complexity: [
    ['insert', 'O(log n) average'],
    ['search', 'O(log n) average'],
    ['delete', 'O(log n) average'],
  ],
  acceptsValues: true,
  fields: [SKIP_FLIPS_FIELD],
  operations: [
    { id: 'insert', label: 'Insert', code: 'levels = coinFlips(); insertAtEachLevel(v, levels);', demo: skipInsert },
    { id: 'search', label: 'Search', code: 'for (level = max; level >= 0;) hop right, else drop;', demo: skipSearch },
    { id: 'remove', label: 'Remove', code: 'walk like a search, then unlink at every level;', demo: skipRemove },
  ],
  quiz: [
    {
      question: 'How many levels does a node get in a skip list?',
      options: ['O(log n), decided by coin flips', 'Exactly one', 'As many as the tallest node'],
      answer: 0,
      explanation: 'Each extra level is a ½-probability coin flip, so level counts cluster around log n.',
    },
    {
      question: 'How does a skip list search work?',
      options: ['Hop right on high levels, drop when stuck', 'Binary-search every level', 'Scan the bottom level only'],
      answer: 0,
      explanation: 'Sparse top levels skip long stretches; dropping refines the position until L0 lands on the key.',
    },
    {
      question: 'What does the bottom level (L0) of a skip list contain?',
      options: ['Every element, in sorted order', 'Only the head', 'A random sample of elements'],
      answer: 0,
      explanation: 'L0 is the full sorted list; higher levels are express lanes over it.',
    },
    {
      question: 'How does a skip list insert pick a node levels?',
      options: ['Coin flips — one extra level per heads, up to the max', 'A fixed level per node', 'The node depth in a BST'],
      answer: 0,
      explanation: 'The insert demo runs coinFlips() and links the node at every level it earned.',
    },
    {
      question: 'Average search cost in a skip list?',
      options: ['O(log n)', 'O(n)', 'O(log² n) always'],
      answer: 0,
      explanation: 'Level counts cluster around log n by the coin-flip distribution, giving logarithmic hops on average.',
    },
    {
      question: 'What does remove do at each level?',
      options: ['Unlinks the node from every level it appears on', 'Removes it from L0 only', 'Marks it deleted'],
      answer: 0,
      explanation: 'The remove demo walks like a search, then unlinks at every level so upper lanes stay consistent.',
    },
    {
      question: 'Why can a skip list search skip long stretches?',
      options: ['Top levels are sparse, so one hop covers many elements', 'It binary-searches each level', 'Elements are hashed'],
      answer: 0,
      explanation: 'A node at level k links roughly every 2^k elements; high levels act as express lanes.',
    },
  ],
  initial: { objects: skipScene([]), caption: 'An empty skip list: the head tower only.', opId: 0 },
};

export const TREES_SPECS: DsaSpec[] = [bst, avl, redblack, btree, bplus, trie, compressedTrie, splay, skipList];