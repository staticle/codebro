import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, foldGutter, indentOnInput } from '@codemirror/language';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { EditorState, Prec, type Extension, type Range } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  crosshairCursor,
  Decoration,
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
  ViewPlugin,
  type DecorationSet,
  type ViewUpdate,
} from '@codemirror/view';
import { colors } from '../theme';
import { lockedKindAt, lockLayoutField } from './driver-lock';
import { lspPopover } from './lsp-popover';

/** Compact dark theme that matches the app chrome. */
const codebroTheme: Extension = [
  oneDark,
  // Highest precedence: oneDark registers its own theme rules too, and
  // without this its gutter colors win the cascade over ours.
  Prec.highest(
    EditorView.theme(
      {
        '&': { backgroundColor: '#1e1e1e', color: '#d4d4d4', height: '100%', fontSize: '13px' },
        '.cm-scroller': {
          fontFamily:
            '"Cascadia Code", "JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace',
          lineHeight: '1.6',
        },
        '.cm-content': { padding: '8px 0' },
        '.cm-gutters': {
          backgroundColor: '#1e1e1e',
          // 5.4:1 on the editor surface: line numbers are still readable text.
          color: colors.textMuted,
          border: 'none',
          paddingLeft: '6px',
        },
        '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#c9d1d9' },
        '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.03)' },
        '.cm-cursor': { borderLeftColor: '#d4d4d4' },
        '&.cm-focused': { outline: 'none' },
        '.cm-selectionBackground, ::selection': { backgroundColor: '#264f78 !important' },
      },
      { dark: true },
    ),
  ),
];

const activeLine = Decoration.line({ class: 'cm-activeLine' });

/** The active line's decoration, or none when the cursor sits in a locked span. */
function activeLineDecorations(state: EditorState): DecorationSet {
  const decorations: Range<Decoration>[] = [];
  for (const selection of state.selection.ranges) {
    const line = state.doc.lineAt(selection.head);
    const locked =
      lockedKindAt(state, selection.head) !== null ||
      (selection.head > line.from && lockedKindAt(state, selection.head - 1) !== null);
    if (!locked) decorations.push(activeLine.range(line.from));
  }
  return Decoration.set(decorations, true);
}

/**
 * The active-line background, skipped on locked lines.
 *
 * `highlightActiveLine` marks whichever line holds the cursor; the generated
 * imports, the driver and the signature are read-only, so the extra background
 * would make them look editable.
 */
const highlightEditableLine = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = activeLineDecorations(view.state);
    }
    update(update: ViewUpdate) {
      if (
        update.selectionSet ||
        update.docChanged ||
        update.startState.field(lockLayoutField, false) !== update.state.field(lockLayoutField, false)
      ) {
        this.decorations = activeLineDecorations(update.state);
      }
    }
  },
  { decorations: (plugin) => plugin.decorations },
);

interface EditorOptions {
  doc: string;
  extensions?: Extension[];
  /**
   * Called on every document change. `source` is `external` while the panel
   * replaces the document programmatically (a starter or another buffer), so
   * the listener can update the language server without persisting the text as
   * a user draft. `state` is the document after the change, for callers that
   * need to map the change back to an editable region.
   */
  onChange?: (doc: string, source: 'user' | 'external', state: EditorState) => void;
  /** True while the panel is replacing the document programmatically. */
  isExternalChange?: () => boolean;
  onCursor?: (line: number, col: number) => void;
  readOnly?: boolean;
  /** Show the line-number and fold gutters (default true). */
  gutters?: boolean;
  /** Highlight the line holding the cursor (default true). */
  highlightActiveLine?: boolean;
}

export function createEditor(parent: HTMLElement, opts: EditorOptions): EditorView {
  const extensions: Extension[] = [
    ...(opts.gutters === false ? [] : [lineNumbers(), highlightActiveLineGutter(), foldGutter()]),
    highlightSpecialChars(),
    history(),
    drawSelection(),
    dropCursor(),
    EditorState.allowMultipleSelections.of(true),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    autocompletion(),
    rectangularSelection(),
    crosshairCursor(),
    ...(opts.highlightActiveLine === false ? [] : [highlightEditableLine]),
    highlightSelectionMatches(),
    keymap.of([
      ...closeBracketsKeymap,
      ...defaultKeymap,
      ...searchKeymap,
      ...historyKeymap,
      ...completionKeymap,
      indentWithTab,
    ]),
    codebroTheme,
    // The contenteditable input has no visible label; name it for screen readers.
    EditorView.contentAttributes.of({ 'aria-label': 'Code editor' }),
    lspPopover(),
    ...(opts.extensions ?? []),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const source = opts.isExternalChange?.() ? 'external' : 'user';
        opts.onChange?.(update.state.doc.toString(), source, update.state);
      }
      if (update.selectionSet || update.docChanged) {
        const pos = update.state.selection.main.head;
        const line = update.state.doc.lineAt(pos);
        opts.onCursor?.(line.number, pos - line.from + 1);
      }
    }),
    EditorView.editable.of(!opts.readOnly),
  ];

  const state = EditorState.create({ doc: opts.doc, extensions });
  return new EditorView({ state, parent });
}

/**
 * A minimal read-only editor for code samples and rendered previews: the
 * shared theme and language extensions, without history, completion or LSP.
 */
export function createReadOnlyEditor(
  parent: HTMLElement,
  doc: string,
  extensions: Extension[] = [],
  options: { lineNumbers?: boolean } = {},
): EditorView {
  const state = EditorState.create({
    doc,
    extensions: [
      ...(options.lineNumbers === false ? [] : [lineNumbers()]),
      highlightSpecialChars(),
      bracketMatching(),
      codebroTheme,
      EditorView.contentAttributes.of({ 'aria-label': 'Code sample' }),
      ...extensions,
      EditorView.editable.of(false),
      EditorState.readOnly.of(true),
    ],
  });
  return new EditorView({ state, parent });
}
