/**
 * The Editorial tab: a hand-written editorial when the problem has one,
 * otherwise the imported lesson that covers it, otherwise a placeholder.
 * Local editorials live in `src/data/editorials/<slug>.md`.
 */
import { Box, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { loadEditorial } from '../data/editorials';
import { loadLesson, lessonForProblem } from '../data/learn';
import { colors } from '../theme';
import { Markdown } from './markdown';
import ReadOnlyCode from './ReadOnlyCode';

/** What the tab shows once loading settles, tagged with the slug it belongs to. */
interface Editorial {
  slug: string;
  markdown?: string;
  title?: string;
}

export default function EditorialNotes({ problemSlug }: { problemSlug: string }) {
  const [editorial, setEditorial] = useState<Editorial>();

  useEffect(() => {
    let active = true;
    const summary = lessonForProblem(problemSlug);
    void (async () => {
      const local = await loadEditorial(problemSlug);
      if (!active) return;
      if (local) {
        setEditorial({ slug: problemSlug, markdown: local });
        return;
      }
      const lesson = summary ? await loadLesson(summary.id) : undefined;
      if (!active) return;
      setEditorial({ slug: problemSlug, markdown: lesson?.markdown, title: lesson?.title });
    })();
    return () => {
      active = false;
    };
  }, [problemSlug]);

  if (editorial?.slug !== problemSlug) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>Loading editorial…</Typography>
      </Box>
    );
  }
  if (!editorial.markdown) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>
          No editorial covers this problem yet.
        </Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: { xs: 1.75, md: 2.5 }, py: 2 }}>
      {editorial.title && (
        <Typography sx={{ fontSize: 15, fontWeight: 700, mb: 1.5 }}>{editorial.title}</Typography>
      )}
      <Markdown
        text={editorial.markdown}
        renderCode={(code, language) => (
          // Editorial samples are read as prose, not edited line by line: the
          // gutter adds noise without helping the reader.
          <ReadOnlyCode code={code} language={language || undefined} lineNumbers={false} />
        )}
      />
    </Box>
  );
}
