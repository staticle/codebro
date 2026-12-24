/**
 * One CodeLingo lesson: Duolingo's quiz flow on the client.
 *
 * A lesson interleaves its guide with its exercises: a short group of concept
 * cards, one per screen, then the exercise they set up, and so on. The header
 * tracks a thick progress bar and hearts, each challenge is a multiple-choice
 * card with keyboard shortcuts, and the footer turns green or red after Check. Correct answers earn XP (or regain hearts when practicing
 * a completed lesson); wrong ones cost a heart, show the guide card that
 * explains the miss, and move the exercise to the end of the queue, so it is
 * asked again before the lesson can finish. All of it lands in the persisted
 * app store, so a reload resumes the lesson where it stopped.
 */
// The lesson's mono font: like the editor, only this chunk needs it.
import '@fontsource/cascadia-code/400.css';
import BoltIcon from '@mui/icons-material/Bolt';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  Typography,
} from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type Dispatch } from 'react';
import { CODELINGO_TRACKS, codeLingoLesson, codeLingoReviewLesson, REVIEW_LESSON_ID } from '../data/codelingo';
import {
  CODELINGO_XP_PER_CHALLENGE,
  conceptForChallenge,
  type CodeLingoChallenge,
  type CodeLingoConcept,
  type CodeLingoGuide,
  type CodeLingoLesson,
} from '../learn/codelingo';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { Confetti, CODELINGO, CodeLingoMascot, threeD } from './codelingo-ui';
import { ConfirmDialog } from './ConfirmDialog';
import { Markdown } from './markdown';
import ReadOnlyCode from './ReadOnlyCode';

type AnswerStatus = 'none' | 'correct' | 'wrong';

const MONO_FONT = '"Cascadia Code", "JetBrains Mono", "Fira Code", monospace';

/**
 * The snippet language of the lesson being rendered: a language track's
 * playground, or TypeScript for the roadmap tracks. The review runner swaps
 * in a per-challenge resolver, since a review mixes tracks.
 */
function snippetLanguageFor(lessonId: string): string {
  for (const track of CODELINGO_TRACKS) {
    if (track.units.some((unit) => unit.lessons.some((lesson) => lesson.id === lessonId))) {
      return track.languageId ?? 'typescript';
    }
  }
  return 'typescript';
}

type SnippetLanguage = (challengeId?: string) => string;

const SnippetLanguageContext = createContext<SnippetLanguage>(() => 'typescript');

/** A code block for a concept, challenge or reminder: syntax-highlighted. */
function CodeBlock({ code, challengeId }: { code: string; challengeId?: string }) {
  const language = useContext(SnippetLanguageContext)(challengeId);
  return <ReadOnlyCode code={code} language={language} lineNumbers={false} maxHeight={320} />;
}

/** The mascot's speech bubble for `assist` challenges. */
function QuestionBubble({ question }: { question: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <CodeLingoMascot size={56} />
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          minWidth: 0,
          border: `2px solid ${colors.border}`,
          borderRadius: '8px',
          px: 2,
          py: 1.25,
          fontSize: { xs: 14, md: 15.5 },
          fontWeight: 600,
          '&::before': {
            content: '""',
            position: 'absolute',
            right: '100%',
            top: '50%',
            transform: 'translateY(-50%)',
            border: '8px solid transparent',
            borderRightColor: colors.border,
          },
        }}
      >
        {question}
      </Box>
    </Box>
  );
}

/** The card's colors for its selected/checked state. */
function optionColors(
  selected: boolean,
  correct: boolean,
  status: AnswerStatus,
): { border: string; background: string; foreground: string } {
  if ((selected && status === 'correct') || (status === 'wrong' && correct)) {
    return { border: CODELINGO.green, background: CODELINGO.greenTint, foreground: CODELINGO.green };
  }
  if (selected && status === 'wrong') {
    return { border: CODELINGO.red, background: CODELINGO.redTint, foreground: CODELINGO.red };
  }
  if (selected) {
    return {
      border: CODELINGO.blue,
      background: CODELINGO.blueTint,
      foreground: CODELINGO.blue,
    };
  }
  return { border: colors.border, background: colors.panel, foreground: colors.text };
}

