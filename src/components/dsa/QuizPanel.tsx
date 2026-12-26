/**
 * The per-structure quiz, rendered with the same challenge card CodeLingo
 * lessons use: select an option, Check, read the verdict, move on. A missed
 * question rejoins the queue so it is asked again before the quiz ends.
 */
import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import type { DsaQuizQuestion } from '../../dsa/types';
import { colors } from '../../theme';
import { ChallengeBody, LessonFooter, type AnswerStatus, type QuizPrompt } from '../quiz/QuizCard';

/** A structure's question as the shared card's prompt. */
function promptFor(question: DsaQuizQuestion): QuizPrompt {
  return {
    question: question.question,
    explanation: question.explanation,
    correctOption: String(question.answer),
    options: question.options.map((text, index) => ({ id: String(index), text })),
  };
}

export function QuizPanel({ questions }: { questions: DsaQuizQuestion[] }) {
  const [queue, setQueue] = useState<number[]>(() => questions.map((_, index) => index));
  const [solved, setSolved] = useState(0);
  const [selected, setSelected] = useState<string | undefined>();
  const [status, setStatus] = useState<AnswerStatus>('none');
  const [done, setDone] = useState(false);

  if (questions.length === 0) {
    return (
      <Typography sx={{ p: 2, fontSize: 12.5, color: colors.textMuted }}>
        No quiz for this structure yet.
      </Typography>
    );
  }

  // The queue empties on the last correct answer, and `done` renders the
  // completion branch instead of the card: build the prompt only while a
  // question is queued, or `questions[undefined]` throws on that render.
  const prompt = queue.length > 0 ? promptFor(questions[queue[0]]) : undefined;

  const check = () => {
    if (status === 'none') {
      if (!selected || !prompt) return;
      setStatus(selected === prompt.correctOption ? 'correct' : 'wrong');
      return;
    }
    const [head, ...rest] = queue;
    setQueue(status === 'wrong' ? [...rest, head] : rest);
    if (status === 'correct') setSolved(solved + 1);
    setSelected(undefined);
    setStatus('none');
    if (status === 'correct' && rest.length === 0) setDone(true);
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {done || !prompt ? (
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: 13, color: colors.textSecondary }}>
            Quiz complete — {solved} of {questions.length} answered correctly.
          </Typography>
        </Box>
      ) : (
        <>
          <Box sx={{ px: 2, pt: 1.5, fontSize: 11.5, color: colors.textMuted }}>
            Question {solved + 1} of {questions.length}
          </Box>
          <ChallengeBody
            prompt={prompt}
            selected={selected}
            status={status}
            onSelect={setSelected}
          />
          <LessonFooter
            status={status}
            disabled={status === 'none' && !selected}
            onCheck={check}
          />
        </>
      )}
    </Box>
  );
}