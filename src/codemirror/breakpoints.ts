import {
  Prec,
  RangeSet,
  RangeSetBuilder,
  StateEffect,
  StateField,
  type EditorState,
  type Extension,
} from '@codemirror/state';
import {
  Decoration,
  EditorView,
  GutterMarker,
  gutter,
  ViewPlugin,
  type BlockInfo,
  type DecorationSet,
} from '@codemirror/view';

/** One stored breakpoint: its line, and why the adapter rejected it if it did. */
export interface BreakpointMarkerState {
  line: number;
  message?: string;
}

/** Replaces every breakpoint marker in the gutter. */
const setBreakpoints = StateEffect.define<readonly BreakpointMarkerState[]>();

/** Moves the execution-line marker (`null` hides it). */
const setExecutionLine = StateEffect.define<number | null>();

class BreakpointMarker extends GutterMarker {
  readonly elementClass = 'cm-breakpoint-marker';

  constructor(private readonly message?: string) {
    super();
  }

  toDOM(): Node {
    const dot = document.createElement('span');
    dot.className = this.message
      ? 'cm-breakpoint-dot cm-breakpoint-dot-rejected'
      : 'cm-breakpoint-dot';
    if (this.message) dot.title = this.message;
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }

  eq(other: GutterMarker): boolean {
    return other instanceof BreakpointMarker && other.message === this.message;
  }
}

function markersForLines(
  state: EditorState,
  entries: readonly BreakpointMarkerState[],
): RangeSet<GutterMarker> {
  // One marker per line; a rejection reason wins over a bare dot.
  const messages = new Map<number, string | undefined>();
  for (const entry of entries) {
    if (!Number.isInteger(entry.line) || entry.line < 1 || entry.line > state.doc.lines) continue;
    if (entry.message || !messages.has(entry.line)) messages.set(entry.line, entry.message);
  }
  const builder = new RangeSetBuilder<GutterMarker>();
  for (const line of [...messages.keys()].sort((left, right) => left - right)) {
    const position = state.doc.line(line).from;
    builder.add(position, position, new BreakpointMarker(messages.get(line)));
  }
  return builder.finish();
}

const breakpointField = StateField.define<RangeSet<GutterMarker>>({
  create: () => RangeSet.empty,
  update(markers, transaction) {
    let next = markers.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (effect.is(setBreakpoints)) next = markersForLines(transaction.state, effect.value);
    }
    return next;
  },
});

/** The 1-based line under a click on the line-number gutter, if any. */
function lineNumberAt(view: EditorView, event: MouseEvent): number | null {
  const target = event.target;
  if (!(target instanceof Element) || !target.closest('.cm-lineNumbers .cm-gutterElement')) {
    return null;
  }
  return view.state.doc.lineAt(view.lineBlockAtHeight(event.clientY - view.documentTop).from).number;
}

/**
 * Toggles breakpoints on clicks in the line-number gutter.
 *
 * `EditorView.domEventHandlers` only listens on the content element, and the
 * line-number gutter's own handlers are configured in the base editor, so this
 * plugin attaches to the editor root instead.
 */
function lineNumberClicks(onToggle: (line: number) => void): Extension {
  return ViewPlugin.fromClass(
    class {
      private readonly onMouseDown = (event: MouseEvent): void => {
        if (event.button !== 0) return;
        const line = lineNumberAt(this.view, event);
        if (line === null) return;
        event.preventDefault();
        onToggle(line);
      };

      constructor(private readonly view: EditorView) {
        view.dom.addEventListener('mousedown', this.onMouseDown);
      }

      destroy(): void {
        this.view.dom.removeEventListener('mousedown', this.onMouseDown);
      }
    },
  );
}

/**
 * Clickable breakpoint gutter. Clicking a line calls `onToggle` with its
 * 1-based line number; markers are replaced with `setBreakpoints` effects.
 *
 * The line-number gutter toggles too: a number is part of the line, and
 * requiring a hit on the 12px dot column made breakpoints needlessly hard to
 * set. Clicks on the breakpoint gutter itself are left to its own handler so
 * they are not toggled twice.
 *
 * `Prec.high` puts the gutter before the line numbers, as in VS Code; gutters
 * render in extension order and this extension is appended after the base
 * editor's.
 */
export function breakpointGutter(onToggle: (line: number) => void): Extension {
  return [
    breakpointField,
    Prec.high(
      gutter({
        class: 'cm-breakpoint-gutter',
        markers: (view) => view.state.field(breakpointField),
        // One element per viewport line, not just marked ones: the read-only
        // tint mirrors onto this gutter line for line, gaps included.
        renderEmptyElements: true,
        initialSpacer: () => new BreakpointMarker(),
        domEventHandlers: {
          mousedown(view: EditorView, line: BlockInfo, event: Event): boolean {
            if (event instanceof MouseEvent && event.button !== 0) return false;
            onToggle(view.state.doc.lineAt(line.from).number);
            return true;
          },
        },
      }),
    ),
    lineNumberClicks(onToggle),
    EditorView.baseTheme({
      '.cm-breakpoint-gutter .cm-gutterElement': {
        cursor: 'pointer',
        width: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 120ms ease',
      },
      '.cm-breakpoint-gutter .cm-gutterElement:hover': {
        backgroundColor: 'rgba(255, 92, 120, 0.16)',
      },
      '.cm-breakpoint-dot': {
        display: 'block',
        width: '8px',
        height: '8px',
        borderRadius: '50%',
        backgroundColor: '#ff5c78',
      },
      // The adapter rejected the breakpoint: hollow, with the reason in the tooltip.
      '.cm-breakpoint-dot-rejected': {
        backgroundColor: 'transparent',
        boxShadow: 'inset 0 0 0 1px #ff5c78',
      },
    }),
  ];
}

/** Dispatches a `setBreakpoints` effect into an editor view. */
export function setBreakpointLines(
  view: EditorView,
  entries: readonly BreakpointMarkerState[],
): void {
  view.dispatch({ effects: setBreakpoints.of(entries) });
}

const executionLineDecoration = Decoration.line({ class: 'cm-execution-line' });

function executionDecorations(state: EditorState, line: number | null): DecorationSet {
  if (line === null || line < 1 || line > state.doc.lines) return Decoration.none;
  return Decoration.set([executionLineDecoration.range(state.doc.line(line).from)]);
}

const executionLineField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, transaction) {
    let next = decorations.map(transaction.changes);
    for (const effect of transaction.effects) {
      if (effect.is(setExecutionLine)) {
        next = executionDecorations(transaction.state, effect.value);
      }
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

/**
 * Highlights the line the debugger is paused at. Include it once, then move
 * the marker with `setExecutionLine` effects (`setExecutionLineAt`).
 */
export function executionLine(line: number | null): Extension {
  return [
    executionLineField.init((state) => executionDecorations(state, line)),
    EditorView.baseTheme({
      '.cm-execution-line': {
        position: 'relative',
        paddingLeft: '14px',
        backgroundColor: 'rgba(2, 119, 189, 0.08)',
        borderLeft: '2px solid var(--cb-accent)',
      },
      '.cm-execution-line::before': {
        content: '"▶"',
        position: 'absolute',
        left: '2px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: 'var(--cb-accent)',
        fontSize: '8px',
      },
    }),
  ];
}

/** Dispatches a `setExecutionLine` effect into an editor view. */
export function setExecutionLineAt(view: EditorView, line: number | null): void {
  view.dispatch({ effects: setExecutionLine.of(line) });
}
