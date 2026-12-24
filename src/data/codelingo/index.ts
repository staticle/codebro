/**
 * The CodeLingo curriculum: every track, in the order the path lists them.
 *
 * The first track is the DSA roadmap, then the Engineering roadmap, then one
 * track per playground language. Content is static and client-side, like the
 * knowledge base, and progress is stored separately (`../../learn/codelingo`).
 */
import { LANGUAGES } from '../../languages';
import {
  CODELINGO_DSA_TRACK,
  type CodeLingoGuide,
  type CodeLingoLesson,
  type CodeLingoTrack,
  type CodeLingoUnit,
} from '../../learn/codelingo';
import type { LanguageDef } from '../../types';
import { CODELINGO_UNITS } from './dsa';
import { ENGINEERING_UNITS } from './engineering';
import { LANGUAGE_GUIDES, LANGUAGE_UNITS } from './languages';

/** The DSA roadmap: the track the path opens by default. */
const DSA_TRACK: CodeLingoTrack = {
  id: CODELINGO_DSA_TRACK,
  title: 'DSA Roadmap',
  description: 'Data Structures & Algorithms',
  units: CODELINGO_UNITS,
};

/** The Engineering roadmap: patterns, systems and distributed algorithms. */
const ENGINEERING_TRACK: CodeLingoTrack = {
  id: 'engineering',
  title: 'Engineering Roadmap',
  description: 'Design patterns, systems & distributed algorithms',
  units: ENGINEERING_UNITS,
};

/** Attaches each lesson's curated guide, when the language has one. */
function withGuides(
  units: CodeLingoUnit[],
  guides: Record<string, CodeLingoGuide> | undefined,
): CodeLingoUnit[] {
  if (!guides) return units;
  return units.map((unit) => ({
    ...unit,
    lessons: unit.lessons.map((lesson) => {
      const guide = guides[lesson.id];
      return guide ? { ...lesson, guide } : lesson;
    }),
  }));
}

/** One language's track, or nothing when that language has no content yet. */
function languageTrack(language: LanguageDef): CodeLingoTrack | undefined {
  const units = LANGUAGE_UNITS[language.id];
  if (!units?.length) return undefined;
  return {
    id: `lang-${language.id}`,
    title: language.label,
    description: `${language.label} roadmap: fundamentals to machine coding`,
    languageId: language.id,
    units: withGuides(units, LANGUAGE_GUIDES[language.id]),
  };
}

/**
 * Every language track in the playground's order. `python` is skipped because
 * Python3 is the same language and already owns the shared content.
 */
const LANGUAGE_TRACKS: CodeLingoTrack[] = LANGUAGES.filter(
  (language) => language.id !== 'python',
)
  .map(languageTrack)
  .filter((track): track is CodeLingoTrack => track !== undefined);

/** The whole course: DSA, Engineering, then one track per language. */
export const CODELINGO_TRACKS: CodeLingoTrack[] = [
  DSA_TRACK,
  ENGINEERING_TRACK,
  ...LANGUAGE_TRACKS,
];

/** Every lesson paired with its track, flattened in curriculum order. */
const ENTRIES = CODELINGO_TRACKS.flatMap((track) =>
  track.units.flatMap((unit) => unit.lessons.map((lesson) => ({ track, lesson }))),
);

/** The lesson behind a URL id, when one exists. */
export function codeLingoLesson(lessonId: string): CodeLingoLesson | undefined {
  return ENTRIES.find((entry) => entry.lesson.id === lessonId)?.lesson;
}

/** The synthetic lesson id that gathers every missed challenge. */
export const REVIEW_LESSON_ID = 'mistake-review';

/**
 * Every missed challenge, in curriculum order, as one practice lesson.
 * Returns nothing when the review list is empty.
 */
export function codeLingoReviewLesson(
  missed: Record<string, string[]>,
): CodeLingoLesson | undefined {
  const ids = new Set(Object.values(missed).flat());
  if (!ids.size) return undefined;
  const challenges = ENTRIES.flatMap((entry) =>
    entry.lesson.challenges.filter((challenge) => ids.has(challenge.id)),
  );
  return challenges.length ? { id: REVIEW_LESSON_ID, title: 'Mistake review', challenges } : undefined;
}

/** The URL slug naming a track: the bare id (`cpp` for `lang-cpp`). */
export function trackSlug(trackId: string): string {
  return trackId.replace(/^lang-/, '');
}

/** The track a slug names, or undefined when no track uses it. */
export function trackForSlug(slug: string): CodeLingoTrack | undefined {
  return CODELINGO_TRACKS.find((track) => trackSlug(track.id) === slug);
}
