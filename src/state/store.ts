import { create } from 'zustand';
import { persist, type PersistStorage, type StorageValue } from 'zustand/middleware';
import { PROBLEM_SUMMARIES, starterFor } from '../data/problems';
import {
  applyCodeLingoAnswer,
  CODELINGO_MAX_HEARTS,
  codelingoProgress,
  defaultCodeLingoProgress,
  type CodeLingoProgress,
} from '../learn/codelingo';
import { todayKey } from '../learn/day';
import { useIsomorphicLayoutEffect } from '../hooks';
import { gradeReview as nextReview, newReview } from '../learn/srs';
import { LESSON_PROBLEM_ID_BASE, type ReviewGrade, type ReviewState } from '../learn/types';
import type { ConsoleLine, LanguageId, ProblemSummary, RunResult } from '../types';

/** The app's persisted state: the editor's buffers and per-problem progress. */
interface AppState {
  language: LanguageId;
  /** Editor buffers, scoped to one problem and language each. */
  codeByProblem: Record<number, Partial<Record<LanguageId, string>>>;
  activeProblemId: number;
  solved: number[];
  /** Markdown notes, keyed by `problem:<id>` or `pro:<topic>/<slug>`. */
  notes: Record<string, string>;
  /** Bookmarked problem ids, shown on the bookmarks page. */
  bookmarks: number[];
  /** SM-2 schedules, keyed by the same ids as `notes`. */
  reviews: Record<string, ReviewState>;
  /** Solved problem ids per local day (`YYYY-MM-DD`). */
  activity: Record<string, number[]>;
  /** Notifications already acknowledged. */
  seenNotifications: string[];
  results?: RunResult;
  running: boolean;
  consoleLines: ConsoleLine[];
  debugOpen: boolean;
  /** True while a debug session is connected; the editor locks meanwhile. */
  debugActive: boolean;
  activeCaseId: string;
  breakpoints: Record<string, number[]>;
  /** Why a breakpoint was rejected, per language and line; session-only. */
  breakpointErrors: Record<string, Record<number, string>>;
  pausedLine: number | null;
  /** Editor caret readout, session-only: only the footer subscribes to it. */
  cursor: { line: number; col: number };
  /** CodeLingo's hearts, XP, streak and completed lessons. */
  codelingo: CodeLingoProgress;

  setLanguage(language: LanguageId): void;
  toggleBreakpoint(language: LanguageId, line: number): void;
  setBreakpointErrors(language: LanguageId, errors: Record<number, string>): void;
  setDebugActive(active: boolean): void;
  setPausedLine(line: number | null): void;
  setCursor(cursor: { line: number; col: number }): void;
  setCode(code: string): void;
  /** Replaces the active problem's buffer for one language and switches to it. */
  setLanguageCode(language: LanguageId, code: string): void;
  clearCode(): void;
  selectProblem(id: number): void;
  setResults(results?: RunResult): void;
  setRunning(running: boolean): void;
  appendConsole(line: Omit<ConsoleLine, 'id' | 'at'>): void;
  clearConsole(): void;
  toggleDebug(open?: boolean): void;
  setActiveCase(caseId: string): void;
  markSolved(id: number): void;
  setNote(key: string, note: string): void;
  toggleBookmark(id: number): void;
  /** Applies one SM-2 grade to a reviewable item. */
  gradeReview(key: string, grade: ReviewGrade): void;
  markNotificationsSeen(ids: string[]): void;
  /** Records one CodeLingo answer: first-time correct answers earn XP, wrong ones cost a heart. */
  answerCodeLingo(lessonId: string, challengeId: string, correct: boolean): void;
  /** Marks a CodeLingo lesson complete; replaying a completed lesson is practice. */
  finishCodeLingoLesson(lessonId: string): void;
  refillCodeLingoHearts(): void;
  /** Remembers the course last opened, so the path resumes there. */
  selectCodeLingoTrack(trackId: string): void;
}

let lineId = 0;