/** One answer card: blue when selected, then green or red after Check. */
function OptionCard({
  text,
  mono,
  shortcut,
  selected,
  correct,
  status,
  disabled,
  onClick,
}: {
  text: string;
  mono?: boolean;
  shortcut: number;
  selected: boolean;
  correct: boolean;
  status: AnswerStatus;
  disabled: boolean;
  onClick(): void;
}) {
  const { border, background, foreground } = optionColors(selected, correct, status);
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 1.5,
        textAlign: 'left',
        p: { xs: 1.5, md: 2 },
        minHeight: 56,
        border: `2px solid ${border}`,
        borderBottomWidth: 4,
        backgroundColor: background,
        color: foreground,
        '&:hover': { backgroundColor: background },
        '&.Mui-disabled': {
          opacity: 1,
          color: foreground,
          backgroundColor: background,
          borderColor: border,
        },
      }}
    >
      <Box
        component="span"
        sx={{
          fontSize: { xs: 13, md: 14.5 },
          fontWeight: 600,
          fontFamily: mono ? MONO_FONT : undefined,
        }}
      >
        {text}
      </Box>
      <Box
        component="span"
        sx={{
          width: 26,
          height: 26,
          borderRadius: '8px',
          border: '2px solid currentColor',
          display: 'grid',
          placeItems: 'center',
          fontSize: 12,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {shortcut}
      </Box>
    </Button>
  );
}

/** The lesson-complete summary: XP earned and hearts left. */
function ResultCard({ variant, value }: { variant: 'xp' | 'hearts'; value: number }) {
  const xp = variant === 'xp';
  const accent = xp ? CODELINGO.gold : CODELINGO.red;
  return (
    <Box sx={{ flex: 1, borderRadius: '8px', border: `2px solid ${accent}`, overflow: 'hidden' }}>
      <Box
        sx={{
          py: 0.6,
          textAlign: 'center',
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: 1,
          textTransform: 'uppercase',
          color: colors.onAccent,
          backgroundColor: accent,
        }}
      >
        {xp ? 'Total XP' : 'Hearts left'}
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.75,
          p: 2,
          backgroundColor: colors.panel,
          color: accent,
          fontSize: 20,
          fontWeight: 800,
        }}
      >
        {xp ? <BoltIcon sx={{ fontSize: 22 }} /> : <FavoriteIcon sx={{ fontSize: 22 }} />}
        {value}
      </Box>
    </Box>
  );
}

/** The progress bar and hearts above a lesson. */
function QuizHeader({
  percentage,
  hearts,
  onExit,
}: {
  percentage: number;
  hearts: number;
  onExit(): void;
}) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: { xs: 2, md: 4 }, py: 2 }}>
      <IconButton
        aria-label="Exit lesson"
        onClick={onExit}
        sx={{ color: colors.textSecondary }}
      >
        <CloseIcon />
      </IconButton>
      <LinearProgress
        variant="determinate"
        value={percentage}
        aria-label="Lesson progress"
        sx={{
          flex: 1,
          height: 14,
          borderRadius: '999px',
          backgroundColor: colors.border,
          '& .MuiLinearProgress-bar': { backgroundColor: CODELINGO.green, borderRadius: '999px' },
        }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: CODELINGO.red }}>
        <FavoriteIcon sx={{ fontSize: 22 }} />
        <Typography data-testid="codelingo-hearts" sx={{ fontSize: 16, fontWeight: 800 }}>
          {hearts}
        </Typography>
      </Box>
    </Box>
  );
}

