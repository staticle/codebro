/** The shell shared by the searchable list pages: top bar, search row and list. */
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { cardShadow, colors } from '../theme';
import AppFooter from './AppFooter';
import SearchBar from './SearchBar';
import TopBar, { type AppSection } from './TopBar';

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
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', backgroundColor: colors.bg }}>
        <Box sx={{ px: { xs: 2, sm: 3 }, pt: 3, pb: 1.5 }}>
          <Typography sx={{ fontSize: 24, fontWeight: 400, color: colors.text }}>{copy.title}</Typography>
          <Typography sx={{ fontSize: 14, color: colors.textSecondary, mt: 0.5 }}>{copy.description}</Typography>
        </Box>
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 1.5 }}>
          <SearchBar value={query} onChange={onQueryChange}>
            <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
              {count} {count === 1 ? noun : `${noun}s`}
            </Typography>
          </SearchBar>
        </Box>
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
          {count === 0 ? (
            <Box sx={{ py: 6, textAlign: 'center', borderRadius: '8px', backgroundColor: colors.panel, boxShadow: cardShadow }}>
              <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
                {searching ? noMatchTitle : emptyTitle}
              </Typography>
              {!searching && emptyHint && (
                <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.5 }}>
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
        <AppFooter />
      </Box>
    </Box>
  );
}
