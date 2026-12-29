/** The topic-lesson browser at /learning/lessons. */
import LinkIcon from '@mui/icons-material/Link';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { Box, Typography } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import { LESSON_INDEX, lessonsOf, lessonRouteSlug, lessonTopics, type LessonSummary } from '../data/learn';
import { todayKey } from '../learn/day';
import { dueLabel, isDue } from '../learn/srs';
import type { ReviewState } from '../learn/types';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import { BrowserList, EntryRow, HeroBand, HeroText, TopicSearchBar } from './BrowserPage';
import { LearnShell } from './LearnShell';
import { useListFilters } from './problem-filters';
import lessonsHeroArt from '../assets/learn/lessons-hero.png';

function LessonRow({
  lesson,
  review,
  onOpen,
}: {
  lesson: LessonSummary;
  review?: ReviewState;
  onOpen(): void;
}) {
  const today = todayKey();
  return (
    <EntryRow
      icon={<MenuBookIcon sx={{ fontSize: 16, color: colors.textMuted, flexShrink: 0 }} />}
      title={lesson.title}
      subtitle={
        <>
          {lesson.topic}
          {lesson.images ? ` · ${lesson.images} images` : ''}
          {lesson.problemSlug ? ' · linked problem' : ''}
          {' · '}
          <Box component="span" sx={{ color: review && isDue(review, today) ? colors.accent : undefined }}>
            {review ? dueLabel(review, today) : 'New'}
          </Box>
        </>
      }
      trailing={lesson.problemSlug ? <LinkIcon sx={{ fontSize: 14, color: colors.green }} /> : undefined}
      onOpen={onOpen}
    />
  );
}


function LessonBrowser() {
  const navigate = useNavigate();
  const reviews = useAppStore((state) => state.reviews);
  const topics = useMemo(() => lessonTopics(), []);
  const { query, topic, update } = useListFilters();
  const lessons = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (topic ? lessonsOf(topic) : LESSON_INDEX).filter(
      (lesson) => !term || lesson.title.toLowerCase().includes(term) || lesson.topic.toLowerCase().includes(term),
    );
  }, [topic, query]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <HeroBand image={lessonsHeroArt}>
        <HeroText
          title="Lessons"
          tagline={`Topic write-ups for interview problems, grouped by subject - ${LESSON_INDEX.length} lessons across arrays, trees, graphs and more.`}
        />
      </HeroBand>
      <TopicSearchBar
        query={query}
        onQueryChange={(query) => update({ query })}
        placeholder="Search lessons"
        topics={topics.map((entry) => [entry.label, entry.count])}
        active={topics.find((entry) => entry.slug === topic)?.label ?? null}
        onTopicChange={(label) =>
          update({
            topic: label === null ? null : (topics.find((entry) => entry.label === label)?.slug ?? null),
          })
        }
        allLabel="All topics"
      />
      <Box sx={{ flex: 1, minHeight: 0, px: { xs: 2, sm: 3 }, pb: 2 }}>
        <BrowserList>
          {lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              review={reviews[lesson.id]}
              onOpen={() =>
                void navigate({ to: '/learning/lessons/$slug', params: { slug: lessonRouteSlug(lesson) } })
              }
            />
          ))}
          {lessons.length === 0 && (
            <Typography sx={{ p: 4, textAlign: 'center', fontSize: 12.5, color: colors.textMuted }}>
              No lessons match.
            </Typography>
          )}
        </BrowserList>
      </Box>
    </Box>
  );
}

export function LessonBrowserPage() {
  return (
    <LearnShell tab="lessons">
      <LessonBrowser />
    </LearnShell>
  );
}
