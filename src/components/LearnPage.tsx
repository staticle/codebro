/**
 * The knowledge base: a hub with today's reviews and progress, the Pro sheet
 * imported from 191_Codes and the Ultra sheet over the whole corpus.
 *
 * Every selection is a URL: `/learning/lessons/<slug>` opens a lesson and
 * `/learning/library/<slug>` opens a corpus problem. A Pro lesson is a resizable
 * split: the cleaned lesson on the left (problem first, solution behind a
 * reveal) and a tabbed pane on the right with the playground and notes.
 */
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CodeIcon from '@mui/icons-material/Code';
import LinkIcon from '@mui/icons-material/Link';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import StickyNote2OutlinedIcon from '@mui/icons-material/StickyNote2Outlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Panel, PanelGroup } from 'react-resizable-panels';
import {
  PRO_INDEX,
  loadProLesson,
  proLessonByRouteSlug,
  proLessonsOf,
  proRouteSlug,
  proTopics,
  type ProLesson,
  type ProLessonSummary,
} from '../data/learn';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { bestStreak, currentStreak } from '../learn/daily';
import { todayKey } from '../learn/day';
import { lessonParts, sectionsMarkdown } from '../learn/lesson';
import { dueLabel, isDue } from '../learn/srs';
import type { ReviewState } from '../learn/types';
import { useOpenProblem } from '../navigation';
import { useAppStore } from '../state/store';
import { colors, cardShadow, theme } from '../theme';
import type { Problem, ProblemSummary } from '../types';
import ActivityCalendarCard from './ActivityCalendarCard';
import { CodeLingoCoursesPage } from './CodeLingo';
import LessonReviewBar from './LessonReviewBar';
import { Markdown } from './markdown';
import MobileWorkspace from './MobileWorkspace';
import NotesPane from './NotesPane';
import { PaneTabs, type PaneTab } from './PaneTabs';
import PlaygroundPane from './PlaygroundPane';
import { difficultyColor } from './problem-filters';
import SearchBar from './SearchBar';
import ReadOnlyCode from './ReadOnlyCode';
import ReviewQueueCard from './ReviewQueueCard';
import { ResizeHandle } from './SplitLayout';
import TopBar from './TopBar';
import { TopicTags } from './TopicTags';
import AppFooter from './AppFooter';
import { useCorpusProblem } from './use-corpus-problem';
import VirtualList from './VirtualList';
import coursesArt from '../assets/learn/courses.png';
import lessonsArt from '../assets/learn/lessons.png';
import libraryArt from '../assets/learn/library.png';

type LearnTab = 'today' | 'codelingo' | 'pro' | 'ultra';

/** The URL of each hub tab. */
const TAB_HREF: Record<LearnTab, string> = {
  today: '/learning',
  codelingo: '/learning/courses',
  pro: '/learning/lessons',
  ultra: '/learning/library',
};

const CARD_SX = {
  p: 2,
  borderRadius: '8px',
  backgroundColor: colors.panel,
  boxShadow: cardShadow,
} as const;

/* --------------------------------- shell --------------------------------- */





