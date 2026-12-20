/**
 * The merged Pro lesson for a corpus problem, shown in the workspace's
 * Editorial tab. Renders nothing when no imported lesson covers the problem.
 */
import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { loadProLesson, proLessonForProblem } from '../data/learn';
import type { ProLesson } from '../learn/types';
import { colors } from '../theme';
import { Markdown } from './markdown';
import ReadOnlyCode from './ReadOnlyCode';

export default function ProLessonNotes({ problemSlug }: { problemSlug: string }) {
  const summary = proLessonForProblem(problemSlug);
  const [lesson, setLesson] = useState<ProLesson>();

  useEffect(() => {
    if (!summary) return undefined;
    let active = true;
    void loadProLesson(summary.id).then((loaded) => {
      if (active) setLesson(loaded);
    });
    return () => {
      active = false;
    };
  }, [summary]);

  if (!summary) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>
          No imported Pro lesson covers this problem yet.
        </Typography>
      </Box>
    );
  }
  if (!lesson) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>Loading lesson…</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: { xs: 1.75, md: 2.5 }, py: 2 }}>
      <Typography sx={{ fontSize: 15, fontWeight: 700, mb: 1.5 }}>{lesson.title}</Typography>
      <Markdown
        text={lesson.markdown}
        renderCode={(code, language) => <ReadOnlyCode code={code} language={language || undefined} />}
      />
    </Box>
  );
}
