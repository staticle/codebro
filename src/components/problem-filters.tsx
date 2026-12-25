import SearchIcon from '@mui/icons-material/Search';
import { useNavigate, useSearch, useRouterState } from '@tanstack/react-router';
import { Autocomplete, Box, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { PROBLEM_GROUPS } from '../groups';
import { PROBLEMSET_PATH } from '../paths';
import { colors } from '../theme';
import type { Difficulty, ProblemGroup, ProblemSummary } from '../types';
import CompanyIcon from './CompanyIcon';

export type DifficultyFilter = 'All' | Difficulty;

/** The list filters shared by the problem drawer and the problemset page. */
export interface ProblemFilters {
  query: string;
  difficulty: DifficultyFilter;
  group: ProblemGroup | 'All';
  company: string | null;
  topic: string | null;
  category: string | null;
  shuffleSeed: number;
}

export const EMPTY_FILTERS: ProblemFilters = {
  query: '',
  difficulty: 'All',
  group: 'All',
  company: null,
  topic: null,
  category: null,
  shuffleSeed: 0,
};

const DIFFICULTY_OPTIONS: DifficultyFilter[] = ['All', 'Easy', 'Medium', 'Hard'];
const GROUP_IDS = new Set<string>(PROBLEM_GROUPS.map((group) => group.id));

/**
 * Parses untrusted URL search params into the filters they name: anything
 * unrecognised or equal to the empty filter is left out, so a hand-edited
 * URL can never produce a state the UI does not know how to render and a
 * clean filter list stays a clean URL. Callers merge the result over
 * {@link EMPTY_FILTERS}.
 */
export function parseProblemFilters(search: Record<string, unknown>): Partial<ProblemFilters> {
  const text = (key: string): string | null => {
    const value = search[key];
    return typeof value === 'string' && value.length > 0 ? value : null;
  };
  const parsed: Partial<ProblemFilters> = {};
  const query = text('query');
  if (query) parsed.query = query;
  const difficulty = DIFFICULTY_OPTIONS.find((option) => option === text('difficulty'));
  if (difficulty && difficulty !== 'All') parsed.difficulty = difficulty;
  const group = text('group');
  if (group && GROUP_IDS.has(group)) parsed.group = group as ProblemGroup;
  const company = text('company');
  if (company) parsed.company = company;
  const topic = text('topic');
  if (topic) parsed.topic = topic;
  const category = text('category');
  if (category) parsed.category = category;
  const seed = Number(search.shuffleSeed);
  if (Number.isInteger(seed) && seed > 0) parsed.shuffleSeed = seed;
  return parsed;
}

/** The URL form of a filter set: nulls and defaults never reach the query string. */
export function toProblemsetSearch(filters: ProblemFilters): Partial<ProblemFilters> {
  const search: Partial<ProblemFilters> = {};
  if (filters.query) search.query = filters.query;
  if (filters.difficulty !== 'All') search.difficulty = filters.difficulty;
  if (filters.group !== 'All') search.group = filters.group;
  if (filters.company) search.company = filters.company;
  if (filters.topic) search.topic = filters.topic;
  if (filters.category) search.category = filters.category;
  if (filters.shuffleSeed > 0) search.shuffleSeed = filters.shuffleSeed;
  return search;
}

/** The navigate cast a problemset navigation needs (see useProblemsetFilters). */
type ProblemsetNavigate = (options: {
  to: string;
  search: Record<string, unknown>;
  replace: boolean;
}) => void;

// `navigate` types `search` against the union of every route's schema; the
// problemset owns one, so the option bypasses that check.
function problemsetNavigator(navigate: ReturnType<typeof useNavigate>): ProblemsetNavigate {
  return navigate as unknown as ProblemsetNavigate;
}

/**
 * The problemset's filters, bound to the URL through the route's validated
 * search params. Every change replaces the history entry so filters survive
 * a reload or a shared link without stacking back/forward steps.
 */
const FILTER_KEYS = [
  'query',
  'difficulty',
  'group',
  'company',
  'topic',
  'category',
  'shuffleSeed',
] as const;

/**
 * A route's filters, bound to its URL: `toOf` names the route to navigate to
 * from the current pathname. Search keys the route owns (a solution language,
 * ...) ride along untouched, and filter defaults never reach the query string.
 */
function useRouteFilters(toOf: (pathname: string) => string) {
  const search = useSearch({ strict: false }) as Record<string, unknown>;
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const go = problemsetNavigator(useNavigate());
  const filters: ProblemFilters = { ...EMPTY_FILTERS, ...parseProblemFilters(search) };
  const update = (patch: Partial<ProblemFilters>) => {
    const others: Record<string, unknown> = { ...search };
    for (const key of FILTER_KEYS) delete others[key];
    go({
      to: toOf(pathname),
      search: { ...others, ...toProblemsetSearch({ ...filters, ...patch }) },
      replace: true,
    });
  };
  return { filters, update };
}

export function useProblemsetFilters() {
  return useRouteFilters(() => PROBLEMSET_PATH);
}

/** The workspace drawer's filters, bound to the current problem URL. */
export function useCurrentRouteFilters() {
  return useRouteFilters((pathname) => pathname);
}

/**
 * Opens the problemset from elsewhere with a fresh filter set — a problem's
 * category/tag/company chips pre-apply one filter. Pushes history so the
 * browser's back button returns to the problem.
 */
export function useProblemsetOpen() {
  const go = problemsetNavigator(useNavigate());
  return (patch: Partial<ProblemFilters>) => {
    go({
      to: PROBLEMSET_PATH,
      search: toProblemsetSearch({ ...EMPTY_FILTERS, ...patch }),
      replace: false,
    });
  };
}

/**
 * The shared list filters for the pages without a route-specific schema:
 * `query` is the search box, `topic` the pill selection. Empty values never
 * reach the URL, so a clean list stays a clean, shareable URL.
 */
export interface ListFilters {
  query: string;
  topic: string | null;
}

/** The URL form: only non-empty values, never null. */
export type ListSearch = Partial<Omit<ListFilters, 'topic'> & { topic: string }>;

export function parseListSearch(search: Record<string, unknown>): ListSearch {
  const parsed: ListSearch = {};
  for (const key of ['query', 'topic'] as const) {
    const value = search[key];
    if (typeof value === 'string' && value.length > 0) parsed[key] = value;
  }
  return parsed;
}

export function useListFilters() {
  const search = useSearch({ strict: false }) as Partial<ListFilters>;
  const navigate = useNavigate();
  const query = search.query ?? '';
  const topic = search.topic ?? null;
  const update = (patch: { query?: string; topic?: string | null }) => {
    const next: Partial<ListFilters> = {
      query: patch.query ?? query,
      topic: patch.topic !== undefined ? patch.topic : topic,
    };
    const cleaned: ListSearch = {};
    if (next.query) cleaned.query = next.query;
    if (next.topic) cleaned.topic = next.topic;
    const go = navigate as unknown as (options: { search: ListSearch; replace: boolean }) => void;
    go({ search: cleaned, replace: true });
  };
  return { query, topic, update };
}

export function difficultyColor(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'Easy':
      return colors.easy;
    case 'Medium':
      return colors.medium;
    case 'Hard':
      return colors.hard;
  }
}