/** The shared hub chrome: top bar with the section tabs and this sheet's tabs. */
function LearnShell({ tab, children }: { tab: LearnTab; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar
        active="learn"
        tabs={
          <Tabs
            value={tab}
            onChange={(_event, value: LearnTab) => void navigate({ href: TAB_HREF[value] })}
            sx={{ minHeight: 48, flex: 1 }}
          >
            <Tab value="today" label="Overview" sx={{ minHeight: 48 }} />
            <Tab value="codelingo" label="Courses" sx={{ minHeight: 48 }} />
            <Tab value="pro" label={`Lessons · ${PRO_INDEX.length}`} sx={{ minHeight: 48 }} />
          </Tabs>
        }
      />
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: tab === 'today' || tab === 'codelingo' ? 'auto' : 'hidden',
        }}
      >
        {children}
        {tab === 'today' && <AppFooter />}
      </Box>
    </Box>
  );
}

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
    href: '/learning/library',
    chip: 'Problems',
    title: 'Problem library',
    description:
      'The whole problem set as a study browser: search every problem and open it straight in the workspace.',
    action: 'Explore problems',
    image: libraryArt,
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
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          px: { xs: 2, sm: 4 },
          pt: { xs: 4, sm: 5 },
          pb: 8,
          color: '#ffffff',
          background: 'linear-gradient(135deg, #01579b 0%, #1976d2 60%, #039be5 100%)',
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            right: { xs: -40, md: 24 },
            top: '50%',
            transform: 'translateY(-50%)',
            width: { xs: 220, md: 420 },
            height: { xs: 160, md: 260 },
            pointerEvents: 'none',
            opacity: 0.95,
          }}
        >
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
        </Box>
        <Box sx={{ position: 'relative', maxWidth: 700 }}>
          <Typography
            sx={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.85, mb: 1 }}
          >
            codebro learning
          </Typography>
          <Typography sx={{ fontSize: { xs: 32, sm: 44 }, fontWeight: 400, lineHeight: 1.15 }}>
            Learn to solve problems
          </Typography>
          <Typography sx={{ fontSize: 16, opacity: 0.9, mt: 1.5, maxWidth: 620, lineHeight: 1.6 }}>
            Courses, topic lessons and the whole problem set in one place - pick a track, review
            what is due and keep the streak alive.
          </Typography>
        </Box>
      </Box>
      <Box
        sx={{
          position: 'relative',
          mt: '-40px',
          px: { xs: 2, sm: 4 },
          pb: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {COURSE_CARDS.map((card) => (
            <CourseCard key={card.href} {...card} />
          ))}
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'flex-start',
            flexWrap: { xs: 'wrap', lg: 'nowrap' },
          }}
        >
          <Box sx={{ flex: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
              <StatCard label="DUE TODAY" value={String(due)} hint="reviews waiting" />
              <StatCard
                label="STREAK"
                value={`${currentStreak(activity, today)}d`}
                hint={`best ${bestStreak(activity)} days`}
              />
              <StatCard label="SOLVED" value={String(solved.length)} hint={`of ${PROBLEM_SUMMARIES.length}`} />
              <StatCard label="PRO LESSONS" value={String(PRO_INDEX.length)} hint="imported write-ups" />
            </Box>
            <ReviewQueueCard />
          </Box>
          <Box
            sx={{
              width: { xs: '100%', lg: 340 },
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <ActivityCalendarCard />
            <ReadinessCard />
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

/* ------------------------------ pro sheet -------------------------------- */

function ProRow({
  lesson,
  review,
  onOpen,
}: {
  lesson: ProLessonSummary;
  review?: ReviewState;
  onOpen(): void;
}) {
  const today = todayKey();
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        px: 2,
        py: 1.1,
        cursor: 'pointer',
        borderBottom: `1px solid ${colors.borderSubtle}`,
        '&:hover': { backgroundColor: colors.hover },
      }}
    >
      <MenuBookIcon sx={{ fontSize: 16, color: colors.textMuted, flexShrink: 0 }} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          {lesson.title}
        </Typography>
        <Typography sx={{ fontSize: 10.5, color: colors.textMuted }}>
          {lesson.topic}
          {lesson.images ? ` · ${lesson.images} images` : ''}
          {lesson.problemSlug ? ' · linked problem' : ''}
          {' · '}
          <Box component="span" sx={{ color: review && isDue(review, today) ? colors.accent : undefined }}>
            {review ? dueLabel(review, today) : 'New'}
          </Box>
        </Typography>
      </Box>
      {lesson.problemSlug && <LinkIcon sx={{ fontSize: 14, color: colors.green }} />}
    </Box>
  );
}

/** The page chrome shared by the lesson and problem-library browsers. */
function BrowserPage({
  title,
  subtitle,
  toolbar,
  children,
}: {
  title: string;
  subtitle: string;
  toolbar: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box sx={{ px: { xs: 2, sm: 3 }, pt: 3, pb: 1.5 }}>
        <Typography sx={{ fontSize: 24, fontWeight: 400, color: colors.text }}>{title}</Typography>
        <Typography sx={{ fontSize: 14, color: colors.textSecondary, mt: 0.5 }}>{subtitle}</Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, px: { xs: 2, sm: 3 }, pb: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
        {toolbar}
      </Box>
      {children}
    </Box>
  );
}

function ProBrowser() {
  const navigate = useNavigate();
  const reviews = useAppStore((state) => state.reviews);
  const topics = useMemo(() => proTopics(), []);
  const [topic, setTopic] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const lessons = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (topic ? proLessonsOf(topic) : PRO_INDEX).filter(
      (lesson) => !term || lesson.title.toLowerCase().includes(term) || lesson.topic.toLowerCase().includes(term),
    );
  }, [topic, query]);

  return (
    <BrowserPage
      title="Lessons"
      subtitle="Topic write-ups for interview problems, grouped by subject."
      toolbar={
        <>
          <SearchBar
            width={{ xs: '100%', sm: 280 }}
            value={query}
            onChange={setQuery}
            placeholder="Search lessons"
          >
            <TopicTags
              topics={topics.map((entry) => [entry.label, entry.count])}
              active={topics.find((entry) => entry.slug === topic)?.label ?? null}
              onSelect={(label) =>
                setTopic(label === null ? null : (topics.find((entry) => entry.label === label)?.slug ?? null))
              }
              allLabel="All topics"
              sx={{ px: 0, pb: 0, flex: 1, minWidth: 0 }}
            />
          </SearchBar>
        </>
      }
    >
      <Box sx={{ flex: 1, minHeight: 0, px: { xs: 2, sm: 3 }, pb: 2 }}>
        <Box sx={{ height: '100%', overflowY: 'auto', borderRadius: '8px', backgroundColor: colors.panel, boxShadow: cardShadow }}>
          {lessons.map((lesson) => (
            <ProRow
              key={lesson.id}
              lesson={lesson}
              review={reviews[lesson.id]}
              onOpen={() =>
                void navigate({ to: '/learning/lessons/$slug', params: { slug: proRouteSlug(lesson) } })
              }
            />
          ))}
          {lessons.length === 0 && (
            <Typography sx={{ p: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
              No lessons match.
            </Typography>
          )}
        </Box>
      </Box>
    </BrowserPage>
  );
}



/* ----------------------------- ultra sheet ------------------------------- */

function UltraRow({ problem, solved, onOpen }: { problem: ProblemSummary; solved: boolean; onOpen(): void }) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen();
        }
      }}
      sx={{
        height: 42,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 2,
        cursor: 'pointer',
        borderBottom: `1px solid ${colors.borderSubtle}`,
        '&:hover': { backgroundColor: colors.hover },
      }}
    >
      <Box sx={{ width: 16, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        {solved && <CheckCircleIcon sx={{ fontSize: 15, color: colors.green }} />}
      </Box>
      <Typography sx={{ flex: 1, minWidth: 0, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {problem.displayId ?? problem.id}. {problem.title}
      </Typography>
      <Typography sx={{ display: { xs: 'none', md: 'block' }, width: 150, fontSize: 11, color: colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flexShrink: 0 }}>
        {problem.tags?.[0] ?? ''}
      </Typography>
      <Typography
        sx={{ width: 54, textAlign: 'right', fontSize: 11.5, fontWeight: 600, flexShrink: 0, color: difficultyColor(problem.difficulty) }}
      >
        {problem.difficulty}
      </Typography>
    </Box>
  );
}

function UltraBrowser() {
  const solved = useAppStore((state) => state.solved);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return PROBLEM_SUMMARIES;
    return PROBLEM_SUMMARIES.filter(
      (problem) =>
        problem.title.toLowerCase().includes(term) ||
        problem.slug.includes(term) ||
        (problem.tags ?? []).some((tag) => tag.toLowerCase().includes(term)),
    );
  }, [query]);

  return (
    <BrowserPage
      title="Problem library"
      subtitle="Browse the full problem set and open any problem in the workspace."
      toolbar={
        <>
          <SearchBar value={query} onChange={setQuery} placeholder="Search problems">
            <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>{filtered.length} problems</Typography>
          </SearchBar>
        </>
      }
    >
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', px: { xs: 2, sm: 3 }, pb: 2 }}>
        <Box sx={{ flex: 1, minHeight: 0, borderRadius: '8px', backgroundColor: colors.panel, boxShadow: cardShadow, overflow: 'hidden' }}>
          <VirtualList
            items={filtered}
            rowHeight={42}
            rowKey={(problem) => problem.id}
            renderRow={(problem) => (
              <UltraRow
                problem={problem}
                solved={solvedSet.has(problem.id)}
                onOpen={() =>
                  void navigate({ to: '/learning/library/$slug', params: { slug: problem.slug } })
                }
              />
            )}
            empty={
              <Typography sx={{ p: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
                No problems match.
              </Typography>
            }
          />
        </Box>
      </Box>
    </BrowserPage>
  );
}

/* ----------------------------- pro lesson -------------------------------- */

/** The lesson's playground pane, or the pointer to a linked problem when there is none. */
function LessonPlayground({ problem }: { problem?: Problem }) {
  if (!problem) {
    return (
      <Box sx={{ p: 2.5 }}>
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>
          This lesson has no runnable problem yet. Read the lesson, or open the linked problem when
          one is available.
        </Typography>
      </Box>
    );
  }
  return <PlaygroundPane problem={problem} />;
}

/** The mobile bottom-nav tabs of a lesson: the write-up pane and the playground. */
type LessonMobileTab = 'lesson' | 'playground';

/** The lesson panel's tabs: the write-up and the notes, like the problem panel's tab row. */
type LessonPaneTab = 'lesson' | 'notes';

const LESSON_TABS = [
  { id: 'lesson', label: 'Lesson', Icon: MenuBookIcon },
  { id: 'notes', label: 'Notes', Icon: StickyNote2OutlinedIcon },
] as const satisfies readonly PaneTab<LessonPaneTab>[];

/** The lesson's left pane: the write-up and the notes behind one tab row, like the problem panel's. */
function LessonPanel({
  lesson,
  summary,
  corpusSummary,
  noteKey,
  tab,
  onTabChange,
  revealed,
  onReveal,
  onHide,
  onPractice,
  onOpen,
}: {
  lesson?: ProLesson;
  summary?: ProLessonSummary;
  corpusSummary?: ProblemSummary;
  noteKey: string;
  tab: LessonPaneTab;
  onTabChange(tab: LessonPaneTab): void;
  revealed: boolean;
  onReveal(): void;
  onHide(): void;
  onPractice(): void;
  onOpen(id: number): void;
}) {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <PaneTabs tabs={LESSON_TABS} tab={tab} onChange={onTabChange} />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {tab === 'lesson' ? (
          <LessonColumn
            lesson={lesson}
            summary={summary}
            corpusSummary={corpusSummary}
            revealed={revealed}
            onReveal={onReveal}
            onHide={onHide}
            onPractice={onPractice}
            onOpen={onOpen}
          />
        ) : (
          <NotesPane noteKey={noteKey} />
        )}
      </Box>
    </Box>
  );
}

function LessonIntro({
  lesson,
  summary,
  corpusSummary,
  onOpen,
}: {
  lesson?: ProLesson;
  summary?: ProLessonSummary;
  corpusSummary?: ProblemSummary;
  onOpen(id: number): void;
}) {
  return (
    <>
      <Typography sx={{ fontSize: 20, fontWeight: 700 }}>
        {lesson?.title ?? summary?.title ?? 'Lesson'}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75, mb: 2 }}>
        <Chip
          label={lesson?.topic ?? summary?.topic ?? 'Pro'}
          size="small"
          sx={{ height: 22, fontSize: 11, backgroundColor: colors.panelAlt }}
        />
        {corpusSummary && (
          <Button
            size="small"
            startIcon={<LinkIcon sx={{ fontSize: '14px !important' }} />}
            onClick={() => onOpen(corpusSummary.id)}
            sx={{ height: 24, fontSize: 11, color: colors.green }}
          >
            {corpusSummary.title}
          </Button>
        )}
      </Box>
    </>
  );
}

