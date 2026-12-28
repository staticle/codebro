import { useShallow } from 'zustand/react/shallow';
import { starterFor } from '../data/problems';
import { useAppStore } from '../state/store';
import type { LanguageId, Problem } from '../types';

/**
 * The store-backed workspace state in one shallow subscription: the layout
 * component reads as a composition root instead of sixteen selectors, and a
 * change to any selected slice still re-renders it exactly like before.
 *
 * The editor buffers are deliberately absent: typing changes them on every
 * keystroke, and the components that need them (the editor pane, the debugger)
 * subscribe narrowly instead of re-rendering this tree.
 */
export function useWorkspaceState() {
  return useAppStore(
    useShallow((state) => ({
      language: state.language,
      solved: state.solved,
      results: state.results,
      running: state.running,
      consoleLines: state.consoleLines,
      debugOpen: state.debugOpen,
      activeCaseId: state.activeCaseId,
      setLanguage: state.setLanguage,
      setCode: state.setCode,
      toggleDebug: state.toggleDebug,
      setActiveCase: state.setActiveCase,
    })),
  );
}

/**
 * One problem's editor buffer for one language, read without subscribing.
 * The editor owns its document (uncontrolled), so it reads the store only when
 * it is created and when a buffer is written from outside the editor; without
 * a saved draft the starter template stands in.
 */
export function storedCodeFor(problem: Problem, language: LanguageId): string {
  const stored = useAppStore.getState().codeByProblem[problem.id]?.[language];
  return stored ?? starterFor(problem, language);
}

/**
 * One problem's editor buffer for one language, as a narrow subscription: a
 * string selector re-renders its component only when that buffer's text
 * changes. Without a saved draft the starter template stands in.
 */
export function useProblemCode(problem: Problem, language: LanguageId, enabled = true): string {
  // Disabled callers keep a constant selector result, so typing elsewhere never
  // re-renders them and never re-runs their derived work.
  const stored = useAppStore((state) =>
    enabled ? state.codeByProblem[problem.id]?.[language] : undefined,
  );
  return stored ?? starterFor(problem, language);
}
