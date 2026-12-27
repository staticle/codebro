/**
 * The driver type schema shared by every language.
 *
 * A problem declares its parameters as free-form type text (`int[]`,
 * `List[int]`, `Map<String, Integer>`, `Optional[ListNode]`, ...). The schema
 * normalizes that text into the shapes the hidden drivers know how to
 * deserialize and serialize: scalars, LeetCode's node types, JSON objects and
 * arrays of any of those, nested to any depth.
 */
import type { Problem } from '../../types';

/** Scalar values a driver can hand to a solution. */
type ScalarType = 'int' | 'long' | 'double' | 'bool' | 'string' | 'char';

/** LeetCode's implicit node types. */
export type NodeType = 'ListNode' | 'TreeNode';

/**
 * Every value shape a generated driver understands.
 *
 * `any` is a dynamically shaped JSON value (scalar, array or object), `object`
 * is a JSON object / map, and any of the base types may be wrapped in any
 * number of array dimensions (`int[][]`, `any[]`, `object[][]`, ...).
 */
export type ValueType =
  | 'void'
  | 'any'
  | 'object'
  | ScalarType
  | NodeType
  | `${string}[]`;

/** One solution parameter: its name and normalized type. */
export interface ParamSpec {
  name: string;
  type: ValueType;
}

/**
 * Everything a driver template needs to wrap one problem's solution.
 *
 * This is the SDK's entry-point configuration: the method/function name the
 * driver calls, each argument's name and shape, and the result shape. Build one
 * with `driverSpecFor(problem)` and pass it to the template and signature
 * helpers.
 */
export interface DriverSpec {
  functionName: string;
  params: ParamSpec[];
  returns: ValueType;
}

/**
 * Type spellings used across problem data and language ecosystems, mapped to
 * canonical types. Keys are lowercased and stripped of whitespace.
 */
const ALIASES: Record<string, ValueType> = {
  void: 'void',
  null: 'void',
  none: 'void',
  nil: 'void',
  unit: 'void',
  any: 'any',
  unknown: 'any',
  dynamic: 'any',
  'void*': 'any',
  object: 'object',
  map: 'object',
  dict: 'object',
  dictionary: 'object',
  hashmap: 'object',
  hash: 'object',
  record: 'object',
  json: 'object',
  jsonobject: 'object',
  interface: 'object',
  int: 'int',
  integer: 'int',
  number: 'int',
  short: 'int',
  byte: 'int',
  uint: 'int',
  unsigned: 'int',
  unsignedint: 'int',
  size_t: 'int',
  int32: 'int',
  int8: 'int',
  int16: 'int',
  long: 'long',
  bigint: 'long',
  int64: 'long',
  uint64: 'long',
  longlong: 'long',
  longint: 'long',
  unsignedlong: 'long',
  unsignedlonglong: 'long',
  float: 'double',
  double: 'double',
  decimal: 'double',
  real: 'double',
  boolean: 'bool',
  bool: 'bool',
  string: 'string',
  str: 'string',
  text: 'string',
  char: 'char',
  character: 'char',
  listnode: 'ListNode',
  node: 'ListNode',
  linkedlist: 'ListNode',
  'linked-list': 'ListNode',
  treenode: 'TreeNode',
  tree: 'TreeNode',
  binarytree: 'TreeNode',
};

/** Wrappers whose payload is a sequence, so they add one array dimension. */
const SEQUENCE_WRAPPERS = new Set([
  'list',
  'array',
  'vector',
  'slice',
  'seq',
  'sequence',
  'iterable',
  'collection',
  'queue',
  'deque',
  'stack',
  'set',
  'linkedlist',
]);

/** Wrappers whose payload is an object / map. */
const OBJECT_WRAPPERS = new Set(['map', 'dict', 'dictionary', 'hashmap', 'record', 'jsonobject']);

/** Wrappers whose payload is heterogeneous (or unknown), so the result is dynamic. */
const DYNAMIC_WRAPPERS = new Set(['tuple', 'pair', 'union', 'either', 'variant', 'json', 'any']);

/** Wraps a value type in one array dimension, keeping any depth. */
function arrayOf(element: ValueType): ValueType {
  return element === 'void' ? 'any' : `${element}[]`;
}

/** Strips leading declaration qualifiers and a nullable marker. */
function compactTypeText(text: string): string {
  return text
    .trim()
    .replace(/^(?:(?:const|volatile|final|var|let|val|static|readonly|ref|out|in)\s+)+/i, '')
    .replace(/\s+/g, '')
    .replace(/[?!]$/, '');
}

