import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import {
  Box,
  Button,
  Drawer,
  IconButton,
  MenuItem,
  Popover,
  Tooltip,
  Typography,
} from '@mui/material';
import { memo, useMemo, useState, type KeyboardEvent } from 'react';
import { PROBLEM_GROUPS } from '../groups';
import { colors } from '../theme';
import type { Difficulty, ProblemSummary } from '../types';
import VirtualList from './VirtualList';
import {
  CompanyField,
  EMPTY_FILTERS,
  FilterSelect,
  companyNames,
  difficultyColor,
  DifficultySelect,
  topicCounts,
  useCurrentRouteFilters,
  useFilteredProblems,
  type ProblemFilters,
} from './problem-filters';
import SearchBar from './SearchBar';

interface ProblemListDrawerProps {
  open: boolean;
  problems: ProblemSummary[];
  activeId: number;
  solved: number[];
  onSelect(id: number): void;
  onClose(): void;
}

const PAPER_SX = {
  width: { xs: '100vw', sm: '50vw' },
  maxWidth: '100vw',
  overflow: 'hidden',
  backgroundColor: colors.bg,
  backgroundImage: 'none',
  borderRight: `1px solid ${colors.border}`,
} as const;

const ROW_SX = {
  height: 38,
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  px: 2,
  cursor: 'pointer',
  borderBottom: `1px solid ${colors.borderSubtle}`,
  '&:focus-visible': { outline: `1px solid ${colors.accent}`, outlineOffset: -1 },
} as const;

const ROW_STATE_SX = {
  active: {
    borderLeft: `2px solid ${colors.accent}`,
    backgroundColor: colors.selected,
    '&:hover': { backgroundColor: colors.selected },
  },
  idle: {
    borderLeft: '2px solid transparent',
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: colors.hover },
  },
} as const;

function handleRowKey(event: KeyboardEvent<HTMLDivElement>, onClick: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  onClick();
}

function DrawerHeader({
  solvedCount,
  total,
  onClose,
}: {
  solvedCount: number;
  total: number;
  onClose(): void;
}) {
  return (
    <Box
      sx={{
        height: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 2,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <Typography sx={{ fontSize: 15, fontWeight: 600 }}>Problem List</Typography>
      <Typography
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 0.4,
          fontSize: 11.5,
          color: colors.green,
        }}
      >
        <CheckCircleIcon sx={{ fontSize: 13 }} />
        {solvedCount}/{total} Solved
      </Typography>
      <Box sx={{ flex: 1 }} />
      <Tooltip title="Close">
        <IconButton
          size="small"
          onClick={onClose}
          aria-label="Close problem list"
          sx={{
            color: colors.textSecondary,
            '&:hover': { color: colors.text, backgroundColor: colors.hover },
          }}
        >
          <CloseIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

const TOOL_ICON_SX = {
  width: 30,
  height: 30,
  '&:hover': { color: colors.text, backgroundColor: colors.hover },
} as const;

function FilterButton({ active, onClick }: { active: boolean; onClick(anchor: HTMLElement): void }) {
  return (
    <Tooltip title="Filter problems">
      <IconButton
        onClick={(event) => onClick(event.currentTarget)}
        aria-label="Filter problems"
        sx={{
          ...TOOL_ICON_SX,
          color: active ? colors.accent : colors.textSecondary,
          backgroundColor: active ? 'rgba(2, 119, 189, 0.08)' : 'transparent',
        }}
      >
        <FilterListIcon sx={{ fontSize: 18 }} />
      </IconButton>
    </Tooltip>
  );
}

function ShuffleButton({ active, onClick }: { active: boolean; onClick(): void }) {
  return (
    <Tooltip title="Shuffle">
      <IconButton
        onClick={onClick}
        aria-label="Shuffle problems"
        sx={{ ...TOOL_ICON_SX, color: active ? colors.accent : colors.textSecondary }}
      >
        <ShuffleIcon sx={{ fontSize: 17 }} />
      </IconButton>
    </Tooltip>
  );
}

function DrawerToolbar({
  query,
  onQueryChange,
  changed,
  onOpenFilter,
  onClearAll,
  shuffleActive,
  onShuffle,
}: {
  query: string;
  onQueryChange(value: string): void;
  changed: boolean;
  onOpenFilter(anchor: HTMLElement): void;
  onClearAll(): void;
  shuffleActive: boolean;
  onShuffle(): void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        px: 2,
        py: 1.25,
        borderBottom: `1px solid ${colors.borderSubtle}`,
      }}
    >
      <SearchBar
        width="100%"
        sx={{ flex: 1, minWidth: 0, gap: 1 }}
        value={query}
        onChange={onQueryChange}
        placeholder="Search problems"
      >
        <FilterButton active={changed} onClick={onOpenFilter} />
        <ShuffleButton active={shuffleActive} onClick={onShuffle} />
        {changed && (
          <Button
            size="small"
            onClick={onClearAll}
            sx={{
              height: 30,
              px: 1,
              fontSize: 12,
              color: colors.textMuted,
              '&:hover': { color: colors.accent, backgroundColor: colors.hover },
            }}
          >
            Clear all filters
          </Button>
        )}
      </SearchBar>
    </Box>
  );
}

function SolvedCheck({ solved }: { solved: boolean }) {
  if (!solved) return null;
  return <CheckCircleIcon sx={{ fontSize: 14, color: colors.green, flexShrink: 0 }} />;
}

function DifficultyLabel({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Typography
      sx={{
        flexShrink: 0,
        fontSize: 11.5,
        fontWeight: 600,
        color: difficultyColor(difficulty),
      }}
    >
      {difficulty}
    </Typography>
  );
}