/** One concept card of a lesson guide, with its place in the sequence. */
function GuideBody({
  concept,
  lessonTitle,
  step,
  total,
}: {
  concept: CodeLingoConcept;
  lessonTitle: string;
  step: number;
  total: number;
}) {
  return (
    <Box
      sx={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', justifyContent: 'center' }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 720,
          px: { xs: 2, md: 3 },
          py: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <CodeLingoMascot size={48} />
          <Box
            sx={{
              px: 1.1,
              py: 0.3,
              borderRadius: '999px',
              border: `2px solid ${CODELINGO.green}`,
              color: CODELINGO.green,
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            Lesson guide
          </Box>
        </Box>
        <Typography
          sx={{ fontSize: 11.5, fontWeight: 700, letterSpacing: 0.5, color: colors.textMuted }}
        >
          {lessonTitle} · concept {step + 1} of {total}
        </Typography>
        <Typography sx={{ fontSize: { xs: 20, md: 26 }, fontWeight: 800, lineHeight: 1.2 }}>
          {concept.title}
        </Typography>
        <Markdown
          text={concept.body}
          sx={{ '& p': { fontSize: { xs: 14, md: 15 }, color: colors.textSecondary } }}
        />
        {concept.code && <CodeBlock code={concept.code} />}
      </Box>
    </Box>
  );
}

/** The guide's footer: the next concept, or the exercise it just set up. */
function GuideFooter({ exercise, onContinue }: { exercise: boolean; onContinue(): void }) {
  return (
    <Box
      sx={{
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: { xs: 2, md: 4 },
        py: 2,
        borderTop: `2px solid ${colors.border}`,
        backgroundColor: colors.panel,
      }}
    >
      <Typography sx={{ fontSize: 12, color: colors.textMuted }}>
        {exercise ? 'That is the idea - now put it to work.' : 'One concept at a time.'}
      </Typography>
      <Box sx={{ flex: 1 }} />
      <Button
        onClick={onContinue}
        sx={{
          ...threeD(CODELINGO.green, CODELINGO.greenDark),
          minWidth: { xs: 120, md: 150 },
          height: 44,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
        }}
      >
        {exercise ? 'Try it' : 'Next concept'}
      </Button>
    </Box>
  );
}

/**
 * The challenge prompt, code, answer cards and the verdict: the explanation
 * after any answer, plus the guide concept that covers a miss.
 */
function ChallengeBody({
  challenge,
  selected,
  status,
  reminder,
  onSelect,
}: {
  challenge: CodeLingoChallenge;
  selected?: string;
  status: AnswerStatus;
  reminder?: CodeLingoConcept;
  onSelect(id: string): void;
}) {
  const assist = challenge.type === 'assist';
  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', justifyContent: 'center' }}>
      <Box
        sx={{
          width: '100%',
          maxWidth: 720,
          px: { xs: 2, md: 3 },
          py: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
        }}
      >
        {assist ? (
          <QuestionBubble question={challenge.question} />
        ) : (
          <Typography sx={{ fontSize: { xs: 18, md: 22 }, fontWeight: 800 }}>
            {challenge.question}
          </Typography>
        )}
        {challenge.code && <CodeBlock code={challenge.code} challengeId={challenge.id} />}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: assist ? '1fr' : { xs: '1fr', sm: '1fr 1fr' },
            gap: 1.25,
          }}
        >
          {challenge.options.map((option, optionIndex) => (
            <OptionCard
              key={option.id}
              text={option.text}
              mono={option.mono}
              shortcut={optionIndex + 1}
              selected={selected === option.id}
              correct={option.id === challenge.correctOption}
              status={status}
              disabled={status !== 'none'}
              onClick={() => status === 'none' && onSelect(option.id)}
            />
          ))}
        </Box>
        {status !== 'none' && (
          <Box
            sx={{
              p: 1.5,
              borderRadius: '8px',
              backgroundColor: status === 'correct' ? CODELINGO.greenTint : CODELINGO.redTint,
              border: `1px solid color-mix(in srgb, ${status === 'correct' ? CODELINGO.green : CODELINGO.red} 30%, transparent)`,
            }}
          >
            <Typography
              sx={{ fontSize: 12.5, color: status === 'correct' ? CODELINGO.green : CODELINGO.red }}
            >
              {challenge.explanation}
            </Typography>
          </Box>
        )}
        {status === 'wrong' && reminder && (
          <Box
            data-testid="codelingo-reminder"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              p: 2,
              borderRadius: '8px',
              border: `2px solid ${CODELINGO.blue}`,
              backgroundColor: CODELINGO.blueTint,
            }}
          >
            <Typography
              sx={{
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: 1,
                textTransform: 'uppercase',
                color: CODELINGO.blue,
              }}
            >
              Quick reminder from the lesson
            </Typography>
            <Typography sx={{ fontSize: 16, fontWeight: 800 }}>{reminder.title}</Typography>
            <Markdown
              text={reminder.body}
              sx={{ '& p': { fontSize: 13, color: colors.textSecondary } }}
            />
            {reminder.code && <CodeBlock code={reminder.code} />}
          </Box>
        )}
      </Box>
    </Box>
  );
}

