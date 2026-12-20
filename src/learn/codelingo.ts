/**
 * CodeLingo: the Duolingo-style DSA curriculum's types and progress math.
 *
 * The course is static content (`../data/codelingo`); everything the learner
 * does (hearts, XP, streak, completed challenges) lives in the app store and is
 * persisted to localStorage, so the whole feature runs on the client. Every
 * lesson is a curated guide followed by its exercises: the guide teaches the
 * idea, the exercises check it.
 */
import { addDays, todayKey } from './day';
import type { LanguageId } from '../types';

/** Hearts at the start of a lesson, and the cap practice refills to. */
export const CODELINGO_MAX_HEARTS = 5;
/** XP for one first-time correct challenge. */
export const CODELINGO_XP_PER_CHALLENGE = 10;
/** The daily quest's XP target. */
export const CODELINGO_DAILY_GOAL = 30;

/** `select` shows the question as the title; `assist` puts it in a mascot bubble. */
type CodeLingoChallengeType = 'select' | 'assist';

/** One answer card. */
interface CodeLingoOption {
  id: string;
  text: string;
  /** Render the text in the editor's monospace font (code, complexity, syntax). */
  mono?: boolean;
}

/** One multiple-choice challenge. */
export interface CodeLingoChallenge {
  id: string;
  type: CodeLingoChallengeType;
  question: string;
  /** Optional code block shown under the question. */
  code?: string;
  options: CodeLingoOption[];
  /** The id of the correct option. */
  correctOption: string;
  /** Shown after a correct answer, so the lesson teaches the why. */
  explanation: string;
}

/**
 * One teaching card: a single concept, briefly explained.
 *
 * Beginner-friendly guides teach one idea per card - a plain-language
 * explanation plus an optional tiny sample in the lesson's language - instead
 * of a paragraph that mixes several concepts at once.
 */
export interface CodeLingoConcept {
  /** The concept in a few words, as the card's heading. */
  title: string;
  /** Markdown: one or two sentences, the app's `Markdown` renderer draws it. */
  body: string;
  /** Optional tiny code sample, shown in a monospace block. */
  code?: string;
}

/**
 * One lesson's guide: its concepts in teaching order, one card each.
 *
 * A guide is read, not answered, so it never costs a heart or earns XP.
 */
export type CodeLingoGuide = CodeLingoConcept[];

/** One lesson: a curated guide, then a short run of challenges. */
export interface CodeLingoLesson {
  /** Flat, URL-safe id, unique across the course. */
  id: string;
  title: string;
  /** The curated teaching shown before the exercises, when the lesson has one. */
  guide?: CodeLingoGuide;
  challenges: CodeLingoChallenge[];
}

/** One unit: a themed group of lessons, drawn as a banner plus a path. */
export interface CodeLingoUnit {
  id: string;
  title: string;
  description: string;
  /** Banner accent color. */
  color: string;
  lessons: CodeLingoLesson[];
}

/** One course in CodeLingo: the DSA roadmap or one playground language. */
export interface CodeLingoTrack {
  /** Flat, URL-safe id, unique across the app. */
  id: string;
  title: string;
  description: string;
  /** The playground language this track teaches, when it is a language track. */
  languageId?: LanguageId;
  units: CodeLingoUnit[];
}

/** The track the path opens first. */
export const CODELINGO_DSA_TRACK = 'dsa';

/** The persisted CodeLingo slice of the app store. */
export interface CodeLingoProgress {
  hearts: number;
  xp: number;
  streak: number;
  /** The course last opened on the path, resumed on the next visit. */
  activeTrack: string;
  /** Local date key (`YYYY-MM-DD`) of the last correct answer. */
  lastActiveDay?: string;
  /** Lesson ids completed at least once. */
  completedLessons: string[];
  /** Completed challenge ids, keyed by lesson id. */
  completedChallenges: Record<string, string[]>;
  /** Challenge ids answered wrong and not yet answered right, keyed by lesson id. */
  missedChallenges: Record<string, string[]>;
  /** XP earned per local day key, for the daily quest. */
  dailyXp: Record<string, number>;
}

