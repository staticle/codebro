/**
 * The topic filter row shared by the problem set and the lesson browser:
 * pill topics with counts in a single horizontally scrollable line, plus an
 * optional leading "all" entry. The scrollbar is hidden to match the
 * category pill rows.
 *
 * The corpus carries ~166 distinct topics; the tail past the first few dozen
 * is rarely scrolled to, and every pill is a styled button in the page's
 * critical path. Only the most frequent topics render up front — the top 40
 * cover ~92% of all tag instances — and the rest sit behind a "more" pill.
 */
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { useState } from 'react';
import { colors } from '../theme';
import { pillSx } from './pill';

const TOPIC_LIMIT = 40;

export function TopicTags({
  topics,
  active,
  onSelect,
  allLabel,
  sx,
}: {
  topics: [string, number][];
  active: string | null;
  onSelect(topic: string | null): void;
  /** Renders a leading entry that clears the filter, e.g. "All topics". */
  allLabel?: string;
  sx?: SxProps<Theme>;
}) {
  const [expanded, setExpanded] = useState(false);
  const base: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    px: 3,
    pb: 1.5,
    flexShrink: 0,
  };
  const capped = !expanded && topics.length > TOPIC_LIMIT;
  const shown = capped ? topics.slice(0, TOPIC_LIMIT) : topics;
  // The active topic stays on the row even when it sits past the limit.
  const tail =
    capped && active !== null && !shown.some(([topic]) => topic === active)
      ? topics.find(([topic]) => topic === active)
      : undefined;
  const visible = tail ? [...shown, tail] : shown;
  const hidden = topics.length - visible.length;
  return (
    <Box sx={(sx ? [base, sx] : [base]) as SxProps<Theme>}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          flex: 1,
          minWidth: 0,
          overflowX: 'auto',
          flexWrap: 'nowrap',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {allLabel && (
          <Box
            component="button"
            type="button"
            onClick={() => onSelect(null)}
            sx={pillSx(active === null)}
          >
            {allLabel}
          </Box>
        )}
        {visible.map(([topic, count]) => (
          <Box
            key={topic}
            component="button"
            type="button"
            onClick={() => onSelect(active === topic ? null : topic)}
            sx={pillSx(active === topic)}
          >
            {topic}
            <Box
              component="span"
              sx={{ fontSize: 11, fontWeight: 600, color: active === topic ? colors.onAccent : colors.textMuted }}
            >
              {count}
            </Box>
          </Box>
        ))}
        {hidden > 0 && (
          <Box
            component="button"
            type="button"
            onClick={() => setExpanded(true)}
            sx={pillSx(false)}
          >
            +{hidden} more
          </Box>
        )}
      </Box>
    </Box>
  );
}