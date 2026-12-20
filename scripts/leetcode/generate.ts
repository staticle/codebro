/**
 * Test case generation: up to N distinct inputs per problem, shaped by the
 * constraint-derived spec and seeded so every run is reproducible.
 *
 * Examples from the statement are always included first; random cases follow,
 * with periodic boundary cases (minimum and maximum lengths and values). The
 * generated values are plain JSON: node parameters stay in LeetCode's array
 * form and the driver's case parser builds the nodes.
 */
import type { Problem } from '../../src/types';
import { caseValue } from '../../src/engine/driver/cases';
import { parseStdinArgs } from '../../src/engine/driver/stdin';
import { paramSpecs, parseValueType } from '../../src/engine/driver/types';
import { nodeArray } from '../../src/engine/driver/values';
import type { Bound, GenSpec, ParamGen, Range } from './constraints';
import type { GeneratedCase, RawProblem } from './model';
import { createRandom, pick, randomInt, shuffle, type Random } from './random';
import { repairShape } from './shapes';

/** Clamps a numeric range to a magnitude the runtimes handle comfortably. */
function clampRange(min: number, max: number, cap = 1_000_000): [number, number] {
  const low = Number.isFinite(min) ? min : -100;
  const high = Number.isFinite(max) ? max : 100;
  const boundedLow = Math.max(low, -cap);
  const boundedHigh = Math.min(high, cap);
  return boundedLow <= boundedHigh ? [boundedLow, boundedHigh] : [-100, 100];
}

/** Resolves one symbolic bound against the values generated so far. */
function resolveBound(bound: Bound, generated: Map<string, unknown>): number {
  if (bound.kind === 'number') return bound.value;
  const value = generated.get(bound.name);
  const resolved = ((): number => {
    switch (bound.part) {
      case 'scalar':
        return typeof value === 'number' ? value : 0;
      case 'length':
        // A string's length is its character count; reading only arrays here
        // makes `1 <= k <= num.length` resolve to `[1, 0]` and fall back to the
        // default range, which reaches negative `k`.
        return Array.isArray(value) ? value.length : typeof value === 'string' ? value.length : 0;
      case 'rows':
        return Array.isArray(value) ? value.length : 0;
      case 'cols':
        return Array.isArray(value) && Array.isArray(value[0]) ? (value[0] as unknown[]).length : 0;
      case 'element':
        return 0;
      case 'value':
        return 0;
      case 'variable':
        return 0;
    }
  })();
  return resolved + (bound.offset ?? 0);
}

/**
 * Resolves a range, falling back to the parameter's default range.
 *
 * A bound whose parameter has not been generated yet is ignored rather than
 * read as zero: `0 <= headID < n` and `0 <= n <= 10^5` bound each other, and
 * whichever is drawn first would otherwise clamp the other into an empty range
 * that collapses to the default. The later parameter still sees the real bound,
 * and `repairScalarBounds` closes the loop once every value exists.
 */
function resolveRange(range: Range | undefined, generated: Map<string, unknown>, fallback: [number, number]): [number, number] {
  if (!range) return fallback;
  const usable = (bound: Bound): boolean => bound.kind === 'number' || generated.has(bound.name);
  const min = usable(range.min) ? resolveBound(range.min, generated) : fallback[0];
  const max = usable(range.max) ? resolveBound(range.max, generated) : fallback[1];
  return clampRange(min, max);
}

/** Resolves a length range, keeping generated inputs small enough to run fast. */
function resolveLength(
  random: Random,
  range: Range | undefined,
  generated: Map<string, unknown>,
  fallback: [number, number],
  boundary: boolean,
  cap: number,
): number {
  const [min, max] = resolveRange(range, generated, fallback);
  const low = Math.max(0, Math.min(Math.floor(min), cap));
  const high = Math.max(low, Math.min(Math.floor(max), cap));
  if (boundary) return random() < 0.5 ? low : high;
  // Most cases stay small; the occasional longer one exercises bigger inputs.
  const typical = Math.min(high, Math.max(low, 12));
  return randomInt(random, low, typical);
}

