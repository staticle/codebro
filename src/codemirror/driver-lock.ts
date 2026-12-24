import {
  Annotation,
  EditorState,
  RangeSetBuilder,
  StateField,
  type Extension,
  type Text,
} from '@codemirror/state';
import { foldState } from '@codemirror/language';
import { Decoration, EditorView, ViewPlugin, type DecorationSet, type ViewUpdate } from '@codemirror/view';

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

/** Line decorations for every locked span. */
function lockedLines(state: EditorState, doc: Text): DecorationSet {
  const layout = state.field(lockLayoutField, false);
  if (!layout) return Decoration.none;
  const builder = new RangeSetBuilder<Decoration>();
  const seen = new Set<number>();
  for (const range of mergeRanges(layout.ranges)) {
    for (let pos = range.from; pos < range.to; ) {
      const line = doc.lineAt(pos);
      if (line.from >= range.from && !seen.has(line.from)) {
        seen.add(line.from);
        builder.add(line.from, line.from, lockedLine);
      }
      if (line.to >= range.to) break;
      pos = line.to + 1;
    }
  }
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

/** One gutter child mapped to the line block it sits on, for gap painting. */
interface GutterChild {
  child: HTMLElement;
  top: number;
  bottom: number;
  locked: boolean;
  index: number;
}

/** Bottom of the contiguous locked run starting at each line block. */
function lockedRunBottoms(blocks: readonly { from: number; bottom: number }[], lockedFrom: (from: number) => boolean): number[] {
  const bottoms = new Array<number>(blocks.length).fill(0);
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (!lockedFrom(blocks[i].from)) continue;
    bottoms[i] = Math.max(blocks[i].bottom, bottoms[i + 1] ?? 0);
  }
  return bottoms;
}

/** Top of the contiguous locked run ending at each line block. */
function lockedRunTops(blocks: readonly { from: number; top: number }[], lockedFrom: (from: number) => boolean): number[] {
  const tops = new Array<number>(blocks.length);
  for (let i = 0; i < blocks.length; i++) {
    const runHead = !lockedFrom(blocks[i].from) || i === 0 || !lockedFrom(blocks[i - 1].from);
    tops[i] = runHead ? blocks[i].top : Math.min(blocks[i].top, tops[i - 1]);
  }
  return tops;
}

/**
 * The gap painted for one tinted gutter child: the locked band below it, down
 * to the next tinted child, and - at the run's head, where locked lines above
 * the first tinted child have no child to paint downwards from - the band
 * reaching up to the run's top.
 */
function lockedGaps(
  row: GutterChild,
  position: number,
  kids: GutterChild[],
  runBottoms: number[],
  runTops: number[],
): { gap: number; gapUp: number } {
  if (!row.locked || row.index < 0) return { gap: 0, gapUp: 0 };
  const next = kids[position + 1];
  const nextTop = next && next.index >= 0 ? next.top : Infinity;
  const gap = Math.max(0, Math.min(runBottoms[row.index + 1] ?? 0, nextTop) - row.bottom);
  const prev = kids[position - 1];
  const head = !prev || !prev.locked;
  const gapUp = head ? Math.max(0, row.top - runTops[row.index]) : 0;
  return { gap, gapUp };
}

/** What one measure pass collected: per-child markers and per-gutter bands. */
interface LockPaint {
  rows: Array<[HTMLElement, boolean, number, number]>;
  bands: Array<[HTMLElement, string]>;
}

/**
 * The gradient for a gutter's locked runs that have no child at all (a
 * closing delimiter under an expanded fold, say): nothing exists to stretch a
 * pseudo-element from, so the gutter's own background carries the bands. Runs
 * with any child keep the pseudo-element gaps, so the two never overlap.
 */
