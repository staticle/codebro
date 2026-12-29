/**
 * Lightweight metadata for every DSA structure, in catalogue order.
 *
 * The browser only needs id/title/category/blurb; keeping those here lets a
 * route list the catalogue without pulling any structure implementation. The
 * structure modules spread their entry into their `DsaSpec`, so this stays
 * the single source of truth for the metadata.
 */
import type { DsaSpec } from './types';

export type DsaSpecMeta = Pick<DsaSpec, 'id' | 'title' | 'category' | 'blurb'>;

const LINEAR_META: readonly DsaSpecMeta[] = [
  {
    id: 'stack-array',
    title: 'Stack (array)',
    category: 'Linear',
    blurb: 'LIFO last-in-first-out stack backed by a contiguous array.',
  },
  {
    id: 'simple-stack',
    title: 'Simple stack',
    category: 'Linear',
    blurb: "UBC's SimpleStack page with the full LIFO method set: push, pop, peek, is-empty, size and clear.",
  },
  {
    id: 'queue-array',
    title: 'Queue (array)',
    category: 'Linear',
    blurb: 'FIFO queue on a fixed ring buffer: head and tail wrap modulo SIZE, one slot kept empty.',
  },
  {
    id: 'stack-linked',
    title: 'Stack (linked list)',
    category: 'Linear',
    blurb: 'LIFO stack backed by a singly linked list; push and pop at the head.',
  },
  {
    id: 'queue-linked',
    title: 'Queue (linked list)',
    category: 'Linear',
    blurb: 'FIFO queue backed by a linked list with head and tail pointers.',
  },
];

const HASHING_META: readonly DsaSpecMeta[] = [
  {
    id: 'open-hash',
    title: 'Open hashing (chaining)',
    category: 'Hashing',
    blurb: 'Each bucket holds a chain; collisions append to the chain.',
  },
  {
    id: 'closed-hash',
    title: 'Closed hashing (probing)',
    category: 'Hashing',
    blurb: 'One key per slot; collisions probe forward until a free slot.',
  },
  {
    id: 'closed-hash-bucket',
    title: 'Closed hashing (buckets)',
    category: 'Hashing',
    blurb: 'UBC\'s bucket-scan open addressing: 11 buckets of 3 slots plus overflow.',
  },
];

const SORTING_META: readonly DsaSpecMeta[] = [
  {
    id: 'comparison-sort',
    title: 'Comparison sorts',
    category: 'Sorting',
    blurb: 'Six classic sorts over the same bars — bubble, insertion, selection, quick, merge and shell.',
  },
  {
    id: 'heap-sort',
    title: 'Heap sort',
    category: 'Sorting',
    blurb: 'Build a max-heap, then repeatedly extract the maximum to the output.',
  },
  {
    id: 'counting-sort',
    title: 'Counting sort',
    category: 'Sorting',
    blurb: 'Count each value, then emit the values in ascending order.',
  },
  {
    id: 'bucket-sort',
    title: 'Bucket sort',
    category: 'Sorting',
    blurb: 'Scatter values into buckets, sort each bucket, then concatenate.',
  },
  {
    id: 'radix-sort',
    title: 'Radix sort (LSD)',
    category: 'Sorting',
    blurb: 'Distribute by each digit least-significant first, collecting between passes.',
  },
];

const DP_META: readonly DsaSpecMeta[] = [
  {
    id: 'dp-fib',
    title: 'Fibonacci (memoised DP)',
    category: 'DP',
    blurb: 'Store each fib(k) once and the exponential recursion collapses to a linear table fill.',
  },
  {
    id: 'dp-change',
    title: 'Coin change (minimum coins)',
    category: 'DP',
    blurb: 'Fewest coins to make an amount, filling a 2D table row by row over coin types.',
  },
  {
    id: 'dp-lcs',
    title: 'Longest common subsequence',
    category: 'DP',
    blurb: 'Length of the longest subsequence shared by two strings, via a 2D prefix table.',
  },
  {
    id: 'dp-matrix',
    title: 'Matrix chain multiply',
    category: 'DP',
    blurb: 'Least-cost parenthesisation of a matrix chain, by DP over sub-chain products.',
  },
];

const GRAPHS_META: readonly DsaSpecMeta[] = [
  {
    id: 'bfs',
    title: 'Breadth-first search',
    category: 'Graphs',
    blurb: 'Level-order traversal driven by a FIFO queue.',
  },
  {
    id: 'dfs',
    title: 'Depth-first search',
    category: 'Graphs',
    blurb: 'Dive along one branch, backtracking at dead ends.',
  },
  {
    id: 'dijkstra',
    title: 'Dijkstra shortest path',
    category: 'Graphs',
    blurb: 'Greedy single-source shortest paths on non-negative weights.',
  },
  {
    id: 'prim',
    title: 'Prim minimum spanning tree',
    category: 'Graphs',
    blurb: 'Grow one tree by repeatedly adding the cheapest cut edge.',
  },
  {
    id: 'kruskal',
    title: 'Kruskal minimum spanning tree',
    category: 'Graphs',
    blurb: 'Sort edges cheapest-first and merge components, skipping cycles.',
  },
  {
    id: 'floyd',
    title: 'Floyd-Warshall all-pairs',
    category: 'Graphs',
    blurb: 'Triple loop over intermediate vertices fills the all-pairs matrix.',
  },
  {
    id: 'topo-dfs',
    title: 'Topological sort via DFS',
    category: 'Graphs',
    blurb: 'Reverse the DFS finish order of a DAG.',
  },
  {
    id: 'topo-indegree',
    title: 'Topological sort via in-degree (Kahn)',
    category: 'Graphs',
    blurb: 'Kahn: emit in-degree-0 vertices and decrement their neighbours.',
  },
  {
    id: 'connected-components',
    title: 'Connected components',
    category: 'Graphs',
    blurb: 'Flood-fill each unvisited vertex to label a component.',
  },
  {
    id: 'disjoint-sets',
    title: 'Disjoint-set / union-find',
    category: 'Graphs',
    blurb: 'Union-find tracks set membership with parent pointers.',
  },
];

