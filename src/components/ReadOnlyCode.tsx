/** A read-only CodeMirror block for lesson code samples. */
import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { createReadOnlyEditor } from '../codemirror/editor';
import { languageExtensions } from '../codemirror/languages';
import { colors } from '../theme';
import type { LanguageId } from '../types';

export interface ReadOnlyCodeProps {
  code: string;
  /** Codebro language id, or `text` for untagged snippets. */
  language?: string;
  /** Caps the block height; longer code scrolls. */
  maxHeight?: number;
  /** Show the line-number gutter (default true). */
  lineNumbers?: boolean;
}

export default function ReadOnlyCode({
  code,
  language,
  maxHeight = 420,
  lineNumbers = true,
}: ReadOnlyCodeProps) {
  const host = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!host.current) return undefined;
    const extensions = language ? languageExtensions(language as LanguageId) : [];
    const view = createReadOnlyEditor(host.current, code, extensions, { lineNumbers });
    return () => view.destroy();
  }, [code, language, lineNumbers]);

  return (
    <Box
      sx={{
        mb: 1.25,
        border: `1px solid ${colors.border}`,
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: colors.editor,
        '& .cm-editor': { height: 'auto', maxHeight, fontSize: 12.5 },
        '& .cm-scroller': { overflow: 'auto' },
      }}
    >
      <div ref={host} />
    </Box>
  );
}
