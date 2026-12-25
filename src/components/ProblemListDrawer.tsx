import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import FilterListIcon from '@mui/icons-material/FilterList';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import ShuffleIcon from '@mui/icons-material/Shuffle';
import { Box, Drawer, IconButton, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { memo, useMemo, useState, type KeyboardEvent } from 'react';
import { PROBLEM_GROUPS } from '../groups';
import { colors } from '../theme';
import type { Difficulty, ProblemGroup, ProblemSummary } from '../types';
import VirtualList from './VirtualList';
import {
  CompanyFilter,
  EMPTY_FILTERS,
  companyNames,
  difficultyColor,
  useFilteredProblems,
  type DifficultyFilter,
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

const FILTERS: DifficultyFilter[] = ['All', 'Easy', 'Medium', 'Hard'];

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
    <Tooltip title="Filter by difficulty">
      <IconButton
        onClick={(event) => onClick(event.currentTarget)}
        aria-label="Filter by difficulty"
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

function GroupButton({ active, onClick }: { active: boolean; onClick(anchor: HTMLElement): void }) {
  return (
    <Tooltip title="Filter by problem set">
      <IconButton
        onClick={(event) => onClick(event.currentTarget)}
        aria-label="Filter by problem set"
        sx={{
          ...TOOL_ICON_SX,
          color: active ? colors.accent : colors.textSecondary,
          backgroundColor: active ? 'rgba(2, 119, 189, 0.08)' : 'transparent',
        }}
      >
        <LayersOutlinedIcon sx={{ fontSize: 18 }} />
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
  groupActive,
  onOpenGroup,
  filterActive,
  onOpenFilter,
  company,
  companies,
  onCompanyChange,
  shuffleActive,
  onShuffle,
}: {
  query: string;
  onQueryChange(value: string): void;
  groupActive: boolean;
  onOpenGroup(anchor: HTMLElement): void;
  filterActive: boolean;
  onOpenFilter(anchor: HTMLElement): void;
  company: string | null;
  companies: string[];
  onCompanyChange(company: string | null): void;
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
        <GroupButton active={groupActive} onClick={onOpenGroup} />
        <FilterButton active={filterActive} onClick={onOpenFilter} />
        <ShuffleButton active={shuffleActive} onClick={onShuffle} />
      </SearchBar>
      {companies.length > 0 && (
        <CompanyFilter value={company} onChange={onCompanyChange} companies={companies} />
      )}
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

function DifficultyMenu({
  anchorEl,
  filter,
  onSelect,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  filter: DifficultyFilter;
  onSelect(option: DifficultyFilter): void;
  onClose(): void;
}) {
  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      PaperProps={{
        sx: {
          mt: 0.5,
          minWidth: 140,
          backgroundColor: colors.panelAlt,
          border: `1px solid ${colors.border}`,
        },
      }}
    >
      {FILTERS.map((option) => (
        <MenuItem
          key={option}
          selected={filter === option}
          onClick={() => onSelect(option)}
          sx={{
            gap: 1,
            fontSize: 12.5,
            '&.Mui-selected': { backgroundColor: 'rgba(2, 119, 189, 0.08)', color: colors.accent },
          }}
        >
          {option !== 'All' && (
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: difficultyColor(option),
              }}
            />
          )}
          {option}
        </MenuItem>
      ))}
    </Menu>
  );
}

function GroupMenu({
  anchorEl,
  group,
  onSelect,
  onClose,
}: {
  anchorEl: HTMLElement | null;
  group: ProblemGroup | 'All';
  onSelect(group: ProblemGroup | 'All'): void;
  onClose(): void;
}) {
  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      PaperProps={{
        sx: {
          mt: 0.5,
          minWidth: 170,
          backgroundColor: colors.panelAlt,
          border: `1px solid ${colors.border}`,
        },
      }}
    >
      <MenuItem
        selected={group === 'All'}
        onClick={() => onSelect('All')}
        sx={{
          fontSize: 12.5,
          '&.Mui-selected': { backgroundColor: 'rgba(2, 119, 189, 0.08)', color: colors.accent },
        }}
      >
        All sets
      </MenuItem>
      {PROBLEM_GROUPS.map((entry) => (
        <MenuItem
          key={entry.id}
          selected={group === entry.id}
          onClick={() => onSelect(entry.id)}
          sx={{
            fontSize: 12.5,
            '&.Mui-selected': { backgroundColor: 'rgba(2, 119, 189, 0.08)', color: colors.accent },
          }}
        >
          {entry.label}
        </MenuItem>
      ))}
    </Menu>
  );
}

function ProblemListDrawer(props: ProblemListDrawerProps) {
  const [filters, setFilters] = useState<ProblemFilters>(EMPTY_FILTERS);
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [groupAnchor, setGroupAnchor] = useState<HTMLElement | null>(null);
  const companies = useMemo(() => companyNames(props.problems), [props.problems]);
  const filtered = useFilteredProblems(props.problems, filters);
  const update = (patch: Partial<ProblemFilters>) =>
    setFilters((current) => ({ ...current, ...patch }));
  const solvedCount = props.problems.filter((problem) => props.solved.includes(problem.id)).length;
  const close = () => {
    setFilterAnchor(null);
    setGroupAnchor(null);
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
            groupActive={filters.group !== 'All'}
            onOpenGroup={setGroupAnchor}
            filterActive={filters.difficulty !== 'All'}
            onOpenFilter={setFilterAnchor}
            company={filters.company}
            companies={companies}
            onCompanyChange={(company) => update({ company })}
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
      <DifficultyMenu
        anchorEl={filterAnchor}
        filter={filters.difficulty}
        onSelect={(option) => {
          update({ difficulty: option });
          setFilterAnchor(null);
        }}
        onClose={() => setFilterAnchor(null)}
      />
      <GroupMenu
        anchorEl={groupAnchor}
        group={filters.group}
        onSelect={(option) => {
          update({ group: option });
          setGroupAnchor(null);
        }}
        onClose={() => setGroupAnchor(null)}
      />
    </Drawer>
  );
}

export default memo(ProblemListDrawer);
