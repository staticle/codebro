/** Graph algorithms: traversal, shortest paths, MST, topological sort, union-find. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaHighlight, DsaObject, DsaOptionGroup, DsaOptions, DsaSpec, DsaStep } from '../types';
import { optionChoice } from '../types';
import { circle, line, rect, textObj, track } from '../steps';

const INF = Number.POSITIVE_INFINITY;

/** The fixed demo graph: six hand-placed vertices, seven weighted edges. */
const ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const NODE_R = 26;
const NODES: Record<string, { x: number; y: number }> = {
  A: { x: 150, y: 120 },
  B: { x: 470, y: 80 },
  C: { x: 800, y: 130 },
  D: { x: 210, y: 390 },
  E: { x: 500, y: 300 },
  F: { x: 830, y: 400 },
};

interface Edge {
  u: string;
  v: string;
  w: number;
}

const EDGES: Edge[] = [
  { u: 'A', v: 'B', w: 4 },
  { u: 'B', v: 'C', w: 3 },
  { u: 'A', v: 'D', w: 7 },
  { u: 'D', v: 'E', w: 2 },
  { u: 'B', v: 'E', w: 8 },
  { u: 'C', v: 'F', w: 12 },
  { u: 'E', v: 'F', w: 5 },
];

/** The connected-components demo graph: the same vertices, two clusters. */
const CC_EDGES: Edge[] = [
  { u: 'A', v: 'B', w: 4 },
  { u: 'B', v: 'C', w: 3 },
  { u: 'A', v: 'D', w: 7 },
  { u: 'E', v: 'F', w: 5 },
];

/** The directed acyclic graph behind both topological-sort demos. */
const DAG_ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];
const DAG_R = 24;
const DAG_NODES: Record<string, { x: number; y: number }> = {
  A: { x: 110, y: 130 },
  B: { x: 330, y: 250 },
  C: { x: 330, y: 70 },
  D: { x: 560, y: 130 },
  E: { x: 760, y: 250 },
  F: { x: 890, y: 130 },
};
const DAG_EDGES: Array<[string, string]> = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'C'],
  ['C', 'D'],
  ['D', 'E'],
  ['B', 'E'],
  ['E', 'F'],
];

/** Panel anchor points along the bottom of the stage. */
const QUEUE_POS = { x: 220, y: 452 };
const STACK_POS = { x: 220, y: 452 };
const POST_POS = { x: 250, y: 452 };
const DIST_POS = { x: 250, y: 452 };
const CUT_POS = { x: 250, y: 452 };
const EDGE_POS = { x: 230, y: 452 };
const IND_POS = { x: 250, y: 372 };
const QUEUE2_POS = { x: 250, y: 448 };

/* ------------------------------- scene helpers ------------------------------ */

/**
 * Resolve the typed start vertex: the custom-values field is numeric, so the
 * value is an index into ORDER (the sorted vertex labels), clamped to range;
 * a blank field falls back. Mirrors the UBC "Start Vertex" text field.
 */
function vertexAt(values: number[], index: number, fallback = 0): string {
  const typed = values.length > index ? Math.trunc(values[index]) : fallback;
  return ORDER[Math.min(Math.max(typed, 0), ORDER.length - 1)];
}

function edgeKey(u: string, v: string): string {
  return u < v ? `e${u}${v}` : `e${v}${u}`;
}

function adjacency(edges: Edge[]): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  edges.forEach(({ u, v }) => {
    adj.set(u, [...(adj.get(u) ?? []), v]);
    adj.set(v, [...(adj.get(v) ?? []), u]);
  });
  return adj;
}

function edgesFrom(edges: Edge[], u: string): { v: string; w: number }[] {
  return edges.flatMap(({ u: a, v: b, w }) => (a === u ? [{ v: b, w }] : b === u ? [{ v: a, w }] : []));
}

/**
 * Top-left for a label centred `gap` pixels off the midpoint of a→b, measured
 * along the perpendicular. A fixed vertical offset would land the label on the
 * line for any steep edge.
 */
function edgeLabelAt(a: { x: number; y: number }, b: { x: number; y: number }, gap = 18): [number, number] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return [(a.x + b.x) / 2 + (-dy / len) * gap - 10, (a.y + b.y) / 2 + (dx / len) * gap - 11];
}

/** Edges first (nodes paint over their ends), weight labels beside the midpoints. */
function graphScene(
  edges: Edge[],
  nodeTints: Record<string, DsaHighlight> = {},
  edgeTints: Record<string, DsaHighlight> = {},
): DsaObject[] {
  const objects: DsaObject[] = [];
  edges.forEach(({ u, v, w }) => {
    const a = NODES[u];
    const b = NODES[v];
    const key = edgeKey(u, v);
    objects.push(line(key, a.x, a.y, b.x, b.y, { highlight: edgeTints[key] ?? null }));
    objects.push(textObj(`w${key.slice(1)}`, ...edgeLabelAt(a, b), 20, 22, String(w)));
  });
  ORDER.forEach((n) => {
    objects.push(circle(`n${n}`, NODES[n].x, NODES[n].y, NODE_R, { label: n, highlight: nodeTints[n] ?? null }));
  });
  return objects;
}

function dagScene(nodeTints: Record<string, DsaHighlight> = {}, edgeTints: Record<string, DsaHighlight> = {}): DsaObject[] {
  const objects: DsaObject[] = [];
  DAG_EDGES.forEach(([u, v], i) => {
    const a = DAG_NODES[u];
    const b = DAG_NODES[v];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    objects.push(
      line(
        `de${i}`,
        a.x + ux * (DAG_R + 2),
        a.y + uy * (DAG_R + 2),
        b.x - ux * (DAG_R + 8),
        b.y - uy * (DAG_R + 8),
        { highlight: edgeTints[`d${u}${v}`] ?? null },
      ),
    );
  });
  DAG_ORDER.forEach((n) => {
    objects.push(circle(`n${n}`, DAG_NODES[n].x, DAG_NODES[n].y, DAG_R, { label: n, highlight: nodeTints[n] ?? null }));
  });
  return objects;
}

function dagAdj(): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  DAG_EDGES.forEach(([u, v]) => adj.set(u, [...(adj.get(u) ?? []), v]));
  return adj;
}

interface ChipOpts {
  x: number;
  y: number;
  w?: number;
  gap?: number;
  /** Tints keyed by the chip's full label value. */
  tints?: Record<string, DsaHighlight>;
}

/** A row of small labelled cells: queues, stacks, distance tables, edge lists. */
function chipRow(prefix: string, values: string[], opts: ChipOpts): DsaObject[] {
  const w = opts.w ?? 44;
  const gap = opts.gap ?? 8;
  return values.map((value, index) =>
    rect(`${prefix}${index}`, opts.x + index * (w + gap), opts.y, w, 44, {
      label: value,
      highlight: opts.tints?.[value] ?? null,
    }),
  );
}

function panelLabel(id: string, text: string, x: number, y: number): DsaObject {
  return textObj(id, x - 116, y + 10, 108, 24, text);
}

/* --------------------------- shared sweep helpers -------------------------- */

interface TintBanks {
  nodes: Record<string, DsaHighlight>;
  edges: Record<string, DsaHighlight>;
  chips: Record<string, DsaHighlight>;
}

/** A tracked demo on the fixed graph: mutable tint banks plus a captioned panel. */
function tintedDemo(panel: (banks: TintBanks) => DsaObject[]) {
  const banks: TintBanks = { nodes: {}, edges: {}, chips: {} };
  const t = track(graphScene(EDGES));
  const frame = (caption: string) => {
    t.replaceAll([...graphScene(EDGES, banks.nodes, banks.edges), ...panel(banks)]);
    t.say(caption);
  };
  return { t, banks, frame };
}

interface SweepState {
  adj: Map<string, string[]>;
  visited: Set<string>;
  queue: string[];
  order: string[];
  tints: Record<string, DsaHighlight>;
  /** UBC-style timestamps: d stamps discovery (enqueue), f stamps finish (dequeue). */
  found: Record<string, number>;
  done: Record<string, number>;
  clock: number;
}

/** Seed the shared BFS sweep state: `start` is visited and tinted gold. */
function sweepState(edges: Edge[], start: string): SweepState {
  return {
    adj: adjacency(edges),
    visited: new Set([start]),
    queue: [start],
    order: [],
    tints: { [start]: 'gold' },
    found: { [start]: 1 },
    done: {},
    clock: 1,
  };
}

/** Tint u green, enqueue its unseen neighbours gold, and return them. */
function drainStep(u: string, s: SweepState): string[] {
  s.tints[u] = 'green';
  const fresh = (s.adj.get(u) ?? []).filter((v) => !s.visited.has(v));
  fresh.forEach((v) => {
    s.visited.add(v);
    s.queue.push(v);
    s.tints[v] = 'gold';
    s.found[v] = ++s.clock;
  });
  return fresh;
}

/** Run the whole queue-drain loop, framing after every dequeue; `stamps` adds d/f times. */
function drainLoop(s: SweepState, frame: (caption: string) => void, emptyNote: string, stamps = false): void {
  while (s.queue.length > 0) {
    const u = s.queue.shift() ?? '';
    s.order.push(u);
    if (stamps) s.done[u] = ++s.clock;
    const fresh = drainStep(u, s);
    const stamp = stamps ? ` (d ${s.found[u]}, f ${s.done[u]})` : '';
    frame(`Dequeue ${u}${stamp} — enqueue ${fresh.length > 0 ? fresh.join(', ') : emptyNote}.`);
  }
}