/** Distinct integers from a range, or a shuffled sequential run when the range is small. */
function distinctInts(random: Random, length: number, min: number, max: number): number[] {
  const [low, high] = clampRange(min, max);
  const span = high - low + 1;
  if (span >= length * 2 && span <= 200_000) {
    const values = new Set<number>();
    while (values.size < length) values.add(randomInt(random, low, high));
    return Array.from(values);
  }
  const start = Math.max(low, Math.min(high - length + 1, randomInt(random, low, Math.max(low, high - length))));
  return Array.from({ length }, (_, index) => start + index);
}

/** A shuffled 0..length-1 permutation. */
function permutation(random: Random, length: number): number[] {
  return shuffle(random, Array.from({ length }, (_, index) => index));
}

/** A random balanced parentheses string with `pairs` pairs. */
function parentheses(random: Random, length: number): string {
  const pairs = Math.max(1, Math.floor(length / 2));
  const opens: string[] = [];
  const brackets = ['()', '[]', '{}'];
  for (let index = 0; index < pairs; index++) opens.push(pick(random, brackets));
  const text: string[] = [];
  for (const pair of opens) {
    if (random() < 0.5) text.push(pair);
    else text.push(pair[1] + pair[0]);
  }
  return text.join('');
}

/** One node of the shape the driver's level-order parser reads. */
interface TreeShape {
  val: number;
  left: TreeShape | null;
  right: TreeShape | null;
}

/**
 * LeetCode's level-order array form of a tree.
 *
 * The driver's node parser owns that form, so the generator goes through it
 * instead of walking the tree again: a second walk is what let the two drift
 * apart, and a level-order array written one position off describes a
 * different tree than the one generated.
 */
function levelOrder(root: TreeShape | null): (number | null)[] {
  return nodeArray('TreeNode', root) as (number | null)[];
}

/** Level-order array form of a random binary tree with `count` nodes. */
function randomTree(
  random: Random,
  count: number,
  min: number,
  max: number,
  distinct: boolean,
): (number | null)[] {
  if (count <= 0) return [];
  const values = distinct
    ? distinctInts(random, count, min, max)
    : Array.from({ length: count }, () => randomInt(random, min, max));
  const nodes: TreeShape[] = values.map((val) => ({ val, left: null, right: null }));
  const open = [nodes[0]];
  for (let index = 1; index < nodes.length; index++) {
    const parent = pick(random, open);
    const side = parent.left === null && (parent.right !== null || random() < 0.5) ? 'left' : 'right';
    parent[side] = nodes[index];
    open.push(nodes[index]);
    if (parent.left !== null && parent.right !== null) open.splice(open.indexOf(parent), 1);
  }
  return levelOrder(nodes[0]);
}

/** Level-order array form of a balanced binary search tree with `count` nodes. */
function randomBst(random: Random, count: number, min: number, max: number): (number | null)[] {
  if (count <= 0) return [];
  const values = distinctInts(random, count, min, max).sort((left, right) => left - right);
  const build = (start: number, end: number): TreeShape | null => {
    if (start > end) return null;
    const middle = (start + end) >> 1;
    return { val: values[middle], left: build(start, middle - 1), right: build(middle + 1, end) };
  };
  return levelOrder(build(0, values.length - 1));
}

/** One string of the requested length from a charset. */
function randomText(random: Random, length: number, charset: string): string {
  const chars = [...charset];
  let text = '';
  for (let index = 0; index < length; index++) text += pick(random, chars);
  return text;
}

/** Random JSON for `any` parameters. */
function randomDynamic(random: Random): unknown {
  switch (randomInt(random, 0, 3)) {
    case 0:
      return randomInt(random, -100, 100);
    case 1:
      return randomText(random, randomInt(random, 1, 5), 'abcdefghijklmnopqrstuvwxyz');
    case 2:
      return Array.from({ length: randomInt(random, 0, 4) }, () => randomInt(random, -100, 100));
    default:
      return { value: randomInt(random, -100, 100) };
  }
}

