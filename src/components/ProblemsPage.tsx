import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CodeIcon from '@mui/icons-material/Code';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FilterListIcon from '@mui/icons-material/FilterList';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  MenuItem,
  Popover,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Link } from '@tanstack/react-router';
import { useMemo, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { dailyProblem } from '../learn/daily';
import { todayKey } from '../learn/day';
import { PROBLEM_GROUPS } from '../groups';
import { useOpenProblem } from '../navigation';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import type { Difficulty, ProblemSummary } from '../types';
import ActivityCalendarCard from './ActivityCalendarCard';
import CompanyIcon from './CompanyIcon';
import EmptyWorkspace from './EmptyWorkspace';
import TopBar from './TopBar';
import VirtualList from './VirtualList';
import {
  CompanyFilter,
  EMPTY_FILTERS,
  ProblemSearchField,
  companyNames,
  difficultyColor,
  useFilteredProblems,
  type ProblemFilters,
} from './problem-filters';

/** One row of the problemset list. */
const ROW_HEIGHT = 48;

/** Topic links shown before the row has to scroll. */
const TOP_TOPICS = 8;

/** Companies in the sidebar card. */
const TRENDING_COMPANIES = 8;

/** Icons for the source's topic categories; unknown ones fall back to a list. */
const CATEGORY_ICONS: Record<string, typeof CodeIcon> = {
  Algorithms: AccountTreeIcon,
  'Coding Interviews': WorkOutlineIcon,
  'Coding Interviews II': WorkOutlineIcon,
  'Cracking the Coding Interview': MenuBookIcon,
  JavaScript: CodeIcon,
  'LeetCode Cup': EmojiEventsIcon,
  'LeetCode Contest': EmojiEventsIcon,
};

const CARD_SX = {
  p: 2,
  borderRadius: 2,
  backgroundColor: colors.panel,
} as const;

interface ProgressStats {
  solved: number;
  total: number;
  byDifficulty: Record<Difficulty, { solved: number; total: number }>;
}

function progressStats(problems: ProblemSummary[], solved: Set<number>): ProgressStats {
  const byDifficulty: ProgressStats['byDifficulty'] = {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };
  let solvedCount = 0;
  for (const problem of problems) {
    const bucket = byDifficulty[problem.difficulty];
    bucket.total += 1;
    if (solved.has(problem.id)) {
      bucket.solved += 1;
      solvedCount += 1;
    }
  }
  return { solved: solvedCount, total: problems.length, byDifficulty };
}

/** Tag counts across the corpus, most frequent first. */
function topicCounts(problems: ProblemSummary[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const problem of problems) {
    for (const tag of problem.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}

/** Category counts across the corpus, most frequent first. */
function categoryCounts(problems: ProblemSummary[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const problem of problems) {
    if (problem.category) counts.set(problem.category, (counts.get(problem.category) ?? 0) + 1);
  }
  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}

/** Company question counts across the corpus, most asked first. */
function companyCounts(problems: ProblemSummary[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const problem of problems) {
    for (const company of problem.companies ?? []) {
      counts.set(company, (counts.get(company) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}

/** LeetCode's short labels keep the difficulty column narrow. */
function difficultyLabel(difficulty: Difficulty): string {
  return difficulty === 'Medium' ? 'Med.' : difficulty;
}

function handleRowKey(event: KeyboardEvent<HTMLDivElement>, onClick: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  onClick();
}

function Pill({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof CodeIcon;
  active: boolean;
  onClick(): void;
}) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        height: 36,
        px: 2,
        flexShrink: 0,
        border: 0,
        borderRadius: '999px',
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: 13,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        color: active ? colors.bg : colors.textSecondary,
        backgroundColor: active ? colors.strong : colors.panelAlt,
        transition: 'background-color 120ms',
        '&:hover': {
          color: active ? colors.bg : colors.text,
          backgroundColor: active ? colors.strong : colors.hover,
        },
      }}
    >
      <Icon sx={{ fontSize: 17 }} />
      {label}
    </Box>
  );
}

function CategoryPills({
  categories,
  active,
  onSelect,
}: {
  categories: [string, number][];
  active: string | null;
  onSelect(category: string | null): void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        px: 3,
        pt: 2.5,
        pb: 1.5,
        flexShrink: 0,
        overflowX: 'auto',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <Pill
        label="All Topics"
        icon={FormatListBulletedIcon}
        active={active === null}
        onClick={() => onSelect(null)}
      />
      {categories.map(([category]) => (
        <Pill
          key={category}
          label={category}
          icon={CATEGORY_ICONS[category] ?? FormatListBulletedIcon}
          active={active === category}
          onClick={() => onSelect(active === category ? null : category)}
        />
      ))}
    </Box>
  );
}

function TopicTags({
  topics,
  active,
  onSelect,
}: {
  topics: [string, number][];
  active: string | null;
  onSelect(topic: string | null): void;
}) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? topics : topics.slice(0, TOP_TOPICS);
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 3, pb: 1.5, flexShrink: 0 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 2.5,
          rowGap: 1,
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          flexWrap: expanded ? 'wrap' : 'nowrap',
        }}
      >
        {shown.map(([topic, count]) => (
          <Box
            key={topic}
            component="button"
            type="button"
            onClick={() => onSelect(active === topic ? null : topic)}
            sx={{
              display: 'inline-flex',
              alignItems: 'baseline',
              gap: 0.75,
              p: 0,
              border: 0,
              background: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              '&:hover .topic-label': { color: colors.text },
            }}
          >
            <Box
              component="span"
              className="topic-label"
              sx={{
                fontSize: 13.5,
                fontWeight: 500,
                color: active === topic ? colors.orange : colors.textSecondary,
              }}
            >
              {topic}
            </Box>
            <Box component="span" sx={{ fontSize: 11.5, color: colors.textMuted }}>
              {count}
            </Box>
          </Box>
        ))}
      </Box>
      {topics.length > TOP_TOPICS && (
        <Box
          component="button"
          type="button"
          onClick={() => setExpanded((value) => !value)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.25,
            flexShrink: 0,
            p: 0,
            border: 0,
            background: 'none',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: 12.5,
            color: colors.textMuted,
            '&:hover': { color: colors.text },
          }}
        >
          {expanded ? 'Collapse' : 'Expand'}
          {expanded ? (
            <ExpandLessIcon sx={{ fontSize: 16 }} />
          ) : (
            <ExpandMoreIcon sx={{ fontSize: 16 }} />
          )}
        </Box>
      )}
    </Box>
  );
}

function CircleButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick(event: MouseEvent<HTMLButtonElement>): void;
  children: ReactNode;
}) {
  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        onClick={onClick}
        sx={{
          width: 36,
          height: 36,
          flexShrink: 0,
          color: active ? colors.orange : colors.textSecondary,
          backgroundColor: colors.panelAlt,
          '&:hover': { color: colors.text, backgroundColor: colors.hover },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

/** A filled, borderless select matching the problemset toolbar. */
function FilterSelect({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange(value: string): void;
  children: ReactNode;
}) {
  return (
    <TextField
      select
      size="small"
      fullWidth
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={{
        '& .MuiOutlinedInput-root': {
          height: 36,
          fontSize: 13,
          borderRadius: 2,
          backgroundColor: colors.panelAlt,
          '& fieldset': { borderColor: 'transparent', borderWidth: 0 },
          '&:hover fieldset': { borderColor: 'transparent' },
          '&.Mui-focused fieldset': { borderColor: 'transparent' },
        },
      }}
    >
      {children}
    </TextField>
  );
}

function FilterPopover({
  anchorEl,
  filters,
  onChange,
  companies,
  changed,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  filters: ProblemFilters;
  onChange(patch: Partial<ProblemFilters>): void;
  companies: string[];
  changed: boolean;
  onClose(): void;
}) {
  return (
    <Popover
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      slotProps={{
        paper: {
          sx: {
            mt: 1,
            p: 2,
            width: 280,
            borderRadius: 2,
            backgroundColor: colors.panelAlt,
            border: `1px solid ${colors.border}`,
          },
        },
      }}
    >
      <Typography sx={{ fontSize: 13, fontWeight: 700, mb: 1.5 }}>Filters</Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box>
          <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>
            Difficulty
          </Typography>
          <FilterSelect
            value={filters.difficulty}
            onChange={(difficulty) =>
              onChange({ difficulty: difficulty as ProblemFilters['difficulty'] })
            }
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Easy">Easy</MenuItem>
            <MenuItem value="Medium">Medium</MenuItem>
            <MenuItem value="Hard">Hard</MenuItem>
          </FilterSelect>
        </Box>
        <Box>
          <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>
            Problem set
          </Typography>
          <FilterSelect
            value={filters.group}
            onChange={(group) => onChange({ group: group as ProblemFilters['group'] })}
          >
            <MenuItem value="All">All sets</MenuItem>
            {PROBLEM_GROUPS.map((group) => (
              <MenuItem key={group.id} value={group.id}>
                {group.label}
              </MenuItem>
            ))}
          </FilterSelect>
        </Box>
        <Box>
          <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>Company</Typography>
          <CompanyFilter
            filled
            value={filters.company}
            onChange={(company) => onChange({ company })}
            companies={companies}
          />
        </Box>
        {changed && (
          <Typography
            component="button"
            type="button"
            onClick={() => onChange({ ...EMPTY_FILTERS })}
            sx={{
              alignSelf: 'flex-start',
              p: 0,
              border: 0,
              background: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 12,
              color: colors.textMuted,
              '&:hover': { color: colors.orange },
            }}
          >
            Reset
          </Typography>
        )}
      </Box>
    </Popover>
  );
}

function ProblemsToolbar({
  filters,
  onChange,
  companies,
  shown,
  stats,
}: {
  filters: ProblemFilters;
  onChange(patch: Partial<ProblemFilters>): void;
  companies: string[];
  shown: number;
  stats: ProgressStats;
}) {
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const changed =
    filters.difficulty !== 'All' ||
    filters.group !== 'All' ||
    filters.company !== null ||
    filters.topic !== null ||
    filters.category !== null ||
    filters.query.length > 0;
  const percent = stats.total ? (stats.solved / stats.total) * 100 : 0;
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1,
        px: 3,
        pb: 1.5,
        flexShrink: 0,
      }}
    >
      <Box sx={{ width: { xs: '100%', sm: 300 }, flexShrink: 0 }}>
        <ProblemSearchField
          filled
          value={filters.query}
          onChange={(query) => onChange({ query })}
        />
      </Box>
      <CircleButton
        label="Shuffle problems"
        active={filters.shuffleSeed > 0}
        onClick={() => onChange({ shuffleSeed: filters.shuffleSeed + 1 })}
      >
        <ShuffleIcon sx={{ fontSize: 18 }} />
      </CircleButton>
      <CircleButton
        label="Filter problems"
        active={changed}
        onClick={(event) => setFilterAnchor(event.currentTarget)}
      >
        <FilterListIcon sx={{ fontSize: 19 }} />
      </CircleButton>
      <Box sx={{ flex: 1 }} />
      <Typography sx={{ display: { xs: 'none', sm: 'block' }, fontSize: 11.5, color: colors.textMuted }}>
        {shown} problems
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
        <CircularProgress
          variant="determinate"
          value={percent}
          size={18}
          thickness={5}
          aria-label={`Solved ${percent}%`}
          sx={{ color: colors.green }}
        />
        <Typography sx={{ fontSize: 12.5, color: colors.textSecondary }}>
          {stats.solved}/{stats.total} Solved
        </Typography>
      </Box>
      <FilterPopover
        anchorEl={filterAnchor}
        filters={filters}
        onChange={onChange}
        companies={companies}
        changed={changed}
        onClose={() => setFilterAnchor(null)}
      />
    </Box>
  );
}

