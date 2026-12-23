/**
 * Turns live JavaScript values into DAP variable payloads.
 *
 * The debuggee shares the worker's heap with the debugger, so nothing is
 * serialized: a `variablesReference` is just an entry in a table that keeps the
 * actual value, and expanding it reads properties on demand.
 */

/** Longest value preview sent to the dock. */
const MAX_VALUE_CHARS = 240;
/** Children listed per expanded value. */
const MAX_CHILDREN = 100;

interface DescribedValue {
  text: string;
  type: string;
  /** Whether a `variablesReference` would show children. */
  expandable: boolean;
}

function constructorName(value: object): string {
  try {
    const constructor = (value as { constructor?: { name?: string } }).constructor;
    if (constructor?.name) return constructor.name;
  } catch {
    // A proxy can throw on any trap; the fallback name is fine.
  }
  return 'Object';
}

function functionPreview(fn: (...args: never[]) => unknown): string {
  const name = (fn as { name?: string }).name;
  const source = Function.prototype.toString.call(fn);
  return source.startsWith('class')
    ? `class ${name || '(anonymous)'}`
    : `[Function ${name || 'anonymous'}]`;
}

/** Preview of a primitive or function, or null when the value is an object. */
function primitivePreview(value: unknown): string | null {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'undefined':
      return 'undefined';
    case 'string':
      return JSON.stringify(value);
    case 'number':
    case 'boolean':
    case 'bigint':
      return String(value);
    case 'symbol':
      return String(value);
    case 'function':
      return functionPreview(value as (...args: never[]) => unknown);
    default:
      return null;
  }
}

/** One-line tag for a nested value, without recursing into it. */
function short(value: unknown): string {
  if (value === null) return 'null';
  switch (typeof value) {
    case 'undefined':
      return 'undefined';
    case 'string': {
      const text = JSON.stringify(value);
      return text.length > 18 ? `${text.slice(0, 17)}…"` : text;
    }
    case 'number':
    case 'boolean':
    case 'bigint':
      return String(value);
    case 'symbol':
      return String(value);
    case 'function':
      return '[Function]';
    default:
      break;
  }
  if (Array.isArray(value)) return `Array(${value.length})`;
  if (value instanceof Map) return `Map(${value.size})`;
  if (value instanceof Set) return `Set(${value.size})`;
  return constructorName(value);
}

function arrayPreview(value: readonly unknown[]): string {
  const head = value.slice(0, 3).map(short);
  return `Array(${value.length}) [${head.join(', ')}${value.length > 3 ? ', …' : ''}]`;
}

function plainObjectPreview(object: object): string {
  const keys = Object.keys(object);
  const head = keys.slice(0, 5).map((key) => {
    try {
      return `${key}: ${short((object as Record<string, unknown>)[key])}`;
    } catch {
      return `${key}: [error]`;
    }
  });
  const more = keys.length > 5 ? ', …' : '';
  return `${constructorName(object)} {${head.length ? ` ${head.join(', ')}${more} ` : ''}}`;
}

/** Preview of an object, with a cheap tag for the collections that matter. */
function objectPreview(object: object): string {
  try {
    if (Array.isArray(object)) return arrayPreview(object);
    if (object instanceof Map) return `Map(${object.size})`;
    if (object instanceof Set) return `Set(${object.size})`;
    if (object instanceof Date) {
      return Number.isNaN(object.getTime()) ? 'Invalid Date' : object.toISOString();
    }
    if (object instanceof RegExp) return String(object);
    if (object instanceof Error) return `${object.name}: ${object.message}`;
    if (object instanceof Promise) return 'Promise';
    if (object instanceof ArrayBuffer) return `ArrayBuffer(${object.byteLength})`;
    if (ArrayBuffer.isView(object)) {
      const length = (object as unknown as { length?: number }).length;
      return `${constructorName(object)}(${length ?? object.byteLength})`;
    }
    return plainObjectPreview(object);
  } catch {
    return constructorName(object);
  }
}

function preview(value: unknown): string {
  const primitive = primitivePreview(value);
  return primitive ?? objectPreview(value as object);
}

function typeOf(value: unknown): string {
  if (value === null) return 'null';
  const kind = typeof value;
  if (kind !== 'object' && kind !== 'function') return kind;
  if (Array.isArray(value)) return 'Array';
  try {
    const constructor = (value as { constructor?: { name?: string } }).constructor;
    if (constructor?.name) return constructor.name;
  } catch {
    // Fall through to the generic name.
  }
  return kind === 'function' ? 'Function' : 'Object';
}

/** Whether a value can be expanded into children. */
function isExpandable(value: unknown): boolean {
  return (typeof value === 'object' && value !== null) || typeof value === 'function';
}

export function describeValue(value: unknown): DescribedValue {
  let text = preview(value);
  if (text.length > MAX_VALUE_CHARS) text = `${text.slice(0, MAX_VALUE_CHARS - 1)}…`;
  return { text, type: typeOf(value), expandable: isExpandable(value) };
}

interface ChildEntry {
  name: string;
  value: unknown;
}

function arrayEntries(value: object): ChildEntry[] {
  const entries: ChildEntry[] = [];
  const length = (value as { length?: number }).length ?? 0;
  for (let index = 0; index < length && entries.length < MAX_CHILDREN; index++) {
    entries.push({ name: String(index), value: (value as Record<number, unknown>)[index] });
  }
  return entries;
}

function mapEntries(value: Map<unknown, unknown>): ChildEntry[] {
  const entries: ChildEntry[] = [];
  for (const [key, child] of value) {
    entries.push({ name: String(key), value: child });
    if (entries.length >= MAX_CHILDREN) break;
  }
  return entries;
}

function setEntries(value: Set<unknown>): ChildEntry[] {
  const entries: ChildEntry[] = [];
  for (const child of value) {
    entries.push({ name: String(entries.length), value: child });
    if (entries.length >= MAX_CHILDREN) break;
  }
  return entries;
}

/** Indexed children of arrays, typed arrays, maps and sets, or null. */
function collectionEntries(value: object): ChildEntry[] | null {
  if (Array.isArray(value) || ArrayBuffer.isView(value)) return arrayEntries(value);
  if (value instanceof Map) return mapEntries(value);
  if (value instanceof Set) return setEntries(value);
  return null;
}

function propertyEntries(value: object): ChildEntry[] {
  const entries: ChildEntry[] = [];
  let keys: string[] = [];
  try {
    keys = Object.keys(value);
  } catch {
    keys = [];
  }
  for (const key of keys) {
    if (entries.length >= MAX_CHILDREN) break;
    try {
      entries.push({ name: key, value: (value as Record<string, unknown>)[key] });
    } catch (error) {
      entries.push({
        name: key,
        value: `<error: ${error instanceof Error ? error.message : String(error)}>`,
      });
    }
  }
  return entries;
}

/** Children of a value, in the order a debugger would list them. */
export function childEntries(value: unknown): ChildEntry[] {
  if (!isExpandable(value)) return [];
  try {
    const collection = collectionEntries(value as object);
    if (collection) return collection;
  } catch {
    // A hostile proxy: fall back to the property listing.
  }
  return propertyEntries(value as object);
}