/** Generates one scalar element for an array. */
function generateElement(
  random: Random,
  param: ParamGen,
  elementType: string,
  generated: Map<string, unknown>,
  boundary: boolean,
): unknown {
  if (elementType === 'ListNode' || elementType === 'TreeNode') {
    // A list of nodes states its per-list size as `lists[i].length` (the `cols`
    // bound) and its values as `lists[i][j]`, so the element branch draws both
    // from the array's own spec instead of falling through to random JSON.
    const count = Math.max(
      0,
      resolveLength(random, param.cols ?? param.nodeCount, generated, [1, 8], boundary, 30),
    );
    const [min, max] = resolveRange(param.element ?? param.value, generated, [-100, 100]);
    if (elementType === 'TreeNode') {
      if (param.bst) return randomBst(random, count, min, max);
      return randomTree(random, count, min, max, Boolean(param.distinct));
    }
    const values = Array.from({ length: count }, () => randomInt(random, min, max));
    return param.sorted ? values.sort((left, right) => left - right) : values;
  }
  if (elementType === 'string') {
    // `board[i][j] is either 'R', '.', 'B', or 'p'` declares a grid of
    // characters; taking a length here would produce 8-character words in every
    // cell and make the input meaningless.
    if (param.singleChar) return pick(random, [...(param.charset ?? 'abcdefghijklmnopqrstuvwxyz')]);
    const length = resolveLength(random, param.cols, generated, [1, 5], boundary, 20);
    return randomText(random, Math.max(1, length), param.charset ?? 'abcdefghijklmnopqrstuvwxyz');
  }
  if (elementType === 'char') {
    return pick(random, [...(param.charset ?? 'abcdefghijklmnopqrstuvwxyz')]);
  }
  if (elementType === 'bool') return random() < 0.5;
  if (elementType === 'double') {
    const [min, max] = resolveRange(param.element, generated, [-100, 100]);
    return Math.round((min + random() * (max - min)) * 100) / 100;
  }
  if (elementType === 'int' || elementType === 'long') {
    // An exact set (`is 1 or -1`) has gaps a range would fill with values the
    // statement rules out.
    if (param.elementValues?.length) return pick(random, param.elementValues);
    const [min, max] = resolveRange(param.element, generated, [-100, 100]);
    if (boundary) return random() < 0.5 ? min : max;
    return randomInt(random, min, max);
  }
  return randomDynamic(random);
}

/**
 * Sorted, non-overlapping intervals drawn left to right.
 *
 * A statement that promises `intervals` is sorted and disjoint makes
 * independently drawn pairs invalid almost every time: they overlap or arrive
 * out of order, and the reference solutions assume the promise holds.
 */
function disjointIntervals(
  random: Random,
  count: number,
  min: number,
  max: number,
  boundary: boolean,
): number[][] {
  const pairs: number[][] = [];
  let cursor = min;
  for (let index = 0; index < count && cursor < max; index++) {
    // Every pair still to draw needs two integers of its own, so this one stops
    // early enough to leave that room instead of exhausting the range.
    const limit = Math.min(max, Math.max(cursor + 1, max - 2 * (count - index - 1)));
    const start = boundary && index === 0 ? cursor : randomInt(random, cursor, limit - 1);
    const end = randomInt(random, start + 1, limit);
    pairs.push([start, end]);
    cursor = end + 1;
  }
  return pairs;
}