/** The slice written to localStorage; results and console are session-only. */
type PersistedState = Pick<
  AppState,
  | 'language'
  | 'codeByProblem'
  | 'activeProblemId'
  | 'solved'
  | 'notes'
  | 'bookmarks'
  | 'reviews'
  | 'activity'
  | 'seenNotifications'
  | 'breakpoints'
  | 'codelingo'
>;

/** v0 kept one buffer per language; it is migrated into the active problem. */
interface LegacyState {
  codeByLang?: Partial<Record<LanguageId, string>>;
  activeProblemId?: number;
  language?: LanguageId;
  solved?: number[];
  breakpoints?: Record<string, number[]>;
}

/** A stored buffer that is empty or identical to today's template is not a draft. */
function keptBuffers(
  problem: ProblemSummary,
  buffers: Partial<Record<LanguageId, string>>,
): Partial<Record<LanguageId, string>> {
  const kept: Partial<Record<LanguageId, string>> = {};
  for (const [language, code] of Object.entries(buffers ?? {}) as [LanguageId, string][]) {
    const text = code?.trim();
    if (text && text !== starterFor(problem, language).trim()) kept[language] = code;
  }
  return kept;
}

/** Drops template-equal and empty buffers from every problem. */
function pruneTemplates(
  codeByProblem: Record<number, Partial<Record<LanguageId, string>>>,
): Record<number, Partial<Record<LanguageId, string>>> {
  const pruned: Record<number, Partial<Record<LanguageId, string>>> = {};
  for (const [idText, buffers] of Object.entries(codeByProblem)) {
    const id = Number(idText);
    // Generated lesson problems are not in the corpus index but are valid.
    if (id < LESSON_PROBLEM_ID_BASE) {
      const problem = PROBLEM_SUMMARIES.find((candidate) => candidate.id === id);
      if (!problem) continue;
      const kept = keptBuffers(problem, buffers);
      if (Object.keys(kept).length) pruned[id] = kept;
      continue;
    }
    if (Object.values(buffers).some((code) => code?.trim())) pruned[id] = buffers;
  }
  return pruned;
}

/** v0's per-language buffers, moved under the active problem. */
function storedBuffers(
  stored: LegacyState & Partial<PersistedState>,
  activeProblemId: number,
  version: number,
): Record<number, Partial<Record<LanguageId, string>>> {
  if (version >= 1) return stored.codeByProblem ?? {};
  const codeByLang = stored.codeByLang ?? {};
  return Object.keys(codeByLang).length ? { [activeProblemId]: codeByLang } : {};
}

/** Learning data added in v3, defaulted for older snapshots. */
function learningDefaults(
  stored: Partial<PersistedState>,
): Pick<
  PersistedState,
  'notes' | 'bookmarks' | 'reviews' | 'activity' | 'seenNotifications' | 'codelingo'
> {
  return {
    notes: stored.notes ?? {},
    bookmarks: stored.bookmarks ?? [],
    reviews: stored.reviews ?? {},
    activity: stored.activity ?? {},
    seenNotifications: stored.seenNotifications ?? [],
    // New CodeLingo fields default into older snapshots.
    codelingo: codelingoProgress(stored.codelingo),
  };
}

/**
 * Brings a stored snapshot up to date: v0's per-language buffers move under the
 * active problem, and any buffer that is just a template (the old code stored
 * templates as drafts) is dropped so the current template shows again. v3 adds
 * the learning data (notes, bookmarks, reviews, activity, notifications) and
 * drops the stored view, which the URL now owns.
 */
function migrateState(persisted: unknown, version: number): PersistedState {
  const stored = (persisted ?? {}) as LegacyState & Partial<PersistedState>;
  const activeProblemId = stored.activeProblemId ?? PROBLEM_SUMMARIES[0]?.id ?? 1;
  return {
    language: stored.language ?? 'javascript',
    activeProblemId,
    solved: stored.solved ?? [],
    breakpoints: stored.breakpoints ?? {},
    codeByProblem: pruneTemplates(storedBuffers(stored, activeProblemId, version)),
    ...learningDefaults(stored),
  };
}

/** The active problem's id; any positive id (including lesson problems) is kept. */
function resolvedProblemId(state: { activeProblemId: number }): number {
  return state.activeProblemId > 0 ? state.activeProblemId : PROBLEM_SUMMARIES[0]?.id ?? 1;
}

