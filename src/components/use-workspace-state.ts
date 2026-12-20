import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../state/store';

/**
 * The store-backed workspace state in one shallow subscription: the layout
 * component reads as a composition root instead of sixteen selectors, and a
 * change to any selected slice still re-renders it exactly like before.
 */
export function useWorkspaceState() {
  return useAppStore(
    useShallow((state) => ({
      language: state.language,
      codeByProblem: state.codeByProblem,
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
