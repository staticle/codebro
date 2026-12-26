/**
 * The shared quiz surface: one multiple-choice challenge with select, Check
 * and a verdict banner. CodeLingo lessons and the DSA visualiser's quiz panel
 * both render through it, so a challenge looks and behaves the same in both.
 */
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Box, Button, Typography } from '@mui/material';
import { createContext, useContext } from 'react';
import { CODELINGO, CodeLingoMascot, threeD } from '../codelingo-ui';
import { colors } from '../../theme';
import { Markdown } from '../markdown';
import ReadOnlyCode from '../ReadOnlyCode';

export type AnswerStatus = 'none' | 'correct' | 'wrong';

export interface QuizOption {
  id: string;
  text: string;
  mono?: boolean;
}

/** The reminder card a miss can pull up: heading, markdown body, optional code. */
export interface QuizReminder {
  title: string;
  body: string;
  code?: string;
}

/** One challenge: what CodeLingo lessons and DSA structures both describe. */
export interface QuizPrompt {
  id?: string;
  question: string;
  code?: string;
  explanation: string;
  options: QuizOption[];
  correctOption: string;
  /** Assist challenges swap the heading for the mascot's speech bubble. */
  assist?: boolean;
}

export type SnippetLanguage = (challengeId?: string) => string;

export const SnippetLanguageContext = createContext<SnippetLanguage>(() => 'typescript');

const MONO_FONT = '"Cascadia Code", "JetBrains Mono", "Fira Code", monospace';

/** A code block for a concept, challenge or reminder: syntax-highlighted. */
export function CodeBlock({ code, challengeId }: { code: string; challengeId?: string }) {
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
      {/* The number is a keyboard hint only; the name stays the option text. */}
      <Box
        component="span"
        aria-hidden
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

/** The active challenge: question, code, option grid and the verdict banner. */
export function ChallengeBody({
  prompt,
  selected,
  status,
  reminder,
  onSelect,
}: {
  prompt: QuizPrompt;
  selected?: string;
  status: AnswerStatus;
  reminder?: QuizReminder;
  onSelect(id: string): void;
}) {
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
        {prompt.assist ? (
          <QuestionBubble question={prompt.question} />
        ) : (
          <Typography sx={{ fontSize: { xs: 18, md: 22 }, fontWeight: 800 }}>
            {prompt.question}
          </Typography>
        )}
        {prompt.code && <CodeBlock code={prompt.code} challengeId={prompt.id} />}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: prompt.assist ? '1fr' : { xs: '1fr', sm: '1fr 1fr' },
            gap: 1.25,
          }}
        >
          {prompt.options.map((option, optionIndex) => (
            <OptionCard
              key={option.id}
              text={option.text}
              mono={option.mono}
              shortcut={optionIndex + 1}
              selected={selected === option.id}
              correct={option.id === prompt.correctOption}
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
              {prompt.explanation}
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
export function LessonFooter({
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
        }}
      >
        {status === 'none' ? 'Check' : status === 'correct' ? 'Next' : 'Continue'}
      </Button>
    </Box>
  );
}