function ProblemRow({
  problem,
  solved,
  striped,
}: {
  problem: ProblemSummary;
  solved: boolean;
  striped: boolean;
}) {
  return (
    <Link
      to="/problems/$slug"
      params={{ slug: problem.slug }}
      style={{
        display: 'block',
        textDecoration: 'none',
        color: 'inherit',
        borderRadius: 1,
        outlineColor: colors.orange,
        outlineOffset: -1,
      }}
    >
      <Box
        sx={{
          height: ROW_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          borderRadius: 1,
          backgroundColor: striped ? colors.panel : 'transparent',
          '&:hover': { backgroundColor: colors.hover },
        }}
      >
        <Box sx={{ width: 18, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          {solved && <CheckCircleIcon sx={{ fontSize: 16, color: colors.green }} />}
        </Box>
        <Typography
          sx={{
            minWidth: 0,
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 13.5,
            color: colors.text,
          }}
        >
          {problem.displayId ?? problem.id}. {problem.title}
        </Typography>
        <Typography
          sx={{
            flexShrink: 0,
            fontSize: 12.5,
            fontWeight: 500,
            color: difficultyColor(problem.difficulty),
          }}
        >
          {difficultyLabel(problem.difficulty)}
        </Typography>
        <Box sx={{ width: 16, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          {problem.premium && <LockOutlinedIcon sx={{ fontSize: 14, color: colors.textMuted }} />}
        </Box>
      </Box>
    </Link>
  );
}

function ProgressCard({ stats }: { stats: ProgressStats }) {
  const percent = stats.total ? Math.round((stats.solved / stats.total) * 100) : 0;
  return (
    <Box sx={CARD_SX}>
      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Progress</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1.5 }}>
        <Box sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
          <CircularProgress
            variant="determinate"
            value={100}
            size={62}
            thickness={4}
            aria-hidden="true"
            sx={{ color: colors.border }}
          />
          <CircularProgress
            variant="determinate"
            value={percent}
            size={62}
            thickness={4}
            aria-label={`Solved ${percent}%`}
            sx={{
              position: 'absolute',
              left: 0,
              color: colors.green,
              '& .MuiCircularProgress-circle': { strokeLinecap: 'round' },
            }}
          />
          <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{percent}%</Typography>
          </Box>
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>
            {stats.solved}
            <Box
              component="span"
              sx={{ fontSize: 12, fontWeight: 500, color: colors.textMuted }}
            >
              {' '}
              / {stats.total}
            </Box>
          </Typography>
          <Typography sx={{ fontSize: 11.5, color: colors.textMuted }}>problems solved</Typography>
        </Box>
      </Box>
      <Box sx={{ mt: 1.5 }}>
        {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((difficulty) => {
          const bucket = stats.byDifficulty[difficulty];
          return (
            <Box key={difficulty} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  backgroundColor: difficultyColor(difficulty),
                }}
              />
              <Typography sx={{ flex: 1, fontSize: 12.5 }}>{difficulty}</Typography>
              <Typography sx={{ fontSize: 11.5, color: colors.textSecondary }}>
                {bucket.solved} / {bucket.total}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

function TrendingCompanyRow({
  company,
  count,
  active,
  onSelect,
}: {
  company: string;
  count: number;
  active: boolean;
  onSelect(): void;
}) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => handleRowKey(event, onSelect)}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        py: 0.75,
        px: 0.5,
        mx: -0.5,
        borderRadius: 1,
        cursor: 'pointer',
        backgroundColor: active ? colors.selected : 'transparent',
        '&:hover': { backgroundColor: colors.hover },
      }}
    >
      <CompanyIcon company={company} size={30} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          sx={{
            fontSize: 13,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {company}
        </Typography>
        <Typography sx={{ fontSize: 11, color: colors.textMuted }}>
          {count.toLocaleString()} Questions
        </Typography>
      </Box>
      <TrendingUpIcon sx={{ fontSize: 15, color: colors.green, flexShrink: 0 }} />
    </Box>
  );
}

function TrendingCompanies({
  companies,
  active,
  onSelect,
}: {
  companies: [string, number][];
  active: string | null;
  onSelect(company: string | null): void;
}) {
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const shown = companies
    .filter(([company]) => company.toLowerCase().includes(term))
    .slice(0, TRENDING_COMPANIES);
  return (
    <Box sx={CARD_SX}>
      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Trending Companies</Typography>
      <Box sx={{ mt: 1.5 }}>
        <ProblemSearchField
          filled
          value={query}
          onChange={setQuery}
          placeholder="Search for a company..."
        />
      </Box>
      <Typography
        sx={{
          mt: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          fontSize: 11.5,
          color: colors.orange,
        }}
      >
        <TrendingUpIcon sx={{ fontSize: 14 }} />
        Trending in interviews this week.
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        {shown.map(([company, count]) => (
          <TrendingCompanyRow
            key={company}
            company={company}
            count={count}
            active={active === company}
            onSelect={() => onSelect(active === company ? null : company)}
          />
        ))}
        {shown.length === 0 && (
          <Typography sx={{ py: 2, textAlign: 'center', fontSize: 11.5, color: colors.textMuted }}>
            No companies found.
          </Typography>
        )}
      </Box>
    </Box>
  );
}

/** Today's problem, with its solved state. */
function DailyProblemCard({ onOpen }: { onOpen(id: number): void }) {
  const activity = useAppStore((state) => state.activity);
  const today = todayKey();
  const daily = dailyProblem(today, PROBLEM_SUMMARIES);
  if (!daily) return null;
  const solved = (activity[today] ?? []).includes(daily.id);
  return (
    <Box sx={CARD_SX}>
      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Daily problem</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
        <Typography
          sx={{
            minWidth: 0,
            flex: 1,
            fontSize: 12.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {daily.title}
        </Typography>
        <Typography sx={{ fontSize: 11, fontWeight: 600, color: difficultyColor(daily.difficulty) }}>
          {daily.difficulty}
        </Typography>
      </Box>
      <Typography sx={{ mt: 0.5, fontSize: 11, color: solved ? colors.green : colors.textMuted }}>
        {solved ? 'Solved today 🎉' : 'Not solved yet'}
      </Typography>
      <Button
        size="small"
        onClick={() => onOpen(daily.id)}
        sx={{ mt: 1, height: 26, px: 1.25, fontSize: 11.5, color: colors.orange }}
      >
        {solved ? 'Review' : 'Solve'}
      </Button>
    </Box>
  );
}

export default function ProblemsPage() {
  const solved = useAppStore((state) => state.solved);
  const open = useOpenProblem();
  const [filters, setFilters] = useState<ProblemFilters>(EMPTY_FILTERS);

  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const stats = useMemo(() => progressStats(PROBLEM_SUMMARIES, solvedSet), [solvedSet]);
  const categories = useMemo(() => categoryCounts(PROBLEM_SUMMARIES), []);
  const topics = useMemo(() => topicCounts(PROBLEM_SUMMARIES), []);
  const companies = useMemo(() => companyNames(PROBLEM_SUMMARIES), []);
  const trending = useMemo(() => companyCounts(PROBLEM_SUMMARIES), []);
  const filtered = useFilteredProblems(PROBLEM_SUMMARIES, filters);

  // A build with no ingested problems shows the shell's empty state instead of
  // an empty list page.
  if (PROBLEM_SUMMARIES.length === 0) return <EmptyWorkspace />;

  const update = (patch: Partial<ProblemFilters>) =>
    setFilters((current) => ({ ...current, ...patch }));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <TopBar active="home" />
      <Box sx={{ flex: 1, minHeight: 0, display: 'flex' }}>
        <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <CategoryPills
            categories={categories}
            active={filters.category}
            onSelect={(category) => update({ category })}
          />
          <TopicTags
            topics={topics}
            active={filters.topic}
            onSelect={(topic) => update({ topic })}
          />
          <ProblemsToolbar
            filters={filters}
            onChange={update}
            companies={companies}
            shown={filtered.length}
            stats={stats}
          />
          <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', px: 3, pb: 2 }}>
            <VirtualList
              items={filtered}
              rowHeight={ROW_HEIGHT}
              rowKey={(problem) => problem.id}
              renderRow={(problem, index) => (
                <ProblemRow
                  problem={problem}
                  solved={solvedSet.has(problem.id)}
                  striped={index % 2 === 0}
                />
              )}
              empty={
                <Box
                  sx={{
                    px: 2,
                    py: 6,
                    textAlign: 'center',
                    fontSize: 12.5,
                    color: colors.textMuted,
                  }}
                >
                  No problems match your filters.
                </Box>
              }
            />
          </Box>
        </Box>
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', lg: 'flex' },
            flexDirection: 'column',
            gap: 2,
            width: 340,
            flexShrink: 0,
            p: 2,
            overflowY: 'auto',
          }}
        >
          <ActivityCalendarCard />
          <ProgressCard stats={stats} />
          <DailyProblemCard onOpen={open} />
          <TrendingCompanies
            companies={trending}
            active={filters.company}
            onSelect={(company) => update({ company })}
          />
        </Box>
      </Box>
    </Box>
  );
}