/**
 * localStorage saves are synchronous in both steps that matter here - the
 * JSON serialization of the whole persisted slice, which carries every
 * language's buffer, and the write - so saving on each keystroke blocks the
 * editor. Coalesce the save: each change schedules one stringify-and-write
 * shortly after the last, and the page-hide listeners flush it. A read sees
 * the pending value, so a reload racing the timer still gets the latest text.
 */
function deferredStorage(delay = 250): PersistStorage<PersistedState> {
  // The prerender step evaluates this module in Node, where there is no
  // window, document or localStorage: hand back a storage that never persists.
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { getItem: () => null, setItem: () => undefined, removeItem: () => undefined };
  }
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: { name: string; value: StorageValue<PersistedState> } | null = null;
  const flush = (): void => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (!pending) return;
    const entry = pending;
    pending = null;
    try {
      localStorage.setItem(entry.name, JSON.stringify(entry.value));
    } catch {
      // Quota or blocked storage: the in-memory store keeps working.
    }
  };
  const flushWhenHidden = (): void => {
    if (document.visibilityState === 'hidden') flush();
  };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', flushWhenHidden);
  return {
    getItem: (name) => {
      if (pending?.name === name) return pending.value;
      try {
        const stored = localStorage.getItem(name);
        return stored === null ? null : JSON.parse(stored);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      pending = { name, value };
      // A true debounce: every change restarts the window, so a burst of
      // keystrokes writes once after the last instead of mid-typing.
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    removeItem: (name) => {
      if (pending?.name === name) pending = null;
      try {
        localStorage.removeItem(name);
      } catch {
        // Blocked storage.
      }
    },
  };
}

const storage = deferredStorage();

/**
 * Applies the persisted slice once after mount. The document ships with
 * prerendered markup that hydrates in the default state, so the first render
 * must not read storage (see the persist options below); running before the
 * paint keeps the stored state from flashing in afterwards.
 */
export function usePersistedState(): void {
  useIsomorphicLayoutEffect(() => {
    if (!useAppStore.persist.hasHydrated()) useAppStore.persist.rehydrate();
  }, []);
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      language: 'javascript',
      codeByProblem: {},
      activeProblemId: PROBLEM_SUMMARIES[0]?.id ?? 1,
      solved: [],
      notes: {},
      bookmarks: [],
      reviews: {},
      activity: {},
      seenNotifications: [],
      results: undefined,
      running: false,
      consoleLines: [],
      debugOpen: false,
      debugActive: false,
      activeCaseId: 'case-1',
      breakpoints: {},
      breakpointErrors: {},
      pausedLine: null,
      cursor: { line: 1, col: 1 },
      codelingo: defaultCodeLingoProgress(),

      setLanguage: (language) => set({ language }),
      setPausedLine: (pausedLine) => set({ pausedLine }),
      setCursor: (cursor) => set({ cursor }),
      toggleBreakpoint: (language, line) =>
        set((state) => {
          const current = state.breakpoints[language] ?? [];
          const next = current.includes(line)
            ? current.filter((entry) => entry !== line)
            : [...current, line].sort((left, right) => left - right);
          return { breakpoints: { ...state.breakpoints, [language]: next } };
        }),
      setBreakpointErrors: (language, errors) =>
        set((state) => ({
          breakpointErrors: { ...state.breakpointErrors, [language]: errors },
        })),
      setDebugActive: (active) => set({ debugActive: active }),
      setCode: (code) =>
        set((state) => {
          const problemId = resolvedProblemId(state);
          return {
            activeProblemId: problemId,
            codeByProblem: {
              ...state.codeByProblem,
              [problemId]: { ...state.codeByProblem[problemId], [state.language]: code },
            },
          };
        }),
      setLanguageCode: (language, code) =>
        set((state) => {
          const problemId = resolvedProblemId(state);
          return {
            language,
            activeProblemId: problemId,
            codeByProblem: {
              ...state.codeByProblem,
              [problemId]: { ...state.codeByProblem[problemId], [language]: code },
            },
          };
        }),
      clearCode: () =>
        set((state) => {
          const problemId = resolvedProblemId(state);
          const buffers = { ...state.codeByProblem[problemId] };
          delete buffers[state.language];
          return {
            activeProblemId: problemId,
            codeByProblem: { ...state.codeByProblem, [problemId]: buffers },
          };
        }),
      selectProblem: (id) =>
        set(() => ({
          activeProblemId: id,
          results: undefined,
          consoleLines: [],
          activeCaseId: 'case-1',
        })),
      setResults: (results) => set({ results }),
      setRunning: (running) => set({ running }),
      appendConsole: (line) =>
        set((state) => ({
          consoleLines: [...state.consoleLines.slice(-499), { ...line, id: ++lineId, at: Date.now() }],
        })),
      clearConsole: () => set({ consoleLines: [] }),
      toggleDebug: (open) => set((state) => ({ debugOpen: open ?? !state.debugOpen })),
      setActiveCase: (activeCaseId) => set({ activeCaseId }),
      markSolved: (id) =>
        set((state) => {
          const today = todayKey();
          const key = `problem:${id}`;
          const day = state.activity[today] ?? [];
          return {
            solved: state.solved.includes(id) ? state.solved : [...state.solved, id],
            activity: day.includes(id)
              ? state.activity
              : { ...state.activity, [today]: [...day, id] },
            reviews: state.reviews[key]
              ? state.reviews
              : { ...state.reviews, [key]: newReview(today) },
          };
        }),
      setNote: (key, note) =>
        set((state) => {
          const notes = { ...state.notes };
          if (note.trim()) notes[key] = note;
          else delete notes[key];
          return { notes };
        }),
      toggleBookmark: (id) =>
        set((state) => ({
          bookmarks: state.bookmarks.includes(id)
            ? state.bookmarks.filter((entry) => entry !== id)
            : [...state.bookmarks, id],
        })),
      gradeReview: (key, grade) =>
        set((state) => {
          const today = todayKey();
          const current = state.reviews[key] ?? newReview(today);
          return { reviews: { ...state.reviews, [key]: nextReview(current, grade, today) } };
        }),
      markNotificationsSeen: (ids) =>
        set((state) => ({
          seenNotifications: Array.from(new Set([...state.seenNotifications, ...ids])),
        })),
      answerCodeLingo: (lessonId, challengeId, correct) =>
        set((state) => ({
          codelingo: applyCodeLingoAnswer(state.codelingo, lessonId, challengeId, correct),
        })),
      finishCodeLingoLesson: (lessonId) =>
        set((state) => ({
          codelingo: state.codelingo.completedLessons.includes(lessonId)
            ? state.codelingo
            : {
                ...state.codelingo,
                completedLessons: [...state.codelingo.completedLessons, lessonId],
              },
        })),
      refillCodeLingoHearts: () =>
        set((state) => ({ codelingo: { ...state.codelingo, hearts: CODELINGO_MAX_HEARTS } })),
      selectCodeLingoTrack: (trackId) =>
        set((state) => ({ codelingo: { ...state.codelingo, activeTrack: trackId } })),
    }),
    {
      name: 'codebro-state',
      version: 5,
      // Prerendered markup ships in the document and hydrates in the default
      // state, so the persisted slice is applied on purpose after mount
      // (usePersistedState).
      skipHydration: true,
      migrate: migrateState,
      // A snapshot written by an older build with the same version number never
      // runs `migrate`, so the merge applies the same field defaults itself.
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<PersistedState>;
        return { ...current, ...stored, ...learningDefaults(stored) };
      },
      storage,
      partialize: (state) => ({
        language: state.language,
        codeByProblem: state.codeByProblem,
        activeProblemId: state.activeProblemId,
        solved: state.solved,
        notes: state.notes,
        bookmarks: state.bookmarks,
        reviews: state.reviews,
        activity: state.activity,
        seenNotifications: state.seenNotifications,
        breakpoints: state.breakpoints,
        codelingo: state.codelingo,
      }),
    },
  ),
);
