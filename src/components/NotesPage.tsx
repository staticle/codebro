/** Every markdown note, searchable, grouped by its problem or lesson. */
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { describeItem, useOpenItem } from '../learn/navigation';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { Markdown } from './markdown';
import SearchableListPage from './SearchableListPage';

interface NoteEntry {
  key: string;
  title: string;
  subtitle: string;
  note: string;
}

export default function NotesPage() {
  const notes = useAppStore((state) => state.notes);
  const setNote = useAppStore((state) => state.setNote);
  const open = useOpenItem();
  const [query, setQuery] = useState('');

  const entries = useMemo<NoteEntry[]>(() => {
    const term = query.trim().toLowerCase();
    return Object.entries(notes)
      .map(([key, note]) => ({ key, note, ...describeItem(key) }))
      .filter(
        (entry) =>
          !term ||
          entry.title.toLowerCase().includes(term) ||
          entry.note.toLowerCase().includes(term),
      )
      .sort((left, right) => left.title.localeCompare(right.title));
  }, [notes, query]);

  return (
    <SearchableListPage
      section="notes"
      query={query}
      onQueryChange={setQuery}
      count={entries.length}
      noun="note"
      emptyTitle="No notes yet."
      emptyHint="Write notes in a problem's Notes tab, or in a Pro lesson."
      noMatchTitle="No notes match."
    >
      {entries.map((entry) => (
        <Box
          key={entry.key}
          sx={{
            mb: 1.25,
            p: 1.5,
            borderRadius: 2,
            backgroundColor: colors.panel,
            border: `1px solid ${colors.border}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              >
                {entry.title}
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: colors.textMuted }}>{entry.subtitle}</Typography>
            </Box>
            <Tooltip title="Open">
              <IconButton size="small" onClick={() => open(entry.key)} sx={{ color: colors.textSecondary }}>
                <OpenInNewIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete note">
              <IconButton size="small" onClick={() => setNote(entry.key, '')} sx={{ color: colors.textMuted }}>
                <DeleteOutlineIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>
          <Box sx={{ mt: 1, maxHeight: 180, overflow: 'hidden' }}>
            <Markdown text={entry.note} />
          </Box>
        </Box>
      ))}
    </SearchableListPage>
  );
}
