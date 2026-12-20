/**
 * The knowledge base: a hub with today's reviews and progress, the Pro sheet
 * imported from 191_Codes and the Ultra sheet over the whole corpus.
 *
 * Every selection is a URL: `/learn/pro/<slug>` opens a lesson and
 * `/learn/ultra/<slug>` opens a corpus problem. A Pro lesson is a resizable
 * split: the cleaned lesson on the left (problem first, solution behind a
 * reveal) and a tabbed pane on the right with the playground and notes.
 */
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LinkIcon from '@mui/icons-material/Link';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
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
import { colors } from '../theme';
import type { Problem, ProblemSummary } from '../types';
import ActivityCalendarCard from './ActivityCalendarCard';
import { CodeLingoPath } from './CodeLingo';
import LessonReviewBar from './LessonReviewBar';
import { Markdown } from './markdown';
import NotesPane from './NotesPane';
import PlaygroundPane from './PlaygroundPane';
import { ProblemSearchField, difficultyColor } from './problem-filters';
import ReadOnlyCode from './ReadOnlyCode';
import ReviewQueueCard from './ReviewQueueCard';
import SearchBar from './SearchBar';
import { ResizeHandle } from './SplitLayout';
import TopBar from './TopBar';
import { useCorpusProblem } from './use-corpus-problem';
import VirtualList from './VirtualList';

type LearnTab = 'today' | 'codelingo' | 'pro' | 'ultra';

/** The URL of each hub tab. */
const TAB_HREF: Record<LearnTab, string> = {
  today: '/learn',
  codelingo: '/learn/codelingo',
  pro: '/learn/pro',
  ultra: '/learn/ultra',
};

const CARD_SX = {
  p: 2,
  borderRadius: 2,
  backgroundColor: colors.panel,
  border: `1px solid ${colors.border}`,
} as const;

/* --------------------------------- shell --------------------------------- */

