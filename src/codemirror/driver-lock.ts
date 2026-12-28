import {
  Annotation,
  EditorState,
  RangeSet,
  RangeSetBuilder,
  StateField,
  type Extension,
  type Text,
} from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  gutterLineClass,
  type DecorationSet,
} from '@codemirror/view';

/**
 * Partial read-only editing.
 *
 * The editor holds the editable solution together with generated code around
 * it: imports above, the driver below, and inside the solution the class name
 * and entry-point signature are fixed too. Every locked span is tracked in one
 * state field; a change filter drops any edit that reaches one, so the text
 * outside the editable regions stays exactly as generated while the function
 * body remains editable.
 */

/** What a locked span belongs to (only the styling differs). */
export type LockKind = 'imports' | 'signature' | 'driver';

/** One half-open locked span in the document. */
export interface LockedRange {
  from: number;
  to: number;
  kind: LockKind;
}

/** Where the editable solution sits and which spans around it are locked. */
export interface LockLayout {
  userFrom: number;
  userTo: number;
  ranges: readonly LockedRange[];
}

/** Replaces the whole layout in a transaction. */
export const setLockLayout = Annotation.define<LockLayout>();

function mergeRanges(ranges: readonly LockedRange[]): LockedRange[] {
  const sorted = ranges
    .filter((range) => range.to > range.from)
    .map((range) => ({ ...range }))
    .sort((a, b) => a.from - b.from);
  const merged: LockedRange[] = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range.from < last.to) last.to = Math.max(last.to, range.to);
    else merged.push(range);
  }
  return merged;
}

function layoutOf(layout: LockLayout): LockLayout {
  return { ...layout, ranges: mergeRanges(layout.ranges) };
}

/** The current locked layout, mapped through every edit. */
export const lockLayoutField = StateField.define<LockLayout | null>({
  create: () => null,
  update(layout, transaction) {
    const next = transaction.annotation(setLockLayout);
    if (next) return layoutOf(next);
    if (!layout) return null;
    const userFrom = transaction.changes.mapPos(layout.userFrom, 1);
    const userTo = transaction.changes.mapPos(layout.userTo, -1);
    const ranges = layout.ranges.flatMap((range) => {
      const from = transaction.changes.mapPos(range.from, 1);
      const to = transaction.changes.mapPos(range.to, -1);
      return to > from ? [{ from, to, kind: range.kind }] : [];
    });
    return { userFrom, userTo, ranges };
  },
});

/** The editable solution: everything between the locked imports and driver. */
export function userTextOf(state: EditorState): string {
  const layout = state.field(lockLayoutField, false);
  return layout ? state.doc.sliceString(layout.userFrom, layout.userTo) : state.doc.toString();
}

/** The kind of locked span covering `pos`, or null when the position is editable. */
export function lockedKindAt(state: EditorState, pos: number): LockKind | null {
  const layout = state.field(lockLayoutField, false);
  return layout?.ranges.find((range) => pos >= range.from && pos < range.to)?.kind ?? null;
}

/** Every locked line carries the same marker: read-only is read-only. */
const lockedLine = Decoration.line({ class: 'cm-locked' });

/**
 * Start of every locked line, walked once per state: the line decorations and
 * the gutter markers below both derive from it, and both computes run against
 * the same state in one transaction. The layout's ranges stay sorted, disjoint
 * and non-empty through `layoutOf` and through position mapping, so the walk
 * needs no re-merge.
 */
const lockedLineCache = new WeakMap<EditorState, readonly number[]>();

/** Pushes the start of every line `range` covers into `starts`. */
function collectRangeLines(
  state: EditorState,
  range: LockedRange,
  starts: number[],
  seen: Set<number>,
): void {
  for (let pos = range.from; pos < range.to; ) {
    const line = state.doc.lineAt(pos);
    if (line.from >= range.from && !seen.has(line.from)) {
      seen.add(line.from);
      starts.push(line.from);
    }
    if (line.to >= range.to) break;
    pos = line.to + 1;
  }
}

function lockedLineStarts(state: EditorState): readonly number[] {
  const cached = lockedLineCache.get(state);
  if (cached) return cached;
  const layout = state.field(lockLayoutField, false);
  const starts: number[] = [];
  const seen = new Set<number>();
  for (const range of layout?.ranges ?? []) collectRangeLines(state, range, starts, seen);
  lockedLineCache.set(state, starts);
  return starts;
}

/** Line decorations for every locked span. */
function lockedLines(state: EditorState): DecorationSet {
  const starts = lockedLineStarts(state);
  if (starts.length === 0) return Decoration.none;
  const builder = new RangeSetBuilder<Decoration>();
  for (const from of starts) builder.add(from, from, lockedLine);
  return builder.finish();
}

