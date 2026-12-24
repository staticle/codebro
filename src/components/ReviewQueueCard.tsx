/** Today's spaced-repetition queue, shared by the Learn hub and the workspace. */
import { Box, Button, Typography } from '@mui/material';
import { useMemo } from 'react';
import { describeItem } from '../learn/navigation';
import { overdueDays } from '../learn/srs';
import type { ReviewState } from '../learn/types';
import { colors } from '../theme';
import GradeButtons from './GradeButtons';
import { useReviewSession } from './use-review-session';

interface DueItem {
  key: string;
  title: string;
  subtitle: string;
  review: ReviewState;
}

export default function ReviewQueueCard({ limit = 6 }: { limit?: number }) {
  const { reviews, grade, open, today, dueKeys } = useReviewSession();

  const due = useMemo<DueItem[]>(
    () => dueKeys.map((key) => ({ key, review: reviews[key], ...describeItem(key) })),
    [dueKeys, reviews],
  );

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: colors.panel,
        border: `1px solid ${colors.border}`,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600 }}>Today&apos;s reviews</Typography>
        <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>{due.length} due</Typography>
        <Box sx={{ flex: 1 }} />
        {due.length > 0 && (
          <Button
            size="small"
            onClick={() => open(due[0].key)}
            sx={{ height: 24, px: 1, fontSize: 11, color: colors.accent }}
          >
            Start review
          </Button>
        )}
      </Box>
      {due.length === 0 && (
        <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 1 }}>
          All caught up. Solve or read something new to add it to the schedule.
        </Typography>
      )}
      {due.slice(0, limit).map((item) => {
        const late = overdueDays(item.review, today);
        return (
          <Box
            key={item.key}
            sx={{
              mt: 1.25,
              p: 1.25,
              borderRadius: '8px',
              backgroundColor: colors.panelAlt,
              border: `1px solid ${colors.borderSubtle}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  onClick={() => open(item.key)}
                  sx={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    '&:hover': { color: colors.accent },
                  }}
                >
                  {item.title}
                </Typography>
                <Typography sx={{ fontSize: 11, color: colors.textMuted }}>
                  {item.subtitle}
                  {late > 0 ? ` · ${late}d overdue` : ' · due today'}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ mt: 1 }}>
              <GradeButtons onGrade={(gradeOption) => grade(item.key, gradeOption)} />
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