/** The shared hub chrome: top bar and the URL-backed sheet tabs. */
function LearnShell({ tab, children }: { tab: LearnTab; children: ReactNode }) {
  const navigate = useNavigate();
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar active="learn" />
      <Tabs
        value={tab}
        onChange={(_event, value: LearnTab) => void navigate({ href: TAB_HREF[value] })}
        sx={{ minHeight: 38, flexShrink: 0, borderBottom: `1px solid ${colors.border}` }}
      >
        <Tab value="today" label="Today" sx={{ minHeight: 38, fontSize: 12.5 }} />
        <Tab value="codelingo" label="CodeLingo" sx={{ minHeight: 38, fontSize: 12.5 }} />
        <Tab value="pro" label={`Pro · ${PRO_INDEX.length}`} sx={{ minHeight: 38, fontSize: 12.5 }} />
        <Tab
          value="ultra"
          label={`Ultra · ${PROBLEM_SUMMARIES.length}`}
          sx={{ minHeight: 38, fontSize: 12.5 }}
        />
      </Tabs>
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: tab === 'today' || tab === 'codelingo' ? 'auto' : 'hidden',
        }}
      >
        {children}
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
                  label === 'Retention' ? colors.green : label === 'Consistency' ? colors.orange : colors.blue,
              },
            }}
          />
        </Box>
      ))}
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
    <Box sx={{ display: 'flex', gap: 2, p: 2, alignItems: 'flex-start', flexWrap: { xs: 'wrap', lg: 'nowrap' } }}>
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
      <Box sx={{ width: { xs: '100%', lg: 340 }, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <ActivityCalendarCard />
        <ReadinessCard />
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
          <Box component="span" sx={{ color: review && isDue(review, today) ? colors.orange : undefined }}>
            {review ? dueLabel(review, today) : 'New'}
          </Box>
        </Typography>
      </Box>
      {lesson.problemSlug && <LinkIcon sx={{ fontSize: 14, color: colors.green }} />}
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
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Box sx={{ display: 'flex', gap: 1, px: 2, py: 1.25, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box sx={{ width: { xs: '100%', sm: 280 } }}>
          <ProblemSearchField value={query} onChange={setQuery} />
        </Box>
        <Box sx={{ display: 'flex', gap: 0.5, overflowX: 'auto', flex: 1, minWidth: 0 }}>
          <Chip label="All topics" size="small" onClick={() => setTopic(null)} sx={topicChipSx(topic === null)} />
          {topics.map((entry) => (
            <Chip
              key={entry.slug}
              label={`${entry.label} (${entry.count})`}
              size="small"
              onClick={() => setTopic(topic === entry.slug ? null : entry.slug)}
              sx={topicChipSx(topic === entry.slug)}
            />
          ))}
        </Box>
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {lessons.map((lesson) => (
          <ProRow
            key={lesson.id}
            lesson={lesson}
            review={reviews[lesson.id]}
            onOpen={() =>
              void navigate({ to: '/learn/pro/$slug', params: { slug: proRouteSlug(lesson) } })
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
  );
}

/** The chip styling shared by topic filters. */
function topicChipSx(selected: boolean) {
  return {
    height: 24,
    fontSize: 11.5,
    fontWeight: 600,
    flexShrink: 0,
    color: selected ? colors.bg : colors.textSecondary,
    backgroundColor: selected ? colors.orange : 'transparent',
    border: `1px solid ${selected ? colors.orange : colors.border}`,
    '&:hover': { backgroundColor: selected ? colors.orange : colors.hover },
  } as const;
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
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <SearchBar value={query} onChange={setQuery}>
        <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>{filtered.length} problems</Typography>
      </SearchBar>
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
        <VirtualList
          items={filtered}
          rowHeight={42}
          rowKey={(problem) => problem.id}
          renderRow={(problem) => (
            <UltraRow
              problem={problem}
              solved={solvedSet.has(problem.id)}
              onOpen={() =>
                void navigate({ to: '/learn/ultra/$slug', params: { slug: problem.slug } })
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
  );
}

/* ----------------------------- pro lesson -------------------------------- */

function LessonSidePane({
  problem,
  noteKey,
  tab,
  onTabChange,
}: {
  problem?: Problem;
  noteKey: string;
  tab: 'playground' | 'notes';
  onTabChange(tab: 'playground' | 'notes'): void;
}) {
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Tabs
        value={tab}
        onChange={(_event, value) => onTabChange(value)}
        sx={{ minHeight: 34, flexShrink: 0, borderBottom: `1px solid ${colors.border}` }}
      >
        <Tab value="playground" label="Playground" sx={{ minHeight: 34, fontSize: 12 }} />
        <Tab value="notes" label="Notes" sx={{ minHeight: 34, fontSize: 12 }} />
      </Tabs>
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {tab === 'playground' ? (
          problem ? (
            <PlaygroundPane problem={problem} />
          ) : (
            <Box sx={{ p: 2.5 }}>
              <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>
                This lesson has no runnable problem yet. Read the code on the left, or open the linked
                problem when one is available.
              </Typography>
            </Box>
          )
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
                sx={{ height: 28, fontSize: 11.5, backgroundColor: colors.orange, color: colors.bg }}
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

/** One Pro lesson at `/learn/pro/<slug>`. */
export function ProLesson({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const summary = proLessonByRouteSlug(slug);
  const [lesson, setLesson] = useState<ProLesson>();
  const [revealed, setRevealed] = useState(false);
  const [paneTab, setPaneTab] = useState<'playground' | 'notes'>('playground');

  useEffect(() => {
    if (!summary) {
      void navigate({ href: '/learn/pro', replace: true });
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

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <TopBar
        active="learn"
        right={
          <Button
            size="small"
            startIcon={<ArrowBackIcon sx={{ fontSize: '16px !important' }} />}
            onClick={() => void navigate({ href: '/learn/pro' })}
            sx={{ height: 28, px: 1.25, fontSize: 12, color: colors.textSecondary }}
          >
            Pro lessons
          </Button>
        }
      />
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <PanelGroup direction="horizontal" autoSaveId="codebro-learn-lesson" style={{ height: '100%' }}>
          <Panel defaultSize={52} minSize={28} style={{ overflow: 'hidden' }}>
            <Box sx={{ height: '100%', overflowY: 'auto', px: { xs: 2, md: 3 }, py: 2.5 }}>
              <LessonIntro lesson={lesson} summary={summary} corpusSummary={corpusSummary} onOpen={open} />
              {lesson ? (
                <>
                  <LessonBody
                    lesson={lesson}
                    revealed={revealed}
                    onReveal={() => setRevealed(true)}
                    onHide={() => setRevealed(false)}
                    onPractice={() => setPaneTab('playground')}
                  />
                  <LessonReviewBar reviewKey={lesson.id} />
                </>
              ) : (
                <Typography sx={{ fontSize: 12.5, color: colors.textMuted }}>Loading lesson…</Typography>
              )}
            </Box>
          </Panel>
          <ResizeHandle axis="x" />
          <Panel minSize={28} style={{ overflow: 'hidden' }}>
            <LessonSidePane
              problem={problem}
              noteKey={lesson?.id ?? summary?.id ?? slug}
              tab={paneTab}
              onTabChange={setPaneTab}
            />
          </Panel>
        </PanelGroup>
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
      <CodeLingoPath />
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