/** True when deleting `[from, to)` would drop the line break above `range`. */
function joinsLockedLineAbove(doc: Text, from: number, to: number, range: LockedRange): boolean {
  return to > from && range.from === to && doc.sliceString(to - 1, to) === '\n';
}

/** True when deleting `[from, to)` would drop the line break below `range`. */
function joinsLockedLineBelow(doc: Text, from: number, to: number, range: LockedRange): boolean {
  return to > from && range.to === from && doc.sliceString(from, from + 1) === '\n';
}

/**
 * True when inserting at `pos` would land between two locked spans - for
 * example at the boundary where the driver above meets the signature lock.
 * The spans themselves would survive (their boundaries map outward), but the
 * inserted text becomes an editable hole inside the read-only block. A
 * boundary of the editable body has editable content on one side, so it stays
 * writable. The document's edges count as locked.
 */
function betweenLockedSpans(layout: LockLayout, doc: Text, pos: number): boolean {
  const locked = (at: number): boolean =>
    layout.ranges.some((range) => at >= range.from && at < range.to);
  const before = pos > 0 ? locked(pos - 1) : true;
  const after = pos < doc.length ? locked(pos) : true;
  return before && after;
}

/**
 * Drops every edit that reaches a locked span.
 *
 * The spans are half-open, so a deletion that stops exactly at a span's start
 * or starts exactly at its end would slip through and remove the line break
 * between the locked line and the editable one, joining the two. Those
 * deletions are rejected as well: a locked signature or closing delimiter
 * keeps its own line however often backspace or delete is pressed.
 *
 * A blocked transaction is replaced by an empty one rather than filtered as a
 * change: a change filter drops the text but still maps the selection through
 * the dropped deletion, so the cursor would walk into the locked line.
 */
const lockEdits = EditorState.transactionFilter.of((transaction) => {
  if (transaction.annotation(setLockLayout) !== undefined) return transaction;
  const layout = transaction.startState.field(lockLayoutField, false);
  if (!layout) return transaction;
  const doc = transaction.startState.doc;
  const joins = (range: LockedRange, fromA: number, toA: number): boolean =>
    range.kind === 'signature' &&
    (joinsLockedLineAbove(doc, fromA, toA, range) || joinsLockedLineBelow(doc, fromA, toA, range));
  let allowed = true;
  transaction.changes.iterChanges((fromA, toA) => {
    if (layout.ranges.some((range) => fromA < range.to && toA > range.from)) {
      allowed = false;
    } else if (fromA === toA && betweenLockedSpans(layout, doc, fromA)) {
      allowed = false;
    } else if (layout.ranges.some((range) => joins(range, fromA, toA))) {
      allowed = false;
    }
  });
  return allowed ? transaction : [];
});

/**
 * The marker that tints every gutter element of a locked line. Gutters only
 * render elements for lines that carry markers, so this is what makes the
 * locked band reach the sparse gutters (the fold markers') instead of leaving
 * holes the paint phase has to guess about.
 */
class LockedGutterLine extends GutterMarker {
  elementClass = 'cm-locked';
}

const lockedGutterMarker = new LockedGutterLine();

/** One marker per locked line, over every gutter of that line. */
const lockedGutterClasses = gutterLineClass.compute([lockLayoutField], (state) => {
  const starts = lockedLineStarts(state);
  if (starts.length === 0) return RangeSet.empty;
  const builder = new RangeSetBuilder<LockedGutterLine>();
  for (const from of starts) builder.add(from, from, lockedGutterMarker);
  return builder.finish();
});

const lockTheme = EditorView.theme({
  '.cm-locked': {
    // A fade of yellow marks the read-only ranges: strong enough to spot at a
    // glance, faint enough that token colors keep their contrast in both
    // modes. Text color stays untouched so the syntax palette wins.
    backgroundColor: 'var(--cb-locked)',
  },
  // A locked line never takes the active-line tint, content or gutters:
  // the yellow lock tint is the stronger signal (two classes beat the base
  // theme's single-class rule regardless of registration order).
  '.cm-locked.cm-activeLine': {
    backgroundColor: 'var(--cb-locked)',
  },
  '.cm-locked.cm-activeLineGutter': {
    backgroundColor: 'var(--cb-locked)',
  },
});

/** Partial read-only editing: locked spans cannot be changed. */
export function driverLock(): Extension {
  return [
    lockLayoutField,
    lockEdits,
    EditorView.decorations.compute([lockLayoutField], lockedLines),
    lockedGutterClasses,
    lockTheme,
  ];
}
