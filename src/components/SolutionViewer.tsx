import { Box } from '@mui/material';
import { Compartment } from '@codemirror/state';
import { useEffect, useRef } from 'react';
import { createEditor } from '../codemirror/editor';
import { applyLanguageExtensions } from '../codemirror/languages';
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
    if (!host) return undefined;
    // The grammar loads on demand through a compartment, so this chunk never
    // carries every language's parser.
    const languageCompartment = new Compartment();
    let active = true;
    const view = createEditor(host, {
      doc: code,
      extensions: [languageCompartment.of([])],
      readOnly: true,
      gutters: false,
    });
    // The guard drops a late load when the viewer moved to another solution.
    applyLanguageExtensions(view, languageCompartment, language, () => active);
    return () => {
      active = false;
      view.destroy();
    };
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