/** Generates one array value (any depth). */
function generateArray(
  random: Random,
  param: ParamGen,
  type: string,
  generated: Map<string, unknown>,
  boundary: boolean,
): unknown[] {
  const elementType = type.slice(0, -2);
  let length = resolveLength(random, param.length, generated, [1, 8], boundary, 60);
  // `1 <= nums[i] <= nums.length` bounds the elements by the array's own length,
  // which the generator only knows once it has drawn it. Resolving against a
  // placeholder of that length keeps the bound from collapsing to zero and
  // falling back to the default range.
  const scoped = (size: number): Map<string, unknown> => {
    const next = new Map(generated);
    next.set(param.name, new Array(Math.max(0, size)));
    return next;
  };
  // A one-element list whose own length is what bounds its entries leaves no
  // value to draw (`0 <= x_i < n` and `1 <= y_i` at `n = 1` ask for both zero
  // and one), and the range then falls back to the default, which reaches
  // negatives. A second entry makes the bound satisfiable.
  if (length === 1 && !elementType.endsWith('[]') && param.element) {
    const probe = scoped(length);
    if (resolveBound(param.element.min, probe) > resolveBound(param.element.max, probe)) {
      length = 2;
    }
  }
  const scope = scoped(length);
  if (elementType.endsWith('[]')) {
    const rows = Math.max(
      0,
      resolveLength(random, param.rows, scope, [1, 4], boundary, 20),
    );
    // `edges.length` in a row constraint means the row count, and the placeholder
    // the outer scope holds is the flat length this branch never draws. Rebuilding
    // it with the rows that were drawn lets `bi <= edges.length` bound the entries
    // by the number of rows instead of collapsing to the default range, which is
    // what let a label outside the list through.
    const gridScope = scoped(rows);
    const [minCols, maxCols] = resolveRange(param.cols, gridScope, [1, 4]);
    // `grid.length == grid[i].length` makes the board square: the two dimensions
    // are drawn from one range, and picking each on its own gives the `4 x 3`
    // shape the statement rules out. The row count decides both.
    const cols = param.square
      ? rows
      : param.pairLength
        ? param.pairLength
        : randomInt(random, Math.max(0, minCols), Math.max(0, Math.min(maxCols, 8)));
    // An interval list states one ordered pair per row (`intervals[i] = [start_i,
    // end_i]`), so the pair belongs to the row, not to each cell. Drawn per cell
    // the list comes out three deep — `[[[1, 2], [3, 4]]]` — which is not the
    // shape the signature asks for and no reference accepts.
    if (param.interval) {
      const [min, max] = resolveRange(param.element, gridScope, [0, 20]);
      if (param.disjoint) return disjointIntervals(random, rows, min, max, boundary);
      const pairs = Array.from({ length: rows }, () => {
        const start = randomInt(random, min, Math.max(min, max - 1));
        const end = randomInt(random, start + 1, max);
        return [start, end];
      });
      // The statement's `intervals is sorted in ascending order` is a promise
      // about the input. The flat sort below compares `Number(row)`, which is
      // NaN for a pair and leaves the rows untouched, so order them here.
      return param.sorted
        ? pairs.sort((left, right) => left[0] - right[0] || left[1] - right[1])
        : pairs;
    }
    const inner = { ...param, element: param.element };
    return Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () =>
        generateElement(random, inner, elementType.slice(0, -2), gridScope, boundary),
      ),
    );
  }
  if (param.permutation) return permutation(random, Math.max(1, length));
  if (param.type.startsWith('char') && param.charset && elementType === 'char') {
    return [...randomText(random, Math.max(1, length), param.charset)];
  }
  if (param.distinct && (elementType === 'int' || elementType === 'long')) {
    const [min, max] = resolveRange(param.element, scope, [0, 100]);
    const values = distinctInts(random, Math.max(1, length), min, max);
    return param.sorted ? values.sort((left, right) => left - right) : values;
  }
  const values = Array.from({ length: Math.max(0, length) }, () =>
    generateElement(random, param, elementType, scope, boundary),
  );
  return param.sorted ? values.sort((left, right) => Number(left) - Number(right)) : values;
}

