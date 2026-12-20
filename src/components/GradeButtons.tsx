/** The four SM-2 grade buttons, shared by the review queue and lesson page. */
import { Box, Button } from '@mui/material';
import { GRADES, GRADE_LABELS } from '../learn/srs';
import type { ReviewGrade } from '../learn/types';
import { colors } from '../theme';

/** Grade colors: a lapse is red, a shaky recall orange, a solid one green. */
const GRADE_COLORS: Record<ReviewGrade, string> = {
  again: colors.hard,
  hard: colors.orange,
  good: colors.green,
  easy: colors.blue,
};

export default function GradeButtons({
  onGrade,
  disabled = false,
}: {
  onGrade(grade: ReviewGrade): void;
  disabled?: boolean;
}) {
  return (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      {GRADES.map((grade) => (
        <Button
          key={grade}
          size="small"
          disabled={disabled}
          onClick={() => onGrade(grade)}
          sx={{
            flex: 1,
            minWidth: 0,
            height: 27,
            px: 0.5,
            fontSize: 11,
            borderRadius: 1,
            color: colors.textSecondary,
            backgroundColor: colors.hover,
            '&:hover': {
              color: GRADE_COLORS[grade],
              backgroundColor: colors.selected,
            },
          }}
        >
          {GRADE_LABELS[grade]}
        </Button>
      ))}
    </Box>
  );
}