/** A tracked queue-panel demo: graph scene, node/edge tints and queue chips. */
function queueSweep(edges: Edge[], start: string) {
  const s = sweepState(edges, start);
  const edgeTints: Record<string, DsaHighlight> = {};
  const t = track(graphScene(edges));
  const frame = (caption: string) => {
    t.replaceAll([
      ...graphScene(edges, s.tints, edgeTints),
      panelLabel('qlbl', 'queue', QUEUE_POS.x, QUEUE_POS.y),
      ...chipRow('q', s.queue, QUEUE_POS),
    ]);
    t.say(caption);
  };
  return { s, edgeTints, t, frame };
}

/* ----------------------------------- BFS ------------------------------------ */

function bfsDemo(start: string): DsaStep[] {
  const { s, t, frame } = queueSweep(EDGES, start);
  t.say(`BFS from ${start}: a FIFO queue decides who is visited next.`);
  frame(`Enqueue the source ${start}; the queue holds [${start}].`);
  drainLoop(s, frame, 'nothing, all neighbours are seen');
  t.say(`Visit order: ${s.order.join(' ')} — level by level from ${start}.`);
  return t.steps;
}

const bfsTraverse: DsaStep[] = bfsDemo('A');

const bfsTree: DsaStep[] = (() => {
  const { s, edgeTints: tree, t, frame } = queueSweep(EDGES, 'A');
  t.say('Every first discovery records a parent edge; together they form the BFS tree.');
  while (s.queue.length > 0) {
    const u = s.queue.shift() ?? '';
    const fresh = drainStep(u, s);
    fresh.forEach((v) => {
      tree[edgeKey(u, v)] = 'green';
    });
    frame(
      `Dequeue ${u}: ${fresh.length > 0 ? `discovering ${fresh.join(', ')} adds ${fresh.length} tree edge(s)` : 'nothing new to discover'}.`,
    );
  }
  t.say('The BFS tree spans all six vertices with five tree edges.');
  return t.steps;
})();

export const bfsSpec: DsaSpec = {
  ...requireDsaSpecMeta('bfs'),
  complexity: [
    ['traverse', 'O(V + E)'],
    ['space', 'O(V)'],
  ],
  operations: [
    {
      id: 'traverse',
      label: 'BFS from A',
      code: 'queue=[A]; while queue: u=shift(); for v in adj(u): if !seen: seen+=v, push v',
      demo: () => bfsTraverse,
    },
    {
      id: 'tree',
      label: 'BFS tree edges',
      code: 'parent[v]=u on first discovery; the five parent links form the tree',
      demo: () => bfsTree,
    },
    {
      id: 'from-index',
      label: 'BFS from index 0',
      code: 'start = ORDER[typed index]; bfs(start)',
      demo: (values) => bfsDemo(vertexAt(values, 0)),
    },
  ],
  acceptsValues: true,
  quiz: [
    {
      question: 'Which structure gives BFS its visit order?',
      options: ['A priority queue', 'A FIFO queue', 'A stack'],
      answer: 1,
      explanation: 'The FIFO queue visits vertices level by level: all of A\'s neighbours before any of their neighbours.',
    },
    {
      question: 'On an unweighted graph, BFS from A returns…',
      options: ['A topological order', 'A minimum spanning tree', 'Shortest paths from A'],
      answer: 2,
      explanation: 'BFS reaches every vertex in the fewest number of hops, so first discovery is a shortest path.',
    },
    {
      question: 'What visit order does BFS from A produce on the demo graph?',
      options: ['A B D C E F', 'A B C D E F', 'A D B E C F'],
      answer: 0,
      explanation: 'A enqueues B and D; draining B adds C and E, so the queue runs D, C, E before F joins.',
    },
    {
      question: 'How many tree edges does the BFS tree on six vertices have?',
      options: ['5 — one per discovery, V − 1', '7 — one per edge', '6'],
      answer: 0,
      explanation: 'Every vertex except the source is discovered exactly once, contributing one parent edge.',
    },
    {
      question: 'When is a vertex marked visited in the BFS demo?',
      options: ['When it is enqueued, not when it is dequeued', 'Only when it is dequeued', 'When all its neighbours are seen'],
      answer: 0,
      explanation: 'Marking at enqueue prevents duplicate queue entries; the gold tint shows discovered-but-unvisited.',
    },
    {
      question: 'What does BFS give on a weighted graph?',
      options: ['Fewest-hops paths — weights are ignored', 'Minimum-weight paths', 'Nothing useful'],
      answer: 0,
      explanation: 'BFS counts edges, not weight; Dijkstra is the weighted single-source algorithm.',
    },
    {
      question: 'Space used by BFS on V vertices?',
      options: ['O(V) — visited set plus queue', 'O(E)', 'O(V + E) always'],
      answer: 0,
      explanation: 'The complexity table lists space O(V); the queue holds at most one level of vertices.',
    },
  ],
  initial: { objects: graphScene(EDGES), caption: 'Weighted undirected graph on A–F.', opId: 0 },
};

/* ----------------------------------- DFS ------------------------------------ */

function dfsDemo(start: string): DsaStep[] {
  const adj = adjacency(EDGES);
  const stack: string[] = [];
  const visited = new Set<string>();
  const order: string[] = [];
  const tints: Record<string, DsaHighlight> = {};
  const t = track(graphScene(EDGES));
  const frame = (caption: string) => {
    t.replaceAll([
      ...graphScene(EDGES, tints),
      panelLabel('slbl', 'stack', STACK_POS.x, STACK_POS.y),
      ...chipRow('s', stack, STACK_POS),
    ]);
    t.say(caption);
  };
  t.say(`DFS from ${start}: recursion dives along one branch before backtracking.`);
  const dive = (u: string) => {
    visited.add(u);
    order.push(u);
    stack.push(u);
    tints[u] = 'gold';
    frame(`Push ${u} — visit order so far: ${order.join(' ')}.`);
    (adj.get(u) ?? []).forEach((v) => {
      if (!visited.has(v)) dive(v);
    });
  };
  dive(start);
  stack.length = 0;
  ORDER.forEach((n) => {
    if (visited.has(n)) tints[n] = 'green';
  });
  frame('Dead ends pop back; every call returns.');
  t.say(`DFS order: ${order.join(' ')}.`);
  return t.steps;
}

const dfsFromA: DsaStep[] = dfsDemo('A');
const dfsFromD: DsaStep[] = dfsDemo('D');

export const dfsSpec: DsaSpec = {
  ...requireDsaSpecMeta('dfs'),
  complexity: [
    ['traverse', 'O(V + E)'],
    ['space', 'O(V)'],
  ],
  operations: [
    {
      id: 'from-a',
      label: 'DFS from A',
      code: 'dfs(u): seen+=u; for v in adj(u): if !seen: dfs(v)',
      demo: () => dfsFromA,
    },
    {
      id: 'from-d',
      label: 'DFS from D',
      code: "dfs('D')  // same routine, new source",
      demo: () => dfsFromD,
    },
    {
      id: 'from-index',
      label: 'DFS from index 0',
      code: 'start = ORDER[typed index]; dfs(start)',
      demo: (values) => dfsDemo(vertexAt(values, 0)),
    },
  ],
  acceptsValues: true,
  quiz: [
    {
      question: 'DFS explores…',
      options: [
        'Level by level',
        'One branch to its deepest point before backtracking',
        'The cheapest edge first',
      ],
      answer: 1,
      explanation: 'Recursion commits to a neighbour and only backtracks when it hits a dead end.',
    },
    {
      question: 'Which visit order does DFS from A produce on the demo graph?',
      options: ['A B D C E F', 'A B C F E D', 'A B C D E F'],
      answer: 1,
      explanation: 'From C the only unvisited neighbour is F, and F reaches E before the search backtracks to D.',
    },
    {
      question: 'What structure does the DFS demo show beside the graph?',
      options: ['A stack panel of vertices on the current path', 'A queue panel', 'A distance table'],
      answer: 0,
      explanation: 'The recursion stack is drawn as chips: push on entry, pop when the dive returns.',
    },
    {
      question: 'What visit order does DFS from D produce on the demo graph?',
      options: ['D A B C F E', 'D E F C B A', 'D A E B C F'],
      answer: 0,
      explanation: 'From D the first neighbour is A; A dives to B, B to C, C to F, and F reaches E.',
    },
    {
      question: 'When does DFS backtrack?',
      options: ['At a dead end — when a vertex has no unvisited neighbours', 'After a fixed number of steps', 'Only when the source is reached'],
      answer: 0,
      explanation: 'The dive commits to neighbours until none remain unseen, then calls return up the stack.',
    },
    {
      question: 'Does DFS give shortest paths on an unweighted graph?',
      options: ['No — only BFS does; DFS order depends on neighbour order', 'Yes, always', 'Only on trees'],
      answer: 0,
      explanation: 'DFS can dive deep before surfacing a closer vertex; hop counts are not minimised.',
    },
    {
      question: 'Space used by DFS on V vertices?',
      options: ['O(V) — visited set plus recursion depth', 'O(E log V)', 'O(1)'],
      answer: 0,
      explanation: 'The complexity table lists space O(V); the stack holds the current path, at most V deep.',
    },
  ],
  initial: { objects: graphScene(EDGES), caption: 'Weighted undirected graph on A–F.', opId: 0 },
};

/* -------------------------------- Dijkstra ---------------------------------- */