const HEAPS_META: readonly DsaSpecMeta[] = [
  {
    id: 'binary-heap',
    title: 'Binary heap',
    category: 'Heaps',
    blurb: 'Complete binary tree in heap order; insert sifts up, extract sifts down.',
  },
  {
    id: 'leftist-heap',
    title: 'Leftist heap',
    category: 'Heaps',
    blurb: 'Mergeable heap that keeps the right spine short with leftist ranks.',
  },
  {
    id: 'skew-heap',
    title: 'Skew heap',
    category: 'Heaps',
    blurb: 'Self-adjusting mergeable heap: every merge swaps both children, no ranks stored.',
  },
  {
    id: 'fibonacci-heap',
    title: 'Fibonacci heap',
    category: 'Heaps',
    blurb: 'Lazy forest of min-heap trees: O(1) insert, deferred consolidation on extract.',
  },
  {
    id: 'binomial-queue',
    title: 'Binomial queue',
    category: 'Heaps',
    blurb: 'Forest of binomial trees B0, B1, B2…; merging equal orders cascades like binary addition.',
  },
];

const STRINGS_META: readonly DsaSpecMeta[] = [
  {
    id: 'boyer-moore',
    title: 'Boyer-Moore search',
    category: 'Strings',
    blurb: 'Compare patterns right to left and skip whole windows on a bad character.',
  },
  {
    id: 'knuth-morris-pratt',
    title: 'Knuth-Morris-Pratt search',
    category: 'Strings',
    blurb: 'Failure function reuses the matched prefix on a mismatch; the text pointer never moves back.',
  },
  {
    id: 'huffman',
    title: 'Huffman coding',
    category: 'Strings',
    blurb: 'Merge the two lightest trees until one remains; frequent symbols end up with short codes.',
  },
];

const RECURSION_META: readonly DsaSpecMeta[] = [
  {
    id: 'rec-fact',
    title: 'Recursive factorial',
    category: 'Recursion',
    blurb: 'Each call waits on the next; the base case stops the descent and values unwind.',
  },
  {
    id: 'rec-reverse',
    title: 'Recursive reverse',
    category: 'Recursion',
    blurb: 'Reverse the tail first, then prepend the head — the result assembles on the way back up.',
  },
  {
    id: 'rec-queens',
    title: 'N-queens backtracking',
    category: 'Recursion',
    blurb: 'Place a queen per row, prune clashes immediately and undo on a dead end.',
  },
];

const SEARCHING_META: readonly DsaSpecMeta[] = [
  {
    id: 'search',
    title: 'Linear vs binary search',
    category: 'Searching',
    blurb: 'Scan every cell, or halve the range each time — the sorted order buys the halving.',
  },
];

const TREES_META: readonly DsaSpecMeta[] = [
  {
    id: 'bst',
    title: 'Binary search tree',
    category: 'Trees',
    blurb: 'Each node keeps smaller keys left and larger keys right.',
  },
  {
    id: 'avl',
    title: 'AVL tree',
    category: 'Trees',
    blurb: 'A binary search tree that rotates to keep heights balanced.',
  },
  {
    id: 'redblack',
    title: 'Red-black tree',
    category: 'Trees',
    blurb: 'Coloured nodes plus recolour/rotate fixes keep the tree loose and shallow.',
  },
  {
    id: 'btree',
    title: 'B-tree',
    category: 'Trees',
    blurb: 'A balanced multiway tree where nodes split when they overflow.',
  },
  {
    id: 'bplus',
    title: 'B+ tree',
    category: 'Trees',
    blurb: 'Values live in chained leaves; internal nodes hold separator keys only.',
  },
  {
    id: 'trie',
    title: 'Trie',
    category: 'Trees',
    blurb: 'A tree of characters: each path spells a word prefix.',
  },
  {
    id: 'compressed-trie',
    title: 'Compressed (radix) trie',
    category: 'Trees',
    blurb: 'A trie with single-child chains collapsed into edge labels.',
  },
  {
    id: 'splay',
    title: 'Splay tree',
    category: 'Trees',
    blurb: 'Every access splays the node to the root with rotations.',
  },
  {
    id: 'skip-list',
    title: 'Skip list',
    category: 'Trees',
    blurb: 'Layered linked lists: top levels hop, bottom level scans.',
  },
];

export const DSA_CATALOG: readonly DsaSpecMeta[] = [
  ...LINEAR_META,
  ...HASHING_META,
  ...SORTING_META,
  ...DP_META,
  ...GRAPHS_META,
  ...HEAPS_META,
  ...STRINGS_META,
  ...RECURSION_META,
  ...SEARCHING_META,
  ...TREES_META,
];

export const DSA_CATEGORIES: string[] = [...new Set(DSA_CATALOG.map((spec) => spec.category))];

const META_BY_ID = new Map(DSA_CATALOG.map((spec) => [spec.id, spec]));

/** The metadata for a structure, when its id is catalogued. */
export function dsaSpecMeta(id: string): DsaSpecMeta | undefined {
  return META_BY_ID.get(id);
}

/** The metadata for a structure; throws while a module loads with a stale id. */
export function requireDsaSpecMeta(id: string): DsaSpecMeta {
  const meta = META_BY_ID.get(id);
  if (!meta) throw new Error(`Unknown DSA structure "${id}"`);
  return meta;
}