/** A fresh progress slice: full hearts, nothing learned yet. */
export function defaultCodeLingoProgress(): CodeLingoProgress {
  return {
    hearts: CODELINGO_MAX_HEARTS,
    xp: 0,
    streak: 0,
    activeTrack: CODELINGO_DSA_TRACK,
    completedLessons: [],
    completedChallenges: {},
    missedChallenges: {},
    dailyXp: {},
  };
}

/**
 * A stored slice brought up to date: older snapshots may predate a field (and
 * a persisted `null` is no better than a missing one), so every collection is
 * defaulted here before the UI reads it.
 */
export function codelingoProgress(
  stored: Partial<CodeLingoProgress> | null | undefined,
): CodeLingoProgress {
  const base = defaultCodeLingoProgress();
  if (!stored) return base;
  return {
    ...base,
    ...stored,
    completedLessons: stored.completedLessons ?? base.completedLessons,
    completedChallenges: stored.completedChallenges ?? base.completedChallenges,
    missedChallenges: stored.missedChallenges ?? base.missedChallenges,
    dailyXp: stored.dailyXp ?? base.dailyXp,
  };
}

/** How many challenges are waiting in the mistake review. */
export function missedChallengeCount(progress: CodeLingoProgress): number {
  return Object.values(progress.missedChallenges).reduce((sum, ids) => sum + ids.length, 0);
}

/**
 * The streak as it should read today. The stored count survives until a day is
 * missed, so an unfinished day does not drop it to zero early.
 */
export function codeLingoStreak(progress: CodeLingoProgress, today = todayKey()): number {
  if (!progress.lastActiveDay) return 0;
  return progress.lastActiveDay === today || progress.lastActiveDay === addDays(today, -1)
    ? progress.streak
    : 0;
}

/** Challenges already answered correctly in one lesson. */
function completedIn(progress: CodeLingoProgress, lesson: CodeLingoLesson): number {
  const done = new Set(progress.completedChallenges[lesson.id] ?? []);
  return lesson.challenges.filter((challenge) => done.has(challenge.id)).length;
}

/** A lesson's completion as a 0-100 percentage. */
export function lessonPercentage(progress: CodeLingoProgress, lesson: CodeLingoLesson): number {
  return lesson.challenges.length
    ? Math.round((100 * completedIn(progress, lesson)) / lesson.challenges.length)
    : 0;
}

/** Words too common to tell two concepts apart, so they are skipped when matching. */
const CONCEPT_STOP_WORDS = new Set(
  `the a an and or but if then else when while for to of in on at by with from into over under
   is are was were be been being it its this that these those you your they them their we our
   he she his her not no nor so than too very can could may might must shall should will would
   do does did done has have had here there what which who whom whose why how all any both each
   few more most other some such only own same just also again once always never often
   code line lines example value values return returns returned use used uses using call called
   output prints print result results following works work way ways thing things
   one two three first second next last new old`
    .split(/\s+/),
);

/** A crude plural stem, so "objects" and "object" compare equal. */
function stem(word: string): string {
  return word.length > 3 && word.endsWith('s') && !/(ss|us|is)$/.test(word)
    ? word.slice(0, -1)
    : word;
}

/** Lowercased content words of a text. */
function conceptTokens(text: string): Set<string> {
  const words = text.toLowerCase().match(/[a-z][a-z0-9_]{2,}/g) ?? [];
  return new Set(words.filter((word) => !CONCEPT_STOP_WORDS.has(word)).map(stem));
}

/** What a challenge is about: its question, code, correct answer and explanation. */
function challengeTokens(challenge: CodeLingoChallenge): Set<string> {
  const answer = challenge.options.find((option) => option.id === challenge.correctOption)?.text;
  return conceptTokens(
    [challenge.question, challenge.code ?? '', answer ?? '', challenge.explanation].join(' '),
  );
}

/** How well one guide card covers a challenge: title words count triple. */
function conceptScore(concept: CodeLingoConcept, query: Set<string>): number {
  const title = conceptTokens(concept.title);
  const body = conceptTokens(`${concept.body} ${concept.code ?? ''}`);
  let score = 0;
  for (const token of query) {
    if (title.has(token)) score += 3;
    else if (body.has(token)) score += 1;
  }
  return score;
}

/**
 * The guide card that best explains a challenge: the card sharing the most
 * meaningful words with it. The overview card is skipped, and a guide with no
 * overlap falls back to its first concept, so a wrong answer always has
 * something relevant to re-read.
 */
