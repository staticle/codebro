/**
 * Text and position handling for the Sorbet bridge.
 *
 * Sorbet only analyzes semantically when the buffer carries a `# typed:` sigil,
 * so the worker prepends `# typed: true` when the learner's buffer has none.
 * That extra first line shifts every position Sorbet reports, so this module
 * owns both directions of the shift, the diagnostics filter that keeps the
 * sigil line and out-of-span errors out of the editor, and the URI-aware range
 * mapping for locations Sorbet may point at its bundled RBI files.
 */
import type { Diagnostic, Position, Range } from '../protocol';

/** Sorbet's sigil, on its own line anywhere in the buffer. */
const SIGIL = /^#\s*typed:/m;

/** The text Sorbet should see, and whether a sigil line was added. */
interface SigilText {
  text: string;
  injected: boolean;
}

/** Prepends `# typed: true` unless the buffer already has a `# typed:` line. */
export function withSigil(text: string): SigilText {
  if (SIGIL.test(text)) return { text, injected: false };
  return { text: `# typed: true\n${text}`, injected: true };
}

function shiftPosition(position: Position, lines: number): Position {
  return { line: Math.max(0, position.line + lines), character: position.character };
}

function shiftRange(range: Range, lines: number): Range {
  return { start: shiftPosition(range.start, lines), end: shiftPosition(range.end, lines) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Shifts every LSP position in a JSON value: an object with numeric `line` and
 * `character` fields is a Position (a Range is two of them). Used for incoming
 * request parameters and for results whose ranges all belong to the open
 * document (hover, completion edits).
 */
export function shiftPositions(value: unknown, lines: number): unknown {
  if (Array.isArray(value)) return value.map((entry) => shiftPositions(entry, lines));
  if (!isRecord(value)) return value;
  const shifted: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) shifted[key] = shiftPositions(entry, lines);
  if (typeof value.line === 'number' && typeof value.character === 'number') {
    shifted.line = Math.max(0, value.line + lines);
  }
  return shifted;
}

/** The file a Location or LocationLink points at. */
function locationUri(value: Record<string, unknown>): string | undefined {
  if (typeof value.uri === 'string') return value.uri;
  return typeof value.targetUri === 'string' ? value.targetUri : undefined;
}

/** Shifts every range field of one location. */
function shiftLocation(value: Record<string, unknown>, lines: number): Record<string, unknown> {
  const shifted: Record<string, unknown> = { ...value };
  if (isRecord(value.range)) shifted.range = shiftRange(value.range as unknown as Range, lines);
  for (const key of ['targetRange', 'targetSelectionRange', 'originSelectionRange']) {
    if (isRecord(value[key])) shifted[key] = shiftRange(value[key] as unknown as Range, lines);
  }
  return shifted;
}

/**
 * Shifts the ranges of Location and LocationLink values that point at `uri`.
 * Sorbet answers definitions with locations in the open document and in its
 * bundled RBI files (or GitHub URLs); only the former are the editor's lines.
 */
export function shiftLocations(value: unknown, lines: number, uri: string): unknown {
  if (Array.isArray(value)) return value.map((entry) => shiftLocations(entry, lines, uri));
  if (!isRecord(value)) return value;
  const target = locationUri(value);
  if (target !== undefined) return target === uri ? shiftLocation(value, lines) : value;
  const shifted: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value)) shifted[key] = shiftLocations(entry, lines, uri);
  return shifted;
}

/** The UTF-16 offset of an LSP position in `text`, clamped to the text. */
function offsetAt(text: string, position: Position): number {
  let offset = 0;
  for (let line = 0; line < position.line; line += 1) {
    const end = text.indexOf('\n', offset);
    if (end < 0) return text.length;
    offset = end + 1;
  }
  return Math.min(text.length, offset + Math.max(0, position.character));
}

/** The document state the diagnostic filter needs. */
interface DiagnosticView {
  uri: string;
  text: string;
  editable?: { from: number; to: number };
  /** Sorbet's copy has the injected sigil line. */
  sigil: boolean;
}

/**
 * Rewrites one publishDiagnostics payload for the editor: positions are moved
 * back out of Sorbet's sigil-shifted text, the sigil line itself is dropped,
 * and with an editable span, errors that start outside it are dropped too
 * (generated driver code is not the learner's, and underlining it as if it
 * were is worse than hiding it).
 */
function mapDiagnostic(diagnostic: Diagnostic, view: DiagnosticView): Diagnostic | null {
  if (!diagnostic?.range) return null;
  // A diagnostic on the injected line is about the line we added.
  if (view.sigil && diagnostic.range.start.line === 0) return null;
  const range = view.sigil ? shiftRange(diagnostic.range, -1) : diagnostic.range;
  if (view.editable) {
    const start = offsetAt(view.text, range.start);
    if (start < view.editable.from || start > view.editable.to) return null;
  }
  const related = (diagnostic as { relatedInformation?: unknown }).relatedInformation;
  return {
    ...diagnostic,
    range,
    ...(related === undefined
      ? {}
      : { relatedInformation: shiftLocations(related, view.sigil ? -1 : 0, view.uri) }),
  };
}

export function mapDiagnostics(
  params: unknown,
  view: DiagnosticView,
): { uri: string; diagnostics: Diagnostic[]; [key: string]: unknown } | null {
  if (!isRecord(params) || params.uri !== view.uri || !Array.isArray(params.diagnostics)) {
    return null;
  }
  const diagnostics = (params.diagnostics as Diagnostic[])
    .map((diagnostic) => mapDiagnostic(diagnostic, view))
    .filter((diagnostic): diagnostic is Diagnostic => diagnostic !== null);
  return { ...params, uri: view.uri, diagnostics };
}

/** Shifts the optional range of a hover result. */
export function mapHover(result: unknown, lines: number): unknown {
  if (!isRecord(result) || !isRecord(result.range)) return result;
  return { ...result, range: shiftRange(result.range as unknown as Range, lines) };
}

/** Shifts one completion item's edit ranges. */
function shiftEdits(item: unknown, lines: number): unknown {
  if (!isRecord(item)) return item;
  const shifted: Record<string, unknown> = { ...item };
  if (isRecord(item.textEdit) && isRecord(item.textEdit.range)) {
    shifted.textEdit = {
      ...item.textEdit,
      range: shiftRange(item.textEdit.range as unknown as Range, lines),
    };
  }
  if (Array.isArray(item.additionalTextEdits)) {
    shifted.additionalTextEdits = item.additionalTextEdits.map((edit) =>
      isRecord(edit) && isRecord(edit.range)
        ? { ...edit, range: shiftRange(edit.range as unknown as Range, lines) }
        : edit,
    );
  }
  return shifted;
}

/** Shifts the edit ranges of a CompletionList or a CompletionItem[]. */
export function mapCompletionEdits(result: unknown, lines: number): unknown {
  if (Array.isArray(result)) return result.map((item) => shiftEdits(item, lines));
  if (isRecord(result) && Array.isArray(result.items)) {
    return { ...result, items: result.items.map((item) => shiftEdits(item, lines)) };
  }
  return result;
}
