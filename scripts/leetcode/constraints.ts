/**
 * Turns LeetCode's constraint text into a generation spec.
 *
 * Constraints arrive as English lines (`1 <= nums.length <= 10^4`,
 * `-10^9 <= nums[i] <= 10^9`, `nums is sorted in non-decreasing order.`). The
 * parser extracts numeric ranges, length/row/column bounds, string alphabets,
 * node counts and the semantic shapes (sorted, distinct, permutation) that
 * random generation must respect. Ranges keep symbolic bounds so a scalar like
 * `k <= nums.length` can be generated against the actual array length.
 */
import type { ValueType } from '../../src/engine/driver/types';
import { parseValueType } from '../../src/engine/driver/types';
import type { Signature } from './signature';

export interface Range {
  min: Bound;
  max: Bound;
}

export type Bound =
  | { kind: 'number'; value: number }
  | {
      kind: 'ref';
      name: string;
      part: BoundPart;
      /** Added to the resolved value: `n - 1` bounds an index at `n - 1`. */
      offset?: number;
    };

type BoundPart = 'scalar' | 'length' | 'rows' | 'cols' | 'element' | 'value' | 'variable';

/** How one parameter's values are generated. */
export interface ParamGen {
  name: string;
  type: ValueType;
  range?: Range;
  length?: Range;
  rows?: Range;
  cols?: Range;
  element?: Range;
  /** Exact element values when the statement names a non-contiguous set (`is 1 or -1`). */
  elementValues?: number[];
  value?: Range;
  nodeCount?: Range;
  /** True when a constraint pinned the scalar upper bound to a number. */
  upperBounded?: boolean;
  /** Which sides of the scalar range a constraint set, so a symbolic bound does
   *  not replace one that a statement already fixed. */
  rangePinned?: { min?: boolean; max?: boolean };
  charset?: string;
  /** True when every quoted literal is a single character, so an array of them
   *  is a grid of characters rather than a list of words. */
  singleChar?: boolean;
  /** True once a constraint line chose the alphabet, so a later line can widen
   *  it without the generator's default standing in the way. */
  charsetConstrained?: boolean;
  sorted?: boolean;
  distinct?: boolean;
  /** A `TreeNode` the statement calls a binary search tree. */
  bst?: boolean;
  permutation?: boolean;
  /** Pairs with `start < end` (intervals, points). */
  interval?: boolean;
  /** True when the statement guarantees the intervals do not overlap, so they
   *  can be drawn left to right instead of independently. */
  disjoint?: boolean;
  /** The parameter is a `[start, end]` interval list. */
  pairLength?: number;
  /** True once `grid.length == grid[i].length` said both dimensions are one
   *  size, so whichever side a later line pins the other has to follow. */
  square?: boolean;
}

export interface GenSpec {
  params: ParamGen[];
}

const NUMBER = (value: number): Bound => ({ kind: 'number', value });
const REF = (name: string, part: BoundPart): Bound => ({ kind: 'ref', name, part });

