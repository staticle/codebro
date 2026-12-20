/** A markdown notes editor with an in-place rendered preview toggle. */
import { markdown } from '@codemirror/lang-markdown';
import { EditorView, placeholder as cmPlaceholder } from '@codemirror/view';
import { Box, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { createEditor } from '../codemirror/editor';
import { markdownKeymap } from '../codemirror/markdown-commands';
import { colors, fontFamily } from '../theme';
import MarkdownToolbar from './MarkdownToolbar';
import { Markdown } from './markdown';

interface MarkdownEditorProps {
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

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        backgroundColor: colors.editor,
      }}
    >
      <MarkdownToolbar
        preview={preview}
        onTogglePreview={() => setPreview((current) => !current)}
        run={(command) => {
          const view = viewRef.current;
          if (view) command(view);
        }}
      />
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        <Box
          sx={{
            height: '100%',
            display: preview ? 'none' : 'block',
            '& .cm-editor': { height: '100%' },
            '& .cm-scroller': { overflow: 'auto' },
          }}
        >
          <div ref={host} data-testid="markdown-editor" style={{ height: '100%' }} />
        </Box>
        {preview && (
          <Box
            data-testid="markdown-preview"
            sx={{ height: '100%', overflowY: 'auto', p: 1.5, backgroundColor: colors.editor }}
          >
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
    </Box>
  );
}