/** Tag counts across the corpus, most frequent first. */
export function topicCounts(problems: ProblemSummary[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const problem of problems) {
    for (const tag of problem.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts.entries()].sort((left, right) => right[1] - left[1]);
}

/** Every company mentioned by the problems, alphabetically. */
export function companyNames(problems: ProblemSummary[]): string[] {
  return Array.from(new Set(problems.flatMap((problem) => problem.companies ?? []))).sort();
}

function matchesFilter(problem: ProblemSummary, filters: ProblemFilters): boolean {
  return (
    (filters.difficulty === 'All' || problem.difficulty === filters.difficulty) &&
    (filters.group === 'All' || problem.group === filters.group) &&
    (!filters.category || problem.category === filters.category) &&
    (!filters.company || problem.companies?.includes(filters.company) === true) &&
    (!filters.topic || problem.tags?.includes(filters.topic) === true)
  );
}

function matchesQuery(problem: ProblemSummary, term: string): boolean {
  if (!term) return true;
  return (
    problem.title.toLowerCase().includes(term) ||
    problem.slug.toLowerCase().includes(term) ||
    String(problem.id) === term ||
    problem.displayId?.toLowerCase().includes(term) === true ||
    problem.companies?.some((company) => company.toLowerCase().includes(term)) === true ||
    problem.tags?.some((tag) => tag.toLowerCase().includes(term)) === true
  );
}

/** Deterministic Fisher-Yates shuffle: the same seed gives the same order. */
function shuffled(problems: ProblemSummary[], seed: number): ProblemSummary[] {
  const list = [...problems];
  let state = seed;
  const random = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
  for (let index = list.length - 1; index > 0; index -= 1) {
    const pick = Math.floor(random() * (index + 1));
    [list[index], list[pick]] = [list[pick], list[index]];
  }
  return list;
}

export function useFilteredProblems(
  problems: ProblemSummary[],
  filters: ProblemFilters,
): ProblemSummary[] {
  const ordered = useMemo(
    () => (filters.shuffleSeed === 0 ? problems : shuffled(problems, filters.shuffleSeed)),
    [problems, filters.shuffleSeed],
  );
  return useMemo(() => {
    const term = filters.query.trim().toLowerCase();
    return ordered.filter(
      (problem) => matchesFilter(problem, filters) && matchesQuery(problem, term),
    );
    // The filter object is rebuilt by callers on every render; depend on its
    // fields so the list only recomputes when one actually changes.
  }, [
    ordered,
    filters.difficulty,
    filters.group,
    filters.company,
    filters.topic,
    filters.category,
    filters.query,
  ]);
}

/** The shared look of the filter fields: outlined in the drawer, filled on the problemset. */
function fieldSx(filled: boolean, fontSize: number) {
  return {
    '& .MuiOutlinedInput-root': {
      height: filled ? 36 : 32,
      fontSize: filled ? fontSize : 12.5,
      borderRadius: '8px',
      backgroundColor: filled ? colors.panelAlt : colors.panel,
      '& fieldset': {
        borderColor: filled ? 'transparent' : colors.border,
        borderWidth: filled ? 0 : 1,
      },
      '&:hover fieldset': { borderColor: filled ? 'transparent' : colors.textMuted },
      '&.Mui-focused fieldset': {
        borderColor: filled ? 'transparent' : colors.accent,
        borderWidth: filled ? 0 : 1,
      },
    },
  };
}

export function ProblemSearchField({
  value,
  onChange,
  placeholder = 'Search problems',
}: {
  value: string;
  onChange(value: string): void;
  placeholder?: string;
}) {
  // The query commits on Enter or blur, not per keystroke: rewriting the URL
  // on every keypress flickers the address bar and fights composition input.
  // An external change (clear-all, a shared link) still lands in the field.
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => {
    if (draft !== value) onChange(draft);
  };
  return (
    <TextField
      size="small"
      fullWidth
      placeholder={placeholder}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') commit();
      }}
      onBlur={commit}
      autoComplete="off"
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ fontSize: 17, color: colors.textMuted }} />
          </InputAdornment>
        ),
      }}
      sx={fieldSx(false, 13.5)}
    />
  );
}

