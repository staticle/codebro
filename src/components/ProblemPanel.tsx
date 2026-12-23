import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import HistoryIcon from '@mui/icons-material/History';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StickyNote2OutlinedIcon from '@mui/icons-material/StickyNote2Outlined';
import ThumbDownOffAltIcon from '@mui/icons-material/ThumbDownOffAlt';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import { Box, Button, ButtonBase, Chip, Snackbar, Tooltip, Typography } from '@mui/material';
import { memo, useEffect, useMemo, useState, type ElementType, type ReactNode } from 'react';
import { groupLabel } from '../groups';
import { dueLabel } from '../learn/srs';
import { LANGUAGES, languageLabel } from '../languages';
import { colors } from '../theme';
import type { Difficulty, LanguageId, Problem } from '../types';
import GradeButtons from './GradeButtons';
import { inlineCodeSx, Markdown, renderRich } from './markdown';
import NotesPane from './NotesPane';
import SolutionViewer from './SolutionViewer';
import EditorialNotes from './EditorialNotes';
import { hasEditorial } from '../data/editorials';
import { proLessonForProblem } from '../data/learn';
import { useReviewSession } from './use-review-session';

/** The extra option a tab-driven navigation needs when it corrects the URL. */
export interface ChangeOptions {
  replace?: boolean;
}

interface ProblemPanelProps {
  problem: Problem;
  solved: boolean;
  language: LanguageId;
  /** The requested panel tab; an unknown one falls back to Description. */
  tab: string;
  /** The requested solution language, when the URL names one. */
  solutionLanguage?: string;
  onTabChange(tab: TabId, options?: ChangeOptions): void;
  onSolutionLanguageChange(language: LanguageId, options?: ChangeOptions): void;
  onUseSolution(language: LanguageId, code: string): void;
  onRunSolution(language: LanguageId, code: string): void;
}

const tagChipSx = {
  height: 22,
  fontSize: 11.5,
  fontWeight: 500,
  borderRadius: 1,
  color: colors.textSecondary,
  backgroundColor: colors.panelAlt,
  border: `1px solid ${colors.borderSubtle}`,
  '& .MuiChip-icon': { ml: 0.75, mr: -0.25, fontSize: 13, color: 'inherit' },
} as const;

const TAB_ITEMS = [
  { id: 'description', label: 'Description', Icon: DescriptionOutlinedIcon },
  { id: 'editorial', label: 'Editorial', Icon: ArticleOutlinedIcon },
  { id: 'solutions', label: 'Solutions', Icon: LightbulbOutlinedIcon },
  { id: 'submissions', label: 'Submissions', Icon: HistoryIcon },
  { id: 'review', label: 'Review', Icon: AutorenewIcon },
  { id: 'notes', label: 'Notes', Icon: StickyNote2OutlinedIcon },
] as const;

type TabItem = (typeof TAB_ITEMS)[number];

/** The tabs a problem shows: Editorial only when a local editorial or a Pro lesson covers it. */
function tabsFor(problem: Problem): readonly TabItem[] {
  return TAB_ITEMS.filter(
    ({ id }) =>
      id !== 'editorial' || hasEditorial(problem.slug) || Boolean(proLessonForProblem(problem.slug)),
  );
}
export type TabId = TabItem['id'];
type EmptyTabId = Exclude<TabId, 'description' | 'review'>;

function difficultyColor(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'Easy':
      return colors.easy;
    case 'Medium':
      return colors.medium;
    case 'Hard':
      return colors.hard;
  }
}

function topicForType(type: string): string | undefined {
  if (type.endsWith('[]')) return 'Array';
  if (type === 'string') return 'String';
  if (type === 'number') return 'Math';
  return undefined;
}

function topicsFor(problem: Problem): string[] {
  const topics = new Set<string>();
  for (const param of problem.params) {
    const topic = topicForType(param.type);
    if (topic) topics.add(topic);
  }
  if (topics.size === 0) topics.add('Algorithms');
  return Array.from(topics).slice(0, 3);
}

function hintFor(problem: Problem): string {
  const example = problem.examples[0];
  if (!example) return 'Re-read the description and walk through each example before optimizing.';
  return `Trace Example 1 first: for input ${example.input}, the expected output is ${example.output}. Check your pointers and edge cases against it.`;
}

function compact(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(value);
}

