/**
 * The spaced-repetition controls on a lesson page: grade the recall you just
 * did, see when the lesson comes back, and jump to the next due item.
 */
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Box, Button, Typography } from '@mui/material';
import { describeItem } from '../learn/navigation';
import { dueLabel } from '../learn/srs';
import { colors } from '../theme';
import GradeButtons from './GradeButtons';
import { useReviewSession } from './use-review-session';

export default function LessonReviewBar({ reviewKey }: { reviewKey: string }) {
  const { reviews, grade, open, today, dueKeys } = useReviewSession();
  const review = reviews[reviewKey];
  const next = dueKeys.find((key) => key !== reviewKey);

  return (
    <Box
      sx={{
        mt: 2.5,
        p: 1.5,
        borderRadius: 2,
        border: `1px solid ${colors.border}`,
        backgroundColor: colors.panel,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.75 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 700, flex: 1 }}>Spaced repetition</Typography>
        <Typography sx={{ fontSize: 11, color: colors.textMuted }}>{dueLabel(review, today)}</Typography>
      </Box>
      <Typography sx={{ fontSize: 11.5, color: colors.textSecondary, mb: 1 }}>
        How well could you recall the approach? The schedule adapts to your grade.
      </Typography>
      <GradeButtons onGrade={(value) => grade(reviewKey, value)} />
      {next && (
        <Button
          size="small"
          endIcon={<ArrowForwardIcon sx={{ fontSize: '15px !important' }} />}
          onClick={() => open(next)}
          sx={{ mt: 1, height: 26, px: 0.5, fontSize: 11.5, color: colors.textSecondary }}
        >
          Next due: {describeItem(next).title}
        </Button>
      )}
    </Box>
  );
}