/** Evaluates a small arithmetic expression (`10^4`, `2^31 - 1`, `1e9`). */
function evalNumber(text: string): number | undefined {
  const source = text.replace(/\s+/g, '');
  if (!/^[\d+\-*/().eE^]+$/.test(source) || !source) return undefined;
  try {
    // The character whitelist above limits this to arithmetic on literals.
    // Powers go through `Math.pow`: `-10^9` would become `-10**9`, which is a
    // syntax error because a unary minus cannot precede an exponentiation.
    const expression = source.replace(
      /(\d+(?:\.\d+)?)\^(\d+(?:\.\d+)?)/g,
      'Math.pow($1,$2)',
    );
    const value = Function(`"use strict"; return (${expression});`)() as unknown;
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Strips the markup LeetCode wraps around constraint text. */
function normalize(text: string): string {
  return text
    // A `*` between numbers is multiplication (`5 * 10^4`), not emphasis; keep
    // it while the markdown asterisks around the text are stripped.
    .replace(/(?<=\d)\s*\*\s*(?=\d)/g, '\u0000')
    .replace(/[`*]/g, '')
    .replace(/\u0000/g, '*')
    .replace(/ /g, ' ')
    .replace(/[≤]/g, '<=')
    .replace(/[≥]/g, '>=')
    .replace(/[−]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when the text is a numeric expression we can evaluate. */
function isNumber(text: string): boolean {
  return evalNumber(text) !== undefined;
}

/** Parses one side of a comparison into a bound. */
function parseBound(text: string, params: Set<string>): Bound | undefined {
  const value = text.trim();
  const numeric = evalNumber(value);
  if (numeric !== undefined) return NUMBER(numeric);
  // `0 <= source <= n - 1` bounds an index by the length it addresses, and
  // `n == edges.length + 1` ties one count to another with a step. Without the
  // step the comparison is dropped and the index is drawn from the default
  // range, which reaches node labels the graph does not have.
  const shifted = /^(.*?)\s*([+-])\s*(\d+)$/.exec(value);
  if (shifted) {
    const base = parseBound(shifted[1], params);
    if (base?.kind === 'ref') {
      return {
        ...base,
        offset: (base.offset ?? 0) + (shifted[2] === '-' ? -1 : 1) * Number(shifted[3]),
      };
    }
  }
  let match = /^([A-Za-z_]\w*)\.(?:length|size)$/.exec(value);
  if (match) return REF(match[1], 'length');
  match = /^([A-Za-z_]\w*)\[\w+\]\.length$/.exec(value);
  if (match) return REF(match[1], 'cols');
  // A subscript that names one element (`manager[headID] == -1`, `par[0] == -1`)
  // says nothing about the range the others take: pinning the element range from
  // it would make every entry that value.
  const indexed = /^([A-Za-z_]\w*)\[(\w+)\]$/.exec(value);
  if (indexed && (params.has(indexed[2]) || /^\d+$/.test(indexed[2]))) {
    return REF(indexed[1], 'variable');
  }
  match = /^([A-Za-z_]\w*)\[\w+\]\[\w+\]$/.exec(value);
  if (match) return REF(match[1], 'element');
  match = /^([A-Za-z_]\w*)\[\w+\]$/.exec(value);
  if (match) return REF(match[1], 'element');
  match = /^([A-Za-z_]\w*)\.val$/.exec(value);
  if (match) return REF(match[1], 'value');
  if (/^[A-Za-z_]\w*$/.test(value)) {
    return REF(value, params.has(value) ? 'scalar' : 'variable');
  }
  return undefined;
}

/** The spec entry a bound refers to, when it refers to one. */
function targetFor(bound: Bound, params: Map<string, ParamGen>): ParamGen | undefined {
  if (bound.kind !== 'ref') return undefined;
  const direct = params.get(bound.name);
  if (direct) return direct;
  // `Node.val` applies to every node parameter.
  if (bound.name === 'Node' && bound.part === 'value') {
    return Array.from(params.values()).find(
      (param) => param.type === 'ListNode' || param.type === 'TreeNode',
    );
  }
  return undefined;
}

/** Applies a lower bound to one aspect of a parameter. */
function setMin(param: ParamGen, part: BoundPart, bound: Bound): void {
  const key = aspect(param, part);
  if (!key) return;
  const current = param[key];
  // Bounds accumulate: every constraint on an aspect holds at once, and a row
  // list states one per column (`0 <= u_i < n` beside `1 <= w_i <= 10^9`).
  // Keeping the tighter of the two is the only value that satisfies both.
  const min = current?.min ? tighter(bound, current.min, 'min') : bound;
  param[key] = { min, max: current?.max ?? NUMBER(Number.MAX_SAFE_INTEGER) };
  if (key === 'range') param.rangePinned = { ...param.rangePinned, min: true };
}

/** Applies an upper bound to one aspect of a parameter. */
function setMax(param: ParamGen, part: BoundPart, bound: Bound): void {
  const key = aspect(param, part);
  if (!key) return;
  const current = param[key];
  const max = current?.max ? tighter(bound, current.max, 'max') : bound;
  param[key] = { min: current?.min ?? NUMBER(Number.MIN_SAFE_INTEGER), max };
  // A symbolic upper bound (`k <= n`) is not a bound the generator can honour;
  // recording only the numeric ones lets a later repair tell the two apart.
  if (part === 'scalar') {
    param.upperBounded = max.kind === 'number';
    param.rangePinned = { ...param.rangePinned, max: true };
  }
}

/** The range field a bound part addresses, or undefined for scalars. */
function aspect(
  param: ParamGen,
  part: BoundPart,
): 'length' | 'rows' | 'cols' | 'element' | 'value' | 'nodeCount' | 'range' | undefined {
  if (part === 'scalar') return 'range';
  if (part === 'length' && (param.type === 'ListNode' || param.type === 'TreeNode')) {
    return 'nodeCount';
  }
  // A matrix's `.length` is its row count. `generateArray` reads `rows` for that
  // dimension and never consults `length`, so pinning `length` here would leave
  // the shape at its default and quietly ignore `board.length == 8`.
  if (part === 'length' && param.type.endsWith('[][]')) return 'rows';
  if (part === 'length' || part === 'rows' || part === 'cols' || part === 'element' || part === 'value') {
    return part;
  }
  return undefined;
}

/**
 * Resolves a name the signature does not have through the alias the statement
 * defined elsewhere (`2 <= n <= 500` beside `n == nums.length`). Left as a
 * variable the bound names no parameter and is dropped, and the array keeps the
 * generator's default size, which is shorter than the statement allows.
 */
function derefBound(bound: Bound, aliases: Map<string, AspectRef>): Bound {
  if (bound.kind !== 'ref' || bound.part !== 'variable') return bound;
  const alias = aliases.get(bound.name);
  if (!alias) return bound;
  return { kind: 'ref', name: alias.name, part: alias.part, offset: (bound.offset ?? 0) + alias.offset };
}

/**
 * Makes one aspect follow another exactly: `par.length == n` says the two lists
 * are the same length, not merely that one is at least as long as the other.
 *
 * The follower is the parameter the signature lists later, so the leader is
 * already generated when the follower draws its size and the tie can be
 * resolved. Tying both directions instead leaves neither resolvable, and the two
 * lists come out at unrelated lengths.
 */
function tieAspects(left: Bound, right: Bound, context: SpecContext): boolean {
  if (left.kind !== 'ref' || right.kind !== 'ref') return false;
  if (left.name === right.name) return false;
  // A name the signature does not have yet is an alias another line defines
  // (`par.length == n` before `n == vals.length` is read). Tying it now would
  // point one side at a name that later resolves to the other side, leaving the
  // two aspects referring to each other.
  if (left.part === 'variable' || right.part === 'variable') return false;
  const order = context.params.map((param) => param.name);
  const [earlier, later] = order.indexOf(left.name) <= order.indexOf(right.name) ? [left, right] : [right, left];
  const target = context.byName.get(later.name);
  if (!target) return false;
  const bound: Bound = {
    kind: 'ref',
    name: earlier.name,
    part: earlier.part,
    offset: (earlier.offset ?? 0) - (later.offset ?? 0),
  };
  setMin(target, later.part, bound);
  setMax(target, later.part, bound);
  return true;
}

/**
 * Applies one comparison in both directions: whichever side is a parameter
 * receives the other side as a bound (`A <= B` bounds B below and A above).
 * A scalar parameter never bounds a container's size, because that would make
 * generation circular; the scalar's own bound above already ties it in.
 */
/** The step and direction a comparison operator implies. */
interface Relation {
  delta: number;
  lower: boolean;
}

function relationFor(operator: string): Relation {
  const strict = operator === '<' || operator === '>';
  return { delta: strict ? 1 : 0, lower: operator === '<=' || operator === '<' };
}

/**
 * A name the statement uses for a row entry that no pair list claimed
 * (`ai` in `1 <= ai < bi <= edges.length` when the list is not recognised)
 * names no parameter. Stored as a bound it never resolves, and the aspect it
 * landed on keeps a symbolic value the generator cannot honour.
 */
function unresolvedBound(bound: Bound): boolean {
  return bound.kind === 'ref' && bound.part === 'variable';
}

/**
 * A strict comparison against a symbolic bound has to carry the step into the
 * bound: `a_i < numCourses` allows `numCourses - 1`, and dropping the step lets
 * a row name the course that does not exist.
 */
function shiftBound(bound: Bound, by: number): Bound {
  return bound.kind === 'number' ? NUMBER(bound.value + by) : { ...bound, offset: (bound.offset ?? 0) + by };
}

/** `cells.length == 8` and `intervals[i].length == 2` pin one aspect exactly. */
function applyPinnedEquality(left: Bound, right: Bound, context: SpecContext): void {
  const params = context.byName;
  const leftTarget = targetFor(left, params);
  if (leftTarget && left.kind === 'ref' && right.kind === 'number') {
    setMin(leftTarget, left.part, right);
    setMax(leftTarget, left.part, right);
  }
  const rightTarget = targetFor(right, params);
  if (rightTarget && right.kind === 'ref' && left.kind === 'number') {
    setMin(rightTarget, right.part, left);
    setMax(rightTarget, right.part, left);
  }
}

/** Bounds the comparison's left subject by its right side. */
function applyLeftBound(left: Bound, right: Bound, relation: Relation, context: SpecContext): void {
  if (left.kind !== 'ref' || unresolvedBound(right)) return;
  const target = targetFor(left, context.byName);
  if (!target) return;
  // `coins.length <= n` with `n == coins.length` says nothing; read as a bound
  // it pins the length to a value that is only known once it is drawn.
  if (right.kind === 'ref' && right.name === left.name && right.part === left.part) return;
  // A step on the subject's side moves to the other side with its sign
  // flipped: `n - 1 <= edges.length` says `n <= edges.length + 1`.
  const own = left.offset ?? 0;
  // A side a statement already fixed wins over one that only relates it to
  // another parameter, the same rule the opposite direction follows.
  const pinned = left.part === 'scalar' ? target.rangePinned : undefined;
  const symbolic = right.kind === 'ref';
  if (relation.lower) {
    if (pinned?.max && symbolic) return;
    setMax(target, left.part, shiftBound(right, -relation.delta - own));
  } else if (!(pinned?.min && symbolic)) {
    setMin(target, left.part, shiftBound(right, relation.delta - own));
  }
}

/** Bounds the comparison's right subject by its left side. */
function applyRightBound(right: Bound, left: Bound, relation: Relation, context: SpecContext): void {
  if (right.kind !== 'ref' || unresolvedBound(left)) return;
  const target = targetFor(right, context.byName);
  if (!target) return;
  // A scalar parameter never bounds a container's size, because that would
  // make generation circular. Scalar-to-scalar is fine: `0 <= start < end`
  // is how an interval's two ends are ordered.
  const scalar = left.kind === 'ref' && left.part === 'scalar' && right.part !== 'scalar';
  // One parameter's aspects never bound each other: `nums[i] <= nums.length`
  // describes the values, not the length, and folding it in makes the length
  // depend on an element the length has not produced yet.
  // An entry bounded by its own list's length is the exception: the length is
  // drawn before the entries, so `1 <= nums[i] <= nums.length` and
  // `bi <= edges.length` can follow it. `generateArray` resolves the reference
  // against the size it just drew, which is why the bound is worth keeping.
  const ownLength = left.kind === 'ref' && left.part === 'element' && right.part === 'length';
  const sameParam = left.kind === 'ref' && left.name === right.name && !ownLength;
  // The mirror of the guard above: a row element (`a_i < numCourses`) must not
  // bound the scalar it is compared against. Its own range is decided by the
  // list it lives in, and folding it in here makes `numCourses` depend on
  // `prerequisites` — which the generator then has to build first, from a
  // scalar that does not exist yet.
  const container = left.kind === 'ref' && left.part !== 'scalar';
  // A value never bounds a size. `queries[j] < edges.length` says how long an
  // edge list may be only in the sense that the index addresses it; read as a
  // bound on the list it makes the length depend on one of its own elements.
  const valueBound = left.kind === 'ref' && left.part === 'element' && right.part !== 'element';
  if (scalar || sameParam || valueBound || (right.part === 'scalar' && container)) return;
  const own = right.offset ?? 0;
  // A statement that already fixed this side wins over one that only
  // relates it to another parameter: `0 <= source <= n - 1` beside
  // `1 <= n <= 2 * 10^5` must not turn `n`'s lower bound into `source`,
  // which is itself bounded by `n`.
  const pinned = right.part === 'scalar' ? target.rangePinned : undefined;
  const symbolic = left.kind === 'ref';
  if (relation.lower) {
    if (pinned?.min && symbolic) return;
    setMin(target, right.part, shiftBound(left, relation.delta - own));
  } else if (!(pinned?.max && symbolic)) {
    setMax(target, right.part, shiftBound(left, -relation.delta - own));
  }
}

function applyComparison(
  left: Bound,
  operator: string,
  right: Bound,
  context: SpecContext,
): void {
  const leftSide = derefBound(left, context.aliases);
  const rightSide = derefBound(right, context.aliases);
  if (leftSide !== left || rightSide !== right) {
    applyComparison(leftSide, operator, rightSide, context);
    return;
  }
  if (operator === '==') {
    applyPinnedEquality(left, right, context);
    return;
  }
  const relation = relationFor(operator);
  applyLeftBound(left, right, relation, context);
  applyRightBound(right, left, relation, context);
}

/** Splits a comparison chain into operands and operators. */
function splitChain(text: string): { operands: string[]; operators: string[] } {
  const operands: string[] = [];
  const operators: string[] = [];
  let current = '';
  for (let index = 0; index < text.length; index++) {
    const two = text.slice(index, index + 2);
    if (two === '<=' || two === '>=' || two === '==') {
      operands.push(current);
      operators.push(two);
      current = '';
      index++;
      continue;
    }
    if (text[index] === '<' || text[index] === '>') {
      operands.push(current);
      operators.push(text[index]);
      current = '';
      continue;
    }
    current += text[index];
  }
  operands.push(current);
  return { operands: operands.map((operand) => operand.trim()), operators };
}

/** One parameter aspect a constraint named, with the step it carried. */
interface AspectRef {
  name: string;
  part: BoundPart;
  offset: number;
}

/**
 * Records an equality between a variable and a parameter aspect, or between two
 * parameters' aspects.
 *
 * `n == edges.length + 1` makes `n` stand for the edge count plus one, and the
 * step has to travel with the alias: node labels run to `n - 1`, which is
 * `edges.length` only when the two offsets are added rather than replaced.
 * `pre.length == cost.length` ties two parameters' sizes together, which no
 * single bound can express, so the pair is kept and tightened once every line
 * has been read.
 */
function recordAlias(left: Bound, right: Bound, context: SpecContext): void {
  if (left.kind !== 'ref' || right.kind !== 'ref') return;
  const first: AspectRef = { name: left.name, part: left.part, offset: left.offset ?? 0 };
  const second: AspectRef = { name: right.name, part: right.part, offset: right.offset ?? 0 };
  // `grid.length == grid[i].length` names the same parameter twice: its row
  // count and its column count. That is a square board, not a self-alias, and
  // dropping it leaves the row count at the generator's default while a later
  // `grid[i].length == 3` pins only the columns, which produces the `4 x 3`
  // shapes the statement forbids. Recorded here and reconciled once every line
  // has been read, so the pin lands on whichever side states it.
  if (first.name === second.name) {
    // `grid.length` parses as the `length` aspect and `grid[i].length` as the
    // `cols` one; a matrix's `length` is its row count, so both spellings count.
    const parts = new Set([first.part, second.part]);
    const rows = parts.has('rows') || parts.has('length');
    if (rows && parts.has('cols')) {
      const param = context.byName.get(first.name);
      if (param?.type.endsWith('[][]')) param.square = true;
    }
    return;
  }
  // A step on the variable's side moves to the other side with its sign
  // flipped: `edges.length == n - 1` says `n == edges.length + 1`, and reading
  // the offset off the wrong side makes `n` the edge count itself.
  // A later line often restates the same alias from the other side
  // (`edges.length == n - 1` after `n == coins.length`). The first one stands:
  // letting the second overwrite it ties `n` to the edge count it is defined
  // from and leaves both bounds referring to each other.
  if (first.part === 'variable' && second.part !== 'variable') {
    if (!context.aliases.has(first.name)) {
      context.aliases.set(first.name, { ...second, offset: second.offset - first.offset });
    }
  } else if (second.part === 'variable' && first.part !== 'variable') {
    if (!context.aliases.has(second.name)) {
      context.aliases.set(second.name, { ...first, offset: first.offset - second.offset });
    }
  } else if (first.part === second.part) {
    context.links.push([first, second]);
  }
}

/** Character sets the constraint text names. */
const CHARSETS: { pattern: RegExp; chars: string }[] = [
  { pattern: /lowercase english letters/i, chars: 'abcdefghijklmnopqrstuvwxyz' },
  { pattern: /uppercase english letters/i, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { pattern: /english letters, digits, symbols and spaces/i, chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?' },
  { pattern: /english letters and digits/i, chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' },
  { pattern: /english letters/i, chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { pattern: /printable ascii/i, chars: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,!?;:-_+=*/' },
  { pattern: /only digits|digits only/i, chars: '0123456789' },
  { pattern: /binary string|consists of '0' and '1'|'0' and '1'/i, chars: '01' },
  { pattern: /parentheses/i, chars: '()[]{}' },
];

/** Charset from an explicit quoted set, e.g. `consists of parentheses only '()[]{}'`. */
function quotedCharset(text: string): { chars: string; single: boolean } | undefined {
  // Every quoted run, not the first span between two quotes: `s 由 'A' 和 'B'
  // 组成` must yield `AB`, not the ` 和 ` that sits between `'A'` and `'B'`.
  const items = [...text.matchAll(/'([^']+)'/g)]
    .map((match) => match[1])
    .filter((item) => item.length <= 3);
  if (!items.length) return undefined;
  return {
    chars: [...new Set(items.join(''))].join(''),
    single: items.every((item) => item.length === 1),
  };
}

/** Charset from `digits[i] is a digit in the range ['2', '9']`. */
function digitRange(text: string): string | undefined {
  const match = /digit in the range \['(\d)', '(\d)'\]/i.exec(text);
  if (!match) return undefined;
  const start = Number(match[1]);
  const end = Number(match[2]);
  return Array.from({ length: end - start + 1 }, (_, index) => String(start + index)).join('');
}

/** Numeric enum from `grid[i][j] is either 0 or 1` / `is 0 or 1` / `is either 0, 1, or 2`. */
function eitherRange(text: string): number[] | undefined {
  // The "either" is optional: `grid[i][j] is 0 or 1` states the same domain, and
  // a pair of grids spells it `grid1[i][j] and grid2[i][j] are either 0 or 1`.
  const match = /(?:is|are) (?:either )?([^.]+)/i.exec(text);
  if (!match) return undefined;
  // Require an "or" between the numbers: `nums[i] is 3` or prose like
  // `there is 1 island` must not pin an element range.
  if (!/\bor\b/i.test(match[1])) return undefined;
  const numbers = [...match[1].matchAll(/(?<![\w.])-?\d+(?![\w.])/g)].map((item) => Number(item[0]));
  if (numbers.length < 2) return undefined;
  return [...new Set(numbers)];
}

/** The parameter a text-only constraint describes: the name it mentions, else
 *  the only array-like parameter in the signature. */
function subjectFor(
  text: string,
  named: (name: string) => ParamGen | undefined,
  arrayLike: ParamGen[],
): ParamGen | undefined {
  return named(/\b([A-Za-z_]\w*)\b/.exec(text)?.[1] ?? '') ?? (arrayLike.length === 1 ? arrayLike[0] : undefined);
}

/** Applies an alphabet named in the text, e.g. `board[i][j] is either 'R', '.', 'B', or 'p'`. */
function applyCharset(
  text: string,
  named: (name: string) => ParamGen | undefined,
  arrayLike: ParamGen[],
): void {
  const quoted = quotedCharset(text);
  // `expression consists of digits and the operator '+', '-', and '*'` names
  // its alphabet twice — once in prose and once as literals — and the literals
  // alone would drop the digits the expression is made of.
  const operators = /digits and the operator/i.test(text) ? '0123456789+-*' : undefined;
  const charset =
    digitRange(text) ??
    operators ??
    quoted?.chars ??
    CHARSETS.find((entry) => entry.pattern.test(text))?.chars;
  if (!charset) return;
  const subject = subjectFor(text, named, arrayLike);
  if (!subject) return;
  // Strip the array dimensions: a `string[][]` board is a grid of strings, so
  // its cells take the alphabet the same way a `string` parameter does.
  const cell = subject.type.replace(/(\[\])+$/, '');
  if (cell !== 'string' && !cell.startsWith('char')) return;
  // A later line often quotes a single character from the same alphabet
  // (`exactly one cell with board[i][j] == 'R'`); the wider set is the alphabet,
  // so keep whichever line names more characters. The generator's default
  // alphabet is not one of those lines: `num consists of only digits` has to
  // replace it even though it is narrower.
  if (subject.charsetConstrained && charset.length <= (subject.charset?.length ?? 0)) return;
  subject.charset = charset;
  subject.charsetConstrained = true;
  subject.singleChar = quoted?.single ?? false;
}

/** Applies a numeric enum named in the text, e.g. `grid[i][j] is either 0 or 1`. */
function applyEnum(
  text: string,
  named: (name: string) => ParamGen | undefined,
  arrayLike: ParamGen[],
): void {
  const either = eitherRange(text);
  if (!either) return;
  const subject = subjectFor(text, named, arrayLike);
  if (!subject || (subject.type !== 'int' && !subject.type.endsWith('[]'))) return;
  // `is 1 or -1` allows no 0 between the values, so a range would let the
  // generator produce values the statement rules out. A contiguous set is a
  // range; anything else keeps the exact values.
  const contiguous = either.every((value, index) => index === 0 || value === either[index - 1] + 1);
  subject.element = {
    min: NUMBER(Math.min(...either)),
    max: NUMBER(Math.max(...either)),
  };
  if (!contiguous) subject.elementValues = either;
}

/** `binary array nums`, `binary matrix grid`: elements are 0 or 1. */
function applyBinary(
  text: string,
  named: (name: string) => ParamGen | undefined,
  arrayLike: ParamGen[],
): void {
  if (!/\bbinary (?:array|matrix|grid|string)\b/i.test(text)) return;
  const subject = subjectFor(text, named, arrayLike);
  if (!subject) return;
  if (subject.type === 'string') {
    subject.charset = '01';
    subject.charsetConstrained = true;
    return;
  }
  if (!subject.type.endsWith('[]')) return;
  subject.element = { min: NUMBER(0), max: NUMBER(1) };
  subject.elementValues = [0, 1];
}

/** Applies the text-only constraints (alphabets, ordering, uniqueness). */
function applyTextConstraint(text: string, params: ParamGen[]): void {
  const named = (name: string): ParamGen | undefined => params.find((param) => param.name === name);
  const arrayLike = params.filter(
    (param) =>
      param.type.endsWith('[]') ||
      param.type === 'string' ||
      param.type === 'ListNode' ||
      param.type === 'TreeNode',
  );

  applyCharset(text, named, arrayLike);
  applyEnum(text, named, arrayLike);
  applyBinary(text, named, arrayLike);

  const namedSubjects = arrayLike.filter((param) => new RegExp(`\\b${param.name}\\b`).test(text));
  const subjectsFor = (): ParamGen[] =>
    namedSubjects.length
      ? namedSubjects
      : [arrayLike.find((param) => param.type.endsWith('[]')) ?? arrayLike[0]].filter(
          (param): param is ParamGen => Boolean(param),
        );
  // LeetCode's Chinese statements spell the same constraint `按 升序 排列`
  // (`按 **升序** 排列` with the emphasis markers still in the text).
  if (
    /sorted in (?:non-decreasing|ascending|increasing) order/i.test(text) ||
    /按\s*\**\s*(?:非递减|升序|递增)(?:顺序)?\s*\**\s*(?:排列|排序)?/.test(text)
  ) {
    for (const subject of subjectsFor()) subject.sorted = true;
  }
  // "n + 1 unique elements and one of them is repeated n times" is not an
  // all-distinct array: making every element unique guarantees the reference
  // never finds the duplicate and returns nothing.
  if (/\b(?:unique|distinct)\b/i.test(text) && !/\brepeated\b/i.test(text) && !/digit in the range/i.test(text)) {
    for (const subject of subjectsFor()) subject.distinct = true;
  }
  if (/permutation of/i.test(text)) {
    const subject = arrayLike.find((param) => param.type.endsWith('[]'));
    if (subject) subject.permutation = true;
  }
  // A statement that calls the tree a binary search tree orders every node
  // against its whole subtree, which random generation cannot honour by
  // chance: a lookup or a trim then walks a tree that is not the one the
  // reference assumes.
  if (/binary search tree|\bBST\b/i.test(text)) {
    const subject = subjectFor(text, named, arrayLike);
    if (subject?.type === 'TreeNode') subject.bst = true;
  }
  if (/interval|starti < endi|start_i < end_i/i.test(text)) {
    const subject = arrayLike.find((param) => param.type.endsWith('[][]'));
    if (subject) subject.interval = true;
  }
  // `edges[i] = [u_i, v_i]` states the row's width outright, and without it the
  // generator draws rows of one to four cells for a list of pairs.
  const rowShape = /\b([A-Za-z_]\w*)\s*\[[^\]]+\]\s*==?\s*\[([^\]]+)\]/.exec(text);
  if (rowShape) {
    const subject = named(rowShape[1]);
    const width = rowShape[2].split(',').filter((item) => item.trim()).length;
    if (subject?.type.endsWith('[][]') && width > 0) subject.pairLength = width;
  }
  const intervalRange = /(-?\d+)\s*<=\s*start\w*\s*<+\s*end\w*\s*<=\s*(-?\d+)/i.exec(text);
  if (intervalRange) {
    const subject = params.find((param) => param.interval);
    if (subject) {
      subject.element = { min: NUMBER(Number(intervalRange[1])), max: NUMBER(Number(intervalRange[2])) };
    }
  }

  if (/Node\.val/i.test(text)) {
    for (const param of params) {
      if (param.type === 'ListNode' || param.type === 'TreeNode') {
        param.value ??= { min: NUMBER(-100), max: NUMBER(100) };
      }
    }
  }
}

/**
 * Maps an index-like variable (`xi`, `starti`, `a_i`) onto a pair list's
 * element range.
 *
 * A pair list states its bounds per row — `0 <= a_i, b_i < numCourses` for
 * `prerequisites[i] = [a_i, b_i]` — so the row bounds belong to the list's
 * elements. Left unmapped the bound names no parameter, the element range keeps
 * its default, and the generated rows name courses that do not exist.
 */
function mapVariable(
  bound: Bound | undefined,
  params: ParamGen[],
  columns?: Map<string, { list: string; names: Set<string> }>,
): Bound | undefined {
  if (!bound || bound.kind !== 'ref' || bound.part !== 'variable') return bound;
  // A row entry is a subscripted name: `u_i`, `a_i`, `from_i`, `start_i`, `x1`.
  // The prefix may be a whole word (`from_i`, `prevCourse_i`), so the pattern
  // allows any letters before the underscore, not just one.
  if (!/^(?:[xy][ij]?|start_?i?|end_?i?|[a-z]+_[ijk]|[a-z][ij]|[a-z]\d)$/i.test(bound.name)) return bound;
  const lists = params.filter((param) => param.type.endsWith('[][]'));
  const preferred = params.find((param) => param.interval) ?? lists[0];
  if (!preferred) return bound;
  // Each group of subscripts describes one list: `0 <= u_i, v_i < n` is the
  // edge list and `0 <= u_j, v_j < n` the query list beside it. The suffix
  // decides the group (`u_i`, `v_i` and `w_i` share one), and a second group
  // goes to the next list, which binding everything to the first would leave
  // unbounded. The group's size is the list's width.
  const suffix = /(_[A-Za-z]+|\d+)$/.exec(bound.name)?.[1] ?? bound.name;
  let group = columns?.get(suffix);
  if (columns && !group) {
    const taken = new Set([...columns.values()].map((entry) => entry.list));
    const list =
      taken.has(preferred.name) && lists.length > 1
        ? (lists.find((param) => !taken.has(param.name)) ?? preferred)
        : preferred;
    group = { list: list.name, names: new Set() };
    columns.set(suffix, group);
  }
  group?.names.add(bound.name);
  return { kind: 'ref', name: group?.list ?? preferred.name, part: 'element', offset: bound.offset };
}

/** Initial generation defaults for one parameter. */
function defaultParam(name: string, typeText: string): ParamGen {
  const type = parseValueType(typeText);
  const param: ParamGen = { name, type };
  if (type === 'string') {
    param.length = { min: NUMBER(1), max: NUMBER(8) };
    param.charset = 'abcdefghijklmnopqrstuvwxyz';
  } else if (type === 'char') {
    param.charset = 'abcdefghijklmnopqrstuvwxyz';
  } else if (type === 'int' || type === 'long') {
    param.range = { min: NUMBER(-100), max: NUMBER(100) };
  } else if (type === 'double') {
    param.range = { min: NUMBER(-100), max: NUMBER(100) };
  } else if (type === 'ListNode' || type === 'TreeNode') {
    param.nodeCount = { min: NUMBER(1), max: NUMBER(8) };
    param.value = { min: NUMBER(-100), max: NUMBER(100) };
  } else if (type.endsWith('[][]')) {
    param.rows = { min: NUMBER(1), max: NUMBER(4) };
    param.cols = { min: NUMBER(1), max: NUMBER(4) };
    const element = parseValueType(type.slice(0, -4));
    param.element = element === 'int' || element === 'long' ? { min: NUMBER(-100), max: NUMBER(100) } : undefined;
  } else if (type.endsWith('[]')) {
    param.length = { min: NUMBER(1), max: NUMBER(8) };
    const element = parseValueType(type.slice(0, -2));
    if (element === 'int' || element === 'long' || element === 'double') {
      param.element = { min: NUMBER(-100), max: NUMBER(100) };
    }
  }
  return param;
}

/** Parses a node-count range like `The number of nodes ... is in the range [0, 10^4]`. */
function nodeCountRange(text: string): Range | undefined {
  // Both ends are expressions, not plain integers: `10^4` and `2 * 10^5` are
  // how the statements spell large bounds, and reading only the leading digits
  // leaves the whole line unmatched.
  const match = /number of nodes[^[]*\[([^,\]]+), ?([^\]]+)\]/i.exec(text);
  if (!match) return undefined;
  const min = evalNumber(match[1].trim());
  const max = evalNumber(match[2].trim());
  if (min === undefined || max === undefined) return undefined;
  return { min: NUMBER(min), max: NUMBER(max) };
}

/**
 * Breaks a pair of scalars that bound each other.
 *
 * `1 <= m <= n <= 3 * 10^4` writes `m <= n` as `m.max = n` and `n.min = m`, so
 * neither can be resolved when it is drawn — the other has not been generated
 * yet — and both fall back to the default range, which reaches negative counts.
 * The side that has a literal bound to inherit takes it, keeping the pair
 * ordered the way the statement wrote it.
 */
function breakScalarCycles(params: ParamGen[]): void {
  const byName = new Map(params.map((param) => [param.name, param]));
  const names = (bound: Bound | undefined): string | undefined =>
    bound && bound.kind === 'ref' && bound.part === 'scalar' ? bound.name : undefined;
  for (const param of params) {
    if (!param.range) continue;
    for (const side of ['min', 'max'] as const) {
      const bound = param.range[side];
      if (bound.kind !== 'ref' || bound.part !== 'scalar') continue;
      const other = byName.get(bound.name);
      if (!other?.range || other === param) continue;
      const back = names(other.range.min) === param.name || names(other.range.max) === param.name;
      if (!back) continue;
      const inherited = other.range[side];
      if (inherited.kind !== 'number') continue;
      param.range = { ...param.range, [side]: NUMBER(inherited.value + (bound.offset ?? 0)) };
    }
  }
}

/**
 * Raises a size so the element range it caps is not empty.
 *
 * `0 <= x_i < n` beside `1 <= y_i <= 5 * 10^4` shares one element range between
 * two columns of the same row, so the floor comes from the second column and the
 * ceiling from the first: at `n = 1` the range asks for both zero and one, and
 * the generator falls back to its default, which reaches negative indexes. One
 * more node makes both columns satisfiable.
 */
function widenForElementFloor(params: ParamGen[]): void {
  const byName = new Map(params.map((param) => [param.name, param]));
  for (const param of params) {
    const floor = param.element?.min;
    const ceiling = param.element?.max;
    if (floor?.kind !== 'number' || floor.value < 1 || ceiling?.kind !== 'ref') continue;
    if (ceiling.part === 'element' || ceiling.part === 'variable' || ceiling.part === 'value') continue;
    const target = byName.get(ceiling.name);
    if (!target || target === param) continue;
    setMin(target, ceiling.part, NUMBER(floor.value - (ceiling.offset ?? 0)));
  }
}

/**
 * Builds the generation spec for a problem: defaults from the signature, then
 * every numeric and semantic constraint applied on top.
 *
 * `statement` is the markdown description. Some problems state an input
 * guarantee only in prose (`intervals` is sorted, non-overlapping), so the
 * interval lists read it after the constraint lines have been folded in.
 */
export function buildGenSpec(
  signature: Signature,
  constraints: string[],
  statement = '',
): GenSpec {
  const params = signature.params.map((param) => defaultParam(param.name, param.type));
  const context: SpecContext = {
    params,
    byName: new Map(params.map((param) => [param.name, param])),
    names: new Set(params.map((param) => param.name)),
    aliases: new Map(),
    links: [],
    scalarSources: new Map(),
    columns: new Map(),
  };

  const szMatch = /number of nodes in the list is (\w+)/i.exec(constraints.join(' '));
  const szNode = params.find((param) => param.type === 'ListNode');

  const texts: string[] = [];
  for (const raw of constraints) {
    let text = normalize(raw);
    if (!text) continue;
    if (szMatch && szNode) {
      text = text.replace(new RegExp(`\\b${szMatch[1]}\\b`, 'g'), `${szNode.name}.length`);
    }
    texts.push(text);
  }
  // The aliases first: a later line may bound a name the signature does not
  // have (`2 <= n <= 500` beside `n == nums.length`), and without the alias the
  // bound names no parameter and is dropped. Only the aliases are recorded here;
  // pinning a bound in this pass would tie aspects before the names resolve.
  // A chain states its alias in the middle (`1 <= n == vals.length <= 5 * 10^4`)
  // and skipping those lines would let a later `par.length == n` define `n` as
  // the length of `par` instead.
  for (const text of texts) {
    const chain = splitChain(text);
    for (let index = 0; index < chain.operators.length; index++) {
      if (chain.operators[index] !== '==') continue;
      for (const left of chain.operands[index].split(',')) {
        for (const right of chain.operands[index + 1].split(',')) {
          const leftBound = parseBound(left.trim(), context.names);
          const rightBound = parseBound(right.trim(), context.names);
          if (leftBound && rightBound) recordAlias(leftBound, rightBound, context);
        }
      }
    }
  }
  for (const text of texts) {
    applyTextConstraint(text, params);
    if (applyEquality(text, context)) continue;
    applyChain(text, context);
  }
  breakScalarCycles(params);

  resolveAliases(params, context.aliases, context.links);
  reconcileSquare(params);
  widenForElementFloor(params);
  applyStructure(params, constraints, context.columns);
  applyStatement(params, statement);
  return { params };
}

/** Escapes a literal for use inside a regular expression. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Applies the input guarantees a statement states in prose rather than in its
 * constraint list: `intervals is sorted in ascending order`, `a sorted list of
 * disjoint intervals \`intervals\``.
 *
 * Only interval lists are considered, and only where the statement names the
 * parameter in backticks next to the guarantee. Output prose says things like
 * "return the non-overlapping intervals" without backticks, so it does not
 * turn into an input guarantee.
 */
function applyStatement(params: ParamGen[], statement: string): void {
  const intervalLists = params.filter(
    (param) => param.interval && param.type.endsWith('[][]'),
  );
  if (!statement || !intervalLists.length) return;
  const text = statement.replace(/\s+/g, ' ');
  for (const param of intervalLists) {
    const name = escapeRegExp(`\`${param.name}\``);
    // `non-overlapping intervals \`intervals\``: the guarantee is an adjective
    // on the noun the backticked name renames. The window stops at a backtick
    // or a sentence end, so a later example cannot complete the phrase.
    const before = (word: string): boolean =>
      new RegExp(`${word}[^\`.\\n]{0,40}${name}`, 'i').test(text);
    // `\`intervals\` is sorted in ascending order`: the name is the subject.
    const after = (word: string): boolean =>
      new RegExp(`${name}[^.]{0,80}?\\b(?:is|are|remains|stays)\\b[^.]{0,40}?${word}`, 'i').test(text);
    const disjoint = ['non-?overlapping', 'disjoint'].some(
      (word) => before(word) || after(word),
    );
    const sorted = before('sorted') || after('sorted');
    if (disjoint) param.disjoint = true;
    if (sorted) param.sorted = true;
  }
  // "Each list of intervals is pairwise disjoint and in sorted order" names no
  // parameter; it states the guarantee for every interval list at once.
  if (/each (?:list|array) of intervals is [^.]*(?:disjoint|non-?overlapping)/i.test(text)) {
    for (const param of intervalLists) {
      param.disjoint = true;
      param.sorted = true;
    }
  }
  // A pair spelled out in prose (`toBeRemoved = [a, b]`) has a fixed width even
  // when the constraint list never states its length. Only symbolic entries
  // count: an example (`nums = [2, 7, 11, 15]`) shows one case's length, not
  // the parameter's shape.
  const symbolic = '[A-Za-z_][A-Za-z_0-9]*';
  /** True when a length range pins the parameter to exactly two values. */
  const isPair = (range: Range | undefined): boolean =>
    range?.min.kind === 'number' &&
    range.max.kind === 'number' &&
    range.min.value === 2 &&
    range.max.value === 2;
  for (const param of params) {
    if (!param.type.endsWith('[]') || param.type.endsWith('[][]')) continue;
    const name = escapeRegExp(`\`${param.name}\``);
    // "another interval `toBeRemoved`" describes a single interval, which is a
    // pair; without it the parameter is drawn as a list of one to eight values.
    if (new RegExp(`\\binterval\\s+${name}`, 'i').test(text)) {
      param.length = { min: NUMBER(2), max: NUMBER(2) };
      param.sorted = true;
      continue;
    }
    const shape = new RegExp(
      `${name}\\s*=\\s*\\[\\s*(${symbolic}(?:\\s*,\\s*${symbolic})*)\\s*\\]`,
    ).exec(text);
    if (shape) {
      const width = shape[1].split(',').length;
      param.length = { min: NUMBER(width), max: NUMBER(width) };
    }
    // A length-two parameter named for an interval (`newInterval`) is one
    // interval, and the statement promises `start <= end`.
    if (isPair(param.length) && /interval/i.test(param.name)) param.sorted = true;
  }
}

/** What one problem's constraints are being folded into. */
interface SpecContext {
  params: ParamGen[];
  byName: Map<string, ParamGen>;
  names: Set<string>;
  /** Variables that stand for one aspect of a parameter. */
  aliases: Map<string, AspectRef>;
  /** Aspect pairs an equality ties together, tightened once all lines are read. */
  links: [AspectRef, AspectRef][];
  /** The array aspect each scalar is pinned to, so a second array links to it. */
  scalarSources: Map<string, AspectRef>;
  /** Which pair list each group of subscripts describes, and its columns. */
  columns: Map<string, { list: string; names: Set<string> }>;
}

/**
 * Applies a sentence of the form `nums.length == n` or `m == matrix.length`.
 * Returns whether the sentence was one, so the caller skips the chain parser.
 */
function applyEquality(text: string, context: SpecContext): boolean {
  // A comparison anywhere in the sentence makes it a chain, not an equality:
  // `1 <= n == nums.length <= 8` is read by `applyChain`, which also records
  // the alias the `==` states.
  if (/[<>]/.test(text)) return false;
  const parts = text.split('==');
  if (parts.length < 2) return false;
  // `group.length == beforeItems.length == n` states three things at once, and
  // reading only the first pair leaves `n` unrelated to either length.
  for (let index = 0; index + 1 < parts.length; index++) {
    const left = parseBound(parts[index].trim(), context.names);
    const right = parseBound(parts[index + 1].trim(), context.names);
    if (!left || !right) continue;
    recordAlias(left, right, context);
    const leftSide = derefBound(left, context.aliases);
    const rightSide = derefBound(right, context.aliases);
    // `par.length == n` with `n == vals.length` ties two list lengths exactly,
    // and the two-way comparison below would leave neither resolvable.
    const tied = tieAspects(leftSide, rightSide, context);
    // `cells.length == 8` pins one aspect; only parameter-to-parameter
    // equalities are aliases.
    pinAspect(left, right, context.byName);
    pinAspect(right, left, context.byName);
    tieScalarToAspect(left, right, context);
    tieScalarToAspect(right, left, context);
    // An equality that names a variable or carries a step is two comparisons
    // once the alias resolves: `edges.length == n - 1` with `n == coins.length`
    // bounds the edge count by the coin count, and without it the list keeps the
    // generator's default size and the input is not the tree it claims to be.
    const shifted = [left, right].some(
      (bound) => bound.kind === 'ref' && (bound.part === 'variable' || (bound.offset ?? 0) !== 0),
    );
    if (shifted && !tied) {
      applyComparison(left, '<=', right, context);
      applyComparison(right, '<=', left, context);
    }
  }
  return true;
}

/** The largest array the generator draws, per shape. Kept here so the spec can
 *  size a scalar that follows an array without asking for a list it never
 *  produces. */
const SIZE_CAP = { list: 60, matrix: 20 } as const;

/**
 * Pins a scalar parameter to the size of an array: `manager.length == n` makes
 * `n` the manager count.
 *
 * The scalar keeps a literal range — the array's own size limits, tightened by
 * whatever the statement already fixed — and the array follows it. Leaving the
 * scalar's bounds symbolic would make both depend on each other, and whichever
 * the generator drew first would read an unresolved bound and fall back to its
 * default range.
 */
function tieScalarToAspect(subject: Bound, other: Bound, context: SpecContext): void {
  if (subject.kind !== 'ref' || other.kind !== 'ref') return;
  if (subject.part !== 'scalar' || other.part === 'scalar' || other.part === 'variable') return;
  const target = context.byName.get(subject.name);
  const aspectParam = context.byName.get(other.name);
  if (!target || !aspectParam) return;
  const offset = (other.offset ?? 0) - (subject.offset ?? 0);
  const cap = aspectParam.type.endsWith('[][]') ? SIZE_CAP.matrix : SIZE_CAP.list;
  const pinned = target.rangePinned;
  const fixed = target.range;
  const literal = (bound: Bound | undefined, fallback: number): number =>
    pinned && bound?.kind === 'number' ? bound.value : fallback;
  const low = Math.max(literal(fixed?.min, 0), 0 + offset);
  const high = Math.min(literal(fixed?.max, cap + offset), cap + offset);
  if (high < low) return;
  setMin(target, 'scalar', NUMBER(low));
  setMax(target, 'scalar', NUMBER(high));
  // The array follows the scalar, so `coins.length` and `n` cannot disagree.
  const follower: Bound = { kind: 'ref', name: subject.name, part: 'scalar', offset: -offset };
  setMin(aspectParam, other.part, follower);
  setMax(aspectParam, other.part, follower);
}

/** Pins one aspect of a parameter to a literal bound. */
function pinAspect(subject: Bound, literal: Bound, byName: Map<string, ParamGen>): void {
  if (subject.kind !== 'ref' || literal.kind !== 'number') return;
  const target = byName.get(subject.name);
  if (!target) return;
  setMin(target, subject.part, literal);
  setMax(target, subject.part, literal);
  if (subject.part === 'cols') target.pairLength = literal.value;
}

/** Applies a comparison chain, possibly with several subjects (`1 <= m, n <= 100`). */
function applyChain(text: string, context: SpecContext): void {
  const chain = splitChain(text);
  for (let index = 0; index < chain.operators.length; index++) {
    const operator = chain.operators[index];
    for (const left of chain.operands[index].split(',')) {
      for (const right of chain.operands[index + 1].split(',')) {
        const leftBound = mapVariable(parseBound(left.trim(), context.names), context.params, context.columns);
        const rightBound = mapVariable(parseBound(right.trim(), context.names), context.params, context.columns);
        if (leftBound && rightBound) {
          // `1 <= a_i < b_i <= n` orders the two entries of every row. Drawn as
          // two independent values the pair comes out descending or equal, and an
          // edge list whose rows are `[3, 1]` or `[1, 1]` is not the graph the
          // reference is written for. Marking the list an ordered pair makes the
          // generator draw the second entry above the first.
          if (operator === '<') orderPair(leftBound, rightBound, context);
          // `1 <= n == nums.length <= 8` states the alias inside a chain, where
          // `applyEquality` never sees it. Without the alias every later bound
          // written in terms of `n` names a parameter that does not exist.
          if (operator === '==') recordAlias(leftBound, rightBound, context);
          applyComparison(leftBound, operator, rightBound, context);
        }
      }
    }
  }
}

/**
 * Marks a pair list whose rows are stated as `a_i < b_i`, so the generator
 * draws each row's second entry above its first.
 *
 * Both names reach this point already mapped onto the same list's `element`
 * aspect, which is why the comparison alone cannot express the ordering: an
 * aspect never bounds itself. The flag moves the ordering into the row
 * generator, which is the only place the two entries are drawn together.
 */
function orderPair(left: Bound, right: Bound, context: SpecContext): void {
  if (left.kind !== 'ref' || right.kind !== 'ref') return;
  if (left.name !== right.name || left.part !== 'element' || right.part !== 'element') return;
  const target = context.byName.get(left.name);
  if (target?.type.endsWith('[][]')) target.interval = true;
}

/** The tighter of two bounds. A symbolic bound always came from a constraint
 *  line, while a plain number may be the generator's default. */
function tighter(a: Bound, b: Bound, side: 'min' | 'max'): Bound {
  if (a.kind === 'ref' && b.kind !== 'ref') return a;
  if (b.kind === 'ref' && a.kind !== 'ref') return b;
  if (a.kind === 'number' && b.kind === 'number') {
    if (side === 'min') return a.value >= b.value ? a : b;
    return a.value <= b.value ? a : b;
  }
  return a;
}

/** Gives both aspects of an equality the tighter of their two ranges. */
function applyLinks(params: ParamGen[], links: [AspectRef, AspectRef][]): void {
  const byName = new Map(params.map((param) => [param.name, param]));
  for (const [first, second] of links) {
    const left = byName.get(first.name);
    const right = byName.get(second.name);
    if (!left || !right) continue;
    const leftKey = aspect(left, first.part);
    const rightKey = aspect(right, second.part);
    if (!leftKey || !rightKey) continue;
    const leftRange = left[leftKey];
    const rightRange = right[rightKey];
    if (!leftRange && !rightRange) continue;
    // One side already follows the other (`par.length == vals.length` tied the
    // second to the first). Copying the follower's range back would make the
    // leader depend on itself, and a self-bound resolves to nothing.
    const follows = (range: Range | undefined, name: string): boolean =>
      !!range && range.min.kind === 'ref' && range.min.name === name && range.max.kind === 'ref' && range.max.name === name;
    if (follows(leftRange, right.name) || follows(rightRange, left.name)) continue;
    if (!leftRange || !rightRange) {
      left[leftKey] = leftRange ?? rightRange;
      right[rightKey] = leftRange ?? rightRange;
      continue;
    }
    const merged = {
      min: tighter(leftRange.min, rightRange.min, 'min'),
      max: tighter(leftRange.max, rightRange.max, 'max'),
    };
    left[leftKey] = merged;
    right[rightKey] = merged;
  }
}

/** A variable that stands for a length carries that length's range. */
function resolveAliases(
  params: ParamGen[],
  aliases: Map<string, AspectRef>,
  links: [AspectRef, AspectRef][],
): void {
  // Every aspect a variable can stand in for, not just the two the scalar
  // bounds use: `1 <= nums[i] <= n` with `n == nums.length` states the element
  // bound through the alias, and leaving it unresolved makes the generator read
  // an `n` that is never generated.
  const aspects = ['length', 'range', 'rows', 'cols', 'element', 'value', 'nodeCount'] as const;
  for (const param of params) {
    // A bound that resolves to the parameter it bounds (`n == coins.length`
    // makes `coins.length <= n` read as `coins.length <= coins.length`) says
    // nothing and cannot be resolved at generation time either, where the value
    // is only known once it is drawn. The default stands in its place.
    const fallback = defaultParam(param.name, param.type);
    const selfRef = (bound: Bound, key: (typeof aspects)[number]): boolean =>
      bound.kind === 'ref' && bound.name === param.name && aspect(param, bound.part) === key;
    for (const key of aspects) {
      const range = param[key];
      if (!range) continue;
      const min = derefBound(range.min, aliases);
      const max = derefBound(range.max, aliases);
      const defaultRange = fallback[key];
      param[key] = {
        min: selfRef(min, key) ? (defaultRange?.min ?? NUMBER(Number.MIN_SAFE_INTEGER)) : min,
        max: selfRef(max, key) ? (defaultRange?.max ?? NUMBER(Number.MAX_SAFE_INTEGER)) : max,
      };
    }
  }
  applyLinks(params, links);
}

/**
 * Gives a square matrix one size for both dimensions.
 *
 * `grid.length == grid[i].length == 3` pins the columns through the second
 * comparison and never mentions the rows, so without this the rows keep the
 * generator's default and the board comes out `4 x 3`. Whichever side carries
 * the pin wins; when neither is pinned the columns follow the rows, which keeps
 * the shape inside the default range instead of inventing a size.
 */
function reconcileSquare(params: ParamGen[]): void {
  const pinned = (range: Range | undefined): number | undefined => {
    if (range?.min.kind !== 'number' || range.max.kind !== 'number') return undefined;
    return range.min.value === range.max.value ? range.min.value : undefined;
  };
  for (const param of params) {
    if (!param.square) continue;
    const rows = pinned(param.rows);
    const cols = pinned(param.cols);
    if (rows !== undefined && cols === undefined) {
      param.cols = { min: NUMBER(rows), max: NUMBER(rows) };
    } else if (cols !== undefined && rows === undefined) {
      param.rows = { min: NUMBER(cols), max: NUMBER(cols) };
    } else if (rows === undefined && cols === undefined && param.rows) {
      param.cols = { ...param.rows };
    }
  }
}

/** Shapes that follow from the parameter types rather than from a sentence. */
function applyStructure(
  params: ParamGen[],
  constraints: string[],
  columns: Map<string, { list: string; names: Set<string> }>,
): void {
  // How many subscripts each list carries: `0 <= u_i, v_i < n` makes a list of
  // pairs and `u_i, v_i, w_i` a list of triples, which is the only width the
  // statement states when it names the columns instead of writing them out.
  const widths = new Map<string, number>();
  for (const group of columns.values()) {
    widths.set(group.list, Math.max(widths.get(group.list) ?? 0, group.names.size));
  }
  const nodeRange = nodeCountRange(constraints.join(' '));
  // A statement can name its interval lists on one line and spell
  // `start_i < end_i` on another (`firstList`, `secondList`), so the per-line
  // pass only marks the first list. Reading the joined text marks every list
  // the statement calls an interval, which is what keeps the second one pairs
  // instead of rows of one to four cells.
  const joined = constraints.map(normalize).join(' ');
  if (/interval|starti < endi|start_i < end_i/i.test(joined)) {
    for (const param of params) {
      if (param.type.endsWith('[][]') && new RegExp(`\\b${param.name}\\b`).test(joined)) {
        param.interval = true;
      }
    }
  }
  for (const param of params) {
    // Interval lists are pairs; the element range drives both ends.
    if (param.type.endsWith('[][]') && param.interval) {
      param.cols = { min: NUMBER(2), max: NUMBER(2) };
    }
    if (param.type.endsWith('[][]') && !param.pairLength) {
      const width = widths.get(param.name);
      if (width && width >= 2) param.pairLength = width;
    }
    if (param.pairLength) {
      param.cols = { min: NUMBER(param.pairLength), max: NUMBER(param.pairLength) };
    }
    if (nodeRange && (param.type === 'ListNode' || param.type === 'TreeNode')) {
      param.nodeCount = nodeRange;
    }
  }
}