/** The bottom bar: state message on the left, Check/Next/Retry on the right. */
function LessonFooter({
  status,
  disabled,
  onCheck,
}: {
  status: AnswerStatus;
  disabled: boolean;
  onCheck(): void;
}) {
  return (
    <Box
      sx={{
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        px: { xs: 2, md: 4 },
        py: 2,
        borderTop: `2px solid ${
          status === 'correct' ? CODELINGO.green : status === 'wrong' ? CODELINGO.red : colors.border
        }`,
        backgroundColor:
          status === 'correct'
            ? CODELINGO.greenTint
            : status === 'wrong'
              ? CODELINGO.redTint
              : colors.panel,
      }}
    >
      {status === 'correct' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: CODELINGO.green }}>
          <CheckCircleIcon sx={{ fontSize: 28 }} />
          <Typography sx={{ fontSize: { xs: 15, md: 19 }, fontWeight: 800 }}>
            Nicely done!
          </Typography>
        </Box>
      )}
      {status === 'wrong' && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: CODELINGO.red }}>
          <CancelIcon sx={{ fontSize: 28 }} />
          <Typography sx={{ fontSize: { xs: 15, md: 19 }, fontWeight: 800 }}>
            Not quite.
          </Typography>
        </Box>
      )}
      <Box sx={{ flex: 1 }} />
      <Button
        onClick={onCheck}
        disabled={disabled}
        sx={{
          ...threeD(
            status === 'wrong' ? CODELINGO.red : CODELINGO.green,
            status === 'wrong' ? CODELINGO.redDark : CODELINGO.greenDark,
          ),
          minWidth: { xs: 120, md: 150 },
          height: 44,
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 0.6,
          textTransform: 'uppercase',
        }}
      >
        {status === 'none' ? 'Check' : status === 'correct' ? 'Next' : 'Continue'}
      </Button>
    </Box>
  );
}

/** The lesson-complete screen: confetti, mascot, XP and hearts. */
function CompletionView({
  lesson,
  xp,
  hearts,
  onContinue,
}: {
  lesson: CodeLingoLesson;
  xp: number;
  hearts: number;
  onContinue(): void;
}) {
  return (
    <>
      <Confetti />
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          gap: 1.5,
          p: 3,
          overflowY: 'auto',
        }}
      >
        <CodeLingoMascot size={110} />
        <Typography sx={{ fontSize: { xs: 22, md: 30 }, fontWeight: 800 }}>
          Lesson complete!
        </Typography>
        <Typography sx={{ fontSize: 13, color: colors.textMuted }}>{lesson.title}</Typography>
        <Box sx={{ display: 'flex', gap: 2, width: '100%', maxWidth: 420, mt: 1 }}>
          <ResultCard variant="xp" value={xp} />
          <ResultCard variant="hearts" value={hearts} />
        </Box>
      </Box>
      <Box
        sx={{
          flexShrink: 0,
          display: 'flex',
          justifyContent: 'flex-end',
          px: { xs: 2, md: 4 },
          py: 2,
          borderTop: `2px solid ${colors.border}`,
          backgroundColor: colors.panel,
        }}
      >
        <Button
          onClick={onContinue}
          sx={{
            ...threeD(CODELINGO.green, CODELINGO.greenDark),
            minWidth: { xs: 120, md: 150 },
            height: 44,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 0.6,
            textTransform: 'uppercase',
          }}
        >
          Continue
        </Button>
      </Box>
    </>
  );
}

/** "Wait, don't go!": closing a lesson early keeps its saved progress. */
function ExitDialog({
  open,
  onClose,
  onEnd,
}: {
  open: boolean;
  onClose(): void;
  onEnd(): void;
}) {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onEnd}
      title="Wait, don't go!"
      body="You're about to leave the lesson. Your progress so far is saved."
      cancelLabel="Keep learning"
      confirmLabel="End session"
    />
  );
}