/** Shared settle loop: picks the unsettled minimum-distance vertex, relaxes its edges. */
function pickNext(dist: Map<string, number>, settled: Set<string>): string | undefined {
  let u: string | undefined;
  ORDER.forEach((n) => {
    if (settled.has(n)) return;
    const du = dist.get(n);
    if (du === undefined) return;
    if (u === undefined || du < (dist.get(u) ?? INF)) u = n;
  });
  return u;
}

function dijkstraSettle(start: string): { dist: Map<string, number>; parents: Map<string, string> } {
  const dist = new Map<string, number>([[start, 0]]);
  const parents = new Map<string, string>();
  const settled = new Set<string>();
  for (;;) {
    const u = pickNext(dist, settled);
    if (u === undefined) break;
    settled.add(u);
    edgesFrom(EDGES, u).forEach(({ v, w }) => {
      const next = (dist.get(u) ?? 0) + w;
      if (next < (dist.get(v) ?? INF)) {
        dist.set(v, next);
        parents.set(v, u);
      }
    });
  }
  return { dist, parents };
}

function dijkstraDemo(start: string): DsaStep[] {
  const dist = new Map<string, number>([[start, 0]]);
  const settled = new Set<string>();
  const { t, banks, frame } = tintedDemo((b) => [
    panelLabel('dlbl', 'dist', DIST_POS.x, DIST_POS.y),
    ...chipRow('d', ORDER.map((n) => `${n}:${dist.get(n) ?? '∞'}`), { ...DIST_POS, w: 56, tints: b.chips }),
  ]);
  frame(`Seed: dist[${start}] = 0; every other vertex is ∞.`);
  for (;;) {
    const u = pickNext(dist, settled);
    if (u === undefined) break;
    settled.add(u);
    banks.nodes[u] = 'green';
    const notes: string[] = [];
    edgesFrom(EDGES, u).forEach(({ v, w }) => {
      const next = (dist.get(u) ?? 0) + w;
      if (next < (dist.get(v) ?? INF)) {
        dist.set(v, next);
        banks.chips[`${v}:${next}`] = 'gold';
        notes.push(`${v}=${next}`);
      }
    });
    frame(`Finalize ${u} (dist ${dist.get(u) ?? 0}); relax ${notes.length > 0 ? notes.join(', ') : '— nothing improves'}.`);
  }
  ORDER.forEach((n) => {
    banks.chips[`${n}:${dist.get(n) ?? '∞'}`] = 'green';
  });
  frame('All six vertices settled — every distance is final.');
  return t.steps;
}

const dijkstraFromA: DsaStep[] = dijkstraDemo('A');

const dijkstraPath: DsaStep[] = (() => {
  const { dist, parents } = dijkstraSettle('A');
  const path: string[] = [];
  for (let n: string | undefined = 'F'; n !== undefined; n = parents.get(n)) path.unshift(n);
  const t = track(graphScene(EDGES));
  const frame = (caption: string, nodeTints: Record<string, DsaHighlight>, edgeTints: Record<string, DsaHighlight>) => {
    t.replaceAll([
      ...graphScene(EDGES, nodeTints, edgeTints),
      panelLabel('dlbl', 'dist', DIST_POS.x, DIST_POS.y),
      ...chipRow('d', ORDER.map((n) => `${n}:${dist.get(n) ?? '∞'}`), { ...DIST_POS, w: 56 }),
    ]);
    t.say(caption);
  };
  const pointers = ORDER.filter((n) => parents.has(n))
    .map((n) => `${n}←${parents.get(n) ?? '?'}`)
    .join(' ');
  frame(`Distances settled; parent pointers: ${pointers}.`, {}, {});
  const nodeTints: Record<string, DsaHighlight> = {};
  const edgeTints: Record<string, DsaHighlight> = {};
  nodeTints.F = 'gold';
  frame('Trace back from F: its parent is E.', nodeTints, edgeTints);
  nodeTints.E = 'gold';
  edgeTints[edgeKey('E', 'F')] = 'gold';
  frame('E was reached from D.', nodeTints, edgeTints);
  nodeTints.D = 'gold';
  edgeTints[edgeKey('D', 'E')] = 'gold';
  frame('D was reached from the source A.', nodeTints, edgeTints);
  path.forEach((n) => {
    nodeTints[n] = 'green';
  });
  edgeTints[edgeKey('A', 'D')] = 'green';
  edgeTints[edgeKey('D', 'E')] = 'green';
  edgeTints[edgeKey('E', 'F')] = 'green';
  frame(`Shortest path A→D→E→F, cost ${dist.get('F') ?? 0} = 7 + 2 + 5.`, nodeTints, edgeTints);
  return t.steps;
})();

export const dijkstraSpec: DsaSpec = {
  ...requireDsaSpecMeta('dijkstra'),
  complexity: [
    ['run (binary heap)', 'O((V + E) log V)'],
    ['run (dense scan)', 'O(V²)'],
  ],
  operations: [
    {
      id: 'run',
      label: 'Run from A',
      code: 'u = unsettled min-dist; for (u,v,w): if dist[u]+w < dist[v]: dist[v]=dist[u]+w',
      demo: () => dijkstraFromA,
    },
    {
      id: 'path',
      label: 'Path to F',
      code: 'walk parents back from F: F<-E<-D<-A',
      demo: () => dijkstraPath,
    },
    {
      id: 'from-index',
      label: 'Dijkstra from index 0',
      code: 'start = ORDER[typed index]; settle from start',
      demo: (values) => dijkstraDemo(vertexAt(values, 0)),
    },
  ],
  acceptsValues: true,
  quiz: [
    {
      question: 'Why does Dijkstra fail with negative edges?',
      options: [
        'The queue overflows',
        'A finalized vertex\'s distance can still improve later',
        'It cannot relax edges at all',
      ],
      answer: 1,
      explanation: 'Greedy finalization assumes no later path can be shorter, which negative weights break.',
    },
    {
      question: 'What is the final distance from A to E on the demo graph?',
      options: ['12', '8', '9'],
      answer: 2,
      explanation: 'A→D→E costs 7 + 2 = 9, beating A→B→E = 4 + 8 = 12.',
    },
    {
      question: 'What is the shortest path from A to F on the demo graph?',
      options: ['A→D→E→F at cost 14', 'A→B→C→F at cost 19', 'A→B→E→F at cost 17'],
      answer: 0,
      explanation: '7 + 2 + 5 = 14; the path demo traces parents back F←E←D←A.',
    },
    {
      question: 'What does each Dijkstra iteration finalise?',
      options: ['The unsettled vertex with the smallest tentative distance', 'The vertex with the most edges', 'A random unsettled vertex'],
      answer: 0,
      explanation: 'Greedy selection is sound with non-negative weights: no later path can undercut a settled distance.',
    },
    {
      question: 'What are the initial distances in the demo?',
      options: ['Source 0, every other vertex ∞', 'All vertices 0', 'Source 1, others ∞'],
      answer: 0,
      explanation: 'The seed frame sets dist[A] = 0; ∞ marks unreached vertices until relaxation improves them.',
    },
    {
      question: 'What is relaxation?',
      options: ['If dist[u] + w < dist[v], set dist[v] and record parent u', 'Delete edges that are too long', 'Sort edges by weight'],
      answer: 0,
      explanation: 'Every settled vertex scans its edges; an improving candidate updates the distance chip and parent pointer.',
    },
    {
      question: 'Why does Dijkstra need a priority queue (or dense scan)?',
      options: ['To always settle the currently smallest tentative distance', 'To sort the graph up front', 'To detect cycles'],
      answer: 0,
      explanation: 'The greedy step requires min extraction; a binary heap gives O((V+E) log V), a dense scan O(V²).',
    },
  ],
  initial: { objects: graphScene(EDGES), caption: 'Weighted undirected graph on A–F.', opId: 0 },
};

/* ----------------------------------- Prim ----------------------------------- */

function primDemo(start: string): DsaStep[] {
  const inTree = new Set<string>([start]);
  const treeEdges = new Set<string>();
  const nodeTints: Record<string, DsaHighlight> = { [start]: 'green' };
  const t = track(graphScene(EDGES));
  const frame = (caption: string, candidates: Edge[]) => {
    const edgeTints: Record<string, DsaHighlight> = {};
    treeEdges.forEach((key) => {
      edgeTints[key] = 'green';
    });
    t.replaceAll([
      ...graphScene(EDGES, nodeTints, edgeTints),
      panelLabel('clbl', 'cut edges', CUT_POS.x, CUT_POS.y),
      ...chipRow('c', candidates.map((e) => `${e.u}-${e.v}:${e.w}`), { ...CUT_POS, w: 64 }),
    ]);
    t.say(caption);
  };
  const cut = (): Edge[] => EDGES.filter((e) => inTree.has(e.u) !== inTree.has(e.v));
  t.say(`Prim from ${start}: repeatedly add the cheapest edge leaving the tree.`);
  const first = cut();
  frame(`Tree = {${start}}; the cut holds ${first.map((e) => `${e.u}-${e.v}:${e.w}`).join(', ')}.`, first);
  let weight = 0;
  for (;;) {
    const candidates = cut();
    if (candidates.length === 0) break;
    const best = candidates.reduce((a, b) => (b.w < a.w ? b : a));
    const next = inTree.has(best.u) ? best.v : best.u;
    inTree.add(next);
    treeEdges.add(edgeKey(best.u, best.v));
    nodeTints[next] = 'green';
    weight += best.w;
    frame(`Add ${best.u}–${best.v} (${best.w}) — cheapest cut edge; tree weight ${weight}.`, cut());
  }
  frame(`MST complete: weight ${weight}; ${treeEdges.size} edges span all six vertices.`, []);
  return t.steps;
}

