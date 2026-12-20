/**
 * Repairs the input guarantees the constraint parser cannot express.
 *
 * LeetCode states some shapes only in prose — the list begins and ends with 0,
 * the tree described by `descriptions` is valid, `str` parses as JSON. A
 * generator that ignores them produces inputs the reference solution cannot
 * answer, and the `null` it returns is then recorded as the expected output,
 * marking every language that answers correctly as wrong. Each repair below
 * rebuilds one such argument set into a shape the reference has an answer for.
 *
 * The repairs are keyed on the guarantee text rather than on a problem slug, so
 * a problem that states the same guarantee gets the same treatment.
 */
import type { Bound, GenSpec, ParamGen, Range } from './constraints';
import type { RawProblem } from './model';
import { pick, randomInt, shuffle, type Random } from './random';

/** A numeric range as plain numbers, falling back where a bound is symbolic. */
function numericRange(range: Range | undefined, fallback: [number, number]): [number, number] {
  const read = (bound: Bound | undefined, otherwise: number): number =>
    bound?.kind === 'number' && Number.isFinite(bound.value) ? bound.value : otherwise;
  return [read(range?.min, fallback[0]), read(range?.max, fallback[1])];
}

/**
 * A range as numbers, resolving a symbolic bound against the argument it names.
 *
 * `edges[i] = [u_i, v_i]` bounds every node label by `n - 1`, and a repair that
 * reads only literal bounds replaces an out-of-range row with one drawn from the
 * default range — reintroducing exactly the labels the bound rules out.
 */
function resolvedRange(
  range: Range | undefined,
  args: Record<string, unknown>,
  fallback: [number, number],
): [number, number] {
  const read = (bound: Bound | undefined, otherwise: number): number => {
    if (!bound) return otherwise;
    if (bound.kind === 'number') return Number.isFinite(bound.value) ? bound.value : otherwise;
    const value = args[bound.name];
    const base =
      bound.part === 'scalar'
        ? typeof value === 'number'
          ? value
          : otherwise
        : bound.part === 'length' || bound.part === 'rows'
          ? Array.isArray(value)
            ? value.length
            : typeof value === 'string'
              ? value.length
              : otherwise
          : bound.part === 'cols'
            ? Array.isArray(value) && Array.isArray(value[0])
              ? (value[0] as unknown[]).length
              : otherwise
            : otherwise;
    return base + (bound.offset ?? 0);
  };
  const min = read(range?.min, fallback[0]);
  const max = read(range?.max, fallback[1]);
  return [Math.min(min, max), Math.max(min, max)];
}

/** The one parameter of `type`, when the signature has exactly one. */
function soleParam(spec: GenSpec, type: string): ParamGen | undefined {
  const matching = spec.params.filter((param) => param.type === type);
  return matching.length === 1 ? matching[0] : undefined;
}

/** The parameter a constraint names, when it names one. */
function paramNamed(spec: GenSpec, name: string): ParamGen | undefined {
  return spec.params.find((param) => param.name === name);
}

/** `word1 and word2 are in wordsDict` — scalars drawn from another parameter. */
const MEMBERSHIP = /\b([A-Za-z_]\w*(?:\s*(?:,|and|or)\s*[A-Za-z_]\w*)*)\s+(?:is|are)\s+in\s+([A-Za-z_]\w*)/gi;

/** `word1 != word2` — two named parameters the statement keeps apart. */
const PAIRWISE = /\b([A-Za-z_]\w*)\s*!=\s*([A-Za-z_]\w*)\b/g;

/** `u_i != v_i` — the two ends of one row kept apart. */
const ROW_APART = /\b[A-Za-z]_[A-Za-z]\s*!=\s*[A-Za-z]_[A-Za-z]\b/;

/**
 * Draws scalars from another parameter's elements, then keeps apart the pairs
 * the statement says differ.
 *
 * `word1 and word2 are in wordsDict` is a membership guarantee no range can
 * express: a word drawn independently is almost never in the dictionary, so the
 * reference reports no distance at all and every language that handles the miss
 * disagrees with it. `word1 != word2` then has to survive the draw, which it
 * does not when both land on the same word.
 */
