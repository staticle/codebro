/** The shell shared by the searchable list pages: top bar, search row and list. */
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { cardShadow, colors } from '../theme';
import AppFooter from './AppFooter';
import SearchBar from './SearchBar';
import TopBar, { type AppSection } from './TopBar';
import { CodeLingoMascot, bounce } from './codelingo-ui';

/** Punchy one-liners for the two zero-result states. */
const EMPTY_LINE = 'Blank page, loud future.';
const NO_MATCH_LINE = 'Zero results. Debug your query.';

const TITLE: Record<AppSection, { title: string; description: string }> = {
  home: { title: 'Problems', description: 'Browse and solve coding problems.' },
  learn: { title: 'Learn', description: 'Courses, lessons and problem library.' },
  notes: { title: 'Notes', description: 'Your notes, all in one place.' },
  bookmarks: { title: 'Bookmarks', description: 'Problems you saved for later.' },
};

export default function SearchableListPage({
  section,
  query,
  onQueryChange,
  count,
  noun,
  emptyTitle,
  emptyHint,
  noMatchTitle,
  children,
}: {
  section: AppSection;
  query: string;
  onQueryChange(value: string): void;
  count: number;
  /** Singular label for the count: "1 note", "2 notes". */
  noun: string;
  /** Shown when the list is empty and nothing is being searched. */
  emptyTitle: string;
  emptyHint?: string;
  /** Shown when a search filters everything out. */
  noMatchTitle: string;
  children: ReactNode;
}) {
  const searching = query.trim().length > 0;
  const copy = TITLE[section];
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar active={section} />
      {/* Flex column so the footer's auto margin pins it to the viewport bottom on short pages. */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          backgroundColor: colors.bg,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box sx={{ px: { xs: 2, sm: 3 }, pt: 3, pb: 1.5, flexShrink: 0 }}>
          <Typography sx={{ fontSize: 24, fontWeight: 400, color: colors.text }}>{copy.title}</Typography>
          <Typography sx={{ fontSize: 14, color: colors.textSecondary, mt: 0.5 }}>{copy.description}</Typography>
        </Box>
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 1.5, flexShrink: 0 }}>
          <SearchBar value={query} onChange={onQueryChange} placeholder={`Search ${noun}s`}>
            <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
              {count} {count === 1 ? noun : `${noun}s`}
            </Typography>
          </SearchBar>
        </Box>
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 2, flexShrink: 0 }}>
          {count === 0 ? (
            <Box
              sx={{
                py: 5,
                px: 2,
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.75,
              }}
            >
              <Box sx={{ animation: `${bounce} 2.6s ease-in-out infinite` }}>
                <CodeLingoMascot size={84} />
              </Box>
              <Typography sx={{ fontSize: 14, fontWeight: 600, color: colors.text }}>
                {searching ? noMatchTitle : emptyTitle}
              </Typography>
              <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: colors.accent }}>
                {searching ? NO_MATCH_LINE : EMPTY_LINE}
              </Typography>
              {!searching && emptyHint && (
                <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
                  {emptyHint}
                </Typography>
              )}
            </Box>
          ) : (
            <Box sx={{ borderRadius: '8px', backgroundColor: colors.panel, boxShadow: cardShadow, overflow: 'hidden' }}>
              {children}
            </Box>
          )}
        </Box>
        <Box sx={{ mt: 'auto', flexShrink: 0 }}>
          <AppFooter />
        </Box>
      </Box>
    </Box>
  );
}
