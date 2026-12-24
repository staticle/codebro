/** Every markdown note, searchable, grouped by its problem or lesson. */
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import StickyNote2OutlinedIcon from '@mui/icons-material/StickyNote2Outlined';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { useMemo, useState, type KeyboardEvent } from 'react';
import { describeItem, useOpenItem } from '../learn/navigation';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { ConfirmDialog } from './ConfirmDialog';
import SearchableListPage from './SearchableListPage';

interface NoteEntry {
  key: string;
  title: string;
  subtitle: string;
  note: string;
}

/** One line of plain text from a markdown note for the row preview. */
function noteExcerpt(note: string): string {
  return note
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*`>_[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
}

function handleRowKey(event: KeyboardEvent<HTMLDivElement>, onClick: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  onClick();
}

export default function NotesPage() {
  const notes = useAppStore((state) => state.notes);
  const setNote = useAppStore((state) => state.setNote);
  const open = useOpenItem();
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<NoteEntry | null>(null);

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
      {entries.map((entry) => {
        const excerpt = noteExcerpt(entry.note);
        return (
          <Box
            key={entry.key}
            role="button"
            tabIndex={0}
            onClick={() => open(entry.key, 'notes')}
            onKeyDown={(event) => handleRowKey(event, () => open(entry.key, 'notes'))}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              px: 2,
              py: 1.1,
              cursor: 'pointer',
              borderBottom: `1px solid ${colors.borderSubtle}`,
              '&:last-of-type': { borderBottom: 0 },
              '&:hover': { backgroundColor: colors.hover },
            }}
          >
            <StickyNote2OutlinedIcon sx={{ fontSize: 16, color: colors.textMuted, flexShrink: 0 }} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {entry.title}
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
                {entry.subtitle}
                {excerpt && ` · ${excerpt}`}
              </Typography>
            </Box>
            <Tooltip title="Delete note">
              <IconButton
                size="small"
                onClick={(event) => {
                  event.stopPropagation();
                  setPendingDelete(entry);
                }}
                sx={{ color: colors.textMuted }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 19 }} />
              </IconButton>
            </Tooltip>
          </Box>
        );
      })}
      <ConfirmDialog
        open={pendingDelete !== null}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) setNote(pendingDelete.key, '');
          setPendingDelete(null);
        }}
        title="Delete this note?"
        body={pendingDelete ? `Your note for "${pendingDelete.title}" will be removed permanently.` : ''}
        cancelLabel="Keep"
        confirmLabel="Delete"
      />
    </SearchableListPage>
  );
}