export function conceptForChallenge(
  challenge: CodeLingoChallenge,
  guide: CodeLingoGuide | undefined,
): CodeLingoConcept | undefined {
  if (!guide?.length) return undefined;
  const concepts = guide.filter((concept) => concept.title !== 'In this lesson');
  if (!concepts.length) return guide[0];
  const query = challengeTokens(challenge);
  let best = concepts[0];
  let bestScore = 0;
  for (const concept of concepts) {
    const score = conceptScore(concept, query);
    if (score > bestScore) {
      best = concept;
      bestScore = score;
    }
  }
  return best;
}

/** The first lesson not yet completed, in curriculum order: the path's "current". */
export function activeLesson(
  units: CodeLingoUnit[],
  progress: CodeLingoProgress,
): CodeLingoLesson | undefined {
  const completed = new Set(progress.completedLessons);
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (!completed.has(lesson.id)) return lesson;
    }
  }
  return undefined;
}

/** The streak after answering today: same day keeps it, yesterday extends it. */
function nextStreak(progress: CodeLingoProgress, today = todayKey()): number {
  if (progress.lastActiveDay === today) return Math.max(progress.streak, 1);
  if (progress.lastActiveDay === addDays(today, -1)) return progress.streak + 1;
  return 1;
}

/** One first-time correct answer: XP, streak, daily XP and the completed challenge. */
function recordAnswer(
  progress: CodeLingoProgress,
  lessonId: string,
  challengeId: string,
  done: string[],
  practice: boolean,
  today: string,
): CodeLingoProgress {
  return {
    ...progress,
    hearts: practice ? Math.min(CODELINGO_MAX_HEARTS, progress.hearts + 1) : progress.hearts,
    xp: practice ? progress.xp : progress.xp + CODELINGO_XP_PER_CHALLENGE,
    streak: practice ? progress.streak : nextStreak(progress, today),
    lastActiveDay: practice ? progress.lastActiveDay : today,
    completedChallenges: { ...progress.completedChallenges, [lessonId]: [...done, challengeId] },
    dailyXp: practice
      ? progress.dailyXp
      : {
          ...progress.dailyXp,
          [today]: (progress.dailyXp[today] ?? 0) + CODELINGO_XP_PER_CHALLENGE,
        },
  };
}

/** Adds a miss to the review list, or removes it once the challenge is answered right. */
function withMissed(
  missedChallenges: Record<string, string[]>,
  lessonId: string,
  challengeId: string,
  correct: boolean,
): Record<string, string[]> {
  const missed = missedChallenges[lessonId] ?? [];
  if (!correct) {
    return missed.includes(challengeId)
      ? missedChallenges
      : { ...missedChallenges, [lessonId]: [...missed, challengeId] };
  }
  if (!missed.includes(challengeId)) return missedChallenges;
  const remaining = missed.filter((id) => id !== challengeId);
  const next = { ...missedChallenges };
  if (remaining.length) next[lessonId] = remaining;
  else delete next[lessonId];
  return next;
}

/**
 * Applies one answer to the progress slice. A wrong answer costs a heart
 * (unless the lesson is a practice replay); a first-time correct answer earns
 * XP, while a repeated one only regains hearts in practice. Wrong answers stay
 * on the mistake list until answered right, in any lesson.
 */
export function applyCodeLingoAnswer(
  progress: CodeLingoProgress,
  lessonId: string,
  challengeId: string,
  correct: boolean,
): CodeLingoProgress {
  const tracked = {
    ...progress,
    missedChallenges: withMissed(progress.missedChallenges, lessonId, challengeId, correct),
  };
  const practice = tracked.completedLessons.includes(lessonId);
  const done = tracked.completedChallenges[lessonId] ?? [];
  if (!correct) {
    return practice ? tracked : { ...tracked, hearts: Math.max(0, tracked.hearts - 1) };
  }
  if (done.includes(challengeId)) {
    const refilled = Math.min(CODELINGO_MAX_HEARTS, tracked.hearts + 1);
    return practice ? { ...tracked, hearts: refilled } : tracked;
  }
  return recordAnswer(tracked, lessonId, challengeId, done, practice, todayKey());
}
