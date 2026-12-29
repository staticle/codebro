import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from '@codemirror/autocomplete';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { bracketMatching, foldGutter, indentOnInput, syntaxHighlighting } from '@codemirror/language';

import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { foldMarker } from './fold-chevron';
import { EditorState, Prec, type Extension, type Range } from '@codemirror/state';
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
import { EDITOR_FONTS } from '../state/editor-settings';
import { colors } from '../theme';
import { lockedKindAt, lockLayoutField } from './driver-lock';
import { lspPopover } from './lsp-theme';
import { tokenHighlightStyle, tokenPalette } from './tokens';

/** Compact theme that matches the app chrome; surfaces follow `data-theme`. */
const codebroTheme: Extension = [
  // Class-based tokens colored by `tokenPalette` from the mode-aware
  // `--cb-tok-*` variables: Light+ in light mode, Dark+ in dark, no reload.
  syntaxHighlighting(tokenHighlightStyle),
  tokenPalette,
  // Highest precedence: other theme rules register their own colors too, and
  // without this their gutter colors win the cascade over ours. Type sizes and
  // family stay out of this block so the editor settings, which register
  // after the base theme, can override them.
  Prec.highest(
    EditorView.theme(
      {
        '&': { backgroundColor: colors.editor, color: colors.text, height: '100%' },
        '.cm-scroller': { lineHeight: '1.6' },
        '.cm-content': { padding: '8px 0' },
        '.cm-gutters': {
          backgroundColor: colors.editor,
          // 4.6:1 on white: line numbers are still readable text.
          color: colors.textMuted,
        },
        // CM's baseTheme pins a 1px right border on `.cm-gutters-before`
        // (three classes); the compound selector here outranks it so the
        // gutter meets the code without a divider line.
        '.cm-gutters.cm-gutters-before': { borderRightWidth: 0 },
        // The number column keeps its inset on the child so the locked tint,
        // which paints the children, covers the whole column edge to edge.
        '.cm-lineNumbers .cm-gutterElement': { paddingLeft: '2px', minWidth: '16px' },
        '.cm-fold-chevron': { display: 'flex', alignItems: 'center', height: '100%', color: 'var(--cb-text-muted)' },
        // Same tint as the content line, so the number column reads as one band.
        '.cm-activeLineGutter': { backgroundColor: colors.hover, color: colors.text },
        '.cm-activeLine': { backgroundColor: colors.hover },
        '.cm-cursor': { borderLeftColor: colors.text },
        '&.cm-focused': { outline: 'none' },
        // Google blue 100 keeps the selected code readable under the selection.
        '.cm-selectionBackground, ::selection': { backgroundColor: 'var(--cb-selection) !important' },
      },
      { dark: false },
    ),
  ),
  EditorView.theme({
    '&': { fontSize: '13px' },
    '.cm-scroller': { fontFamily: EDITOR_FONTS.default },
  }),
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

export interface EditorOptions {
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
  /** Show the fold gutter; off when the language brings an anchored one. */
  foldGutter?: boolean;
  /** Highlight the line holding the cursor (default true). */
  highlightActiveLine?: boolean;
}

export function createEditor(parent: HTMLElement, opts: EditorOptions): EditorView {
  const extensions: Extension[] = [
    ...(opts.gutters === false ? [] : [lineNumbers(), highlightActiveLineGutter()]),
    ...(opts.gutters === false || opts.foldGutter === false ? [] : [foldGutter({ markerDOM: foldMarker })]),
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