const primFromA: DsaStep[] = primDemo('A');
const primFromD: DsaStep[] = primDemo('D');

export const primSpec: DsaSpec = {
  ...requireDsaSpecMeta('prim'),
  complexity: [
    ['run (binary heap)', 'O(E log V)'],
    ['run (dense scan)', 'O(V²)'],
  ],
  operations: [
    {
      id: 'from-a',
      label: 'Grow from A',
      code: 'loop: add the cheapest edge with exactly one endpoint in the tree',
      demo: () => primFromA,
    },
    {
      id: 'from-d',
      label: 'Grow from D',
      code: 'same cut-edge routine seeded at D  // same MST',
      demo: () => primFromD,
    },
    {
      id: 'from-index',
      label: 'Prim from index 0',
      code: 'start = ORDER[typed index]; grow the cut-edge tree from start',
      demo: (values) => primDemo(vertexAt(values, 0)),
    },
  ],
  acceptsValues: true,
  quiz: [
    {
      question: 'Prim grows…',
      options: ['A forest until the end', 'Shortest paths from the seed', 'A single tree from a seed vertex'],
      answer: 2,
      explanation: 'Every accepted edge joins a new vertex to the one growing tree.',
    },
    {
      question: 'What is the MST weight on the demo graph?',
      options: ['21', '14', '26'],
      answer: 0,
      explanation: 'The tree uses edges 2 + 3 + 4 + 5 + 7 = 21.',
    },
    {
      question: 'What edge does Prim add first when growing from A?',
      options: ['A–B at weight 4 — the cheapest cut edge', 'A–D at weight 7', 'D–E at weight 2'],
      answer: 0,
      explanation: 'From {A} the cut holds A–B:4 and A–D:7; the cheaper A–B joins first. D–E is not a cut edge yet.',
    },
    {
      question: 'Does seeding Prim at a different vertex change the MST?',
      options: ['No — the demo grows the same MST from D', 'Yes, always', 'Only for weighted graphs'],
      answer: 0,
      explanation: 'The cut-edge property is seed-independent; the from-D demo notes "same MST".',
    },
    {
      question: 'How many edges does an MST on six vertices have?',
      options: ['5 — V − 1', '7', '6'],
      answer: 0,
      explanation: 'A spanning tree on V vertices always has exactly V − 1 edges.',
    },
    {
      question: 'What makes an edge a "cut edge" for Prim?',
      options: ['Exactly one endpoint is in the tree', 'Both endpoints are outside', 'It is the heaviest remaining edge'],
      answer: 0,
      explanation: 'The candidate panel lists edges crossing the cut; the cheapest one is added each round.',
    },
    {
      question: 'Prim with a dense scan runs in?',
      options: ['O(V²)', 'O(E log V)', 'O(V + E)'],
      answer: 0,
      explanation: 'Scanning all vertices for the cheapest cut edge each round is V rounds of V work; a heap gives O(E log V).',
    },
  ],
  initial: { objects: graphScene(EDGES), caption: 'Weighted undirected graph on A–F.', opId: 0 },
};

/* --------------------------------- Kruskal ---------------------------------- */

const SETS_POS = { x: 30, y: 96 };

/** UBC's membership panel: one cell per vertex showing its current set representative. */
function setsColumn(find: (x: string) => string, active: string[]): DsaObject[] {
  const tints: Record<string, DsaHighlight> = Object.fromEntries(active.map((v) => [v, 'accent']));
  return [
    textObj('setlbl', SETS_POS.x, SETS_POS.y - 26, 110, 20, 'disjoint sets'),
    ...ORDER.map((v, index) =>
      rect(`set${v}`, SETS_POS.x, SETS_POS.y + index * 28, 88, 24, {
        label: `${v}→${find(v)}`,
        highlight: tints[v] ?? null,
      }),
    ),
  ];
}

const kruskalSorted: Edge[] = [...EDGES].sort((a, b) => a.w - b.w);

const kruskalSortSteps: DsaStep[] = (() => {
  const t = track(graphScene(EDGES));
  const panel = (edges: Edge[]) => [
    ...graphScene(EDGES),
    panelLabel('elbl', 'edges', EDGE_POS.x, EDGE_POS.y),
    ...chipRow('k', edges.map((e) => `${e.u}-${e.v}:${e.w}`), { ...EDGE_POS, w: 64 }),
  ];
  t.say('Kruskal processes edges cheapest-first, so it sorts them once up front.');
  t.replaceAll(panel(EDGES));
  t.say('Unsorted: A-B 4, B-C 3, A-D 7, D-E 2, B-E 8, C-F 12, E-F 5.');
  t.replaceAll(panel(kruskalSorted));
  t.say('Sorted: D-E 2, B-C 3, A-B 4, E-F 5, A-D 7, B-E 8, C-F 12.');
  return t.steps;
})();

const kruskalRunSteps: DsaStep[] = (() => {
  const parent: Record<string, string> = Object.fromEntries(ORDER.map((n) => [n, n]));
  const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  let active: string[] = [];
  const { t, banks, frame } = tintedDemo((b) => [
    panelLabel('elbl', 'edges', EDGE_POS.x, EDGE_POS.y),
    ...chipRow('k', kruskalSorted.map((e) => `${e.u}-${e.v}:${e.w}`), { ...EDGE_POS, w: 64, tints: b.chips }),
    ...setsColumn(find, active),
  ]);
  t.say('Six singleton sets; scan edges cheapest-first and accept when they join two sets.');
  frame('The column tracks membership: x→x means x roots its own set; the edge under scan highlights its endpoints.');
  let weight = 0;
  let accepted = 0;
  kruskalSorted.forEach((e) => {
    active = [e.u, e.v];
    const key = edgeKey(e.u, e.v);
    const value = `${e.u}-${e.v}:${e.w}`;
    const ru = find(e.u);
    const rv = find(e.v);
    if (ru === rv) {
      banks.edges[key] = 'red';
      banks.chips[value] = 'red';
      frame(`Reject ${e.u}–${e.v} (${e.w}): both ends already share a component — it would close a cycle.`);
      return;
    }
    parent[ru] = rv;
    banks.edges[key] = 'green';
    banks.chips[value] = 'green';
    banks.nodes[e.u] = 'green';
    banks.nodes[e.v] = 'green';
    weight += e.w;
    accepted += 1;
    frame(`Accept ${e.u}–${e.v} (${e.w}): merges two components; ${accepted} edge(s), weight ${weight}.`);
  });
  frame(`MST complete: ${accepted} edges, total weight ${weight}.`);
  return t.steps;
})();

export const kruskalSpec: DsaSpec = {
  ...requireDsaSpecMeta('kruskal'),
  complexity: [
    ['sort edges', 'O(E log E)'],
    ['merge passes', 'O(E α(V))'],
  ],
  operations: [
    {
      id: 'sort',
      label: 'Sort edges',
      code: 'edges.sort((a, b) => a.w - b.w)',
      demo: () => kruskalSortSteps,
    },
    {
      id: 'run',
      label: 'Scan and merge',
      code: 'for e in sorted: if find(e.u) != find(e.v): union; accept',
      demo: () => kruskalRunSteps,
    },
  ],
  quiz: [
    {
      question: 'Kruskal rejects an edge when…',
      options: [
        'Its weight is above average',
        'Both endpoints already share a component',
        'A node has degree three',
      ],
      answer: 1,
      explanation: 'Same component means the edge would close a cycle, and an MST has none.',
    },
    {
      question: 'What dominates Kruskal\'s runtime?',
      options: ['Sorting the edges', 'The union-find passes', 'Scanning the vertices'],
      answer: 0,
      explanation: 'The O(E log E) sort dwarfs the near-linear O(E α(V)) union-find work.',
    },
    {
      question: 'Which edge does Kruskal consider first on the demo graph?',
      options: ['D–E at weight 2', 'A–B at weight 4', 'C–F at weight 12'],
      answer: 0,
      explanation: 'Edges are sorted cheapest-first: D-E 2, B-C 3, A-B 4, E-F 5, A-D 7, B-E 8, C-F 12.',
    },
    {
      question: 'Which edges does Kruskal reject on the demo graph?',
      options: ['B–E (8) and C–F (12) — both would close cycles', 'A–D and E–F', 'None — every edge is accepted'],
      answer: 0,
      explanation: 'By then all six vertices share one component, so both remaining edges join vertices already connected.',
    },
    {
      question: 'What does the membership column track during the scan?',
      options: ['Each vertex current set representative, x→root', 'Edge weights', 'Visit timestamps'],
      answer: 0,
      explanation: 'UBC-style: x→x means x roots its own set; the find result decides accept or reject.',
    },
    {
      question: 'When does Kruskal stop?',
      options: ['After V − 1 edges are accepted (or all edges are scanned)', 'After one full pass of union-find', 'When the graph becomes disconnected'],
      answer: 0,
      explanation: 'A spanning tree needs V − 1 edges; the demo accepts exactly five on six vertices.',
    },
    {
      question: 'Why must Kruskal sort edges before scanning?',
      options: ['The greedy cut property requires considering edges cheapest-first', 'Union-find needs sorted input', 'To detect cycles'],
      answer: 0,
      explanation: 'Accepting in weight order is what makes the result minimum; cycle detection is union-find job.',
    },
  ],
  initial: { objects: graphScene(EDGES), caption: 'Weighted undirected graph on A–F.', opId: 0 },
};

