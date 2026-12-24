import SearchIcon from '@mui/icons-material/Search';
import { Autocomplete, Box, InputAdornment, TextField } from '@mui/material';
import { useMemo } from 'react';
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
  placeholder = 'Search questions',
  filled = false,
}: {
  value: string;
  onChange(value: string): void;
  placeholder?: string;
  /** The problemset's borderless, filled field; the drawer keeps the outlined one. */
  filled?: boolean;
}) {
  return (
    <TextField
      size="small"
      fullWidth
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ fontSize: 17, color: colors.textMuted }} />
          </InputAdornment>
        ),
      }}
      sx={fieldSx(filled, 13.5)}
    />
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