function ProblemTabs({
  tabs,
  tab,
  onChange,
}: {
  tabs: readonly TabItem[];
  tab: TabId;
  onChange(tab: TabId): void;
}) {
  return (
    <Box
      role="tablist"
      sx={{
        height: 38,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'stretch',
        px: 1,
        borderBottom: `1px solid ${colors.border}`,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 0 },
      }}
    >
      {tabs.map(({ id, label, Icon }) => (
        <ButtonBase
          key={id}
          role="tab"
          aria-selected={tab === id}
          onClick={() => {
            if (tab !== id) onChange(id);
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            px: 1.5,
            height: 38,
            flexShrink: 0,
            fontSize: 12.5,
            fontWeight: 500,
            color: tab === id ? colors.text : colors.textMuted,
            borderBottom: `2px solid ${tab === id ? colors.orange : 'transparent'}`,
            transition: 'color 120ms',
            '&:hover': { color: colors.text, backgroundColor: 'rgba(255, 255, 255, 0.03)' },
            '& svg': { fontSize: 15 },
          }}
        >
          <Icon />
          {label}
        </ButtonBase>
      ))}
    </Box>
  );
}

function TabEmptyState({ Icon, title, body }: { Icon: ElementType; title: string; body: string }) {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1,
        px: 4,
        textAlign: 'center',
        color: colors.textMuted,
      }}
    >
      <Icon sx={{ fontSize: 36, opacity: 0.5 }} />
      <Typography sx={{ fontSize: 14, fontWeight: 600, color: colors.textSecondary }}>{title}</Typography>
      <Typography sx={{ fontSize: 12.5, lineHeight: 1.6 }}>{body}</Typography>
    </Box>
  );
}

function EmptyTab({ tab, solved }: { tab: EmptyTabId; solved: boolean }) {
  if (tab === 'solutions') {
    return (
      <TabEmptyState
        Icon={LightbulbOutlinedIcon}
        title="Solutions"
        body="No community solutions yet. Share yours after you solve it."
      />
    );
  }
  return (
    <TabEmptyState
      Icon={HistoryIcon}
      title="Submissions"
      body={
        solved
          ? 'Accepted. Your latest submission passed every test case.'
          : 'No submissions yet. Run your code and submit when you are ready.'
      }
    />
  );
}

/** The verified solutions for one problem, keyed by language. */
function solutionsFor(problem: Problem): [LanguageId, string][] {
  const assets = problem.languages ?? {};
  return LANGUAGES.flatMap(({ id }) => {
    const solution = assets[id]?.solution;
    if (!solution) return [];
    // `python` is an alias of `python3` in ingested problems; one chip is enough.
    if (id === 'python' && assets.python3?.solution === solution) return [];
    return [[id, solution]] as [LanguageId, string][];
  });
}

const solutionChipSx = {
  height: 24,
  fontSize: 11.5,
  borderRadius: 1,
  color: colors.textSecondary,
  backgroundColor: colors.panelAlt,
  border: `1px solid ${colors.borderSubtle}`,
  '&:hover': { backgroundColor: colors.hover, color: colors.text },
} as const;