/** A compact filled select for the filters popovers (difficulty, problem set). */
export function FilterSelect({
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

/** The difficulty select shared by the problemset and drawer filters popovers. */
export function DifficultySelect({
  value,
  onChange,
}: {
  value: DifficultyFilter;
  onChange(value: DifficultyFilter): void;
}) {
  return (
    <Box>
      <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>
        Difficulty
      </Typography>
      <FilterSelect value={value} onChange={(next) => onChange(next as DifficultyFilter)}>
        <MenuItem value="All">All</MenuItem>
        <MenuItem value="Easy">Easy</MenuItem>
        <MenuItem value="Medium">Medium</MenuItem>
        <MenuItem value="Hard">Hard</MenuItem>
      </FilterSelect>
    </Box>
  );
}

/** A company picker that shows each company's logo in the options and input. */
export function CompanyFilter({
  value,
  onChange,
  companies,
  placeholder = 'Filter by company',
  filled = false,
}: {
  value: string | null;
  onChange(company: string | null): void;
  companies: string[];
  placeholder?: string;
  /** The problemset's borderless, filled field; the drawer keeps the outlined one. */
  filled?: boolean;
}) {
  return (
    <Autocomplete
      size="small"
      options={companies}
      value={value}
      onChange={(_event, company) => onChange(company)}
      renderOption={(props, company) => (
        <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CompanyIcon company={company} size={22} />
          {company}
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <>
                {value && <CompanyIcon company={value} size={16} />}
                {params.InputProps.startAdornment}
              </>
            ),
          }}
        />
      )}
      sx={{ ...fieldSx(filled, 13), '& .MuiAutocomplete-input': { py: 0 } }}
    />
  );
}

/** The labelled company field shared by the filters popovers. */
export function CompanyField({
  value,
  onChange,
  companies,
}: {
  value: string | null;
  onChange(company: string | null): void;
  companies: string[];
}) {
  return (
    <Box>
      <Typography sx={{ fontSize: 11, color: colors.textMuted, mb: 0.5 }}>Company</Typography>
      <CompanyFilter filled value={value} onChange={onChange} companies={companies} />
    </Box>
  );
}
