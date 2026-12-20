/** The shell shared by the searchable list pages: top bar, search row and list. */
import { Box, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { colors } from '../theme';
import SearchBar from './SearchBar';
import TopBar, { type AppSection } from './TopBar';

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
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar active={section} />
      <SearchBar value={query} onChange={onQueryChange}>
        <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>
          {count} {count === 1 ? noun : `${noun}s`}
        </Typography>
      </SearchBar>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 2, pb: 2 }}>
        {count === 0 && (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
              {searching ? noMatchTitle : emptyTitle}
            </Typography>
            {!searching && emptyHint && (
              <Typography sx={{ fontSize: 11.5, color: colors.textMuted, mt: 0.5 }}>
                {emptyHint}
              </Typography>
            )}
          </Box>
        )}
        {children}
      </Box>
    </Box>
  );
}