/** The hearts blocker: refill for free or leave the lesson. */
function HeartsDialog({
  open,
  onRefill,
  onEnd,
}: {
  open: boolean;
  onRefill(): void;
  onEnd(): void;
}) {
  return (
    <Dialog open={open} disableEscapeKeyDown>
      <DialogTitle sx={{ fontWeight: 800, textAlign: 'center' }}>
        You ran out of hearts!
      </DialogTitle>
      <DialogContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          fontSize: 13,
          color: colors.textSecondary,
          textAlign: 'center',
        }}
      >
        <FavoriteIcon sx={{ fontSize: 48, color: CODELINGO.red }} />
        Refill your hearts and keep going, or end the session here.
      </DialogContent>
      <DialogActions sx={{ p: 2, flexDirection: 'column', gap: 1 }}>
        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={onRefill}
          sx={{ ...threeD(CODELINGO.red, CODELINGO.redDark), height: 40 }}
        >
          Refill hearts
        </Button>
        <Button fullWidth onClick={onEnd} sx={{ height: 40 }}>
          End session
        </Button>
      </DialogActions>
    </Dialog>
  );
}

/** One step of a lesson run: a guide card to read, or a challenge to answer. */
type LessonStep =
  | { kind: 'concept'; concept: CodeLingoConcept }
  | { kind: 'challenge'; index: number };

/** The quiz's own state: the steps left in order and what this run earned. */
interface QuizState {
  /**
   * What comes next, in order: short concept groups interleaved with their
   * exercises. A missed exercise moves to the end of the list.
   */
  steps: LessonStep[];
  selected?: string;
  status: AnswerStatus;
  /** Unique challenges answered correctly this run, for the practice bar. */
  solved: number[];
  sessionXp: number;
  finished: boolean;
}

type QuizAction =
  | { type: 'select'; option: string }
  | { type: 'check'; correct: boolean; award: boolean }
  | { type: 'advance'; steps: LessonStep[] }
  | { type: 'finish' };

/** The first-pass steps: the overview card, then a concept group before each exercise. */
function initialSteps(lesson: CodeLingoLesson, queue: number[]): LessonStep[] {
  const guide = lesson.guide ?? [];
  const overview = guide[0]?.title === 'In this lesson' ? guide.slice(0, 1) : [];
  const concepts = guide.slice(overview.length);
  const count = lesson.challenges.length;
  const steps: LessonStep[] = queue[0] === 0 ? overview.map((concept) => ({ kind: 'concept', concept })) : [];
  if (!count) return steps;
  // Concepts are split as evenly as possible across the exercises, in order.
  const base = Math.floor(concepts.length / count);
  const extra = concepts.length % count;
  for (const index of queue) {
    const start = index * base + Math.min(index, extra);
    const size = base + (index < extra ? 1 : 0);
    for (const concept of concepts.slice(start, start + size)) {
      steps.push({ kind: 'concept', concept });
    }
    steps.push({ kind: 'challenge', index });
  }
  return steps;
}

/** Fresh quiz state: the unanswered challenges, or the whole lesson in a practice run. */
function initialQuizState({
  lesson,
  practice,
  doneIds,
}: {
  lesson: CodeLingoLesson;
  practice: boolean;
  doneIds: string[];
}): QuizState {
  const all = lesson.challenges.map((_, index) => index);
  const remaining = all.filter((index) => !doneIds.includes(lesson.challenges[index].id));
  // A lesson whose challenges are all done but never finished replays its first
  // card, so the run can still mark the lesson complete.
  const queue = practice ? all : remaining.length ? remaining : all.slice(0, 1);
  return {
    steps: initialSteps(lesson, queue),
    solved: [],
    status: 'none',
    sessionXp: 0,
    finished: false,
  };
}

/** The quiz transitions; store side effects stay in the callbacks. */
function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'select':
      return { ...state, selected: action.option };
    case 'check': {
      if (!action.correct) return { ...state, status: 'wrong' };
      const current = state.steps[0];
      const solved =
        current?.kind === 'challenge' && !state.solved.includes(current.index)
          ? [...state.solved, current.index]
          : state.solved;
      return {
        ...state,
        status: 'correct',
        solved,
        sessionXp: action.award ? state.sessionXp + CODELINGO_XP_PER_CHALLENGE : state.sessionXp,
      };
    }
    case 'advance':
      return { ...state, steps: action.steps, selected: undefined, status: 'none' };
    case 'finish':
      return { ...state, finished: true };
    default:
      return state;
  }
}

/** Everything the quiz callbacks need, so each stays a small top-level function. */
interface QuizContext {
  lesson: CodeLingoLesson;
  state: QuizState;
  dispatch: Dispatch<QuizAction>;
  answer: (lessonId: string, challengeId: string, correct: boolean) => void;
  finish: (lessonId: string) => void;
  practice: boolean;
}

