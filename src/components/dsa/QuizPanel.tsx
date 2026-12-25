/** Multiple-choice quizzes per structure, after the dsa-repo exercise pattern. */
import { Box, Button, Typography } from '@mui/material';
import { useState } from 'react';
import type { DsaQuizQuestion } from '../../dsa/types';
import { colors } from '../../theme';

export function QuizPanel({ questions }: { questions: DsaQuizQuestion[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  if (questions.length === 0) {
    return (
      <Typography sx={{ p: 2, fontSize: 12.5, color: colors.textMuted }}>No quiz for this structure yet.</Typography>
    );
  }
  return (
    <Box sx={{ p: 2, overflowY: 'auto', height: '100%', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {questions.map((question, qIndex) => {
        const choice = picked[qIndex];
        const answered = choice !== undefined;
        return (
          <Box key={question.question}>
            <Typography sx={{ fontSize: 13, mb: 1 }}>{question.question}</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {question.options.map((option, oIndex) => {
                const isAnswer = oIndex === question.answer;
                const isPicked = choice === oIndex;
                return (
                  <Button
                    key={option}
                    disabled={answered}
                    onClick={() => setPicked({ ...picked, [qIndex]: oIndex })}
                    sx={{
                      justifyContent: 'flex-start',
                      textTransform: 'none',
                      fontSize: 12.5,
                      borderRadius: 2,
                      border: `1px solid ${
                        answered && isAnswer ? colors.green : isPicked ? colors.hard : colors.border
                      }`,
                      backgroundColor: answered && isAnswer ? colors.greenTint : 'transparent',
                      color: colors.text,
                    }}
                  >
                    {option}
                  </Button>
                );
              })}
            </Box>
            {answered && (
              <Typography sx={{ mt: 1, fontSize: 12, color: colors.textSecondary }}>
                {choice === question.answer ? 'Correct. ' : 'Not quite. '}
                {question.explanation}
              </Typography>
            )}
          </Box>
        );
      })}
    </Box>
  );
}