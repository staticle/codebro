/** Markdown formatting commands behind the notes toolbar and its keymap. */
import { EditorSelection, type EditorState } from '@codemirror/state';
import { keymap, type EditorView } from '@codemirror/view';
import { selectedLines } from './selection';

export type MarkdownCommand = (view: EditorView) => boolean;

/** Wrap every selection with `marker`, or remove it when already wrapped. */
function toggleWrap(view: EditorView, marker: string): void {
  const { state } = view;
  const length = marker.length;
  view.dispatch(
    state.changeByRange((range) => {
      const before = state.sliceDoc(Math.max(0, range.from - length), range.from);
      const after = state.sliceDoc(range.to, Math.min(state.doc.length, range.to + length));
      if (before === marker && after === marker) {
        return {
          changes: [
            { from: range.from - length, to: range.from },
            { from: range.to, to: range.to + length },
          ],
          range: EditorSelection.range(range.from - length, range.to - length),
        };
      }
      return {
        changes: [
          { from: range.from, insert: marker },
          { from: range.to, insert: marker },
        ],
        range: EditorSelection.range(range.from + length, range.to + length),
      };
    }),
  );
  view.focus();
}

/** Every selected line, in document order. */
function selectedLinesInOrder(state: EditorState): number[] {
  return [...selectedLines(state)].sort((a, b) => a - b);
}

/** Add `prefix` to the selected lines, or strip it when every line has it. */
function toggleLinePrefix(view: EditorView, prefix: string, pattern: RegExp): void {
  const { state } = view;
  const lines = selectedLinesInOrder(state);
  const all = lines.every((number) => pattern.test(state.doc.line(number).text));
  const changes = lines.map((number) => {
    const line = state.doc.line(number);
    const match = pattern.exec(line.text);
    if (all) return { from: line.from, to: line.from + (match?.[0].length ?? 0) };
    if (match) return { from: line.from, to: line.from + match[0].length, insert: prefix };
    return { from: line.from, insert: prefix };
  });
  view.dispatch({ changes });
  view.focus();
}

/** Cycle the selected lines through `#`, `##`, `###` and plain text. */
function cycleHeading(view: EditorView): void {
  const { state } = view;
  const changes = selectedLinesInOrder(state).map((number) => {
    const line = state.doc.line(number);
    const match = /^(#{1,6})\s+/.exec(line.text);
    if (!match) return { from: line.from, insert: '# ' };
    if (match[1].length >= 3) return { from: line.from, to: line.from + match[0].length };
    return { from: line.from, to: line.from + match[0].length, insert: `${match[1]}# ` };
  });
  view.dispatch({ changes });
  view.focus();
}

/** Surround the selection with a fenced code block, or remove the fences. */
function toggleCodeBlock(view: EditorView): void {
  const { state } = view;
  const range = state.selection.main;
  const open = '```\n';
  const close = '\n```';
  const before = state.sliceDoc(Math.max(0, range.from - open.length), range.from);
  const after = state.sliceDoc(range.to, Math.min(state.doc.length, range.to + close.length));
  if (before === open && after === close) {
    view.dispatch({
      changes: [
        { from: range.from - open.length, to: range.from },
        { from: range.to, to: range.to + close.length },
      ],
      selection: { anchor: range.from - open.length, head: range.to - open.length },
    });
  } else if (range.empty) {
    view.dispatch({
      changes: { from: range.from, insert: '```\n\n```' },
      selection: { anchor: range.from + 4 },
    });
  } else {
    view.dispatch({
      changes: [
        { from: range.from, insert: open },
        { from: range.to, insert: close },
      ],
      selection: { anchor: range.from + open.length, head: range.to + open.length },
    });
  }
  view.focus();
}

/** Insert `[text](url)` and select the URL placeholder. */
function insertLink(view: EditorView): void {
  const { state } = view;
  const range = state.selection.main;
  const text = state.sliceDoc(range.from, range.to) || 'text';
  const urlFrom = range.from + text.length + 3;
  view.dispatch({
    changes: { from: range.from, to: range.to, insert: `[${text}](url)` },
    selection: { anchor: urlFrom, head: urlFrom + 3 },
  });
  view.focus();
}

export const toggleBold: MarkdownCommand = (view) => {
  toggleWrap(view, '**');
  return true;
};

export const toggleItalic: MarkdownCommand = (view) => {
  toggleWrap(view, '*');
  return true;
};

export const toggleStrike: MarkdownCommand = (view) => {
  toggleWrap(view, '~~');
  return true;
};

export const toggleInlineCode: MarkdownCommand = (view) => {
  toggleWrap(view, '`');
  return true;
};

export const toggleHeading: MarkdownCommand = (view) => {
  cycleHeading(view);
  return true;
};

export const toggleBulletList: MarkdownCommand = (view) => {
  toggleLinePrefix(view, '- ', /^[-*+]\s+/);
  return true;
};

export const toggleOrderedList: MarkdownCommand = (view) => {
  toggleLinePrefix(view, '1. ', /^\d+\.\s+/);
  return true;
};

export const toggleQuote: MarkdownCommand = (view) => {
  toggleLinePrefix(view, '> ', /^>\s?/);
  return true;
};

export const toggleCode: MarkdownCommand = (view) => {
  toggleCodeBlock(view);
  return true;
};

export const addLink: MarkdownCommand = (view) => {
  insertLink(view);
  return true;
};

/** Editor shortcuts matching the notes toolbar. */
export const markdownKeymap = keymap.of([
  { key: 'Mod-b', run: toggleBold },
  { key: 'Mod-i', run: toggleItalic },
  { key: 'Mod-Shift-x', run: toggleStrike },
  { key: 'Mod-e', run: toggleInlineCode },
  { key: 'Mod-k', run: addLink },
]);