/* --------------------------------- Floyd-Warshall --------------------------- */

function fmt(v: number): string {
  return v === INF ? '∞' : String(v);
}

function initDist(): number[][] {
  const d = ORDER.map(() => ORDER.map(() => INF));
  ORDER.forEach((_n, i) => {
    d[i][i] = 0;
  });
  EDGES.forEach(({ u, v, w }) => {
    const i = ORDER.indexOf(u);
    const j = ORDER.indexOf(v);
    d[i][j] = Math.min(d[i][j], w);
    d[j][i] = Math.min(d[j][i], w);
  });
  return d;
}

/** One k-round of the triple loop; returns the cells that improved. */
function relaxVia(d: number[][], k: number): Array<[number, number]> {
  const changed: Array<[number, number]> = [];
  for (let i = 0; i < ORDER.length; i += 1) {
    for (let j = 0; j < ORDER.length; j += 1) {
      if (i === k || j === k) continue;
      const via = d[i][k] + d[k][j];
      if (via < d[i][j]) {
        d[i][j] = via;
        changed.push([i, j]);
      }
    }
  }
  return changed;
}

const MX = 500;
const MY = 110;
const MC = 46;
const MG = 6;

function matrixScene(dist: number[][], tints: Record<string, DsaHighlight> = {}): DsaObject[] {
  const objects: DsaObject[] = [];
  ORDER.forEach((n, c) => {
    objects.push(textObj(`hc${c}`, MX + c * (MC + MG) + MC / 2 - 8, MY - 36, 16, 24, n));
  });
  ORDER.forEach((n, r) => {
    objects.push(textObj(`hr${r}`, MX - 58, MY + r * (MC + MG) + MC / 2 - 12, 16, 24, n));
  });
  dist.forEach((row, r) =>
    row.forEach((value, c) => {
      const id = `m${r}${c}`;
      objects.push(
        rect(id, MX + c * (MC + MG), MY + r * (MC + MG), MC, MC, { label: fmt(value), highlight: tints[id] ?? null }),
      );
    }),
  );
  return objects;
}

function recapScene(): DsaObject[] {
  return EDGES.map(({ u, v, w }, i) => textObj(`rc${i}`, 70, 96 + i * 46, 150, 30, `${u}-${v}   ${w}`));
}

function floydScene(dist: number[][], tints: Record<string, DsaHighlight> = {}): DsaObject[] {
  return [...recapScene(), ...matrixScene(dist, tints)];
}

/** A self-contained replay: seed the matrix, then run k rounds in order. */
function floydDemo(rounds: string[], done: boolean): DsaStep[] {
  const d = initDist();
  const t = track(floydScene(d));
  t.say('Matrix seeded with direct weights (∞ = no edge); k then sweeps A..F.');
  rounds.forEach((name) => {
    const k = ORDER.indexOf(name);
    const changed = relaxVia(d, k);
    const tints: Record<string, DsaHighlight> = {};
    changed.forEach(([i, j]) => {
      tints[`m${i}${j}`] = 'gold';
    });
    t.replaceAll(floydScene(d, tints));
    const note = changed.map(([i, j]) => `${ORDER[i]}${ORDER[j]}=${fmt(d[i][j])}`).join(', ');
    t.say(`k=${name}: ${changed.length > 0 ? note : 'no pair improves'}.`);
  });
  if (done) {
    const tints: Record<string, DsaHighlight> = {};
    d.forEach((row, r) =>
      row.forEach((_value, c) => {
        tints[`m${r}${c}`] = 'green';
      }),
    );
    t.replaceAll(floydScene(d, tints));
    t.say('Sweep complete: d[i][j] is now the shortest i→j distance.');
  }
  return t.steps;
}

export const floydSpec: DsaSpec = {
  ...requireDsaSpecMeta('floyd'),
  complexity: [
    ['run', 'O(V³)'],
    ['space', 'O(V²)'],
  ],
  operations: [
    {
      id: 'via-b',
      label: 'Rounds k=A,B',
      code: 'for k in [A,B]: for i,j: d[i][j] = min(d[i][j], d[i][k]+d[k][j])',
      demo: () => floydDemo(['A', 'B'], false),
    },
    {
      id: 'via-e',
      label: 'Rounds k=A..E',
      code: 'sweep k = A..E, relaxing every pair through k',
      demo: () => floydDemo(['A', 'B', 'C', 'D', 'E'], false),
    },
    {
      id: 'finish',
      label: 'Finish k=F',
      code: 'k = F: no pair improves; the matrix is final',
      demo: () => floydDemo(['A', 'B', 'C', 'D', 'E', 'F'], true),
    },
  ],
  quiz: [
    {
      question: 'Floyd-Warshall computes…',
      options: ['A minimum spanning tree', 'Single-source shortest paths', 'All-pairs shortest paths'],
      answer: 2,
      explanation: 'One O(V³) pass fills the whole distance matrix at once.',
    },
    {
      question: 'In the triple loop, k ranges over…',
      options: ['Destinations', 'Intermediate vertices', 'Sources'],
      answer: 1,
      explanation: 'k is the pivot vertex a path is allowed to pass through.',
    },
    {
      question: 'What does the distance matrix start with?',
      options: ['0 on the diagonal, direct edge weights, ∞ elsewhere', 'All ∞', 'All 0'],
      answer: 0,
      explanation: 'Seeding uses the edge list; everything else stays ∞ until a k-round relaxes it.',
    },
    {
      question: 'What does one k-round do?',
      options: ['Relax every pair (i, j) through k: d[i][j] = min(d[i][j], d[i][k] + d[k][j])', 'Sort the matrix rows', 'Add one edge weight'],
      answer: 0,
      explanation: 'After round k, every stored path may use {A..k} as intermediates; the final matrix allows all of them.',
    },
    {
      question: 'Time complexity of Floyd-Warshall?',
      options: ['O(V³)', 'O(V²)', 'O(V + E)'],
      answer: 0,
      explanation: 'Three nested loops over vertices; the complexity table lists O(V³) time and O(V²) space.',
    },
    {
      question: 'How does Floyd-Warshall reveal a negative cycle?',
      options: ['A diagonal entry d[i][i] below 0 after the sweep', 'An ∞ entry', 'A row of zeros'],
      answer: 0,
      explanation: 'A path from i back to i cheaper than zero is exactly a negative cycle through i.',
    },
    {
      question: 'Floyd-Warshall versus running Dijkstra from every vertex?',
      options: ['Both solve all pairs; FW is one O(V³) pass, simpler for dense graphs', 'They always agree on negative edges', 'Dijkstra is faster on dense graphs'],
      answer: 0,
      explanation: 'V Dijkstras cost O(V·E log V); on dense graphs the single cubic pass is comparable and far simpler.',
    },
  ],
  initial: { objects: floydScene(initDist()), caption: 'Matrix seeded with direct weights; ∞ marks missing edges.', opId: 0 },
};

/* ------------------------------ Topological sort ---------------------------- */

const topoPostorderSteps: DsaStep[] = (() => {
  const adj = dagAdj();
  const stack: string[] = [];
  const post: string[] = [];
  const done = new Set<string>();
  const tints: Record<string, DsaHighlight> = {};
  const t = track(dagScene());
  const frame = (caption: string) => {
    t.replaceAll([
      ...dagScene(tints),
      panelLabel('slbl', 'stack', STACK_POS.x, STACK_POS.y),
      ...chipRow('s', stack, STACK_POS),
    ]);
    t.say(caption);
  };
  t.say('Topological order via DFS: finish every node, then reverse the finish order.');
  const descend = (u: string) => {
    if (done.has(u)) return;
    done.add(u);
    stack.push(u);
    tints[u] = 'gold';
    frame(`Enter ${u}; recursion stack: ${stack.join(' ')}.`);
    (adj.get(u) ?? []).forEach((v) => descend(v));
    stack.pop();
    tints[u] = 'green';
    post.push(u);
  };
  descend('A');
  t.replaceAll([
    ...dagScene(tints),
    panelLabel('plbl', 'post-order', POST_POS.x, POST_POS.y),
    ...chipRow('p', post, POST_POS),
  ]);
  t.say(`Calls unwind; post-order: ${post.join(' ')}.`);
  t.say('Reversing the post-order yields a valid topological order.');
  return t.steps;
})();

const topoReverseSteps: DsaStep[] = (() => {
  const post = ['F', 'E', 'D', 'C', 'B', 'A'];
  const green: Record<string, DsaHighlight> = Object.fromEntries(DAG_ORDER.map((n) => [n, 'green' as const]));
  const t = track(dagScene(green));
  const frame = (caption: string, values: string[], tints: Record<string, DsaHighlight>) => {
    t.replaceAll([
      ...dagScene(green),
      panelLabel('plbl', 'order', POST_POS.x, POST_POS.y),
      ...chipRow('p', values, { ...POST_POS, tints }),
    ]);
    t.say(caption);
  };
  t.say('A topological order is the reverse of the DFS post-order.');
  frame('The DFS finished its nodes in post-order.', post, {});
  const reversed = [...post].reverse();
  const tints: Record<string, DsaHighlight> = {};
  reversed.forEach((n) => {
    tints[n] = 'green';
  });
  frame('Reverse the post-order: A B C D E F — every edge points forward.', reversed, tints);
  return t.steps;
})();