/** The challenge of a step, when the step is one. */
function stepChallenge(
  lesson: CodeLingoLesson,
  step: LessonStep | undefined,
): CodeLingoChallenge | undefined {
  return step?.kind === 'challenge' ? lesson.challenges[step.index] : undefined;
}

/** Records one Check: the store update first, then the UI transition. */
function submitAnswer({ lesson, state, dispatch, answer, practice }: QuizContext): void {
  const challenge = stepChallenge(lesson, state.steps[0]);
  if (!challenge || !state.selected || state.status !== 'none') return;
  const correct = state.selected === challenge.correctOption;
  answer(lesson.id, challenge.id, correct);
  dispatch({ type: 'check', correct, award: !practice });
}

/**
 * Leaves the current step: a concept is simply read, a correct exercise is
 * done, and a missed one moves to the end of the list so it is asked again
 * after the rest. The lesson finishes only when the list is empty, so every
 * exercise is answered right once.
 */
function advanceLesson({ lesson, state, dispatch, finish }: QuizContext): void {
  const [current, ...rest] = state.steps;
  const steps =
    state.status === 'wrong' && current?.kind === 'challenge' ? [...rest, current] : rest;
  if (steps.length) {
    dispatch({ type: 'advance', steps });
    return;
  }
  finish(lesson.id);
  dispatch({ type: 'finish' });
}

/** The bar's numerator: this run in practice, the store's completed count otherwise. */
function barCount(practice: boolean, solved: number[], doneIds: string[], total: number): number {
  return practice ? solved.length : Math.min(total, doneIds.length);
}

/** Runs the footer button: check the selected answer, or move on after the verdict. */
function runPrimary(status: AnswerStatus, context: QuizContext): void {
  if (status === 'none') submitAnswer(context);
  else advanceLesson(context);
}

/** The guide card to re-read after a miss, when the lesson has a guide. */
function reminderFor(
  status: AnswerStatus,
  challenge: CodeLingoChallenge | undefined,
  guide: CodeLingoGuide | undefined,
): CodeLingoConcept | undefined {
  return status === 'wrong' && challenge ? conceptForChallenge(challenge, guide) : undefined;
}

/** Number keys pick an option; Enter checks, continues or retries. */
function useLessonKeyboard(
  challenge: CodeLingoChallenge | undefined,
  enabled: boolean,
  status: AnswerStatus,
  onSelect: (id: string) => void,
  onPrimary: () => void,
): void {
  const options = challenge?.options ?? [];
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const numeric = Number(event.key);
      if (numeric >= 1 && numeric <= options.length) {
        event.preventDefault();
        if (status === 'none') onSelect(options[numeric - 1].id);
        return;
      }
      if (event.key !== 'Enter') return;
      event.preventDefault();
      onPrimary();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, options, status, onSelect, onPrimary]);
}

/** Enter moves past a lesson guide. */
function useGuideKeyboard(enabled: boolean, onContinue: () => void): void {
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      onContinue();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, onContinue]);
}

/**
 * The hearts blocker: opens when the learner has none left, except in a
 * review, where answers cost no hearts.
 */
function useHeartsBlocker(review: boolean, hearts: number): [boolean, (open: boolean) => void] {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!review && hearts <= 0) setOpen(true);
  }, [review, hearts]);
  return [open, setOpen];
}

/** The active guide card with the footer that moves it on. */
function ConceptStep({
  lesson,
  concept,
  exercise,
  onContinue,
}: {
  lesson: CodeLingoLesson;
  concept: CodeLingoConcept;
  exercise: boolean;
  onContinue(): void;
}) {
  const guide = lesson.guide ?? [];
  return (
    <>
      <GuideBody
        concept={concept}
        lessonTitle={lesson.title}
        step={Math.max(0, guide.indexOf(concept))}
        total={guide.length}
      />
      <GuideFooter exercise={exercise} onContinue={onContinue} />
    </>
  );
}

/** The active challenge with the footer that checks it and moves on. */
function ChallengeStep({
  challenge,
  quiz,
  reminder,
  onSelect,
  onPrimary,
}: {
  challenge: CodeLingoChallenge;
  quiz: QuizState;
  reminder?: CodeLingoConcept;
  onSelect(option: string): void;
  onPrimary(): void;
}) {
  return (
    <>
      <ChallengeBody
        challenge={challenge}
        selected={quiz.selected}
        status={quiz.status}
        reminder={reminder}
        onSelect={onSelect}
      />
      <LessonFooter
        status={quiz.status}
        disabled={quiz.status === 'none' && !quiz.selected}
        onCheck={onPrimary}
      />
    </>
  );
}