/** Generates one parameter value. */
function generateParam(
  random: Random,
  param: ParamGen,
  generated: Map<string, unknown>,
  boundary: boolean,
): unknown {
  const type = param.type;
  if (type === 'ListNode' || type === 'TreeNode') {
    const count = resolveLength(random, param.nodeCount, generated, [1, 8], boundary, 30);
    const [min, max] = resolveRange(param.value, generated, [-100, 100]);
    if (type === 'ListNode') {
      const values = Array.from({ length: Math.max(0, count) }, () => randomInt(random, min, max));
      return param.sorted ? values.sort((left, right) => left - right) : values;
    }
    if (param.bst) return randomBst(random, Math.max(0, count), min, max);
    return randomTree(random, Math.max(0, count), min, max, Boolean(param.distinct));
  }
  if (type.endsWith('[]')) return generateArray(random, param, type, generated, boundary);
  if (type === 'string') {
    const length = resolveLength(random, param.length, generated, [1, 8], boundary, 40);
    const charset = param.charset ?? 'abcdefghijklmnopqrstuvwxyz';
    if (charset === '()[]{}' && length > 1) return parentheses(random, length);
    return randomText(random, Math.max(0, length), charset);
  }
  if (type === 'char') return pick(random, [...(param.charset ?? 'abcdefghijklmnopqrstuvwxyz')]);
  if (type === 'bool') return random() < 0.5;
  if (type === 'double') {
    const [min, max] = resolveRange(param.range, generated, [-100, 100]);
    return Math.round((min + random() * (max - min)) * 100) / 100;
  }
  if (type === 'int' || type === 'long') {
    const [min, max] = resolveRange(param.range, generated, [-100, 100]);
    if (boundary) return random() < 0.5 ? min : max;
    return randomInt(random, min, max);
  }
  return randomDynamic(random);
}

/** Parameters whose ranges reference another parameter are generated after it. */
function dependencyOrder(params: ParamGen[]): ParamGen[] {
  const byName = new Map(params.map((param) => [param.name, param]));
  const order: ParamGen[] = [];
  const visiting = new Set<string>();
  const aspects = ['range', 'length', 'rows', 'cols', 'element', 'value', 'nodeCount'] as const;
  /**
   * How much the parameter leans on the others: 0 needs none, 1 only needs a
   * size, 2 needs a value.
   *
   * A size is drawn before anything else in the parameter, so `n` bounded by
   * `edges.length` can still be drawn first — and must be, when `edges` bounds
   * its own values by `n`. Ordering by this rank breaks that cycle the right
   * way: the scalar first, the list sized from it second.
   */
  const rank = (param: ParamGen): number => {
    let worst = 0;
    for (const key of aspects) {
      for (const bound of [param[key]?.min, param[key]?.max]) {
        if (bound?.kind !== 'ref' || bound.name === param.name) continue;
        const size = bound.part === 'length' || bound.part === 'rows' || bound.part === 'cols';
        worst = Math.max(worst, size ? 1 : 2);
      }
    }
    return worst;
  };
  const ranks = new Map(params.map((param) => [param.name, rank(param)]));
  /** True when the parameter's bounds name `name`. */
  const refers = (param: ParamGen, name: string): boolean =>
    aspects.some((key) =>
      [param[key]?.min, param[key]?.max].some(
        (bound) => bound?.kind === 'ref' && bound.name === name,
      ),
    );
  const visit = (param: ParamGen): void => {
    if (order.includes(param) || visiting.has(param.name)) return;
    visiting.add(param.name);
    for (const range of [param.range, param.length, param.rows, param.cols, param.element, param.value, param.nodeCount]) {
      for (const bound of [range?.min, range?.max]) {
        if (bound?.kind !== 'ref' || bound.name === param.name) continue;
        const dependency = byName.get(bound.name);
        // A dependency that needs a value from us is the far end of a cycle:
        // recursing into it would push it first and leave this parameter with
        // the bound unresolved, which is exactly the wrong way round.
        const cycle =
          dependency !== undefined &&
          refers(dependency, param.name) &&
          (ranks.get(dependency.name) ?? 0) >= rank(param);
        if (dependency && !cycle) visit(dependency);
      }
    }
    visiting.delete(param.name);
    order.push(param);
  };
  // A parameter that needs no other value goes first, then one that only needs a
  // size, then the rest: two parameters can bound each other (`edges.length ==
  // n - 1` beside `0 <= u_i < n`), and the order decides which one is drawn
  // with an unresolved bound.
  const sorted = params
    .map((param, index) => ({ param, index, rank: rank(param) }))
    .sort((left, right) => left.rank - right.rank || left.index - right.index);
  for (const entry of sorted) visit(entry.param);
  return order;
}