export const topoDfsSpec: DsaSpec = {
  ...requireDsaSpecMeta('topo-dfs'),
  complexity: [
    ['run', 'O(V + E)'],
    ['space', 'O(V)'],
  ],
  operations: [
    {
      id: 'postorder',
      label: 'DFS post-order',
      code: 'dfs(u): for v in adj(u): if !done: dfs(v); post.push(u)',
      demo: () => topoPostorderSteps,
    },
    {
      id: 'reverse',
      label: 'Reverse post-order',
      code: 'order = post.reverse()',
      demo: () => topoReverseSteps,
    },
  ],
  quiz: [
    {
      question: 'A topological order from DFS is…',
      options: ['The finish order', 'The reverse of the finish order', 'The pre-order'],
      answer: 1,
      explanation: 'A node finishes only after everything downstream of it, so reversing puts prerequisites first.',
    },
    {
      question: 'A topological order exists only for…',
      options: ['Undirected graphs', 'Complete graphs', 'Acyclic digraphs'],
      answer: 2,
      explanation: 'A cycle makes every vertex depend on itself downstream, so no linear order works.',
    },
    {
      question: 'What post-order does the DFS produce on the demo DAG (starting at A)?',
      options: ['F E D C B A', 'A B C D E F', 'F E D C A B'],
      answer: 0,
      explanation: 'The dive reaches F first and finishes outward; reversing that post-order gives A B C D E F.',
    },
    {
      question: 'What makes an ordering "topological"?',
      options: ['Every edge u→v puts u before v', 'Vertices appear in alphabetical order', 'Every vertex has in-degree 0'],
      answer: 0,
      explanation: 'The reversed order demo checks exactly this: every edge points forward in the sequence.',
    },
    {
      question: 'Is the topological order of a DAG unique?',
      options: ['No — several valid orders can exist', 'Yes, always', 'Only for trees'],
      answer: 0,
      explanation: 'Vertices with no path between them can be emitted in either order; the DAG here happens to allow A B C D E F.',
    },
    {
      question: 'What does the DFS version reverse at the end?',
      options: ['The finish (post) order', 'The start (pre) order', 'The edge list'],
      answer: 0,
      explanation: 'A node finishes only after everything downstream, so reversing puts prerequisites first.',
    },
    {
      question: 'Complexity of topological sort via DFS?',
      options: ['O(V + E)', 'O(V²)', 'O(E log V)'],
      answer: 0,
      explanation: 'One DFS visit plus one reversal; the complexity table lists O(V + E) time and space O(V).',
    },
  ],
  initial: { objects: dagScene(), caption: 'Directed acyclic graph on A–F.', opId: 0 },
};

const topoCountSteps: DsaStep[] = (() => {
  const indeg = new Map<string, number>(DAG_ORDER.map((n) => [n, 0]));
  const chipTints: Record<string, DsaHighlight> = {};
  const t = track(dagScene());
  const frame = (caption: string) => {
    t.replaceAll([
      ...dagScene(),
      panelLabel('ilbl', 'in-degree', IND_POS.x, IND_POS.y),
      ...chipRow('i', DAG_ORDER.map((n) => `${n}:${indeg.get(n) ?? 0}`), { ...IND_POS, w: 52, tints: chipTints }),
    ]);
    t.say(caption);
  };
  t.say('Kahn\'s algorithm: count in-degrees, then repeatedly emit in-degree-0 vertices.');
  frame('All in-degrees start at zero.');
  DAG_EDGES.forEach(([u, v]) => {
    indeg.set(v, (indeg.get(v) ?? 0) + 1);
    chipTints[`${v}:${indeg.get(v) ?? 0}`] = 'gold';
    frame(`Edge ${u}→${v}: in-degree of ${v} becomes ${indeg.get(v) ?? 0}.`);
  });
  frame('Final in-degrees: only A is 0 — it will seed the queue.');
  return t.steps;
})();

const topoKahnSteps: DsaStep[] = (() => {
  const indeg = new Map<string, number>(DAG_ORDER.map((n) => [n, 0]));
  DAG_EDGES.forEach(([, v]) => indeg.set(v, (indeg.get(v) ?? 0) + 1));
  const adj = dagAdj();
  const queue = DAG_ORDER.filter((n) => (indeg.get(n) ?? 0) === 0);
  const order: string[] = [];
  const tints: Record<string, DsaHighlight> = {};
  const chipTints: Record<string, DsaHighlight> = {};
  const t = track(dagScene());
  const frame = (caption: string) => {
    t.replaceAll([
      ...dagScene(tints),
      panelLabel('ilbl', 'in-degree', IND_POS.x, IND_POS.y),
      ...chipRow('i', DAG_ORDER.map((n) => `${n}:${indeg.get(n) ?? 0}`), { ...IND_POS, w: 52, tints: chipTints }),
      panelLabel('qlbl', 'queue', QUEUE2_POS.x, QUEUE2_POS.y),
      ...chipRow('q', queue, QUEUE2_POS),
    ]);
    t.say(caption);
  };
  frame('Seed: only A has in-degree 0; the queue starts [A].');
  while (queue.length > 0) {
    const u = queue.shift() ?? '';
    order.push(u);
    tints[u] = 'green';
    const notes: string[] = [];
    (adj.get(u) ?? []).forEach((v) => {
      const next = (indeg.get(v) ?? 0) - 1;
      indeg.set(v, next);
      chipTints[`${v}:${next}`] = 'gold';
      notes.push(`${v}→${next}`);
      if (next === 0) queue.push(v);
    });
    frame(`Emit ${u}; decrement ${notes.length > 0 ? notes.join(', ') : '— no out-edges'}.`);
  }
  frame(`Emitted: ${order.join(' ')} — all six vertices, so the DAG is acyclic.`);
  return t.steps;
})();

export const topoIndegreeSpec: DsaSpec = {
  ...requireDsaSpecMeta('topo-indegree'),
  complexity: [
    ['run', 'O(V + E)'],
    ['space', 'O(V)'],
  ],
  operations: [
    {
      id: 'count',
      label: 'Count in-degrees',
      code: 'for edge u->v: indeg[v] += 1',
      demo: () => topoCountSteps,
    },
    {
      id: 'drain',
      label: 'Drain the queue',
      code: 'queue = indeg-0 vertices; pop u, emit, decrement neighbours',
      demo: () => topoKahnSteps,
    },
  ],
  quiz: [
    {
      question: 'Kahn\'s algorithm seeds its queue with…',
      options: ['Vertices of in-degree 1', 'All vertices', 'Vertices of in-degree 0'],
      answer: 2,
      explanation: 'A vertex with no incoming edges has no prerequisite and can go first.',
    },
    {
      question: 'If the queue empties before n vertices are emitted, the graph…',
      options: ['Is disconnected', 'Has a cycle', 'Is a tree'],
      answer: 1,
      explanation: 'The remaining vertices all keep in-degree ≥ 1, which only happens on a cycle.',
    },
    {
      question: 'What is the in-degree of C on the demo DAG?',
      options: ['2 — edges A→C and B→C', '1', '3'],
      answer: 0,
      explanation: 'C collects one in-edge from each of A and B; the count panel shows it ticking up.',
    },
    {
      question: 'What happens when a vertex is emitted in Kahn\'s algorithm?',
      options: ['Each neighbour\'s in-degree is decremented; those hitting 0 join the queue', 'All in-degrees reset', 'The vertex is deleted from the graph'],
      answer: 0,
      explanation: 'Emitting u satisfies every u→v prerequisite one step at a time.',
    },
    {
      question: 'Which vertex is emitted first on the demo DAG?',
      options: ['A — the only in-degree-0 vertex', 'F', 'B'],
      answer: 0,
      explanation: 'The seed frame shows only A at in-degree 0; the queue starts [A].',
    },
    {
      question: 'What order does Kahn\'s algorithm produce on the demo DAG?',
      options: ['A B C D E F', 'F E D C B A', 'A C B D E F'],
      answer: 0,
      explanation: 'Each emission frees the next vertex: A frees B and C, B frees C and E, and so on down to F.',
    },
    {
      question: 'What does emitting all six vertices prove?',
      options: ['The graph is acyclic and the order is complete', 'The graph is a tree', 'Every vertex has out-degree 0'],
      answer: 0,
      explanation: 'The demo closes with "all six vertices, so the DAG is acyclic" — a stuck queue would mean a cycle.',
    },
  ],
  initial: { objects: dagScene(), caption: 'Directed acyclic graph on A–F.', opId: 0 },
};

/* --------------------------- Connected components --------------------------- */

function ccSweepDemo(start: string, members: string[], index: number): DsaStep[] {
  const { s, t, frame } = queueSweep(CC_EDGES, start);
  t.say(`Sweep ${index}: BFS from the first unvisited vertex, ${start}.`);
  drainLoop(s, frame, 'nothing new', true);
  const stamps = members.map((v) => `${v} d${s.found[v]} f${s.done[v]}`).join(', ');
  t.say(`Component ${index} = {${members.join(', ')}} — ${members.length} vertices reached, order ${s.order.join(' ')}; discovery/finish: ${stamps}.`);
  return t.steps;
}

const ccSweepA: DsaStep[] = ccSweepDemo('A', ['A', 'B', 'C', 'D'], 1);
const ccSweepE: DsaStep[] = ccSweepDemo('E', ['E', 'F'], 2);

