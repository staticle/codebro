import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';
import { createEditor } from '../codemirror/editor';
import { languageExtensions } from '../codemirror/languages';
import { colors } from '../theme';
import type { LanguageId } from '../types';

export interface SolutionViewerProps {
  language: LanguageId;
  code: string;
}

/** Read-only CodeMirror view of one published solution, with the editor's highlighting. */
export default function SolutionViewer({ language, code }: SolutionViewerProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const view = createEditor(host, {
      doc: code,
      extensions: languageExtensions(language),
      readOnly: true,
      gutters: false,
    });
    return () => view.destroy();
  }, [language, code]);

  return (
    <Box
      ref={hostRef}
      sx={{
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        borderRadius: '8px',
        border: `1px solid ${colors.border}`,
      }}
    />
  );
}
