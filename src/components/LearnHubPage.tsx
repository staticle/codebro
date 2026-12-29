/** The knowledge-base hub: course cards, review queue and progress. */
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Tooltip,
  Typography,
} from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { LESSON_INDEX } from '../data/learn';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { bestStreak, currentStreak } from '../learn/daily';
import { todayKey } from '../learn/day';
import { isDue } from '../learn/srs';
import { PROBLEMSET_PATH } from '../paths';
import { useAppStore } from '../state/store';
import { colors, cardShadow } from '../theme';
import ActivityCalendarCard from './ActivityCalendarCard';
import { HeroBand } from './BrowserPage';
import { LearnShell } from './LearnShell';
import ReviewQueueCard from './ReviewQueueCard';
import coursesArt from '../assets/learn/courses.png';
import lessonsArt from '../assets/learn/lessons.png';
import libraryArt from '../assets/learn/library.png';
import dsaArt from '../assets/learn/dsa.png';

const CARD_SX = {
  p: 2,
  borderRadius: '8px',
  backgroundColor: colors.panel,
  boxShadow: cardShadow,
} as const;

/* --------------------------------- hub ----------------------------------- */

/** Interview readiness from retention, consistency and coverage. */
function readinessOf(
  reviews: Record<string, { reps: number; lapses: number }>,
  activity: Record<string, number[]>,
  solved: number,
  total: number,
  today: string,
): { score: number; retention: number; consistency: number; coverage: number } {
  const reviewed = Object.values(reviews);
  const retention = reviewed.length
    ? reviewed.reduce((sum, review) => sum + review.reps / (review.reps + review.lapses + 1), 0) /
      reviewed.length
    : 0;
  const consistency = Math.min(1, currentStreak(activity, today) / 14);
  const coverage = total ? solved / total : 0;
  return {
    score: Math.round(100 * (0.6 * retention + 0.25 * consistency + 0.15 * coverage)),
    retention,
    consistency,
    coverage,
  };
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Box sx={{ ...CARD_SX, flex: 1, minWidth: 130 }}>
      <Typography sx={{ fontSize: 11, color: colors.textMuted }}>{label}</Typography>
      <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: 1.2 }}>{value}</Typography>
      <Typography sx={{ fontSize: 10.5, color: colors.textMuted, mt: 0.25 }}>{hint}</Typography>
    </Box>
  );
}

function ReadinessCard() {
  const reviews = useAppStore((state) => state.reviews);
  const activity = useAppStore((state) => state.activity);
  const solved = useAppStore((state) => state.solved);
  const today = todayKey();
  const { score, retention, consistency, coverage } = readinessOf(
    reviews,
    activity,
    solved.length,
    PROBLEM_SUMMARIES.length,
    today,
  );
  return (
    <Box sx={CARD_SX}>
      <Tooltip title="60% retention · 25% consistency · 15% coverage">
        <Typography sx={{ fontSize: 13, fontWeight: 600, width: 'fit-content' }}>Readiness</Typography>
      </Tooltip>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 0.5 }}>
        <Typography sx={{ fontSize: 26, fontWeight: 700, color: colors.green }}>{score}%</Typography>
        <Typography sx={{ fontSize: 11, color: colors.textMuted }}>interview readiness</Typography>
      </Box>
      {[
        ['Retention', retention],
        ['Consistency', consistency],
        ['Coverage', coverage],
      ].map(([label, value]) => (
        <Box key={label as string} sx={{ mt: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography sx={{ fontSize: 11.5 }}>{label}</Typography>
            <Typography sx={{ fontSize: 11, color: colors.textMuted }}>
              {Math.round((value as number) * 100)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={(value as number) * 100}
            sx={{
              height: 4,
              borderRadius: '999px',
              mt: 0.4,
              backgroundColor: colors.border,
              '& .MuiLinearProgress-bar': {
                backgroundColor:
                  label === 'Retention' ? colors.green : label === 'Consistency' ? colors.accent : colors.blue,
              },
            }}
          />
        </Box>
      ))}
    </Box>
  );
}

/** The hub's course cards, one per learning sheet. */
const COURSE_CARDS: {
  href: string;
  chip: string;
  title: string;
  description: string;
  action: string;
  image: string;
}[] = [
  {
    href: '/learning/courses',
    chip: 'Course',
    title: 'Courses',
    description:
      'Guided roadmaps through data structures, engineering patterns and each playground language, with hands-on challenges.',
    action: 'Start a course',
    image: coursesArt,
  },
  {
    href: '/learning/lessons',
    chip: 'Lessons',
    title: 'Lessons',
    description:
      'Topic write-ups for interview problems - dynamic programming, trees, graphs and more, grouped by subject.',
    action: 'Browse lessons',
    image: lessonsArt,
  },
  {
    href: PROBLEMSET_PATH,
    chip: 'Problems',
    title: 'Problem library',
    description:
      'The whole problem set as a study browser: search every problem and open it straight in the workspace.',
    action: 'Explore problems',
    image: libraryArt,
  },
  {
    href: '/learning/dsa',
    chip: 'DSA',
    title: 'DSA visualisations',
    description:
      'Step through stacks, trees, heaps, graphs and sorting with an animation player, tutorials and quizzes.',
    action: 'Open visualiser',
    image: dsaArt,
  },
];

/** One web.dev-style course card: illustration panel, chip, title, action. */
function CourseCard({
  href,
  chip,
  title,
  description,
  action,
  image,
}: (typeof COURSE_CARDS)[number]) {
  const navigate = useNavigate();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: '12px',
        backgroundColor: colors.panel,
        boxShadow: cardShadow,
        transition: 'box-shadow 180ms ease, transform 180ms ease',
        '&:hover': {
          boxShadow: '0 2px 6px rgba(0,0,0,.2), 0 2px 4px rgba(0,0,0,.14), 0 4px 2px -2px rgba(0,0,0,.12)',
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Box
        sx={{
          height: 160,
          backgroundColor: '#e8f0fe',
          borderBottom: `1px solid ${colors.borderSubtle}`,
          overflow: 'hidden',
        }}
      >
        <Box
          component="img"
          src={image}
          alt={`${title} illustration`}
          loading="lazy"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </Box>
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1, flex: 1 }}>
        <Chip
          label={chip}
          size="small"
          sx={{
            height: 20,
            fontSize: 11,
            borderRadius: '4px',
            backgroundColor: colors.panelAlt,
            border: `1px solid ${colors.border}`,
            '& .MuiChip-label': { px: 1 },
          }}
        />
        <Typography sx={{ fontSize: 20, fontWeight: 400 }}>{title}</Typography>
        <Typography sx={{ fontSize: 13.5, color: colors.textSecondary, flex: 1 }}>
          {description}
        </Typography>
        <Button
          variant="outlined"
          onClick={() => void navigate({ href })}
          sx={{
            borderRadius: '999px',
            px: 2.75,
            textTransform: 'none',
            fontSize: 13.5,
            fontWeight: 500,
          }}
        >
          {action}
        </Button>
      </Box>
    </Box>
  );
}