/**
 * Repairs the `exactly one solution` guarantee for array + target problems:
 * picks a pair, makes it sum to the target and rejects any other pair.
 */
function repairUniquePair(
  args: Record<string, unknown>,
  spec: GenSpec,
  constraints: string[],
  random: Random,
): void {
  if (!/only one valid answer|exactly one solution|guaranteed to be unique/i.test(constraints.join(' '))) {
    return;
  }
  const array = spec.params.find((param) => param.type === 'int[]' && Array.isArray(args[param.name]));
  const target = spec.params.find((param) => param.name === 'target' && param.type === 'int');
  if (!array || !target) return;
  const nums = args[array.name] as number[];
  const wanted = args[target.name] as number;
  if (nums.length < 2 || typeof wanted !== 'number') return;
  for (let attempt = 0; attempt < 20; attempt++) {
    const first = randomInt(random, 0, nums.length - 1);
    const second = (first + randomInt(random, 1, nums.length - 1)) % nums.length;
    const value = randomInt(random, -1000, 1000);
    const next = nums.slice();
    next[first] = value;
    next[second] = wanted - value;
    let unique = true;
    for (let left = 0; left < next.length && unique; left++) {
      for (let right = left + 1; right < next.length; right++) {
        const isChosen = (left === first && right === second) || (left === second && right === first);
        if (!isChosen && next[left] + next[right] === wanted) {
          unique = false;
          break;
        }
      }
    }
    if (unique) {
      nums.splice(0, nums.length, ...next);
      return;
    }
  }
}

/** Parses one statement example into a case, when every argument parses. */
function exampleCase(problem: RawProblem, example: RawProblem['examples'][number], index: number): GeneratedCase | undefined {
  const specs = paramSpecs({ params: problem.signature.params } as Problem);
  // Some statements wrap the whole input line in backticks; the tokenizer needs
  // to see the `name = value` labels inside, not a single opaque string.
  const text = example.input.trim().replace(/^`([\s\S]*)`$/, '$1').trim();
  let args: unknown[];
  try {
    args = parseStdinArgs(text, specs);
  } catch {
    return undefined;
  }
  const values: Record<string, unknown> = {};
  problem.signature.params.forEach((param, position) => {
    values[param.name] = caseValue(parseValueType(param.type), args[position]);
  });
  return { id: `case-${index + 1}`, args: values };
}

/** Generates up to `count` distinct cases: examples first, then random inputs. */
export function generateCases(
  problem: RawProblem,
  spec: GenSpec,
  count: number,
  seed: number,
): GeneratedCase[] {
  const random = createRandom(problem.id * 2654435761 + seed);
  const cases: GeneratedCase[] = [];
  const seen = new Set<string>();
  const add = (args: Record<string, unknown>): boolean => {
    const key = JSON.stringify(args);
    if (seen.has(key)) return false;
    seen.add(key);
    cases.push({ id: `case-${cases.length + 1}`, args });
    return true;
  };

  for (const example of problem.examples) {
    const parsed = exampleCase(problem, example, cases.length);
    if (parsed) add(parsed.args);
    if (cases.length >= count) return cases;
  }

  const order = dependencyOrder(spec.params);
  const attempts = count * 20;
  for (let attempt = 0; attempt < attempts && cases.length < count; attempt++) {
    const boundary = attempt % 7 === 0;
    const generated = new Map<string, unknown>();
    const args: Record<string, unknown> = {};
    for (const param of order) {
      const value = generateParam(random, param, generated, boundary);
      generated.set(param.name, value);
      args[param.name] = value;
    }
    repairUniquePair(args, spec, problem.constraints, random);
    repairShape(args, problem, spec, random);
    add(args);
  }
  return cases;
}
