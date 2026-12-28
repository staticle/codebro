/** A markdown notes editor with an in-place rendered preview toggle. */
import { markdown } from '@codemirror/lang-markdown';
import { EditorView, placeholder as cmPlaceholder } from '@codemirror/view';
import { Box, Typography } from '@mui/material';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createEditor } from '../codemirror/editor';
import { markdownKeymap, type MarkdownCommand } from '../codemirror/markdown-commands';
import { colors, fontFamily } from '../theme';
import MarkdownToolbar from './MarkdownToolbar';
import { Markdown } from './markdown';

export interface MarkdownEditorProps {
  value: string;
  onChange(value: string): void;
  placeholder?: string;
}

/** Prose, not code: the app font and one background across toolbar and editor. */
const notesTheme = EditorView.theme({
  // More specific than the shared editor theme's `.cm-scroller` rule.
  '&.cm-editor': { backgroundColor: colors.editor },
  '&.cm-editor .cm-scroller': { fontFamily, lineHeight: '1.7', letterSpacing: '0.03em' },
});

// Static styles at module scope: typing re-renders this component through its
// `value` prop, and inline `sx` literals would re-serialize through emotion on
// every keystroke.
const ROOT_SX = {
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  backgroundColor: colors.editor,
} as const;
const BODY_SX = { flex: 1, minHeight: 0, overflow: 'hidden' } as const;
const EDITOR_BOX_SX = {
  height: '100%',
  '& .cm-editor': { height: '100%' },
  '& .cm-scroller': { overflow: 'auto' },
} as const;
const EDITOR_VISIBLE_SX = { ...EDITOR_BOX_SX, display: 'block' } as const;
const EDITOR_HIDDEN_SX = { ...EDITOR_BOX_SX, display: 'none' } as const;
// A flex sibling of the editor body: the hidden editor frees its share, and
// the preview fills the rest without a height chain through the toolbar.
const PREVIEW_SX = {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  p: 1.5,
  backgroundColor: colors.editor,
} as const;
const HOST_STYLE = { height: '100%' } as const;

/**
 * Toolbar plus the source editor: neither depends on the text, so the memo
 * keeps them out of the per-keystroke render that `value` triggers.
 */
const NotesChrome = memo(function NotesChrome({
  attachHost,
  preview,
  onTogglePreview,
  run,
}: {
  attachHost(node: HTMLDivElement | null): void;
  preview: boolean;
  onTogglePreview(): void;
  run(command: MarkdownCommand): void;
}) {
  return (
    <>
      <MarkdownToolbar preview={preview} onTogglePreview={onTogglePreview} run={run} />
      <Box sx={BODY_SX}>
        <Box sx={preview ? EDITOR_HIDDEN_SX : EDITOR_VISIBLE_SX}>
          <div ref={attachHost} data-testid="markdown-editor" style={HOST_STYLE} />
        </Box>
      </Box>
    </>
  );
});

export default function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps) {
  const host = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<ReturnType<typeof createEditor> | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!host.current) return undefined;
    const view = createEditor(host.current, {
      doc: value,
      gutters: false,
      highlightActiveLine: false,
      extensions: [
        markdown(),
        markdownKeymap,
        notesTheme,
        cmPlaceholder(placeholder ?? 'Write notes in markdown…'),
      ],
      onChange: (doc) => onChangeRef.current(doc),
    });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // The editor is created once; later values sync through the effect below.
  }, [placeholder]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    view.dispatch({ changes: { from: 0, to: current.length, insert: value } });
  }, [value]);

  const run = useCallback((command: MarkdownCommand) => {
    const view = viewRef.current;
    if (view) command(view);
  }, []);
  const togglePreview = useCallback(() => setPreview((current) => !current), []);
  const attachHost = useCallback((node: HTMLDivElement | null) => {
    host.current = node;
  }, []);

  return (
    <Box sx={ROOT_SX}>
      <NotesChrome attachHost={attachHost} preview={preview} onTogglePreview={togglePreview} run={run} />
      {preview && (
        <Box sx={PREVIEW_SX} data-testid="markdown-preview">
          {value.trim() ? (
            <Markdown text={value} />
          ) : (
            <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
              Nothing to preview yet.
            </Typography>
          )}
        </Box>
      )}
    </Box>
  );
}