function repairMembership(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  const sources = new Map<string, unknown[]>();
  // The statement emphasises the operative word (`are pairwise **distinct**`);
  // the markup is not part of the guarantee.
  const sentences = problem.constraints.map((sentence) => sentence.replace(/[*`]/g, ''));
  for (const sentence of sentences) {
    for (const match of sentence.matchAll(MEMBERSHIP)) {
      const target = paramNamed(spec, match[2]);
      const values = target ? args[target.name] : undefined;
      if (!target || !Array.isArray(values) || !values.length) continue;
      // `and`/`or` need word boundaries: without them the split takes the `or`
      // inside `word1` and yields `w`, `d1`, ...
      for (const name of match[1].split(/\s*(?:,|\band\b|\bor\b)\s*/i)) {
        const param = paramNamed(spec, name);
        if (!param || param.type.endsWith('[]')) continue;
        args[name] = pick(random, values);
        sources.set(name, values);
      }
    }
  }
  for (const sentence of sentences) {
    for (const match of sentence.matchAll(PAIRWISE)) {
      const left = paramNamed(spec, match[1]);
      const right = paramNamed(spec, match[2]);
      if (!left || !right || left.type.endsWith('[]') || right.type.endsWith('[]')) continue;
      if (args[left.name] !== args[right.name]) continue;
      // Both ends were drawn from the same list: take a different element
      // rather than nudging the number, so the value stays in the statement's
      // alphabet. A one-element list cannot satisfy the guarantee.
      const values = sources.get(right.name) ?? sources.get(left.name);
      const alternatives = values?.filter((value) => value !== args[left.name]) ?? [];
      if (alternatives.length) {
        args[right.name] = pick(random, alternatives);
        continue;
      }
      nudgeApart(args, right, args[left.name]);
    }
    // `x, y, and z are pairwise distinct` states the same guarantee for a
    // whole group without naming a single comparison.
    const group = /^([^.]*?)\s+(?:are|is)\s+(?:pairwise\s+)?distinct/i.exec(sentence);
    if (group) {
      const names = group[1].split(/[\s,]+/).filter((name) => /^[A-Za-z_]\w*$/.test(name));
      const seen: unknown[] = [];
      for (const name of names) {
        const param = paramNamed(spec, name);
        if (!param || param.type.endsWith('[]') || !(name in args)) continue;
        if (seen.includes(args[name])) nudgeApart(args, param, seen);
        seen.push(args[name]);
      }
    }
  }
}

/** Moves a scalar to the nearest value its range allows that is not taken. */
function nudgeApart(args: Record<string, unknown>, param: ParamGen, taken: unknown | unknown[]): void {
  const value = args[param.name];
  if (typeof value !== 'number' || !param.range) return;
  const used = Array.isArray(taken) ? taken : [taken];
  const [low, high] = resolvedRange(param.range, args, [-100, 100]);
  for (let step = 1; step <= Math.max(2, high - low); step++) {
    for (const candidate of [value + step, value - step]) {
      if (candidate < low || candidate > high) continue;
      if (used.includes(candidate)) continue;
      args[param.name] = candidate;
      return;
    }
  }
}

/**
 * Rebuilds a pair list whose rows the statement keeps apart: `u_i != v_i` for
 * the two ends of an edge, and no two identical rows when the statement calls
 * them unique. A self edge or a duplicate edge is not a graph the reference can
 * answer — it loops, double-counts or throws — and the answer it records is
 * then wrong for every language that handles the input correctly.
 */
function repairPairRows(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  // The statement marks the operative word (`are **unique**`); the emphasis is
  // not part of the guarantee and would otherwise hide it from the pattern.
  const text = problem.constraints.join(' ').replace(/[*`]/g, '');
  const apart = ROW_APART.test(text);
  const uniqueRows =
    /\b(?:pairs?|edges?)\b[^.]*\b(?:unique|distinct)\b|\b(?:unique|distinct)\b[^.]*\b(?:pairs?|edges?)\b|no duplicate/i.test(
      text,
    );
  // `a_i < b_i` states the ordering per row, and the generator records it on the
  // list rather than in the text pattern: an edge list that is not an interval
  // list still has to come out ascending, and the duplicate repair below draws
  // both entries independently.
  const ordered = apart || spec.params.some((param) => param.interval);
  if (!ordered && !uniqueRows) return;
  for (const param of spec.params) {
    const rows = args[param.name];
    if (!param.type.endsWith('[][]') || !Array.isArray(rows)) continue;
    // A weighted row (`edgeList[i] = [u_i, v_i, dis_i]`) states its pair in the
    // first two columns and carries the weight beside them; the guarantee is on
    // the pair, so the extra columns stay untouched.
    if ((param.pairLength ?? 2) < 2) continue;
    const rowApart = apart || Boolean(param.interval);
    widenForRows(param, args, spec, rows.length, rowApart ? 2 : 1, uniqueRows);
    const [low, high] = resolvedRange(param.element, args, [0, 100]);
    const seen = new Set<string>();
    for (const row of rows as unknown[][]) {
      if (!Array.isArray(row) || row.length < 2) continue;
      // One pass for both shapes the statement forbids: a descending pair and a
      // self pair. Swapping keeps the values inside the range, and an equal pair
      // moves one end up, or down at the top of the range.
      if (rowApart && Number(row[0]) >= Number(row[1])) {
        const first = Math.min(Number(row[0]), Number(row[1]));
        const second = Math.max(Number(row[0]), Number(row[1]));
        if (first === second) {
          row[0] = first < high ? first : first - 1;
          row[1] = first < high ? first + 1 : first;
        } else {
          row[0] = first;
          row[1] = second;
        }
      }
      if (uniqueRows) {
        // A duplicate row is repaired in place: the row count is part of the
        // input's shape, so dropping rows would change what the case tests.
        // Both ends move — with the first one fixed the space holds only
        // `span` distinct rows, and a longer list can never be unique.
        let key = row.join(':');
        if (seen.has(key)) {
          const free = freePair(seen, low, high, rowApart, random);
          if (free) {
            row[0] = free[0];
            row[1] = free[1];
            key = row.join(':');
          }
        }
        seen.add(key);
      }
    }
  }
}

/**
 * A pair the list does not hold yet, or undefined when every pair is taken.
 *
 * A short list over a small value space runs out of random draws long before it
 * runs out of pairs, so the repair enumerates instead of retrying: at `n = 2`
 * there are four ordered pairs and eight random attempts still collide.
 */
function freePair(
  seen: Set<string>,
  low: number,
  high: number,
  apart: boolean,
  random: Random,
): [number, number] | undefined {
  const span = high - low + 1;
  if (span < 1 || span * span > 65_536) {
    for (let attempt = 0; attempt < 32; attempt++) {
      const first = randomInt(random, low, high);
      const second = randomInt(random, low, high);
      if (apart && first >= second) continue;
      if (!seen.has(`${first}:${second}`)) return [first, second];
    }
    return undefined;
  }
  const free: [number, number][] = [];
  for (let first = low; first <= high; first++) {
    for (let second = low; second <= high; second++) {
      if (apart && first >= second) continue;
      if (!seen.has(`${first}:${second}`)) free.push([first, second]);
    }
  }
  return free.length ? pick(random, free) : undefined;
}

/**
 * Restores `a_i < b_i` on every ordered pair list once the shapes are final.
 *
 * The repairs that rebuild rows (`repairTreeEdges` draws both ends of an edge on
 * its own) run after the pair repair and undo the ordering it established, so
 * the last word on the ordering has to come after them.
 */
function orderPairs(args: Record<string, unknown>, spec: GenSpec): void {
  for (const param of spec.params) {
    if (!param.interval) continue;
    const rows = args[param.name];
    if (!Array.isArray(rows)) continue;
    for (const row of rows as unknown[][]) {
      if (!Array.isArray(row) || row.length < 2) continue;
      if (Number(row[0]) > Number(row[1])) {
        [row[0], row[1]] = [row[1], row[0]];
      }
    }
  }
}

/** The scalar a pair list's element bound names, with the step it carries. */
function elementScalar(param: ParamGen): { name: string; offset: number } | undefined {  for (const bound of [param.element?.min, param.element?.max]) {
    if (bound?.kind === 'ref' && bound.part === 'scalar') {
      return { name: bound.name, offset: bound.offset ?? 0 };
    }
  }
  return undefined;
}

/**
 * Raises the scalar that bounds a pair list when its value space cannot hold
 * the rows the statement asks for.
 *
 * `1 <= n <= 2 * 10^5` allows `n = 1`, and at `n = 1` every edge is a self edge
 * and every row a duplicate — the two shapes the statement forbids. The row
 * count and the scalar are both generated before the rows are repaired, so the
 * scalar is the one value that can still move.
 */
function widenForRows(
  param: ParamGen,
  args: Record<string, unknown>,
  spec: GenSpec,
  rowCount: number,
  minimumSpan: number,
  uniqueRows: boolean,
): void {
  const scalar = elementScalar(param);
  if (!scalar) return;
  const current = args[scalar.name];
  const target = spec.params.find((entry) => entry.name === scalar.name);
  if (typeof current !== 'number' || !target) return;
  // `span` values give `span` distinct ends; a row list that also keeps its two
  // ends apart draws from `span * (span - 1)` ordered pairs instead of `span^2`.
  const perRow = minimumSpan > 1 ? 2 : 1;
  const span = Math.max(
    minimumSpan,
    uniqueRows
      ? perRow === 2
        ? Math.ceil((1 + Math.sqrt(1 + 4 * rowCount)) / 2)
        : Math.ceil(Math.sqrt(rowCount))
      : 1,
  );
  const [low, high] = resolvedRange(param.element, args, [0, 100]);
  if (high - low + 1 >= span) return;
  const needed = low + span - 1 - scalar.offset;
  const [scalarMin, scalarMax] = numericRange(target.range, [current, current]);
  args[scalar.name] = Math.min(Math.max(current, needed), Math.max(scalarMin, scalarMax));
}

/** Distinct integers from a range, or as many as the range can supply. */
function distinctInts(random: Random, count: number, min: number, max: number): number[] {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  const values = new Set<number>();
  for (let attempt = 0; attempt < count * 20 && values.size < count; attempt++) {
    values.add(randomInt(random, low, high));
  }
  return Array.from(values);
}

/** Lowercase text, the alphabet the statements' JSON strings stay inside. */
function randomText(random: Random, length: number): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz';
  return Array.from({ length }, () => chars[randomInt(random, 0, chars.length - 1)]).join('');
}