const ccColourSteps: DsaStep[] = (() => {
  const t = track(graphScene(CC_EDGES));
  const first: Record<string, DsaHighlight> = { A: 'accent', B: 'accent', C: 'accent', D: 'accent' };
  t.say('The two sweeps covered every vertex exactly once; colour the components.');
  t.replaceAll(graphScene(CC_EDGES, first));
  t.say('Sweep 1 labelled {A, B, C, D} as component 1.');
  const both: Record<string, DsaHighlight> = { ...first, E: 'gold', F: 'gold' };
  t.replaceAll(graphScene(CC_EDGES, both));
  t.say('Sweep 2 labelled {E, F} as component 2.');
  t.replaceAll([
    ...graphScene(CC_EDGES, both),
    panelLabel('nlbl', 'count', 420, 452),
    ...chipRow('n', ['components: 2'], { x: 420, y: 452, w: 130 }),
  ]);
  t.say('Two sweeps, two components — the sweep count equals the component count.');
  return t.steps;
})();

export const componentsSpec: DsaSpec = {
  ...requireDsaSpecMeta('connected-components'),
  complexity: [
    ['sweep', 'O(V + E)'],
    ['space', 'O(V)'],
  ],
  operations: [
    {
      id: 'sweep-a',
      label: 'Sweep from A',
      code: 'bfs from the first unvisited vertex (A)',
      demo: () => ccSweepA,
    },
    {
      id: 'sweep-e',
      label: 'Sweep from E',
      code: 'bfs from the next unvisited vertex (E)',
      demo: () => ccSweepE,
    },
    {
      id: 'colour',
      label: 'Colour components',
      code: 'label each sweep; the sweep count is the component count',
      demo: () => ccColourSteps,
    },
  ],
  quiz: [
    {
      question: 'Connected components are found by…',
      options: [
        'Running BFS/DFS from every unvisited vertex',
        'Running Dijkstra from a hub',
        'Running Kruskal',
      ],
      answer: 0,
      explanation: 'Each flood covers exactly one component; restarting from an unvisited vertex finds the next.',
    },
    {
      question: 'How many connected components does the demo graph have?',
      options: ['6', '2', '3'],
      answer: 1,
      explanation: '{A, B, C, D} and {E, F} — no edge crosses between the clusters.',
    },
    {
      question: 'Which vertices form component 1 in the demo?',
      options: ['{A, B, C, D}', '{E, F}', '{A, B, C, D, E, F}'],
      answer: 0,
      explanation: 'The sweep from A floods A-B, B-C and A-D; E-F is unreachable from that cluster.',
    },
    {
      question: 'Why does the sweep restart from an unvisited vertex?',
      options: ['Each flood covers exactly one component; an unvisited vertex must start a new one', 'To balance the work', 'Because BFS requires it'],
      answer: 0,
      explanation: 'Visited vertices are already labelled; the next unvisited one can only belong to a different component.',
    },
    {
      question: 'What does the sweep count equal?',
      options: ['The number of connected components', 'The number of vertices', 'The number of edges'],
      answer: 0,
      explanation: 'The colour demo states it: two sweeps, two components.',
    },
    {
      question: 'Total complexity of finding all components?',
      options: ['O(V + E) — every vertex and edge is touched once across all sweeps', 'O(V²)', 'O(V · E)'],
      answer: 0,
      explanation: 'Sweeps partition the work; the complexity table lists O(V + E) for the whole pass.',
    },
    {
      question: 'Does an isolated vertex form its own component?',
      options: ['Yes — a sweep from it visits only itself', 'No, it is ignored', 'It joins the largest component'],
      answer: 0,
      explanation: 'A component is a maximal connected set; a lone vertex is connected to nothing else.',
    },
  ],
  initial: { objects: graphScene(CC_EDGES), caption: 'Two disjoint clusters: {A,B,C,D} and {E,F}.', opId: 0 },
};

/* ------------------------------ Disjoint-set / union-find ------------------- */

const DS_POS = { x: 80, y: 210 };
const DS_W = 116;
const DS_GAP = 24;

/**
 * UBC's union-find exposes three controls: a path-compression checkbox, a
 * union-by-rank checkbox and a rank-type radio ("# of nodes" vs "estimated
 * height"). Two radio groups cover the same surface.
 */
const DS_LINK_GROUP: DsaOptionGroup = {
  id: 'link',
  label: 'Union by',
  choices: [
    { id: 'none', label: 'Nothing (plain link)' },
    { id: 'height', label: 'Rank = estimated height' },
    { id: 'size', label: 'Rank = # of nodes' },
  ],
};
const DS_COMPRESS_GROUP: DsaOptionGroup = {
  id: 'compress',
  label: 'Path compression',
  choices: [
    { id: 'on', label: 'On' },
    { id: 'off', label: 'Off' },
  ],
};
const DS_OPTION_GROUPS = [DS_LINK_GROUP, DS_COMPRESS_GROUP];

function dsKids(parents: Record<string, string>, n: string): string[] {
  // A root parents itself, so it must not count as its own child.
  return ORDER.filter((entry) => entry !== n && parents[entry] === n);
}

/** Classic rank: a leaf is 0, an internal node is one past its tallest child. */
function dsNodeHeight(parents: Record<string, string>, n: string, depth = 0): number {
  if (depth > ORDER.length) return 0; // a malformed parent[] would otherwise recurse forever
  const kids = dsKids(parents, n);
  return kids.length === 0 ? 0 : 1 + Math.max(...kids.map((kid) => dsNodeHeight(parents, kid, depth + 1)));
}

/** Nodes in n's subtree, counting n itself. */
function dsNodeSize(parents: Record<string, string>, n: string, depth = 0): number {
  if (depth > ORDER.length) return 0;
  return 1 + dsKids(parents, n).reduce((total, kid) => total + dsNodeSize(parents, kid, depth + 1), 0);
}

/** The metric the chosen heuristic compares, and the letter the panel prints. */
function dsMetric(parents: Record<string, string>, mode: string, n: string): { value: number; letter: string } {
  return mode === 'size'
    ? { value: dsNodeSize(parents, n), letter: 's' }
    : { value: dsNodeHeight(parents, n), letter: 'h' };
}

function dsScene(parents: Record<string, string>, tints: Record<string, DsaHighlight> = {}, mode = 'none'): DsaObject[] {
  return [
    textObj(
      'dslbl',
      80,
      148,
      420,
      26,
      mode === 'none' ? 'parent[] — each element names its parent' : `parent[] and ${mode === 'size' ? 'size' : 'rank'}[] side by side`,
    ),
    ...ORDER.map((n, i) => {
      const metric = mode === 'none' ? null : dsMetric(parents, mode, n);
      return rect(`p${n}`, DS_POS.x + i * (DS_W + DS_GAP), DS_POS.y, DS_W, 52, {
        label: `${n}→${parents[n]}${metric === null ? '' : ` · ${metric.letter}${metric.value}`}`,
        highlight: tints[n] ?? null,
      });
    }),
  ];
}

/** A tracked parent[] panel: frame re-renders with the current parents and tints. */
function dsTracker(parents: Record<string, string>, mode = 'none') {
  const tints: Record<string, DsaHighlight> = {};
  const t = track(dsScene(parents, {}, mode));
  const frame = (caption: string) => {
    t.replaceAll(dsScene(parents, tints, mode));
    t.say(caption);
  };
  return { t, tints, frame };
}

const singletonParents = (): Record<string, string> => Object.fromEntries(ORDER.map((n) => [n, n]));

const dsMakeSteps: DsaStep[] = (() => {
  const t = track(dsScene(singletonParents()));
  t.say('makeSet A..F: six singleton sets; each element parents itself.');
  const tints: Record<string, DsaHighlight> = { A: 'gold' };
  t.replaceAll(dsScene(singletonParents(), tints));
  t.say('find(A) returns A immediately — the chain has depth zero.');
  t.replaceAll(dsScene(singletonParents()));
  t.say('Unions will link roots; path compression keeps future finds short.');
  t.say('Without compression a chain can grow to n parents, making find O(n).');
  return t.steps;
})();

const dsUnionSteps: DsaStep[] = (() => {
  const parents = singletonParents();
  const { t, tints, frame } = dsTracker(parents);
  t.say('Union merges two sets by linking one root under the other.');
  parents.B = 'A';
  tints.B = 'gold';
  frame('union(A, B): root B attaches under root A.');
  parents.D = 'C';
  tints.D = 'gold';
  frame('union(C, D): root D attaches under root C.');
  parents.C = 'A';
  tints.C = 'gold';
  frame('union(B, D): find(B)=A and find(D)=C — root C attaches under A.');
  t.say('Sets: {A,B,C,D} rooted at A, plus singletons {E} and {F}.');
  return t.steps;
})();

const dsFindSteps: DsaStep[] = (() => {
  const parents: Record<string, string> = { A: 'A', B: 'A', C: 'A', D: 'C', E: 'E', F: 'F' };
  const { t, tints, frame } = dsTracker(parents);
  t.say('State after the unions: B→A, D→C→A, C→A.');
  tints.D = 'gold';
  frame('find(D): start at D.');
  tints.C = 'gold';
  frame('D\'s parent is C — keep walking.');
  tints.A = 'green';
  frame('C\'s parent is A — the root is found.');
  parents.D = 'A';
  tints.D = 'green';
  frame('Path compression: D points straight at A; the next find is one hop.');
  return t.steps;
})();

/* ----------------- interactive find/union on the live scene ----------------- */

