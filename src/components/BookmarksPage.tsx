/** Every bookmarked problem, searchable, opened or removed in place. */
import BookmarkIcon from '@mui/icons-material/Bookmark';
import { Box, ButtonBase, IconButton, Tooltip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { useOpenProblem } from '../navigation';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import type { ProblemSummary } from '../types';
import { difficultyColor } from './problem-filters';
import SearchableListPage from './SearchableListPage';

export default function BookmarksPage() {
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const open = useOpenProblem();
  const [query, setQuery] = useState('');

  const entries = useMemo<ProblemSummary[]>(() => {
    const term = query.trim().toLowerCase();
    return bookmarks
      .map((id) => PROBLEM_SUMMARIES.find((problem) => problem.id === id))
      .filter((problem): problem is ProblemSummary => Boolean(problem))
      .filter(
        (problem) =>
          !term ||
          problem.title.toLowerCase().includes(term) ||
          problem.slug.toLowerCase().includes(term) ||
          problem.tags?.some((tag) => tag.toLowerCase().includes(term)) === true,
      );
  }, [bookmarks, query]);

  return (
    <SearchableListPage
      section="bookmarks"
      query={query}
      onQueryChange={setQuery}
      count={entries.length}
      noun="bookmark"
      emptyTitle="No bookmarks yet."
      emptyHint="Bookmark a problem from the editor toolbar to pin it here."
      noMatchTitle="No bookmarks match."
    >
      {entries.map((problem) => (
        <Box
          key={problem.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            mb: 1,
            p: 1,
            pr: 1.5,
            borderRadius: 2,
            backgroundColor: colors.panel,
            border: `1px solid ${colors.border}`,
          }}
        >
          <ButtonBase
            onClick={() => open(problem.id)}
            sx={{
              flex: 1,
              minWidth: 0,
              justifyContent: 'flex-start',
              textAlign: 'left',
              gap: 1.5,
              p: 1,
              borderRadius: 1,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {problem.displayId ?? problem.id}. {problem.title}
              </Typography>
              <Typography
                sx={{
                  fontSize: 10.5,
                  color: colors.textMuted,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {problem.tags?.slice(0, 4).join(' · ') || problem.slug}
              </Typography>
            </Box>
          </ButtonBase>
          <Typography
            sx={{
              fontSize: 11.5,
              fontWeight: 600,
              flexShrink: 0,
              color: difficultyColor(problem.difficulty),
            }}
          >
            {problem.difficulty}
          </Typography>
          <Tooltip title="Remove bookmark">
            <IconButton
              size="small"
              aria-label="Remove bookmark"
              onClick={() => toggleBookmark(problem.id)}
              sx={{ color: colors.orange }}
            >
              <BookmarkIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </Tooltip>
        </Box>
      ))}
    </SearchableListPage>
  );
}