/** Published solutions: pick a language, read the code, copy or run it. */
function SolutionsTab({
  problem,
  language,
  solutionLanguage,
  onSolutionLanguageChange,
  solved,
  onUse,
  onRun,
}: {
  problem: Problem;
  language: LanguageId;
  solutionLanguage?: string;
  onSolutionLanguageChange(language: LanguageId, options?: ChangeOptions): void;
  solved: boolean;
  onUse(language: LanguageId, code: string): void;
  onRun(language: LanguageId, code: string): void;
}) {
  const entries = useMemo(() => solutionsFor(problem), [problem]);
  // The URL wins when it names a published language; otherwise the editor's
  // language (or the first published one) is the default.
  const fallback = entries.some(([id]) => id === language) ? language : entries[0]?.[0] ?? language;
  const selected = entries.find(([id]) => id === solutionLanguage)?.[0] ?? fallback;

  // Keep the URL specific: `/solutions` and stale languages become the
  // language actually shown, without adding a history entry.
  useEffect(() => {
    if (entries.length && solutionLanguage !== selected) {
      onSolutionLanguageChange(selected, { replace: true });
    }
  }, [entries, solutionLanguage, selected, onSolutionLanguageChange]);

  if (!entries.length) return <EmptyTab tab="solutions" solved={solved} />;
  const [current, code] = entries.find(([id]) => id === selected) ?? entries[0];

  return (
    <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 0.75,
          px: 1.5,
          py: 1.25,
          maxHeight: 104,
          overflowY: 'auto',
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        {entries.map(([id]) => (
          <Chip
            key={id}
            label={languageLabel(id)}
            size="small"
            onClick={() => {
              if (id !== current) onSolutionLanguageChange(id);
            }}
            sx={
              id === current
                ? {
                    ...solutionChipSx,
                    color: colors.orange,
                    backgroundColor: 'rgba(255, 161, 22, 0.12)',
                    borderColor: 'rgba(255, 161, 22, 0.35)',
                  }
                : solutionChipSx
            }
          />
        ))}
      </Box>
      <Box sx={{ flex: 1, minHeight: 0, p: 1.5 }}>
        <SolutionViewer language={current} code={code} />
      </Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 1.25,
          borderTop: `1px solid ${colors.border}`,
        }}
      >
        <Button
          size="small"
          variant="contained"
          startIcon={<PlayArrowIcon />}
          onClick={() => onRun(current, code)}
          sx={{
            textTransform: 'none',
            fontSize: 12.5,
            backgroundColor: colors.orange,
            color: colors.onAccent,
            '&:hover': { backgroundColor: colors.orange, filter: 'brightness(1.1)' },
          }}
        >
          Run
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<ContentCopyIcon />}
          onClick={() => onUse(current, code)}
          sx={{
            textTransform: 'none',
            fontSize: 12.5,
            color: colors.textSecondary,
            borderColor: colors.border,
            '&:hover': { borderColor: colors.textMuted, color: colors.text },
          }}
        >
          Use in editor
        </Button>
      </Box>
    </Box>
  );
}

function ProblemHeading({ problem, solved }: { problem: Problem; solved: boolean }) {
  const difficulty = difficultyColor(problem.difficulty);
  return (
    <>
      <Typography
        component="h1"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          fontSize: 18,
          fontWeight: 600,
          lineHeight: 1.4,
          color: colors.text,
        }}
      >
        {problem.displayId ?? problem.id}. {problem.title}
        {solved && <CheckCircleIcon aria-label="Solved" sx={{ fontSize: 18, color: colors.green }} />}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
        <Chip
          label={problem.difficulty}
          size="small"
          sx={{
            height: 24,
            borderRadius: 1,
            fontSize: 11.5,
            fontWeight: 600,
            color: difficulty,
            // 8% rather than 12%: the tint must stay dark enough for the
            // difficulty color to clear 4.5:1 as small text.
            backgroundColor: `${difficulty}14`,
          }}
        />
        {groupLabel(problem.group) && (
          <Chip
            label={groupLabel(problem.group)}
            size="small"
            sx={{
              height: 24,
              borderRadius: 1,
              fontSize: 11.5,
              fontWeight: 500,
              color: colors.textSecondary,
              backgroundColor: colors.panelAlt,
              border: `1px solid ${colors.borderSubtle}`,
            }}
          />
        )}
      </Box>
    </>
  );
}

function ProblemChips({
  problem,
  hintOpen,
  onToggleHint,
}: {
  problem: Problem;
  hintOpen: boolean;
  onToggleHint(): void;
}) {
  const companies = problem.companies ?? [];
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
      {topicsFor(problem).map((topic) => (
        <Chip key={topic} label={topic} size="small" sx={tagChipSx} />
      ))}
      {companies.slice(0, 4).map((company) => (
        <Chip
          key={company}
          icon={<BusinessOutlinedIcon />}
          label={company}
          size="small"
          sx={tagChipSx}
        />
      ))}
      {companies.length > 4 && (
        <Tooltip title={companies.slice(4).join(', ')}>
          <Chip label={`+${companies.length - 4}`} size="small" sx={tagChipSx} />
        </Tooltip>
      )}
      <Chip
        icon={<LightbulbOutlinedIcon />}
        label="Hint"
        size="small"
        onClick={onToggleHint}
        sx={{
          ...tagChipSx,
          cursor: 'pointer',
          ...(hintOpen && {
            color: colors.medium,
            backgroundColor: 'rgba(255, 192, 30, 0.12)',
            borderColor: 'rgba(255, 192, 30, 0.35)',
          }),
        }}
      />
    </Box>
  );
}