/** The lesson body: problem first, worked solution behind an explicit reveal. */
function LessonBody({
  lesson,
  revealed,
  onReveal,
  onHide,
  onPractice,
}: {
  lesson: ProLesson;
  revealed: boolean;
  onReveal(): void;
  onHide(): void;
  onPractice(): void;
}) {
  const parts = useMemo(() => lessonParts(lesson.markdown), [lesson.markdown]);
  const renderCode = (code: string, language: string) => (
    <ReadOnlyCode code={code} language={language || undefined} />
  );

  return (
    <>
      <Markdown text={sectionsMarkdown(parts.prompt)} renderCode={renderCode} />
      {parts.solution.length > 0 &&
        (revealed ? (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 700, flex: 1 }}>Worked solution</Typography>
              <Button size="small" onClick={onHide} sx={{ height: 24, fontSize: 11 }}>
                Hide
              </Button>
            </Box>
            <Markdown text={sectionsMarkdown(parts.solution)} renderCode={renderCode} />
          </Box>
        ) : (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              border: `1px dashed ${colors.border}`,
              backgroundColor: colors.panelAlt,
            }}
          >
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Try it before you peek</Typography>
            <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 0.5, mb: 1.25 }}>
              Write your approach in the playground (or say it out loud), then reveal the solution.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Button
                size="small"
                variant="contained"
                disableElevation
                startIcon={<VisibilityIcon sx={{ fontSize: '16px !important' }} />}
                onClick={onReveal}
                sx={{ height: 28, fontSize: 11.5, backgroundColor: colors.accent, color: colors.onAccent }}
              >
                Reveal solution
              </Button>
              <Button
                size="small"
                startIcon={<PlayCircleOutlineIcon sx={{ fontSize: '16px !important' }} />}
                onClick={onPractice}
                sx={{ height: 28, fontSize: 11.5 }}
              >
                Practice in playground
              </Button>
            </Box>
          </Box>
        ))}
    </>
  );
}