/**
 * Read the live parent[] panel back into a parents map; a scene without one
 * starts from singletons. Labels are `A→B` (the `pA` prefix is the object id),
 * and the rank suffix is optional, so only the two identifiers are captured.
 */
function dsParentsFrom(base: DsaObject[]): Record<string, string> {
  const parents: Record<string, string> = {};
  base.forEach((object) => {
    const match = /^([A-Z])→([A-Z])/.exec(object.label ?? '');
    if (match !== null) parents[match[1]] = match[2];
  });
  return Object.keys(parents).length > 0 ? parents : singletonParents();
}

/**
 * Link two roots under the smarter one. The metric is read off the live parent
 * map rather than stored, so it stays correct no matter how the board got here:
 * `height` compares subtree heights, `size` compares node counts, and `none`
 * links b under a — textbook union, which is what lets chains grow long enough
 * to see why the heuristics exist.
 */
function dsLink(parents: Record<string, string>, mode: string, ra: string, rb: string): { root: string; note: string } {
  if (mode === 'none') {
    parents[rb] = ra;
    return { root: ra, note: `Root ${rb} attaches under root ${ra} — plain link, no rank involved.` };
  }
  const label = mode === 'size' ? 'size' : 'rank';
  const a = dsMetric(parents, mode, ra);
  const b = dsMetric(parents, mode, rb);
  if (b.value > a.value) {
    parents[ra] = rb;
    return { root: rb, note: `${label}(${rb})=${b.value} beats ${label}(${ra})=${a.value} — root ${ra} attaches under ${rb}.` };
  }
  parents[rb] = ra;
  return { root: ra, note: `${label}(${ra})=${a.value} ≥ ${label}(${rb})=${b.value} — root ${rb} attaches under ${ra}.` };
}

/** Walk x to its root, tinting each stop gold and the root green; returns the root and the walked chain. */
function dsFindWalk(
  parents: Record<string, string>,
  x: string,
  tints: Record<string, DsaHighlight>,
  frame: (caption: string) => void,
): { root: string; chain: string[] } {
  const chain: string[] = [];
  tints[x] = 'gold';
  frame(`find(${x}): start at ${x}.`);
  let cur = x;
  for (;;) {
    const next = parents[cur];
    if (next === cur) {
      tints[cur] = 'green';
      frame(chain.length === 0 ? `${x} parents itself — the root is found at once.` : `${cur} parents itself — the root is found.`);
      return { root: cur, chain };
    }
    chain.push(cur);
    tints[next] = 'gold';
    frame(`${cur}'s parent is ${next} — keep walking.`);
    cur = next;
  }
}

/** Repoint every walked node straight at the root and narrate the flattening. */
function dsCompress(
  parents: Record<string, string>,
  chain: string[],
  root: string,
  tints: Record<string, DsaHighlight>,
  frame: (caption: string) => void,
): void {
  if (chain.length === 0) {
    frame(`${root} is already the root — nothing to compress.`);
    return;
  }
  chain.forEach((n) => {
    parents[n] = root;
    tints[n] = 'green';
  });
  frame(`Path compression: ${chain.join(', ')} point${chain.length === 1 ? 's' : ''} straight at ${root}; the next find is one hop.`);
}

function dsRootOf(parents: Record<string, string>, n: string): string {
  let cur = n;
  while (parents[cur] !== cur) cur = parents[cur];
  return cur;
}

/** The set family as one line: "{A, B, C} {D} {E} {F}". */
function dsGroupSummary(parents: Record<string, string>): string {
  const groups = new Map<string, string[]>();
  ORDER.forEach((n) => {
    const root = dsRootOf(parents, n);
    groups.set(root, [...(groups.get(root) ?? []), n]);
  });
  return [...groups.values()].map((members) => `{${members.join(', ')}}`).join(' ');
}

/** Find on the live scene: typed indices pick the vertices (default D), then walk and compress. */
function dsFindDemo(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  const parents = dsParentsFrom(base);
  const x = vertexAt(values, 0, 3);
  const { t, tints, frame } = dsTracker(parents, optionChoice(options, DS_LINK_GROUP));
  t.say(`find(${x}) reads parent[] off the live board and walks the chain to a root.`);
  const { root, chain } = dsFindWalk(parents, x, tints, frame);
  if (optionChoice(options, DS_COMPRESS_GROUP) === 'off') {
    frame(`Path compression is off — ${x} still walks this whole chain next time.`);
  } else {
    dsCompress(parents, chain, root, tints, frame);
  }
  frame(`Set family after the find: ${dsGroupSummary(parents)}.`);
  return t.steps;
}

/** Union on the live scene: resolve both roots against the current family, then link. */
function dsUnionDemo(values: number[], base: DsaObject[], options: DsaOptions): DsaStep[] {
  const parents = dsParentsFrom(base);
  const mode = optionChoice(options, DS_LINK_GROUP);
  const a = vertexAt(values, 0, 0);
  const b = vertexAt(values, 1, 4);
  const { t, tints, frame } = dsTracker(parents, mode);
  t.say(
    mode === 'none'
      ? `union(${a}, ${b}) resolves both roots, then links one under the other — no rank heuristic.`
      : `union(${a}, ${b}) resolves both roots, then links the ${mode === 'size' ? 'smaller tree' : 'lower-rank tree'} under the taller one.`,
  );
  const ra = dsFindWalk(parents, a, tints, frame).root;
  const rb = dsFindWalk(parents, b, tints, frame).root;
  if (ra === rb) {
    frame(`${a} and ${b} already share root ${ra} — nothing to merge.`);
    return t.steps;
  }
  Object.keys(tints).forEach((key) => {
    delete tints[key];
  });
  const { root, note } = dsLink(parents, mode, ra, rb);
  tints[root === ra ? rb : ra] = 'gold';
  frame(`${note} The two sets merge.`);
  frame(`Set family now: ${dsGroupSummary(parents)}.`);
  return t.steps;
}

export const disjointSetsSpec: DsaSpec = {
  ...requireDsaSpecMeta('disjoint-sets'),
  complexity: [
    ['find', 'O(α(V)) amortised'],
    ['union', 'O(α(V)) amortised'],
  ],
  operations: [
    {
      id: 'make-set',
      label: 'makeSet A..F',
      code: 'parent[x] = x for every x',
      demo: () => dsMakeSteps,
    },
    {
      id: 'union',
      label: 'Union A-B, C-D, B-D',
      code: 'parent[find(a)] = find(b)',
      demo: () => dsUnionSteps,
    },
    {
      id: 'find-compress',
      label: 'find(D) + compress',
      code: 'walk D->C->A, then repoint D straight at A',
      demo: () => dsFindSteps,
    },
    {
      id: 'find-value',
      label: 'Find value',
      code: 'walk parent[typed index] to the root, then compress the chain',
      demo: (values, base, options) => dsFindDemo(values, base, options),
    },
    {
      id: 'union-values',
      label: 'Union values',
      code: 'parent[find(a)] = find(b) against the live scene',
      demo: (values, base, options) => dsUnionDemo(values, base, options),
    },
  ],
  options: DS_OPTION_GROUPS,
  acceptsValues: true,
  quiz: [
    {
      question: 'Path compression…',
      options: [
        'Sorts the edges',
        'Repoints find-chain nodes straight to the root',
        'Merges two sets',
      ],
      answer: 1,
      explanation: 'After a find, every visited node points directly at the root, flattening future walks.',
    },
    {
      question: 'With union by rank plus path compression, find costs…',
      options: ['O(n)', 'O(log n)', 'O(α(n)) amortised'],
      answer: 2,
      explanation: 'α(n) is the inverse Ackermann function — slower than any log for every practical n.',
    },
    {
      question: 'Union by rank *without* path compression bounds find at…',
      options: ['O(log n)', 'O(α(n))', 'O(1)'],
      answer: 0,
      explanation: 'Rank alone caps the height at log n; compression is what shaves the last log down to α(n).',
    },
    {
      question: 'What does find(x) return?',
      options: ['The root (representative) of x\'s set', 'x itself', 'The set size'],
      answer: 0,
      explanation: 'Walking parent pointers to a self-parenting node names the set; the demo panel shows x→root.',
    },
    {
      question: 'What does makeSet do?',
      options: ['Sets parent[x] = x for every element — six singletons', 'Merges all elements into one set', 'Sorts the elements'],
      answer: 0,
      explanation: 'Each element roots its own set; the demo starts with A→A through F→F.',
    },
    {
      question: 'What happens when union targets two vertices that already share a root?',
      options: ['Nothing to merge — the sets are already one', 'A cycle is created', 'The roots are swapped'],
      answer: 0,
      explanation: 'The live union demo reports "already share root — nothing to merge".',
    },
    {
      question: 'After the demo unions A-B, C-D and B-D, what are the sets?',
      options: ['{A, B, C, D} rooted at A, plus {E} and {F}', 'All six in one set', '{A, B}, {C, D}, {E}, {F}'],
      answer: 0,
      explanation: 'B-D merges the {A,B} and {C,D} families under A; E and F are never touched.',
    },
  ],
  initial: { objects: dsScene(singletonParents()), caption: 'Six singleton sets, each element its own parent.', opId: 0 },
};

export const GRAPHS_SPECS: DsaSpec[] = [
  bfsSpec,
  dfsSpec,
  dijkstraSpec,
  primSpec,
  kruskalSpec,
  floydSpec,
  topoDfsSpec,
  topoIndegreeSpec,
  componentsSpec,
  disjointSetsSpec,
];