/** A random JSON value: numbers, strings, booleans, null, arrays and objects. */
function randomJson(random: Random, depth: number): unknown {
  // The top level never draws `null`: a null answer is legal here, but it is
  // the one value that says nothing about whether the parse worked.
  const kind = pick(random, depth === 0 ? [0, 1, 3, 4, 5] : [0, 1, 2, 3, 4, 5]);
  switch (kind) {
    case 0:
      return randomInt(random, -1000, 1000);
    case 1:
      return randomInt(random, 0, 1) === 1;
    case 2:
      return null;
    case 3:
      return randomText(random, randomInt(random, 1, 5));
    case 4:
      if (depth >= 2) return randomInt(random, -1000, 1000);
      return Array.from({ length: randomInt(random, 0, 3) }, () => randomJson(random, depth + 1));
    default: {
      if (depth >= 2) return randomText(random, randomInt(random, 1, 5));
      return Object.fromEntries(
        Array.from({ length: randomInt(random, 0, 3) }, () => [
          randomText(random, randomInt(random, 1, 4)),
          randomJson(random, depth + 1),
        ]),
      );
    }
  }
}

/** The non-null values a level-order tree array carries. */
function treeValues(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is number => typeof entry === 'number')
    : [];
}

/** True when no constraint pinned the parameter's upper bound to a value. */
function unbounded(param: ParamGen): boolean {
  return !param.upperBounded;
}

/**
 * Rebuilds a linked list that must begin and end with 0 and never carry two
 * consecutive zeros. `merge nodes in between zeros` sums each run between
 * zeros; a list without that shape leaves the reference with nothing to merge
 * and it returns null.
 */
function repairZeroSeparated(args: Record<string, unknown>, spec: GenSpec, random: Random): void {
  const head = soleParam(spec, 'ListNode');
  if (!head) return;
  const [min, max] = numericRange(head.value, [1, 1000]);
  // A zero inside a run would create the consecutive zeros the statement rules
  // out, so every merged value is at least 1.
  const floor = Math.max(1, Math.min(min, max));
  const ceiling = Math.max(floor, Math.max(min, max));
  const values = [0];
  const groups = randomInt(random, 1, 3);
  for (let group = 0; group < groups; group++) {
    const size = randomInt(random, 1, 3);
    for (let index = 0; index < size; index++) values.push(randomInt(random, floor, ceiling));
    values.push(0);
  }
  args[head.name] = values;
}

/**
 * Replaces a random string with a JSON document. `convert json string to
 * object` guarantees `str` parses; a random word does not, and the reference
 * returns null instead of an object.
 */
function repairJsonString(args: Record<string, unknown>, spec: GenSpec, random: Random): void {
  const target = spec.params.find((param) => param.name === 'str');
  if (!target) return;
  args[target.name] = JSON.stringify(randomJson(random, 0));
}

/**
 * Rebuilds `descriptions` as a valid binary tree: every value appears once,
 * every child has exactly one parent and at most one left and one right child,
 * and the one value that is never a child is the root. Random rows describe no
 * tree at all, and the reference returns null.
 */
