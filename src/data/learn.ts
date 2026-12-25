/**
 * The knowledge base's data access: the eager lesson index and one lazy chunk per
 * lesson, like `./problems`.
 */
import type { Lesson, LessonSummary } from '../learn/types';
import { LESSON_INDEX } from './learn/pro/index.generated';

export { LESSON_INDEX };
export type { Lesson, LessonSummary };

/** Lesson chunks, emitted as one dynamic-import chunk each by Vite. */
const LESSON_LOADERS = import.meta.glob<{ default: Lesson }>('./learn/pro/lessons/*.json');

/** The chunk path for a lesson id (`pro:<topic>/<slug>`). */
function lessonChunkPath(id: string): string {
  return `./learn/pro/lessons/${id.replace(/^pro:/, '').replace('/', '--')}.json`;
}

/** Loads one lesson's full record. */
export async function loadLesson(id: string): Promise<Lesson | undefined> {
  const loader = LESSON_LOADERS[lessonChunkPath(id)];
  if (!loader) return undefined;
  return (await loader()).default;
}



/**
 * URL slugs for lessons. A lesson keeps its own slug unless another topic
 * has a lesson with the same one; those become `<topic>--<slug>` so a URL
 * always names exactly one lesson.
 */
const ROUTE_SLUGS = (() => {
  const counts = new Map<string, number>();
  for (const lesson of LESSON_INDEX) counts.set(lesson.slug, (counts.get(lesson.slug) ?? 0) + 1);
  const bySlug = new Map<string, LessonSummary>();
  const byId = new Map<string, string>();
  for (const lesson of LESSON_INDEX) {
    const routeSlug = (counts.get(lesson.slug) ?? 0) > 1 ? `${lesson.topicSlug}--${lesson.slug}` : lesson.slug;
    bySlug.set(routeSlug, lesson);
    byId.set(lesson.id, routeSlug);
  }
  return { bySlug, byId };
})();

/** The URL slug for a lesson. */
export function lessonRouteSlug(lesson: LessonSummary): string {
  return ROUTE_SLUGS.byId.get(lesson.id) ?? lesson.slug;
}

/** The lesson behind a URL slug, when one exists. */
export function lessonByRouteSlug(routeSlug: string): LessonSummary | undefined {
  return ROUTE_SLUGS.bySlug.get(routeSlug);
}

/** Every lesson topic, in index order. */
export function lessonTopics(): { slug: string; label: string; count: number }[] {
  const topics = new Map<string, { slug: string; label: string; count: number }>();
  for (const lesson of LESSON_INDEX) {
    const entry = topics.get(lesson.topicSlug) ?? { slug: lesson.topicSlug, label: lesson.topic, count: 0 };
    entry.count += 1;
    topics.set(lesson.topicSlug, entry);
  }
  return [...topics.values()];
}

/** Lessons of one topic. */
export function lessonsOf(topicSlug: string): LessonSummary[] {
  return LESSON_INDEX.filter((lesson) => lesson.topicSlug === topicSlug);
}

/** The lesson id for a corpus problem, when an imported lesson covers it. */
export function lessonForProblem(slug: string): LessonSummary | undefined {
  return LESSON_INDEX.find((lesson) => lesson.problemSlug === slug);
}