/** Normalizes one wrapper's payload, e.g. `List<int>` -> `int[]`. */
function parseWrapper(kind: string, inner: string): ValueType {
  if (kind === 'optional' || kind === 'option' || kind === 'maybe') return parseValueType(inner);
  if (OBJECT_WRAPPERS.has(kind)) return 'object';
  if (DYNAMIC_WRAPPERS.has(kind)) return 'any';
  if (SEQUENCE_WRAPPERS.has(kind)) return arrayOf(parseValueType(inner));
  return parseValueType(inner);
}

/** `List<int>` / `List[int]`: a known wrapper around a payload. */
function parseWrapped(compact: string): ValueType | undefined {
  const match = /^([a-z_]+)(?:<(.+)>|\[(.+)\])$/i.exec(compact);
  if (!match) return undefined;
  const kind = match[1].toLowerCase();
  const known =
    kind === 'optional' ||
    kind === 'option' ||
    kind === 'maybe' ||
    OBJECT_WRAPPERS.has(kind) ||
    DYNAMIC_WRAPPERS.has(kind) ||
    SEQUENCE_WRAPPERS.has(kind);
  return known ? parseWrapper(kind, match[2] ?? match[3]) : undefined;
}

/** `[]int`, `int[]`, `int[][]`, `[int]`: array spellings in either position. */
function parseArrayText(compact: string): ValueType | undefined {
  if (compact.startsWith('[]')) return arrayOf(parseValueType(compact.slice(2)));
  if (compact.endsWith('[]')) return arrayOf(parseValueType(compact.slice(0, -2)));
  if (compact.startsWith('[') && compact.endsWith(']')) {
    return arrayOf(parseValueType(compact.slice(1, -1)));
  }
  return undefined;
}

/** `char*` is a string, `int*` an array, `TreeNode*` stays a node, `int&` a reference. */
function parsePointerText(compact: string): ValueType | undefined {
  if (compact.endsWith('&')) return parseValueType(compact.slice(0, -1));
  if (!compact.endsWith('*')) return undefined;
  const base = parseValueType(compact.slice(0, -1));
  if (base === 'char') return 'string';
  if (base === 'void') return 'any';
  if (base === 'ListNode' || base === 'TreeNode' || isDynamicType(base)) return base;
  return arrayOf(base);
}

/** Normalizes free-form type text (`int[][]`, `List<String>`, ...) to a ValueType. */
export function parseValueType(text?: string): ValueType {
  if (!text) return 'any';
  const compact = compactTypeText(text);
  if (!compact) return 'any';
  // A union (`int | string`) has no single driver type; treat it as dynamic.
  if (compact.includes('|')) return 'any';
  return (
    ALIASES[compact.toLowerCase()] ??
    parseWrapped(compact) ??
    parseArrayText(compact) ??
    parsePointerText(compact) ??
    'any'
  );
}

/** The element type of an array type, or `any` for non-arrays. */
export function elementType(type: ValueType): ValueType {
  if (!type.endsWith('[]')) return 'any';
  return type.slice(0, -2) as ValueType;
}

/** Number of array dimensions in a type. */
export function arrayDepth(type: ValueType): number {
  let depth = 0;
  let current: ValueType = type;
  while (current.endsWith('[]')) {
    depth++;
    current = elementType(current);
  }
  return depth;
}

/** True for the types whose runtime shape is not fixed by the declaration. */
export function isDynamicType(type: ValueType): type is 'any' | 'object' {
  return type === 'any' || type === 'object';
}

/** True when a type is a node type, an array of node types, or nested within. */
function isNodeShape(type: ValueType | undefined): boolean {
  if (type === 'ListNode' || type === 'TreeNode') return true;
  return type !== undefined && type.endsWith('[]') && isNodeShape(elementType(type));
}

/**
 * True when a problem's parameters or return use LeetCode's node types. The
 * node-shaped harnesses (Python, Ruby, PHP, Elixir, Erlang, Racket) use this to
 * decide whether to ship node classes and converters with the driver.
 */
export function usesNodeTypes(params: ParamSpec[] | undefined, returns: ValueType | undefined): boolean {
  if (isNodeShape(returns)) return true;
  return (params ?? []).some((param) => isNodeShape(param.type));
}

/** The parameter specs of a problem, normalized. */
export function paramSpecs(problem: Problem): ParamSpec[] {
  return problem.params.map((param) => ({ name: param.name, type: parseValueType(param.type) }));
}

/** Builds a driver spec from a function name and free-form parameter types. */
function driverSpec(
  functionName: string,
  params: { name: string; type: string }[],
  returns?: string,
): DriverSpec {
  return {
    functionName,
    params: params.map((param) => ({ name: param.name, type: parseValueType(param.type) })),
    returns: parseValueType(returns),
  };
}

/** The complete driver specification for a problem (or its index summary). */
export function driverSpecFor(
  problem: Pick<Problem, 'functionName' | 'params' | 'returns'>,
): DriverSpec {
  return driverSpec(problem.functionName, problem.params, problem.returns);
}
