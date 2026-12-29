/** One topic lesson at /learning/lessons/<slug>. */
import CodeIcon from '@mui/icons-material/Code';
import LinkIcon from '@mui/icons-material/Link';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import StickyNote2OutlinedIcon from '@mui/icons-material/StickyNote2Outlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Box, Button, Chip, Typography, useMediaQuery } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { Panel, PanelGroup } from 'react-resizable-panels';
import { loadLesson, lessonByRouteSlug, type Lesson, type LessonSummary } from '../data/learn';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { lessonParts, sectionsMarkdown } from '../learn/lesson';
import { useOpenProblem } from '../navigation';
import { colors, theme } from '../theme';
import type { Problem, ProblemSummary } from '../types';
import LessonReviewBar from './LessonReviewBar';
import { Markdown } from './markdown';
import MobileWorkspace from './MobileWorkspace';
import NotesPane from './NotesPane';
import { PaneTabs, type PaneTab } from './PaneTabs';
import PlaygroundPane from './PlaygroundPane';
import ReadOnlyCode from './ReadOnlyCode';
import { ResizeHandle } from './SplitLayout';
import TopBar from './TopBar';
import { useCorpusProblem } from './use-corpus-problem';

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
  lesson?: Lesson;
  summary?: LessonSummary;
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
  lesson?: Lesson;
  summary?: LessonSummary;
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
  lesson: Lesson;
  revealed: boolean;
  onReveal(): void;
  onHide(): void;
  onPractice(): void;
}) {
  const parts = useMemo(() => lessonParts(lesson.markdown), [lesson.markdown]);
  // Line numbers only for language-tagged code: example and diagram fences
  // render without them, like the Editorial tab.
  const renderCode = (code: string, language: string) => (
    <ReadOnlyCode
      code={code}
      language={language || undefined}
      lineNumbers={language !== '' && language !== 'text'}
    />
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
  lesson?: Lesson;
  summary?: LessonSummary;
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

/** One lesson at `/learning/lessons/<slug>`. */
export function LessonPage({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const summary = lessonByRouteSlug(slug);
  const [lesson, setLesson] = useState<Lesson>();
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
    void loadLesson(summary.id).then((loaded) => {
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
      <TopBar active="learn" />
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