function lockedBands(
  blocks: readonly { from: number; top: number; bottom: number }[],
  lockedFrom: (from: number) => boolean,
  covered: ReadonlySet<number>,
  gutterTop: number,
): string | null {
  const stops: string[] = [];
  let cursor = 0;
  let head = 0;
  while (head < blocks.length) {
    if (!lockedFrom(blocks[head].from)) {
      head++;
      continue;
    }
    let end = head;
    while (end + 1 < blocks.length && lockedFrom(blocks[end + 1].from)) end++;
    let hasChild = false;
    for (let i = head; i <= end; i++) {
      if (covered.has(i)) hasChild = true;
    }
    if (!hasChild) {
      const top = blocks[head].top - gutterTop;
      const bottom = blocks[end].bottom - gutterTop;
      stops.push(`transparent ${cursor}px ${top}px`, `var(--cb-locked) ${top}px ${bottom}px`);
      cursor = bottom;
    }
    head = end + 1;
  }
  return stops.length > 0
    ? `linear-gradient(to bottom, ${stops.join(', ')}, transparent ${cursor}px)`
    : null;
}

/**
 * Line-class decorations only reach the content lines, so this mirrors the
 * marker onto the gutter's line numbers: the locked range then reads as one
 * tinted band across the whole editor. Gutter children track the viewport
 * line blocks one-to-one, same alignment the relative-number plugin uses.
 */
const gutterLockMarker = ViewPlugin.fromClass(
  class {
    constructor(view: EditorView) {
      // The gutter DOM syncs after plugin updates, so mirroring straight from
      // the update hook would tint the previous viewport's children. A measure
      // request runs after the draw, when the DOM matches the state.
      view.requestMeasure(this.measure(view));
    }
    update(update: ViewUpdate) {
      // Typing inside a line changes neither the locked layout nor any gutter
      // geometry, and re-measuring forces a full layout over every gutter
      // child - so only the events that move what the paint reads re-arm it:
      // a new layout, a moved viewport, a changed document height (lines
      // added, removed or re-wrapped) or a fold marker appearing or vanishing.
      // `geometryChanged` would not do: it folds in every document change.
      const layoutChanged =
        update.startState.field(lockLayoutField, false) !==
        update.state.field(lockLayoutField, false);
      const foldsChanged =
        update.startState.field(foldState, false) !== update.state.field(foldState, false);
      if (
        layoutChanged ||
        update.heightChanged ||
        update.viewportChanged ||
        foldsChanged
      ) {
        update.view.requestMeasure(this.measure(update.view));
      }
    }
    /**
     * Gutters do not carry one child per line: the number gutter keeps a
     * hidden spacer first and the fold gutter only renders marked lines, so
     * each child is mapped to its line block by vertical position (the same
     * math gutter clicks use). Layout reads happen in the measure's read
     * phase - reading the layout during a write is forbidden - and the write
     * phase only applies the marker.
     */
    measure(view: EditorView) {
      return {
        read: (): LockPaint => {
          const layout = view.state.field(lockLayoutField, false);
          const docTop = view.documentTop;
          const blocks = view.viewportLineBlocks;
          const blockIndex = new Map(blocks.map((block, index) => [block.from, index]));
          // Same predicate the line decorations use: a line is locked when its
          // start falls inside a span. An overlap test would miss blank lines
          // at a span's start, where the line is a single point (from === to).
          const lockedFrom = (from: number): boolean =>
            layout ? layout.ranges.some((range) => from >= range.from && from < range.to) : false;
          const rows: Array<[HTMLElement, boolean, number, number]> = [];
          const bands: Array<[HTMLElement, string]> = [];
          const runBottoms = lockedRunBottoms(blocks, lockedFrom);
          const runTops = lockedRunTops(blocks, lockedFrom);
          for (const element of view.dom.querySelectorAll('.cm-gutter')) {
            const gutter = element as HTMLElement;
            // Sparse gutters (fold markers) own only marked lines; the locked
            // band between them would show through. Each tinted child paints
            // the locked gap below it down to the next child or the run's end.
            const kids: GutterChild[] = [...gutter.children].map((el) => {
              const child = el as HTMLElement;
              const rect = child.getBoundingClientRect();
              if (!rect.height) return { child, bottom: 0, top: 0, locked: false, index: -1 };
              const block = view.lineBlockAtHeight((rect.top + rect.bottom) / 2 - docTop);
              return {
                child,
                top: rect.top - docTop,
                bottom: rect.bottom - docTop,
                locked: lockedFrom(block.from),
                index: blockIndex.get(block.from) ?? -1,
              };
            });
            kids.forEach((row, position) => {
              const { gap, gapUp } = lockedGaps(row, position, kids, runBottoms, runTops);
              rows.push([row.child, row.locked, gap, gapUp]);
            });
            // A locked run the gutter has no child for has nothing to stretch:
            // the gutter's own background carries those bands (see lockedBands).
            const covered = new Set(kids.filter((kid) => kid.index >= 0).map((kid) => kid.index));
            const gutterTop = gutter.getBoundingClientRect().top - docTop;
            const band = lockedBands(blocks, lockedFrom, covered, gutterTop);
            if (band) bands.push([gutter, band]);
          }
          return { rows, bands };
        },
        write: ({ rows, bands }: LockPaint) => {
          for (const [child, locked, gap, gapUp] of rows) {
            child.classList.toggle('cm-locked', locked);
            // A box-shadow cannot stretch, so the gap bands are pseudo-elements
            // sized by these variables (see lockTheme).
            child.style.setProperty('--cb-gap', locked && gap > 0 ? `${gap}px` : '0px');
            child.style.setProperty('--cb-gap-up', locked && gapUp > 0 ? `${gapUp}px` : '0px');
          }
          for (const element of view.dom.querySelectorAll('.cm-gutter')) {
            (element as HTMLElement).style.removeProperty('--cb-lock-bands');
          }
          for (const [gutter, gradient] of bands) gutter.style.setProperty('--cb-lock-bands', gradient);
        },
      };
    }
  },
);

