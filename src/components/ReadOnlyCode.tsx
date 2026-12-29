/** A read-only CodeMirror block for lesson code samples. */
import { Box } from '@mui/material';
import { Compartment } from '@codemirror/state';
import { useEffect, useRef } from 'react';
import { createReadOnlyEditor } from '../codemirror/editor';
import { applyLanguageExtensions } from '../codemirror/languages';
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
    // The grammar loads on demand: the block paints plain and highlights when
    // the language chunk arrives, so unused grammars stay out of the bundle.
    const languageCompartment = new Compartment();
    let active = true;
    const view = createReadOnlyEditor(host.current, code, [languageCompartment.of([])], { lineNumbers });
    // The guard drops a late load when the block was replaced meanwhile.
    if (language) applyLanguageExtensions(view, languageCompartment, language as LanguageId, () => active);
    return () => {
      active = false;
      view.destroy();
    };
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