/** The lesson surface: header, then the active guide card, challenge or completion. */
function LessonBody({
  lesson,
  quiz,
  concept,
  challenge,
  reminder,
  hearts,
  total,
  doneCount,
  onExit,
  onSelect,
  onPrimary,
  onContinue,
}: {
  lesson: CodeLingoLesson;
  quiz: QuizState;
  concept?: CodeLingoConcept;
  challenge?: CodeLingoChallenge;
  reminder?: CodeLingoConcept;
  hearts: number;
  total: number;
  doneCount: number;
  onExit(): void;
  onSelect(option: string): void;
  onPrimary(): void;
  onContinue(): void;
}) {
  return (
    <>
      <QuizHeader
        percentage={total ? (doneCount / total) * 100 : 0}
        hearts={hearts}
        onExit={onExit}
      />
      {quiz.finished ? (
        <CompletionView
          lesson={lesson}
          xp={quiz.sessionXp}
          hearts={hearts}
          onContinue={onContinue}
        />
      ) : concept ? (
        <ConceptStep
          lesson={lesson}
          concept={concept}
          exercise={quiz.steps[1]?.kind === 'challenge'}
          onContinue={onPrimary}
        />
      ) : challenge ? (
        <ChallengeStep
          challenge={challenge}
          quiz={quiz}
          reminder={reminder}
          onSelect={onSelect}
          onPrimary={onPrimary}
        />
      ) : null}
    </>
  );
}

/**
 * The quiz a lesson run is playing: its step list, the store it records into,
 * and the footer action for the current step.
 */
function useLessonQuiz(lesson: CodeLingoLesson, review: boolean) {
  const progress = useAppStore((state) => state.codelingo);
  const answer = useAppStore((state) => state.answerCodeLingo);
  const finish = useAppStore((state) => state.finishCodeLingoLesson);

  // A review is always practice: no hearts at stake, hearts regained instead.
  const practice = review || progress.completedLessons.includes(lesson.id);
  const doneIds = review ? [] : (progress.completedChallenges[lesson.id] ?? []);
  const [quiz, dispatch] = useReducer(quizReducer, { lesson, practice, doneIds }, initialQuizState);

  const step = quiz.steps[0];
  const concept = step?.kind === 'concept' ? step.concept : undefined;
  const challenge = stepChallenge(lesson, step);
  const context: QuizContext = { lesson, state: quiz, dispatch, answer, finish, practice };
  // A concept just moves on; an exercise checks, then moves on after the verdict.
  const onPrimary = () => (concept ? advanceLesson(context) : runPrimary(quiz.status, context));
  return {
    quiz,
    dispatch,
    progress,
    doneIds,
    practice,
    concept,
    challenge,
    reminder: reminderFor(quiz.status, challenge, lesson.guide),
    onPrimary,
  };
}

/** The lesson shortcuts: number keys answer, Enter advances concepts and checks. */
function useLessonKeys(
  concept: CodeLingoConcept | undefined,
  challenge: CodeLingoChallenge | undefined,
  enabled: boolean,
  status: AnswerStatus,
  onSelect: (id: string) => void,
  onPrimary: () => void,
): void {
  useLessonKeyboard(challenge, enabled && Boolean(challenge), status, onSelect, onPrimary);
  useGuideKeyboard(enabled && Boolean(concept), onPrimary);
}

