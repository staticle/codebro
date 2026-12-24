/**
 * The topic filter row shared by the problem set and the lesson browser:
 * pill topics with counts in a single horizontally scrollable line, plus an
 * optional leading "all" entry. The scrollbar is hidden to match the
 * category pill rows.
 */
import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import { colors } from '../theme';
import { pillSx } from './pill';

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
  const base: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    px: 3,
    pb: 1.5,
    flexShrink: 0,
  };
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
        {topics.map(([topic, count]) => (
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
              sx={{ fontSize: 11, fontWeight: 600, color: active === topic ? colors.bg : colors.textMuted }}
            >
              {count}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}