/** The lesson write-up column: intro, body and review bar in one scroll. */
function LessonColumn({
  lesson,
  summary,
  corpusSummary,
  revealed,
  onReveal,
  onHide,
  onPractice,
  onOpen,
}: {
  lesson?: ProLesson;
  summary?: ProLessonSummary;
  corpusSummary?: ProblemSummary;
  revealed: boolean;
  onReveal(): void;
  onHide(): void;
  onPractice(): void;
  onOpen(id: number): void;
}) {
  return (
    <Box sx={{ height: '100%', overflowY: 'auto', px: { xs: 2, md: 3 }, py: 2.5 }}>
      <LessonIntro lesson={lesson} summary={summary} corpusSummary={corpusSummary} onOpen={onOpen} />
      {lesson ? (
        <>
          <LessonBody
            lesson={lesson}
            revealed={revealed}
            onReveal={onReveal}
            onHide={onHide}
            onPractice={onPractice}
          />
          <LessonReviewBar reviewKey={lesson.id} />
        </>
      ) : (
        <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>Loading lesson…</Typography>
      )}
    </Box>
  );
}

/** One Pro lesson at `/learning/lessons/<slug>`. */
export function ProLesson({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const summary = proLessonByRouteSlug(slug);
  const [lesson, setLesson] = useState<ProLesson>();
  const [revealed, setRevealed] = useState(false);
  const [paneTab, setPaneTab] = useState<LessonPaneTab>('lesson');
  const [mobileTab, setMobileTab] = useState<LessonMobileTab>('lesson');
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    if (!summary) {
      void navigate({ href: '/learning/lessons', replace: true });
      return undefined;
    }
    setLesson(undefined);
    setRevealed(false);
    let active = true;
    void loadProLesson(summary.id).then((loaded) => {
      if (active) setLesson(loaded);
    });
    return () => {
      active = false;
    };
  }, [summary, navigate]);

  const corpus = useCorpusProblem(lesson?.problemSlug);
  const problem = corpus.problem ?? lesson?.lessonProblem;
  const corpusSummary = lesson?.problemSlug
    ? PROBLEM_SUMMARIES.find((entry) => entry.slug === lesson.problemSlug)
    : undefined;
  const open = useOpenProblem();

  // "Practice in playground" opens the playground pane on mobile; on desktop it is always visible.
  const openPlayground = () => setMobileTab('playground');

  const noteKey = lesson?.id ?? summary?.id ?? slug;
  const lessonPanel = (
    <LessonPanel
      lesson={lesson}
      summary={summary}
      corpusSummary={corpusSummary}
      noteKey={noteKey}
      tab={paneTab}
      onTabChange={setPaneTab}
      revealed={revealed}
      onReveal={() => setRevealed(true)}
      onHide={() => setRevealed(false)}
      onPractice={openPlayground}
      onOpen={open}
    />
  );

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar
        active="learn"
        right={
          <Button
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: '16px !important' }} />}
            onClick={() => void navigate({ href: '/learning/lessons' })}
            sx={{ height: 28, px: 1.25, fontSize: 12, color: colors.textSecondary }}
          >
            Lessons
          </Button>
        }
      />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {isMobile ? (
          <MobileWorkspace<LessonMobileTab>
            tab={mobileTab}
            onTabChange={setMobileTab}
            panes={[
              { id: 'lesson', label: 'Lesson', Icon: MenuBookIcon, content: lessonPanel },
              {
                id: 'playground',
                label: 'Playground',
                Icon: CodeIcon,
                content: <LessonPlayground problem={problem} />,
              },
            ]}
          />
        ) : (
          <PanelGroup direction="horizontal" autoSaveId="codebro-learn-lesson" style={{ height: '100%' }}>
            <Panel defaultSize={52} minSize={28} style={{ overflow: 'hidden' }}>
              {lessonPanel}
            </Panel>
            <ResizeHandle axis="x" />
            <Panel minSize={28} style={{ overflow: 'hidden' }}>
              <LessonPlayground problem={problem} />
            </Panel>
          </PanelGroup>
        )}
      </Box>
    </Box>
  );
}

/* --------------------------------- pages --------------------------------- */

export function LearnHubPage() {
  return (
    <LearnShell tab="today">
      <LearnHub />
    </LearnShell>
  );
}

export function ProBrowserPage() {
  return (
    <LearnShell tab="pro">
      <ProBrowser />
    </LearnShell>
  );
}

export function CodeLingoPage() {
  return (
    <LearnShell tab="codelingo">
      <CodeLingoCoursesPage />
    </LearnShell>
  );
}

export function UltraBrowserPage() {
  return (
    <LearnShell tab="ultra">
      <UltraBrowser />
    </LearnShell>
  );
}