function repairTreeDescriptions(
  args: Record<string, unknown>,
  spec: GenSpec,
  random: Random,
): void {
  const target = spec.params.find((param) => param.type.endsWith('[][]'));
  if (!target) return;
  const [min, max] = numericRange(target.element, [1, 100]);
  const ids = distinctInts(random, randomInt(random, 2, 8), Math.max(1, min), Math.max(1, max));
  if (ids.length < 2) return;
  const taken = new Set<string>();
  const rows: number[][] = [];
  for (let index = 1; index < ids.length; index++) {
    const child = ids[index];
    const parents = ids
      .slice(0, index)
      .filter((parent) => !taken.has(`${parent}:0`) || !taken.has(`${parent}:1`));
    if (!parents.length) break;
    const parent = pick(random, parents);
    const side = taken.has(`${parent}:0`)
      ? 1
      : taken.has(`${parent}:1`)
        ? 0
        : randomInt(random, 0, 1);
    taken.add(`${parent}:${side}`);
    rows.push([parent, child, side]);
  }
  // The rows are the descriptions of one tree in any order; shuffling keeps the
  // input from always naming the root first.
  for (let index = rows.length - 1; index > 0; index--) {
    const swap = randomInt(random, 0, index);
    [rows[index], rows[swap]] = [rows[swap], rows[index]];
  }
  args[target.name] = rows;
}

/**
 * Keeps an index parameter inside the list it indexes. A k-th-from-the-end
 * problem states `1 <= k <= n` in prose, and the parser has no value for `n`,
 * so `k` is otherwise drawn from a default range that reaches the negative
 * indexes the reference cannot answer.
 */
function repairListIndex(args: Record<string, unknown>, spec: GenSpec, random: Random): void {
  const head = soleParam(spec, 'ListNode');
  const index = spec.params.find((param) => param.name === 'k' && param.type === 'int');
  if (!head || !index || !unbounded(index)) return;
  const list = args[head.name];
  const length = Array.isArray(list) ? list.length : 0;
  if (length < 1) return;
  args[index.name] = randomInt(random, 1, length);
}

/**
 * Keeps a "true length" parameter inside the string it measures. The statement
 * guarantees `length` is the length of the original string, but the constraint
 * parser has no bound for it, so it is drawn from a default range that reaches
 * negatives and lengths past the string — inputs where a direct port throws and
 * the reference answers with an empty slice.
 */
function repairTrueLength(args: Record<string, unknown>, spec: GenSpec, random: Random): void {
  const target = spec.params.find((param) => param.name === 'length' && param.type === 'int');
  const subject = spec.params.find((param) => param.type === 'string');
  if (!target || !subject) return;
  const value = args[subject.name];
  const length = typeof value === 'string' ? value.length : 0;
  args[target.name] = randomInt(random, 0, length);
}

/**
 * Points a BST lookup at a value the tree holds. A lookup drawn independently
 * of the tree misses almost every time, and the statement's null answer then
 * fills the case set with cases that test nothing.
 */
function repairBstLookup(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  // `insert into a binary search tree` guarantees the value is absent; biasing
  // it towards the tree would turn every case into a no-op insert.
  if (/guaranteed that \w+ does not exist/i.test(problem.constraints.join(' '))) return;
  const root = spec.params.find((param) => param.type === 'TreeNode' && param.bst);
  const target = spec.params.find((param) => param.name === 'val' && param.type === 'int');
  if (!root || !target) return;
  const values = treeValues(args[root.name]);
  if (!values.length || random() >= 0.75) return;
  args[target.name] = pick(random, values);
}

/**
 * Draws the trim window from the tree's own values. The statement allows an
 * empty result, but a window drawn independently of the tree empties it most of
 * the time, and an empty tree exercises nothing.
 */
function repairTrimWindow(args: Record<string, unknown>, spec: GenSpec, random: Random): void {
  const root = spec.params.find((param) => param.type === 'TreeNode' && param.bst);
  const low = spec.params.find((param) => param.name === 'low' && param.type === 'int');
  const high = spec.params.find((param) => param.name === 'high' && param.type === 'int');
  if (!root || !low || !high) return;
  const values = treeValues(args[root.name]).sort((left, right) => left - right);
  if (!values.length) return;
  const [lowMin] = numericRange(low.range, [0, 10000]);
  const [, highMax] = numericRange(high.range, [0, 10000]);
  const start = randomInt(random, 0, values.length - 1);
  const end = randomInt(random, start, values.length - 1);
  args[low.name] = Math.max(lowMin, values[start] - randomInt(random, 0, 2));
  args[high.name] = Math.min(highMax, values[end] + randomInt(random, 0, 2));
}

/**
 * Clamps every scalar into the range its constraints give it.
 *
 * Two parameters can bound each other (`0 <= start < end <= 10^9`), and the
 * generator has to draw one of them before the other exists, so whichever it
 * draws first cannot see its bound. Once both values exist the bound is known,
 * and clamping in both directions settles the pair.
 */
function repairScalarBounds(args: Record<string, unknown>, spec: GenSpec): void {
  const scalars = spec.params.filter(
    (param) =>
      !param.type.endsWith('[]') &&
      param.type !== 'string' &&
      param.type !== 'char' &&
      param.type !== 'ListNode' &&
      param.type !== 'TreeNode' &&
      param.range,
  );
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const param of scalars) {
      const value = args[param.name];
      if (typeof value !== 'number') continue;
      const [low, high] = resolvedRange(param.range, args, [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY]);
      const clamped = Math.min(Math.max(value, low), high);
      if (clamped !== value) {
        args[param.name] = clamped;
        changed = true;
      }
    }
    if (!changed) return;
  }
}

