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

/** Replaces every breakpoint marker in the gutter. */
const setBreakpoints = StateEffect.define<readonly number[]>();

/** Moves the execution-line marker (`null` hides it). */
const setExecutionLine = StateEffect.define<number | null>();

class BreakpointMarker extends GutterMarker {
  readonly elementClass = 'cm-breakpoint-marker';

  toDOM(): Node {
    const dot = document.createElement('span');
    dot.className = 'cm-breakpoint-dot';
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }

  eq(other: GutterMarker): boolean {
    return other instanceof BreakpointMarker;
  }
}

const breakpointMarker = new BreakpointMarker();

function markersForLines(state: EditorState, lines: readonly number[]): RangeSet<GutterMarker> {
  const sorted = [...new Set(lines)]
    .filter((line) => Number.isInteger(line) && line >= 1 && line <= state.doc.lines)
    .sort((left, right) => left - right);
  const builder = new RangeSetBuilder<GutterMarker>();
  for (const line of sorted) {
    const position = state.doc.line(line).from;
    builder.add(position, position, breakpointMarker);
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
 * requiring a hit on the 16px dot column made breakpoints needlessly hard to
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
        initialSpacer: () => breakpointMarker,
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
        width: '16px',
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
        boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.3)',
      },
    }),
  ];
}

/** Dispatches a `setBreakpoints` effect into an editor view. */
export function setBreakpointLines(view: EditorView, lines: readonly number[]): void {
  view.dispatch({ effects: setBreakpoints.of(lines) });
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
        backgroundColor: 'rgba(255, 161, 22, 0.12)',
        borderLeft: '2px solid #ffa116',
      },
      '.cm-execution-line::before': {
        content: '"▶"',
        position: 'absolute',
        left: '2px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#ffa116',
        fontSize: '8px',
      },
    }),
  ];
}

/** Dispatches a `setExecutionLine` effect into an editor view. */
export function setExecutionLineAt(view: EditorView, line: number | null): void {
  view.dispatch({ effects: setExecutionLine.of(line) });
}