const lockTheme = EditorView.theme({
  '.cm-locked': {
    // A fade of yellow marks the read-only ranges: strong enough to spot at a
    // glance, faint enough that token colors keep their contrast in both
    // modes. Text color stays untouched so the syntax palette wins.
    backgroundColor: 'var(--cb-locked)',
  },
  // A locked line never takes the active-line tint, gutter number included:
  // the yellow lock tint is the stronger signal (two classes beat the base
  // theme's single-class rule regardless of registration order).
  '.cm-locked.cm-activeLineGutter': {
    backgroundColor: 'var(--cb-locked)',
  },
  // Sparse gutters own only marked lines; the locked band between them is
  // painted by the previous child's stretched pseudo-element, its height
  // computed per child in the measure's write phase.
  '.cm-gutter .cm-gutterElement': {
    position: 'relative',
  },
  '.cm-gutter .cm-gutterElement::after': {
    content: '""',
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    height: 'var(--cb-gap, 0px)',
    backgroundColor: 'var(--cb-locked)',
    pointerEvents: 'none',
  },
  // The run's head: locked lines above the first tinted child get the band
  // from the next child upwards.
  '.cm-gutter .cm-gutterElement::before': {
    content: '""',
    position: 'absolute',
    bottom: '100%',
    left: 0,
    right: 0,
    height: 'var(--cb-gap-up, 0px)',
    backgroundColor: 'var(--cb-locked)',
    pointerEvents: 'none',
  },
  // Locked runs a sparse gutter has no child for are painted on the gutter's
  // own background: gradient stops sized per gutter in the measure's write
  // phase, so the band needs no child to stretch from.
  '.cm-gutter': {
    backgroundImage: 'var(--cb-lock-bands, none)',
  },
});

/** Partial read-only editing: locked spans cannot be changed. */
export function driverLock(): Extension {
  return [
    lockLayoutField,
    lockEdits,
    EditorView.decorations.compute([lockLayoutField], (state) => lockedLines(state, state.doc)),
    gutterLockMarker,
    lockTheme,
  ];
}