function LearnHub() {
  const activity = useAppStore((state) => state.activity);
  const reviews = useAppStore((state) => state.reviews);
  const solved = useAppStore((state) => state.solved);
  const today = todayKey();
  const due = Object.values(reviews).filter((review) => isDue(review, today)).length;
  return (
    <Box>
      <HeroBand
        pb={8}
        art={
          <svg viewBox="0 0 420 260" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="320" cy="130" r="110" fill="#ffffff" fillOpacity="0.07" />
            <circle cx="320" cy="130" r="72" fill="#ffffff" fillOpacity="0.07" />
            <rect x="30" y="40" width="120" height="80" rx="8" fill="#ffffff" fillOpacity="0.1" />
            <rect x="46" y="56" width="56" height="6" rx="3" fill="#ffffff" fillOpacity="0.55" />
            <rect x="46" y="70" width="88" height="4" rx="2" fill="#ffffff" fillOpacity="0.28" />
            <rect x="46" y="82" width="72" height="4" rx="2" fill="#ffffff" fillOpacity="0.28" />
            <rect x="46" y="94" width="40" height="4" rx="2" fill="#8bd5a0" fillOpacity="0.8" />
            <rect x="170" y="110" width="120" height="86" rx="8" fill="#ffffff" fillOpacity="0.12" />
            <circle cx="200" cy="142" r="14" fill="#fbbc05" fillOpacity="0.9" />
            <path d="M196 142l3 3 6-7" stroke="#01579b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="222" y="132" width="52" height="5" rx="2.5" fill="#ffffff" fillOpacity="0.7" />
            <rect x="222" y="146" width="40" height="4" rx="2" fill="#ffffff" fillOpacity="0.3" />
            <rect x="222" y="158" width="48" height="4" rx="2" fill="#ffffff" fillOpacity="0.3" />
            <circle cx="92" cy="188" r="28" fill="#34a853" fillOpacity="0.22" />
            <path d="M82 188l7 7 13-15" stroke="#8bd5a0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M290 52l10 20 22 3-16 15 4 22-20-11-20 11 4-22-16-15 22-3z" fill="#fbbc05" fillOpacity="0.85" />
            <circle cx="370" cy="210" r="18" fill="#ea4335" fillOpacity="0.25" />
            <text x="362" y="216" fontSize="18" fill="#f28b82" fontFamily="Roboto, sans-serif">&lt;/&gt;</text>
          </svg>
        }
      >
        <Box sx={{ position: 'relative', maxWidth: 700 }}>
          <Typography sx={{ fontSize: { xs: 32, sm: 44 }, fontWeight: 400, lineHeight: 1.15 }}>
            Learn to solve problems
          </Typography>
          <Typography sx={{ fontSize: 16, opacity: 0.9, mt: 1.5, maxWidth: 620, lineHeight: 1.6 }}>
            Courses, topic lessons and the whole problem set in one place - pick a track, review
            what is due and keep the streak alive.
          </Typography>
        </Box>
      </HeroBand>
      <Box
        sx={{
          position: 'relative',
          mt: '-40px',
          px: { xs: 2, sm: 4 },
          pb: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 400px' },
          gap: 2,
          alignItems: 'start',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
          }}
        >
          {COURSE_CARDS.map((card) => (
            <CourseCard key={card.href} {...card} />
          ))}
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
            <StatCard label="Due today" value={String(due)} hint="reviews waiting" />
            <StatCard
              label="Streak"
              value={`${currentStreak(activity, today)}d`}
              hint={`best ${bestStreak(activity)} days`}
            />
            <StatCard label="Problems solved" value={String(solved.length)} hint={`of ${PROBLEM_SUMMARIES.length}`} />
            <StatCard label="Lessons" value={String(LESSON_INDEX.length)} hint="imported write-ups" />
          </Box>
          <ReviewQueueCard />
          <ActivityCalendarCard />
          <ReadinessCard />
        </Box>
      </Box>
    </Box>
  );
}

export function LearnHubPage() {
  return (
    <LearnShell tab="today">
      <LearnHub />
    </LearnShell>
  );
}
