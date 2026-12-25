/** Renders a structure's tutorial markdown with read-only code blocks. */
import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { loadDsaTutorial } from '../../data/dsa';
import { colors } from '../../theme';
import { Markdown } from '../markdown';
import ReadOnlyCode from '../ReadOnlyCode';

export function TutorialPanel({ id }: { id: string }) {
  const [text, setText] = useState<string>('');
  useEffect(() => {
    let active = true;
    void loadDsaTutorial(id).then((loaded) => {
      if (active) setText(loaded);
    });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <Box sx={{ p: 2, overflowY: 'auto', height: '100%' }}>
      {text ? (
        <Markdown
          text={text}
          renderCode={(code, language) => (
            <ReadOnlyCode code={code} language={language} lineNumbers={language !== '' && language !== 'text'} />
          )}
        />
      ) : (
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>No tutorial for this structure yet.</Typography>
      )}
    </Box>
  );
}