/**
 * Rebuilds an edge list as a random spanning tree.
 *
 * `edges represents a valid tree` is stated in prose and cannot be expressed as
 * a range: a random edge list has duplicates, cycles and unreachable nodes, and
 * a reference that walks the graph then answers for a different graph than the
 * one the statement describes. Every row joins a node to one already connected,
 * which makes the list a tree by construction.
 */
function repairTreeEdges(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  const text = problem.constraints.join(' ');
  // A connected graph with one edge fewer than it has nodes is a tree, and many
  // statements say only that much: `edges.length == n - 1` beside a node count.
  if (
    !/valid tree|is a tree|forms a tree|be a tree|represents a tree|tree with n|\.length\s*==\s*n\s*-\s*1|n\s*==\s*\w+\.length\s*\+\s*1/i.test(
      text,
    )
  ) {
    return;
  }
  // Only the lists the statement calls edges. Falling back to any pair list
  // would rebuild a `queries` list as a tree and drop its rows.
  const candidates = spec.params.filter(
    (param) => param.type.endsWith('[][]') && /edge|road|connection/i.test(param.name),
  );
  if (!candidates.length) return;
  // The node count is the `n` parameter when the signature has one, and the
  // length of the array the tree is built over otherwise.
  const scalar = spec.params.find((param) => param.name === 'n' && param.type === 'int');
  // A one-dimensional array the tree is built over. `int[][]` also ends in `[]`
  // and would hand the node count the wrong list's length.
  const subject = spec.params.find(
    (param) => !candidates.includes(param) && param.type.endsWith('[]') && !param.type.endsWith('[][]'),
  );
  // `1 <= a_i, b_i <= n` numbers the nodes from one; the tree has to use the
  // same labels the statement does. The bound comes from the endpoint pair
  // itself: a weighted tree's weights carry their own range, and sharing it
  // would shift every label off by one.
  const endpoints = /(-?\d+)\s*<=\s*([A-Za-z])_[A-Za-z]\s*,\s*([A-Za-z])_[A-Za-z]\s*</.exec(text);
  for (const [position, edges] of candidates.entries()) {
    // A weighted tree (`edges[i] = [u_i, v_i, w_i]`) keeps its extra columns: the
    // row still joins two nodes, and the values beside them come from the range
    // the statement gives them.
    const width = edges.pairLength ?? 2;
    if (width < 2) continue;
    const rows = Array.isArray(args[edges.name]) ? (args[edges.name] as unknown[]) : [];
    const count =
      position === 0 && scalar
        ? Number(args[scalar.name])
        : position === 0 && subject
          ? (args[subject.name] as unknown[]).length
          : rows.length + 1;
    if (!Number.isFinite(count) || count < 1) continue;
    if (count === 1) {
      args[edges.name] = [];
      continue;
    }
    const labelMin = endpoints
      ? Number(endpoints[1])
      : resolvedRange(edges.element, args, [0, Number.MAX_SAFE_INTEGER])[0];
    const first = Number.isFinite(labelMin) ? Math.max(0, labelMin) : 0;
    const tree: number[][] = [];
    const [fillLow, fillHigh] = resolvedRange(edges.element, args, [0, 100]);
    for (let node = 1; node < count; node++) {
      const parent = randomInt(random, 0, node - 1);
      const [from, to] = [parent + first, node + first];
      const extra = Array.from({ length: Math.max(0, width - 2) }, () =>
        randomInt(random, fillLow, fillHigh),
      );
      tree.push(random() < 0.5 ? [from, to, ...extra] : [to, from, ...extra]);
    }
    // The root is not always the first row, and the parents are not always lower.
    for (let index = tree.length - 1; index > 0; index--) {
      const swap = randomInt(random, 0, index);
      [tree[index], tree[swap]] = [tree[swap], tree[index]];
    }
    args[edges.name] = tree;
  }
}

/**
 * Points every guess at an edge the tree actually has.
 *
 * `guesses[j] is an edge of the tree` is a guarantee, not a range: a pair drawn
 * independently names nodes the tree does not connect, and a reference counting
 * how many guesses point the right way then answers for a different tree. The
 * rows are rebuilt from the edge list, which the tree repair has already made a
 * real tree.
 */
/** The statement's constraints as one line, markdown emphasis stripped. */
function constraintText(problem: RawProblem): string {
  return problem.constraints.join(' ').replace(/[*`]/g, '');
}

function repairGuesses(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  const text = constraintText(problem);
  if (!/\bis an edge of the (?:tree|graph)\b/i.test(text)) return;
  const edges = spec.params.find(
    (param) => param.type.endsWith('[][]') && /edge/i.test(param.name) && Array.isArray(args[param.name]),
  );
  const guesses = spec.params.find(
    (param) => param.type.endsWith('[][]') && /guess/i.test(param.name) && Array.isArray(args[param.name]),
  );
  if (!edges || !guesses) return;
  const pool = (args[edges.name] as unknown[][]).filter((row) => Array.isArray(row) && row.length >= 2);
  if (!pool.length) return;
  const rows = args[guesses.name] as unknown[][];
  // `guesses is unique` caps the list at the number of edges the tree has.
  const count = guesses.distinct ? Math.min(rows.length, pool.length) : rows.length;
  const rebuilt: number[][] = [];
  for (let index = 0; index < count; index++) {
    const row = guesses.distinct ? pool[index] : pool[randomInt(random, 0, pool.length - 1)];
    const [from, to] = [Number(row[0]), Number(row[1])];
    rebuilt.push(random() < 0.5 ? [from, to] : [to, from]);
  }
  for (let index = rebuilt.length - 1; index > 0; index--) {
    const swap = randomInt(random, 0, index);
    [rebuilt[index], rebuilt[swap]] = [rebuilt[swap], rebuilt[index]];
  }
  args[guesses.name] = rebuilt;
}

/**
 * Keeps every row of a list free of the values the statement forbids in it.
 *
 * `beforeItems[i] does not contain duplicate elements` and
 * `i != beforeItems[i][j]` are guarantees about the row's contents, not its
 * length or its range, so neither a bound nor a size repair reaches them: a row
 * drawn at random repeats values and names its own index, and the reference then
 * reads a dependency graph the statement rules out.
 */
function repairRowContents(args: Record<string, unknown>, problem: RawProblem): void {
  const text = problem.constraints.join(' ').replace(/[*`]/g, '');
  const dedupe = /\b([A-Za-z_]\w*)\[i\]\s*does not contain duplicate/i.exec(text)?.[1];
  const own = /\bi\s*!=\s*([A-Za-z_]\w*)\[i\]\[j\]/i.exec(text)?.[1];
  for (const name of new Set([dedupe, own].filter((entry): entry is string => !!entry))) {
    const rows = args[name];
    if (!Array.isArray(rows)) continue;
    rows.forEach((row, index) => {
      if (!Array.isArray(row)) return;
      const seen = new Set<unknown>();
      const kept: unknown[] = [];
      for (const value of row) {
        if (own === name && Number(value) === index) continue;
        if (dedupe === name && seen.has(value)) continue;
        seen.add(value);
        kept.push(value);
      }
      rows[index] = kept;
    });
  }
}

