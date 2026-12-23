/**
 * Turns live DDC values into DAP variable payloads.
 *
 * The debuggee shares the worker's heap with the debugger, so values are kept
 * by reference and described through the DDC runtime's metadata API: object
 * class names, collection lengths, field names and collection ranges. That API
 * is the same one DevTools/DWDS consume, so the descriptions match what a Dart
 * developer expects (a List shows its elements, a Map its entries).
 */
import type { DartDebugger, DartObjectMetadata } from '../../../fast/dart-runtime';

/** Longest value preview sent to the dock. */
const MAX_VALUE_CHARS = 240;
/** Children listed per expanded value. */
const MAX_CHILDREN = 100;

interface DescribedDartValue {
  text: string;
  type?: string;
  /** Whether a `variablesReference` would show children. */
  expandable: boolean;
}

interface DartChildEntry {
  name: string;
  value: unknown;
}

/** A value the DDC metadata API can not describe: plain JS primitives. */
export function isDartPrimitive(value: unknown): boolean {
  return value === null || value === undefined || (typeof value !== 'object' && typeof value !== 'function');
}

/** Metadata for a Dart object, or null when the runtime can not describe it. */
export function metadataOf(value: unknown, debuggerApi: DartDebugger | null): DartObjectMetadata | null {
  if (!debuggerApi || isDartPrimitive(value)) return null;
  try {
    return debuggerApi.getObjectMetadata(value) ?? null;
  } catch {
    return null;
  }
}

function primitiveText(value: unknown): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return JSON.stringify(value);
  return String(value);
}

function primitiveType(value: unknown): string | undefined {
  if (value === null) return 'null';
  const kind = typeof value;
  if (kind === 'number') return Number.isInteger(value) ? 'int' : 'double';
  if (kind === 'string') return 'String';
  if (kind === 'boolean') return 'bool';
  return kind === 'undefined' ? undefined : kind;
}

function fieldNamesOf(value: unknown, debuggerApi: DartDebugger | null): string[] {
  if (!debuggerApi || isDartPrimitive(value)) return [];
  try {
    return debuggerApi.getObjectFieldNames(value) ?? [];
  } catch {
    return [];
  }
}

/** Whether the value is a Dart collection the runtime can page through. */
function isCollection(metadata: DartObjectMetadata | null): boolean {
  return (
    metadata?.runtimeKind === 'list' ||
    metadata?.runtimeKind === 'set' ||
    metadata?.runtimeKind === 'map' ||
    metadata?.runtimeKind === 'record'
  );
}

/** One-line preview of a live Dart value. */
export function describeDartValue(value: unknown, debuggerApi: DartDebugger | null): DescribedDartValue {
  if (isDartPrimitive(value)) {
    return { text: primitiveText(value), type: primitiveType(value), expandable: false };
  }
  const metadata = metadataOf(value, debuggerApi);
  if (!metadata) {
    return { text: String(value), type: typeof value, expandable: false };
  }
  let text = metadata.className ?? metadata.typeName ?? 'Object';
  if (isCollection(metadata) && typeof metadata.length === 'number') {
    text += ` (length: ${metadata.length})`;
  }
  if (text.length > MAX_VALUE_CHARS) text = `${text.slice(0, MAX_VALUE_CHARS - 1)}…`;
  const expandable = isCollection(metadata)
    ? (metadata.length ?? 0) > 0
    : fieldNamesOf(value, debuggerApi).length > 0;
  return { text, type: metadata.className, expandable };
}

/** Reads one JS property of a Dart object without letting a getter break the panel. */
function readField(object: unknown, name: string): unknown {
  try {
    return (object as Record<string, unknown>)[name];
  } catch {
    return '<unreadable>';
  }
}

/** Children of a live Dart value, in the order a debugger lists them. */
export function dartChildEntries(value: unknown, debuggerApi: DartDebugger | null): DartChildEntry[] {
  const metadata = metadataOf(value, debuggerApi);
  if (debuggerApi && metadata && isCollection(metadata) && typeof metadata.length === 'number') {
    const count = Math.min(metadata.length, MAX_CHILDREN);
    try {
      const range = debuggerApi.getSubRange(value, 0, count);
      if (Array.isArray(range)) {
        return range.slice(0, count).map((entry, index) => ({
          name: `[${index}]`,
          value: entry,
        }));
      }
    } catch {
      // Fall through to the field listing.
    }
  }
  return fieldNamesOf(value, debuggerApi).map((name) => ({ name, value: readField(value, name) }));
}
