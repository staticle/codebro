/**
 * The topic filter row shared by the problem set and the lesson browser:
 * pill topics with counts in a single horizontally scrollable line, plus an
 * optional leading "all" entry. The row chrome (scroll container and edge
 * fades) comes from `PillRow`, so every topic stays on the row and scrolls
 * freely.
 */
import type { SxProps, Theme } from '@mui/material/styles';
import { FilterPill, PillRow } from './PillRow';

export function TopicTags({
  topics,
  active,
  onSelect,
  allLabel,
  sx,
}: {
  topics: [string, number][];
  active: string | null;
  onSelect(topic: string | null): void;
  /** Renders a leading entry that clears the filter, e.g. "All topics". */
  allLabel?: string;
  sx?: SxProps<Theme>;
}) {
  return (
    <PillRow sx={sx} deps={[topics.length, allLabel]}>
      {allLabel && <FilterPill label={allLabel} active={active === null} onClick={() => onSelect(null)} />}
      {topics.map(([topic, count]) => (
        <FilterPill
          key={topic}
          label={topic}
          count={count}
          active={active === topic}
          onClick={() => onSelect(active === topic ? null : topic)}
        />
      ))}
    </PillRow>
  );
}