function DrawerRow({
  problem,
  active,
  solved,
  onClick,
}: {
  problem: ProblemSummary;
  active: boolean;
  solved: boolean;
  onClick(): void;
}) {
  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => handleRowKey(event, onClick)}
      sx={{ ...ROW_SX, ...(active ? ROW_STATE_SX.active : ROW_STATE_SX.idle) }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, flex: 1 }}>
        <Typography
          sx={{
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 12.5,
            color: active ? colors.text : colors.textSecondary,
          }}
        >
          {problem.displayId ?? problem.id}. {problem.title}
        </Typography>
        <SolvedCheck solved={solved} />
      </Box>
      <DifficultyLabel difficulty={problem.difficulty} />
    </Box>
  );
}

/** The row height `ROW_SX` pins. */
const ROW_HEIGHT = 38;

function DrawerList({
  problems,
  activeId,
  solved,
  onSelect,
}: {
  problems: ProblemSummary[];
  activeId: number;
  solved: number[];
  onSelect(id: number): void;
}) {
  const activeIndex = problems.findIndex((problem) => problem.id === activeId);
  return (
    <VirtualList
      items={problems}
      rowHeight={ROW_HEIGHT}
      activeIndex={activeIndex}
      rowKey={(problem) => problem.id}
      renderRow={(problem) => (
        <DrawerRow
          problem={problem}
          active={problem.id === activeId}
          solved={solved.includes(problem.id)}
          onClick={() => onSelect(problem.id)}
        />
      )}
      empty={
        <Box sx={{ px: 2, py: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
          No problems match your search.
        </Box>
      }
    />
  );
}

/** The drawer's filters in one compact popover, mirroring the problemset's. */
function DrawerFiltersPopover({
  anchorEl,
  filters,
  onChange,
  companies,
  topics,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  filters: ProblemFilters;
  onChange(patch: Partial<ProblemFilters>): void;
  companies: string[];
  topics: string[];
  onClose(): void;
}) {
  const changed =
    filters.difficulty !== 'All' ||
    filters.topic !== null ||
    filters.group !== 'All' ||
    filters.company !== null;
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
            mt: 0.5,
            p: 1.5,
            width: 240,
            borderRadius: 2,
            backgroundColor: colors.panelAlt,
            border: `1px solid ${colors.border}`,
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <DifficultySelect
          value={filters.difficulty}
          onChange={(difficulty) => onChange({ difficulty })}
        />
        <Box>
          <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>Topic</Typography>
          <FilterSelect
            value={filters.topic ?? 'All'}
            onChange={(topic) => onChange({ topic: topic === 'All' ? null : topic })}
          >
            <MenuItem value="All">All</MenuItem>
            {topics.map((topic) => (
              <MenuItem key={topic} value={topic}>
                {topic}
              </MenuItem>
            ))}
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
        {companies.length > 0 && (
          <CompanyField
            value={filters.company}
            onChange={(company) => onChange({ company })}
            companies={companies}
          />
        )}
        {changed && (
          <Typography
            component="button"
            type="button"
            onClick={() => {
              onChange({ ...EMPTY_FILTERS });
              onClose();
            }}
            sx={{
              alignSelf: 'flex-start',
              p: 0,
              border: 0,
              background: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 12,
              color: colors.textMuted,
              '&:hover': { color: colors.accent },
            }}
          >
            Reset
          </Typography>
        )}
      </Box>
    </Popover>
  );
}

function ProblemListDrawer(props: ProblemListDrawerProps) {
  // The drawer's filters ride on the problem URL, so a reload or a shared
  // link restores the list view exactly.
  const { filters, update } = useCurrentRouteFilters();
  const changed =
    filters.query.length > 0 ||
    filters.difficulty !== 'All' ||
    filters.topic !== null ||
    filters.group !== 'All' ||
    filters.company !== null ||
    filters.shuffleSeed > 0;
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const companies = useMemo(() => companyNames(props.problems), [props.problems]);
  const topics = useMemo(
    () => topicCounts(props.problems).map(([topic]) => topic),
    [props.problems],
  );
  const filtered = useFilteredProblems(props.problems, filters);
  const solvedCount = props.problems.filter((problem) => props.solved.includes(problem.id)).length;
  const close = () => {
    setFilterAnchor(null);
    props.onClose();
  };

  const empty = props.problems.length === 0;

  return (
    <Drawer anchor="left" open={props.open} onClose={close} PaperProps={{ sx: PAPER_SX }}>
      <DrawerHeader solvedCount={solvedCount} total={props.problems.length} onClose={close} />
      {empty ? (
        <Box
          sx={{
            flex: 1,
            display: 'grid',
            placeItems: 'center',
            px: 2,
            textAlign: 'center',
            fontSize: 12.5,
            color: colors.textMuted,
          }}
        >
          No problems yet. Add problem JSON under problems/ and run the ingest.
        </Box>
      ) : (
        <>
          <DrawerToolbar
            query={filters.query}
            onQueryChange={(query) => update({ query })}
            changed={changed}
            onOpenFilter={setFilterAnchor}
            onClearAll={() => update({ ...EMPTY_FILTERS })}
            shuffleActive={filters.shuffleSeed > 0}
            onShuffle={() => update({ shuffleSeed: filters.shuffleSeed + 1 })}
          />
          <DrawerList
            problems={filtered}
            activeId={props.activeId}
            solved={props.solved}
            onSelect={props.onSelect}
          />
        </>
      )}
      <DrawerFiltersPopover
        anchorEl={filterAnchor}
        filters={filters}
        onChange={update}
        companies={companies}
        topics={topics}
        onClose={() => setFilterAnchor(null)}
      />
    </Drawer>
  );
}

export default memo(ProblemListDrawer);