/**
 * Keeps two index lists in the order the statement gives them.
 *
 * `0 <= l[i] < r[i] < n` relates the two entries at the same position, and each
 * list is drawn from its own range: a left index above its right one turns the
 * case into an empty slice, which is not the subarray the statement describes.
 */
function repairIndexOrder(args: Record<string, unknown>, problem: RawProblem, spec: GenSpec): void {
  const text = problem.constraints.join(' ').replace(/[*`]/g, '');
  for (const match of text.matchAll(/\b([A-Za-z_]\w*)\[i\]\s*(<=?)\s*([A-Za-z_]\w*)\[i\]/g)) {
    const left = args[match[1]];
    const right = args[match[3]];
    if (!Array.isArray(left) || !Array.isArray(right)) continue;
    const step = match[2] === '<' ? 1 : 0;
    const [, rightHigh] = resolvedRange(
      spec.params.find((param) => param.name === match[3])?.element,
      args,
      [0, 100],
    );
    for (let index = 0; index < Math.min(left.length, right.length); index++) {
      const [first, second] = [Number(left[index]), Number(right[index])];
      if (first + step <= second) continue;
      if (first + step <= rightHigh) right[index] = first + step;
      else left[index] = Math.max(0, second - step);
    }
  }
}

/**
 * The first flat list parameter and its generated value.
 *
 * Several repairs rebuild one list, so the lookup and the array guard live
 * here instead of repeating in each of them.
 */
function listTarget(
  args: Record<string, unknown>,
  spec: GenSpec,
): { param: ParamGen; values: unknown[] } | undefined {
  const param = spec.params.find(
    (candidate) => candidate.type.endsWith('[]') && !candidate.type.endsWith('[][]'),
  );
  const values = param ? args[param.name] : undefined;
  return param && Array.isArray(values) ? { param, values } : undefined;
}

/** True when the constraints state `pattern`, one of the prose guarantees. */
function guaranteed(problem: RawProblem, pattern: RegExp): boolean {
  return pattern.test(constraintText(problem));
}

/**
 * Builds the list a "two numbers sneaked in twice" statement describes.
 *
 * `nums contains exactly two repeated elements` is a guarantee about the whole
 * multiset: every value from `0` to `n - 1` appears once and exactly two of them
 * appear twice. A list drawn from a range repeats whatever it happens to repeat,
 * and the reference then reports duplicates the statement rules out.
 */
function repairTwoRepeats(args: Record<string, unknown>, problem: RawProblem, spec: GenSpec, random: Random): void {
  if (!/exactly\*{0,2}\s*two\*{0,2}\s+repeated/i.test(problem.constraints.join(' '))) return;
  const target = listTarget(args, spec);
  if (!target) return;
  const values = target.values;
  const n = values.length - 2;
  if (n < 2) return;
  const base = Array.from({ length: n }, (_, index) => index);
  const first = randomInt(random, 0, n - 1);
  // A second index past the first one, so the two values are always different.
  let second = randomInt(random, 0, n - 2);
  if (second >= first) second += 1;
  const doubled = [base[first], base[second]];
  args[target.param.name] = shuffle(random, [...base, ...doubled]);
}

/**
 * Builds the parent array a rooted-tree statement describes.
 *
 * `par[0] == -1` and `par represents a valid tree` are structural: a random
 * array names parents that come later than their children or point outside the
 * node range, and a reference walking the parent links then loops or reads past
 * the end. Node `i` always takes a parent below it, so the result is a tree by
 * construction.
 */
function repairParentArray(args: Record<string, unknown>, problem: RawProblem, spec: GenSpec, random: Random): void {
  const text = constraintText(problem);
  if (!/\bpar\[0\]\s*==\s*-1\b/i.test(text)) return;
  const target = spec.params.find((param) => param.name === 'par' && param.type.endsWith('[]'));
  if (!target) return;
  const values = args[target.name];
  if (!Array.isArray(values) || values.length < 1) return;
  const parents = [-1];
  for (let node = 1; node < values.length; node++) parents.push(randomInt(random, 0, node - 1));
  args[target.name] = parents;
}

/**
 * The node range the statement names: `labeled from 0 to n - 1`.
 *
 * Graph guarantees phrase their endpoints this way while the constraints
 * section often omits the matching `0 <= a_i, b_i < n` line, so repairs that
 * build or clamp edges read the range from here.
 */
function nodeRange(
  problem: RawProblem,
  args: Record<string, unknown>,
): { base: number; high: number } | undefined {
  const text = `${problem.description} ${constraintText(problem)}`;
  const match = /labeled from (\d+) to ([A-Za-z_]\w*)(\s*-\s*1)?/i.exec(text);
  if (!match) return undefined;
  const base = Number(match[1]);
  const count = args[match[2]];
  if (typeof count !== 'number') return undefined;
  const high = match[3] ? count - 1 : count;
  return high >= base ? { base, high } : undefined;
}

/**
 * Clamps edge endpoints into the node range the statement names.
 *
 * `There is a graph of n nodes labeled from 0 to n - 1` guarantees every
 * endpoint, but the constraints section often omits the matching
 * `0 <= a_i, b_i < n` line, so the rows keep the generator's default range and
 * name nodes the graph does not have. The reference then either crashes or
 * answers for a graph nobody described.
 */
function repairNodeLabels(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  const range = nodeRange(problem, args);
  if (!range) return;
  for (const param of spec.params) {
    if (!param.type.endsWith('[][]')) continue;
    // Only plain pairs: a weighted edge's last column is a weight, not a node.
    if (param.cols?.max?.kind !== 'number' || param.cols.max.value !== 2) continue;
    if (!/edge|connection|relation|graph|adjacent|prerequisite|query|path/i.test(param.name)) continue;
    const rows = args[param.name];
    if (!Array.isArray(rows)) continue;
    for (const row of rows as unknown[][]) {
      if (!Array.isArray(row)) continue;
      for (let index = 0; index < row.length; index++) {
        const value = Number(row[index]);
        if (!Number.isInteger(value) || value < range.base || value > range.high) {
          row[index] = randomInt(random, range.base, range.high);
        }
      }
      // `a_i != b_i` is the usual companion guarantee: a clamp into a small
      // node range can collapse a pair onto one node.
      if (row.length === 2 && Number(row[0]) === Number(row[1]) && range.high > range.base) {
        row[1] = Number(row[0]) < range.high ? Number(row[0]) + 1 : Number(row[0]) - 1;
      }
    }
  }
}

/**
 * Trims a list to a length the statement requires to divide evenly.
 *
 * `piles.length % 3 == 0` makes the list splittable into triples; a remainder
 * leaves the last group short, an index past the end, and a reference value no
 * solution can return.
 */
function repairLengthMultiple(args: Record<string, unknown>, problem: RawProblem): void {
  for (const match of constraintText(problem).matchAll(/\b([A-Za-z_]\w*)\.length\s*%\s*(\d+)\s*==\s*0/g)) {
    const values = args[match[1]];
    const step = Number(match[2]);
    if (!Array.isArray(values) || step < 1) continue;
    const keep = Math.floor(values.length / step) * step;
    if (keep >= step) values.length = keep;
  }
}

/**
 * Rebuilds edge lists the statement calls a star graph.
 *
 * `The given edges represent a valid star graph` means every edge shares one
 * center; independent rows almost never do, and a solution that relies on the
 * guarantee then answers for a graph the statement rules out.
 */
function repairStarGraph(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!/valid star graph/i.test(constraintText(problem))) return;
  const edges = spec.params.find((param) => param.type.endsWith('[][]') && Array.isArray(args[param.name]));
  if (!edges) return;
  const count = (args[edges.name] as unknown[]).length;
  if (!count) return;
  const range = nodeRange(problem, args);
  const scalar = spec.params.find((param) => param.type === 'int' && typeof args[param.name] === 'number');
  const base = range?.base ?? 1;
  const high = range?.high ?? (scalar ? Number(args[scalar.name]) : count + 1);
  if (high - base + 1 < count + 1) return;
  const center = randomInt(random, base, high);
  // One more draw than rows, so filtering out the center still leaves enough.
  const leaves = distinctInts(random, count + 1, base, high).filter((leaf) => leaf !== center);
  if (leaves.length < count) return;
  args[edges.name] = leaves
    .slice(0, count)
    .map((leaf) => (random() < 0.5 ? [center, leaf] : [leaf, center]));
}

/**
 * Builds a list where every value but one appears three times.
 *
 * `Each element in nums appears exactly three times except for one element
 * which appears once` is a promise about the multiset. A random list breaks it,
 * and the problem is only well defined for lists that keep it, so each correct
 * approach answers its own interpretation and they disagree.
 */
function repairThreeTimes(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!guaranteed(problem, /appears exactly\s*three\s*times/i)) return;
  const target = listTarget(args, spec);
  if (!target) return;
  const values = target.values;
  const [min, max] = numericRange(target.param.element, [-100, 100]);
  const triples = Math.max(0, Math.floor((Math.max(1, values.length) - 1) / 3));
  const built: number[] = [];
  const used = new Set<number>();
  for (let attempt = 0; used.size < triples && attempt < triples * 20; attempt++) {
    used.add(randomInt(random, min, max));
  }
  for (const value of used) built.push(value, value, value);
  let extra = randomInt(random, min, max);
  for (let attempt = 0; used.has(extra) && attempt < 40; attempt++) {
    extra = randomInt(random, min, max);
  }
  built.push(extra);
  args[target.param.name] = shuffle(random, built);
}

/**
 * Makes `t` the shuffled `s` plus one letter.
 *
 * The description says t is generated from s by shuffling and adding one
 * letter; drawn independently the strings share no multiset and the difference
 * letter is whatever a random pairing produces.
 */
function repairExtraLetter(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!/shuffl\w*[^.]*\bs\b[^.]*add\w*[^.]*one more letter/i.test(problem.description)) return;
  const source = spec.params.find((param) => param.name === 's' && typeof args[param.name] === 'string');
  const target = spec.params.find((param) => param.name === 't' && typeof args[param.name] === 'string');
  if (!source || !target) return;
  const extra = String.fromCharCode(randomInt(random, 97, 122));
  args[target.name] = shuffle(random, [...(args[source.name] as string), extra]).join('');
}

/**
 * Draws `c` from `s` when the statement guarantees it occurs there.
 *
 * `It is guaranteed that c occurs at least once in s`: a letter drawn
 * independently is usually absent, and the reference's distance list then
 * describes a search that never succeeds.
 */
function repairCharInString(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!/\bc occurs at least once in s\b/i.test(constraintText(problem))) return;
  const text = args.s;
  const target = spec.params.find((param) => param.name === 'c' && param.type === 'string');
  if (typeof text !== 'string' || !text || !target) return;
  args[target.name] = pick(random, [...text]);
}

/**
 * Rebuilds a string the statement calls a valid parentheses string.
 *
 * `s is a valid parentheses string` means the brackets balance; a random
 * string over the same alphabet mostly does not, and a solution that assumes
 * balance reads a stack that goes negative.
 */
function repairBalancedParens(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!guaranteed(problem, /valid parentheses string/i)) return;
  const target = spec.params.find((param) => param.type === 'string');
  if (!target) return;
  const build = (depth: number): string => {
    if (depth <= 0) return '';
    const parts: string[] = [];
    const count = randomInt(random, 1, 2);
    for (let index = 0; index < count; index++) parts.push(`(${build(depth - 1)})`);
    return parts.join('');
  };
  args[target.name] = build(randomInt(random, 1, 4));
}

/**
 * Narrows one list to elements of another when the statement says it does.
 *
 * `All the integers of nums1 also appear in nums2` makes nums1 a subset; drawn
 * independently it almost never is, and a solution may then read a miss the
 * statement rules out.
 */
function repairSubset(
  args: Record<string, unknown>,
  problem: RawProblem,
  random: Random,
): void {
  const match = /All the integers of ([A-Za-z_]\w*) also appear in ([A-Za-z_]\w*)/i.exec(
    constraintText(problem),
  );
  if (!match) return;
  const sub = args[match[1]];
  const whole = args[match[2]];
  if (!Array.isArray(sub) || !Array.isArray(whole)) return;
  const pool = shuffle(random, [...new Set(whole)]);
  if (!pool.length) return;
  args[match[1]] = pool.slice(0, Math.min(Math.max(sub.length, 1), pool.length));
}

/**
 * Draws `key` from `ring` when the statement guarantees it can be spelled.
 *
 * `It is guaranteed that key could always be spelled by rotating ring` fails
 * for an independent key drawn from the whole alphabet, and the reference's
 * rotation distance is then meaningless.
 */
function repairRingSpelling(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  if (!/key could always be spelled by rotating ring/i.test(constraintText(problem))) return;
  const ring = args.ring;
  const target = spec.params.find((param) => param.name === 'key' && typeof args[param.name] === 'string');
  if (typeof ring !== 'string' || !ring || !target) return;
  const length = Math.max(1, String(args[target.name]).length);
  args[target.name] = Array.from({ length }, () => pick(random, [...ring])).join('');
}

/**
 * Sorts keyed rows and drops duplicate keys.
 *
 * `Both arrays contain unique ids` and `Both arrays are in strictly ascending
 * order by id` are statements about the whole list. Drawn independently the
 * rows repeat keys and arrive unsorted, and a merge that assumes either
 * misreads the input.
 */
function repairKeyedRows(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
): void {
  const text = constraintText(problem);
  if (!/\bids?\b[^.]*(?:unique|distinct)|(?:unique|distinct)[^.]*\bids?\b/i.test(text)) return;
  if (!/ascending order/i.test(text)) return;
  for (const param of spec.params) {
    const rows = args[param.name];
    if (!param.type.endsWith('[][]') || !Array.isArray(rows)) continue;
    const seen = new Set<unknown>();
    const kept = (rows as unknown[][]).filter((row) => {
      if (!Array.isArray(row) || !row.length || seen.has(row[0])) return false;
      seen.add(row[0]);
      return true;
    });
    kept.sort((left, right) => Number(left[0]) - Number(right[0]));
    if (kept.length) args[param.name] = kept;
  }
}

/** Applies every repair whose guarantee the problem's constraints state. */
export function repairShape(
  args: Record<string, unknown>,
  problem: RawProblem,
  spec: GenSpec,
  random: Random,
): void {
  const text = problem.constraints.join(' ');
  if (/consecutive nodes with Node\.val == 0/i.test(text)) {
    repairZeroSeparated(args, spec, random);
  }
  if (/is a valid JSON string/i.test(text)) repairJsonString(args, spec, random);
  if (/described by descriptions is valid/i.test(text)) {
    repairTreeDescriptions(args, spec, random);
  }
  // The "true length" guarantee sits in the statement's prose, not its
  // constraints section, so it is keyed on the description.
  if (/given the "true" length/i.test(problem.description)) {
    repairTrueLength(args, spec, random);
  }
  repairListIndex(args, spec, random);
  repairBstLookup(args, problem, spec, random);
  repairTrimWindow(args, spec, random);
  repairMembership(args, problem, spec, random);
  // Before the list repairs: they size their output from the scalars, so a
  // scalar that is still outside its range would size the tree or the rows.
  repairScalarBounds(args, spec);
  repairIndexOrder(args, problem, spec);
  repairPairRows(args, problem, spec, random);
  repairRowContents(args, problem);
  repairTwoRepeats(args, problem, spec, random);
  repairTreeEdges(args, problem, spec, random);
  repairParentArray(args, problem, spec, random);
  repairGuesses(args, problem, spec, random);
  // The prose repairs rebuild lists and strings the statement only describes
  // in words; they run before the final clamp so the scalars see final lengths.
  repairLengthMultiple(args, problem);
  repairThreeTimes(args, problem, spec, random);
  repairBalancedParens(args, problem, spec, random);
  repairExtraLetter(args, problem, spec, random);
  repairCharInString(args, problem, spec, random);
  repairSubset(args, problem, random);
  repairRingSpelling(args, problem, spec, random);
  repairStarGraph(args, problem, spec, random);
  repairNodeLabels(args, problem, spec, random);
  repairKeyedRows(args, problem, spec);
  // The list repairs resize the arrays a scalar is bounded by (`0 <= k <=
  // guesses.length`), so the clamp runs again once their shape is final.
  repairScalarBounds(args, spec);
  orderPairs(args, spec);
}
