/**
 * Runtime value conversion for drivers: raw stdin/JSON values become the exact
 * shape a problem parameter declares, and LeetCode's node types convert both
 * ways so results can be serialized back to their array form.
 */
import type { NodeType, ValueType } from './types';
import { arrayDepth, elementType } from './types';

/** LeetCode's linked-list node. */
interface ListNodeLike {
  val: number;
  next: ListNodeLike | null;
}

/** LeetCode's binary-tree node. */
interface TreeNodeLike {
  val: number;
  left: TreeNodeLike | null;
  right: TreeNodeLike | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function asNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (Array.isArray(value) && value.length === 1) return asNumber(value[0]);
  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/* --------------------------------- ListNode -------------------------------- */

/** Builds a linked list from its array form; an existing node passes through. */
function toListNode(raw: unknown): ListNodeLike | null {
  if (raw === null || raw === undefined) return null;
  if (isRecord(raw) && 'val' in raw) return raw as unknown as ListNodeLike;
  const values = asArray(raw);
  let head: ListNodeLike | null = null;
  for (let index = values.length - 1; index >= 0; index--) {
    head = { val: asNumber(values[index]), next: head };
  }
  return head;
}

/** The array form of a linked list, as LeetCode displays it. */
function fromListNode(node: ListNodeLike | null | undefined): number[] {
  const values: number[] = [];
  let current = node;
  const seen = new Set<ListNodeLike>();
  while (current && !seen.has(current)) {
    seen.add(current);
    values.push(current.val);
    current = current.next;
  }
  return values;
}

/* --------------------------------- TreeNode -------------------------------- */

function treeNode(value: number): TreeNodeLike {
  return { val: value, left: null, right: null };
}

/** Attaches the next level-order value as a child, if it is not a null. */
function attachChild(
  node: TreeNodeLike,
  side: 'left' | 'right',
  values: unknown[],
  index: number,
  queue: TreeNodeLike[],
): number {
  const value = values[index];
  if (value === null || value === undefined) return index + 1;
  const child = treeNode(asNumber(value));
  node[side] = child;
  queue.push(child);
  return index + 1;
}

/** Builds a tree from LeetCode's level-order array (null marks a missing child). */
function toTreeNode(raw: unknown): TreeNodeLike | null {
  if (raw === null || raw === undefined) return null;
  if (isRecord(raw) && 'val' in raw) return raw as unknown as TreeNodeLike;
  const values = asArray(raw);
  const first = values[0];
  if (first === null || first === undefined) return null;
  const root = treeNode(asNumber(first));
  const queue: TreeNodeLike[] = [root];
  let head = 0;
  let index = 1;
  while (head < queue.length && index < values.length) {
    const node = queue[head++];
    index = attachChild(node, 'left', values, index, queue);
    index = attachChild(node, 'right', values, index, queue);
  }
  return root;
}

/** The level-order array form of a tree, trimming trailing nulls. */
function fromTreeNode(root: TreeNodeLike | null | undefined): (number | null)[] {
  if (!root) return [];
  const values: (number | null)[] = [];
  const queue: (TreeNodeLike | null)[] = [root];
  while (queue.length) {
    const node = queue.shift();
    if (node === null || node === undefined) {
      values.push(null);
      continue;
    }
    values.push(node.val);
    queue.push(node.left, node.right);
  }
  while (values.length && values[values.length - 1] === null) values.pop();
  return values;
}

/* -------------------------------- Coercion --------------------------------- */

function toBool(raw: unknown): boolean {
  if (typeof raw === 'string') return raw.trim().toLowerCase() === 'true';
  return Boolean(raw);
}

function toText(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'object') return JSON.stringify(raw);
  return String(raw);
}

function toChar(raw: unknown): string {
  return toText(raw).charAt(0);
}

/** One coercion per scalar type; array and node types are handled separately. */
const SCALAR_COERCERS: Record<string, (raw: unknown) => unknown> = {
  int: asNumber,
  long: asNumber,
  double: asNumber,
  bool: toBool,
  string: toText,
  char: toChar,
};

function coerceScalar(type: ValueType, raw: unknown): unknown {
  return SCALAR_COERCERS[type]?.(raw) ?? raw;
}

function coerceNode(type: NodeType, raw: unknown): unknown {
  return type === 'ListNode' ? toListNode(raw) : toTreeNode(raw);
}

/**
 * A JSON object argument: records pass through with their entries, pair lists
 * (`[["a", 1]]`) become records, and anything else is an empty map.
 */
function coerceObject(raw: unknown): Record<string, unknown> {
  if (isRecord(raw)) return raw;
  if (Array.isArray(raw)) {
    const pairs = raw.every((item) => Array.isArray(item) && item.length === 2);
    if (pairs) return Object.fromEntries(raw as [string, unknown][]);
    return Object.fromEntries(raw.map((item, index) => [String(index), item]));
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      return coerceObject(JSON.parse(raw) as unknown);
    } catch {
      return {};
    }
  }
  return {};
}

/** Coerces one array argument, recursing on its element type. */
function coerceArray(type: ValueType, raw: unknown): unknown[] {
  if (raw === null || raw === undefined) return [];
  const element = elementType(type);
  // A string is a valid char sequence: "abc" -> ['a', 'b', 'c'].
  const values =
    element === 'char' && typeof raw === 'string' ? [...raw] : Array.isArray(raw) ? raw : [raw];
  return values.map((item) => coerceValue(element, item));
}

/**
 * Converts one raw value to the declared type: numbers for numeric scalars,
 * nested arrays for array types, records for `object`, and node objects for
 * ListNode/TreeNode.
 */
export function coerceValue(type: ValueType, raw: unknown): unknown {
  if (type === 'any' || type === 'void') return raw;
  if (type === 'object') return coerceObject(raw);
  if (type === 'ListNode' || type === 'TreeNode') return coerceNode(type, raw);
  return arrayDepth(type) ? coerceArray(type, raw) : coerceScalar(type, raw);
}

/** The array form of a node value, for languages without node constructors. */
export function nodeArray(type: NodeType, value: unknown): unknown[] {
  if (type === 'ListNode') {
    return Array.isArray(value) ? value : fromListNode(value as ListNodeLike | null);
  }
  return Array.isArray(value) ? value : fromTreeNode(value as TreeNodeLike | null);
}

/** The array form of a ListNode value: a node object is walked, an array kept. */
export function listNodeArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return isRecord(value) && 'val' in value ? fromListNode(value as unknown as ListNodeLike) : [];
}

/** Level-order array form of a TreeNode value, trimming trailing nulls. */
export function treeNodeArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return isRecord(value) && 'val' in value ? fromTreeNode(value as unknown as TreeNodeLike) : [];
}