function HintBox({ problem }: { problem: Problem }) {
  return (
    <Box
      sx={{
        mt: 1.25,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1,
        p: 1.25,
        borderRadius: 1,
        fontSize: 12.5,
        lineHeight: 1.6,
        color: colors.textSecondary,
        backgroundColor: 'rgba(255, 192, 30, 0.08)',
        border: '1px solid rgba(255, 192, 30, 0.25)',
      }}
    >
      <LightbulbOutlinedIcon sx={{ fontSize: 16, color: colors.medium, mt: 0.1 }} />
      <span>{hintFor(problem)}</span>
    </Box>
  );
}

function ExampleLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.8 }}>
      <Box component="span" sx={{ fontWeight: 600, color: colors.text }}>
        {label}:{' '}
      </Box>
      {children}
    </Box>
  );
}

function ExampleBlock({
  index,
  input,
  output,
  explanation,
}: {
  index: number;
  input: string;
  output: string;
  explanation?: string;
}) {
  return (
    <Box sx={{ mt: 1.75 }}>
      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: colors.text, mb: 0.5 }}>
        Example {index}:
      </Typography>
      <Box
        sx={{
          pl: 1.5,
          borderLeft: `3px solid ${colors.border}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
        }}
      >
        <ExampleLine label="Input">
          <Box component="code" sx={inlineCodeSx}>
            {input}
          </Box>
        </ExampleLine>
        <ExampleLine label="Output">
          <Box component="code" sx={inlineCodeSx}>
            {output}
          </Box>
        </ExampleLine>
        {explanation && <ExampleLine label="Explanation">{renderRich(explanation)}</ExampleLine>}
      </Box>
    </Box>
  );
}

function DescriptionBody({ problem, solved }: { problem: Problem; solved: boolean }) {
  const [hintOpen, setHintOpen] = useState(false);

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: { xs: 1.75, md: 2.5 }, py: 2 }}>
      <ProblemHeading problem={problem} solved={solved} />
      <ProblemChips
        problem={problem}
        hintOpen={hintOpen}
        onToggleHint={() => setHintOpen((open) => !open)}
      />
      {hintOpen && <HintBox problem={problem} />}
      <Markdown text={problem.description} sx={{ mt: 2 }} />
      {problem.examples.map((example, index) => (
        <ExampleBlock
          key={index}
          index={index + 1}
          input={example.input}
          output={example.output}
          explanation={example.explanation}
        />
      ))}
    </Box>
  );
}

function FooterAction({
  title,
  icon,
  label,
  active = false,
  onClick,
}: {
  title: string;
  icon: ReactNode;
  label?: string;
  active?: boolean;
  onClick?(): void;
}) {
  return (
    <Tooltip title={title}>
      <ButtonBase
        onClick={onClick}
        // No parentheses: axe strips parenthesized text before checking that
        // the visible label is part of the accessible name (WCAG 2.5.3).
        aria-label={label ? `${title}, ${label}` : title}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          px: 0.75,
          height: 26,
          flexShrink: 0,
          borderRadius: 1,
          color: active ? colors.orange : colors.textMuted,
          fontSize: 11.5,
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
          '& svg': { fontSize: 15 },
        }}
      >
        {icon}
        {label && <span>{label}</span>}
      </ButtonBase>
    </Tooltip>
  );
}

function OnlineLabel({ count }: { count: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, pr: 0.5, flexShrink: 0 }}>
      <Box sx={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: colors.green }} />
      <Typography sx={{ fontSize: 11.5, color: colors.textSecondary }}>{count} Online</Typography>
    </Box>
  );
}

function EngagementFooter({ problem }: { problem: Problem }) {
  const [starred, setStarred] = useState(false);
  const [copied, setCopied] = useState(false);
  const likes = 3200 + problem.id * 731;
  const dislikes = 130 + problem.id * 37;
  const comments = 280 + problem.id * 53;
  const online = 320 + problem.id * 29;

  const share = () => {
    const pending = navigator.clipboard?.writeText(window.location.href);
    if (pending) void pending.then(() => setCopied(true)).catch(() => setCopied(true));
    else setCopied(true);
  };

  return (
    <Box
      sx={{
        height: 36,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 0.25,
        px: 1,
        borderTop: `1px solid ${colors.border}`,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 0 },
      }}
    >
      <FooterAction title="Like" icon={<ThumbUpOffAltIcon />} label={compact(likes)} />
      <FooterAction title="Dislike" icon={<ThumbDownOffAltIcon />} label={compact(dislikes)} />
      <FooterAction title="Comments" icon={<ChatBubbleOutlineIcon />} label={compact(comments)} />
      <FooterAction
        title={starred ? 'Unstar problem' : 'Star problem'}
        icon={starred ? <StarIcon /> : <StarBorderIcon />}
        active={starred}
        onClick={() => setStarred((value) => !value)}
      />
      <FooterAction title="Share" icon={<ShareOutlinedIcon />} onClick={share} />
      <FooterAction title="Help" icon={<HelpOutlineIcon />} />
      <Box sx={{ flex: 1 }} />
      <OnlineLabel count={online} />
      <Snackbar
        open={copied}
        autoHideDuration={1600}
        onClose={() => setCopied(false)}
        message="Link copied to clipboard"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}

/** A problem's SM-2 schedule: add it, grade it, and see when it comes back. */
function ProblemReviewPanel({ problem }: { problem: Problem }) {
  const { reviews, grade, today } = useReviewSession();
  const key = `problem:${problem.id}`;
  const review = reviews[key];
  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2.5 }}>
      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Spaced repetition</Typography>
      <Typography sx={{ fontSize: 12, color: colors.textMuted, mt: 0.5, maxWidth: 520 }}>
        {review
          ? `${dueLabel(review, today)} · interval ${review.interval}d · ease ${review.ease.toFixed(2)}`
          : 'Not scheduled yet. Adding it here (or solving it) puts it in the daily review queue.'}
      </Typography>
      <Box sx={{ mt: 2, maxWidth: 360 }}>
        <GradeButtons onGrade={(value) => grade(key, value)} />
      </Box>
      <Typography sx={{ fontSize: 11, color: colors.textMuted, mt: 1 }}>
        {review
          ? `${review.reps} successful reps · ${review.lapses} lapses`
          : 'Grade after recalling the approach to start the schedule.'}
      </Typography>
    </Box>
  );
}

/** The body for one panel tab, kept out of ProblemPanel to stay readable. */
function TabContent({
  tab,
  problem,
  solved,
  language,
  solutionLanguage,
  onSolutionLanguageChange,
  onUseSolution,
  onRunSolution,
}: ProblemPanelProps & { tab: TabId }) {
  if (tab === 'description') {
    return (
      <>
        <DescriptionBody key={`description-${problem.id}`} problem={problem} solved={solved} />
        <EngagementFooter key={`footer-${problem.id}`} problem={problem} />
      </>
    );
  }
  if (tab === 'solutions') {
    return (
      <SolutionsTab
        key={`solutions-${problem.id}`}
        problem={problem}
        language={language}
        solutionLanguage={solutionLanguage}
        onSolutionLanguageChange={onSolutionLanguageChange}
        solved={solved}
        onUse={onUseSolution}
        onRun={onRunSolution}
      />
    );
  }
  if (tab === 'editorial') return <EditorialNotes problemSlug={problem.slug} />;
  if (tab === 'review') return <ProblemReviewPanel key={`review-${problem.id}`} problem={problem} />;
  if (tab === 'notes') {
    return (
      <Box sx={{ flex: 1, minHeight: 0 }}>
        <NotesPane noteKey={`problem:${problem.id}`} />
      </Box>
    );
  }
  return <EmptyTab tab={tab} solved={solved} />;
}

function ProblemPanel(props: ProblemPanelProps) {
  const { tab: requestedTab, onTabChange } = props;
  const tabs = useMemo(() => tabsFor(props.problem), [props.problem]);
  // A hand-edited tab in the URL falls back to Description, and the URL is
  // corrected in place.
  const tab = tabs.find((item) => item.id === requestedTab)?.id ?? 'description';

  useEffect(() => {
    if (requestedTab !== tab) onTabChange(tab, { replace: true });
  }, [requestedTab, tab, onTabChange]);

  return (
    <Box
      sx={{
        height: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: colors.panel,
      }}
    >
      <ProblemTabs tabs={tabs} tab={tab} onChange={onTabChange} />
      <TabContent {...props} tab={tab} />
    </Box>
  );
}

export default memo(ProblemPanel);
