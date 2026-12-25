/**
 * The topic filter row shared by the problem set and the lesson browser:
 * pill topics with counts in a single horizontally scrollable line, plus an
 * optional leading "all" entry. The row chrome (scroll container and edge
 * fades) comes from `PillRow`.
 *
 * The corpus carries ~166 distinct topics; the tail past the first few dozen
 * is rarely scrolled to, and every pill is a styled button in the page's
 * critical path. Only the most frequent topics render up front — the top 40
 * cover ~92% of all tag instances — and the rest sit behind a "more" pill.
 */
import type { SxProps, Theme } from '@mui/material/styles';
import { useState } from 'react';
import { FilterPill, PillRow } from './PillRow';

const TOPIC_LIMIT = 40;

/** Caps the row at TOPIC_LIMIT pills, keeping the active topic on the row. */
function splitTopics(topics: [string, number][], active: string | null, expanded: boolean) {
  const capped = !expanded && topics.length > TOPIC_LIMIT;
  const shown = capped ? topics.slice(0, TOPIC_LIMIT) : topics;
  const tail =
    capped && active !== null && !shown.some(([topic]) => topic === active)
      ? topics.find(([topic]) => topic === active)
      : undefined;
  const visible = tail ? [...shown, tail] : shown;
  return { visible, hidden: topics.length - visible.length };
}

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
  const [expanded, setExpanded] = useState(false);
  const { visible, hidden } = splitTopics(topics, active, expanded);
  return (
    <PillRow sx={sx} deps={[expanded, visible.length, allLabel]}>
      {allLabel && <FilterPill label={allLabel} active={active === null} onClick={() => onSelect(null)} />}
      {visible.map(([topic, count]) => (
        <FilterPill
          key={topic}
          label={topic}
          count={count}
          active={active === topic}
          onClick={() => onSelect(active === topic ? null : topic)}
        />
      ))}
      {hidden > 0 && <FilterPill label={`+${hidden} more`} onClick={() => setExpanded(true)} />}
    </PillRow>
  );
}