/** The quiz for one lesson; only mounted for a known lesson. */
function LessonRunner({ lesson, review = false }: { lesson: CodeLingoLesson; review?: boolean }) {
  const navigate = useNavigate();
  const { quiz, dispatch, progress, doneIds, practice, concept, challenge, reminder, onPrimary } =
    useLessonQuiz(lesson, review);
  const refill = useAppStore((state) => state.refillCodeLingoHearts);
  const [exitOpen, setExitOpen] = useState(false);
  const [heartsOpen, setHeartsOpen] = useHeartsBlocker(review, progress.hearts);
  // The review mixes tracks, so it resolves each challenge's language from
  // the lesson the miss came from; every other run speaks one language.
  const missed = useAppStore((state) => state.codelingo.missedChallenges);
  const snippetLanguage = useMemo<SnippetLanguage>(() => {
    if (!review) return () => snippetLanguageFor(lesson.id);
    const byChallenge = new Map<string, string>();
    for (const [lessonId, ids] of Object.entries(missed)) {
      const language = snippetLanguageFor(lessonId);
      for (const id of ids) byChallenge.set(id, language);
    }
    return (challengeId) => (challengeId && byChallenge.get(challengeId)) || snippetLanguageFor(lesson.id);
  }, [review, lesson.id, missed]);

  const total = lesson.challenges.length;
  const doneCount = barCount(practice, quiz.solved, doneIds, total);
  const backToPath = useCallback(() => void navigate({ href: '/learning/courses' }), [navigate]);
  const keyboardActive = !exitOpen && !heartsOpen && !quiz.finished;

  useLessonKeys(
    concept,
    challenge,
    keyboardActive,
    quiz.status,
    (option) => dispatch({ type: 'select', option }),
    onPrimary,
  );

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <SnippetLanguageContext.Provider value={snippetLanguage}>
        <LessonBody
          lesson={lesson}
          quiz={quiz}
          concept={concept}
          challenge={challenge}
          reminder={reminder}
          hearts={progress.hearts}
          total={total}
          doneCount={doneCount}
          onExit={() => setExitOpen(true)}
          onSelect={(option) => dispatch({ type: 'select', option })}
          onPrimary={onPrimary}
          onContinue={backToPath}
        />
      </SnippetLanguageContext.Provider>

      <ExitDialog open={exitOpen} onClose={() => setExitOpen(false)} onEnd={backToPath} />
      <HeartsDialog
        open={heartsOpen}
        onRefill={() => {
          refill();
          setHeartsOpen(false);
        }}
        onEnd={backToPath}
      />
    </Box>
  );
}

/** A centered mascot message with one way back to the path. */
function LessonMessage({
  title,
  detail,
  action,
  onAction,
}: {
  title: string;
  detail: string;
  action: string;
  onAction(): void;
}) {
  return (
    <Box sx={{ height: '100%', display: 'grid', placeItems: 'center', p: 3 }}>
      <Box sx={{ textAlign: 'center' }}>
        <CodeLingoMascot size={84} />
        <Typography sx={{ fontSize: 20, fontWeight: 800, mt: 1 }}>{title}</Typography>
        <Typography sx={{ fontSize: 13, color: colors.textMuted, mb: 2 }}>{detail}</Typography>
        <Button
          variant="contained"
          disableElevation
          onClick={onAction}
          sx={{ ...threeD(CODELINGO.green, CODELINGO.greenDark) }}
        >
          {action}
        </Button>
      </Box>
    </Box>
  );
}

/** A lesson URL that no longer matches the curriculum. */
function LessonNotFound() {
  const navigate = useNavigate();
  return (
    <LessonMessage
      title="Lesson not found"
      detail="The curriculum may have changed since this link was made."
      action="Back to CodeLingo"
      onAction={() => void navigate({ href: '/learning/courses' })}
    />
  );
}

/** The `/learning/courses/<lessonId>` page. */
export function CodeLingoLessonPage({ lessonId }: { lessonId: string }) {
  const lesson = codeLingoLesson(lessonId);
  if (lesson) return <LessonRunner lesson={lesson} />;
  if (lessonId === REVIEW_LESSON_ID) return <ReviewRunner />;
  return <LessonNotFound />;
}

/** Nothing left on the mistake list. */
function ReviewEmpty() {
  const navigate = useNavigate();
  return (
    <LessonMessage
      title="Nothing to review"
      detail="Wrong answers from any lesson show up here until you get them right."
      action="Back to CodeLingo"
      onAction={() => void navigate({ href: '/learning/courses' })}
    />
  );
}

/**
 * The mistake review: every missed challenge as one practice lesson. The list
 * is snapshotted on mount because answering removes entries from the store.
 */
function ReviewRunner() {
  const missed = useAppStore((state) => state.codelingo.missedChallenges);
  const [lesson] = useState(() => codeLingoReviewLesson(missed));
  return lesson ? <LessonRunner lesson={lesson} review /> : <ReviewEmpty />;
}
