/**
 * The workspace's editing and test-case actions, kept out of `App` so the
 * component stays a layout. Every action is a stable `useCallback`: the
 * memoized panels only re-render when their own data changes, not on every
 * keystroke.
 *
 * The concerns are split into three small hooks (running, problem navigation,
 * buffer/case editing) so each stays readable; `useWorkspaceActions` composes
 * them into the shape `App` consumes.
 */
import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { PROBLEM_SUMMARIES, starterFor } from '../data/problems';
import { runCode } from '../engine';
import { useOpenProblem } from '../navigation';
import { useAppStore } from '../state/store';
import type { LanguageId, Problem, TestCase } from '../types';

interface WorkspaceActions {
  execute(selected: TestCase[], mode: 'run' | 'submit'): Promise<void>;
  run(): void;
  submit(): void;
  /** Copies a published solution into the editor without running it. */
  useSolution(language: LanguageId, code: string): void;
  /** Copies a published solution into the editor and runs it. */
  runSolution(language: LanguageId, code: string): void;
  prevProblem(): void;
  nextProblem(): void;
  shuffleProblem(): void;
  resetCode(): void;
  addCase(): void;
  updateCase(updated: TestCase): void;
  runCase(id: string): void;
}

/** The editor's text for `problem` in `language`, including an untouched starter. */
function currentSource(language: LanguageId, problem: Problem): string {
  const buffers = useAppStore.getState().codeByProblem[problem.id];
  return buffers?.[language] ?? starterFor(problem, language);
}

function selectAdjacent(problem: Problem, delta: number, select: (id: number) => void): void {
  const index = PROBLEM_SUMMARIES.findIndex((candidate) => candidate.id === problem.id);
  const next = PROBLEM_SUMMARIES[(index + delta + PROBLEM_SUMMARIES.length) % PROBLEM_SUMMARIES.length];
  if (next) select(next.id);
}

function selectRandom(problem: Problem, select: (id: number) => void): void {
  const others = PROBLEM_SUMMARIES.filter((candidate) => candidate.id !== problem.id);
  const pick = others[Math.floor(Math.random() * others.length)];
  if (pick) select(pick.id);
}

function withCase(cases: TestCase[], updated: TestCase): TestCase[] {
  return cases.map((testCase) => (testCase.id === updated.id ? updated : testCase));
}

function appendCase(map: Record<number, TestCase[]>, id: number, cases: TestCase[], next: TestCase): Record<number, TestCase[]> {
  return { ...map, [id]: [...cases, next] };
}

function replaceCase(map: Record<number, TestCase[]>, id: number, cases: TestCase[], updated: TestCase): Record<number, TestCase[]> {
  return { ...map, [id]: withCase(cases, updated) };
}

/** Running and submitting the current buffer. */
function useRunActions(
  problem: Problem,
  cases: TestCase[],
): Pick<WorkspaceActions, 'execute' | 'run' | 'submit' | 'runCase' | 'runSolution'> {
  const language = useAppStore((state) => state.language);
  const running = useAppStore((state) => state.running);
  const setResults = useAppStore((state) => state.setResults);
  const setRunning = useAppStore((state) => state.setRunning);
  const setLanguageCode = useAppStore((state) => state.setLanguageCode);
  const appendConsole = useAppStore((state) => state.appendConsole);
  const clearConsole = useAppStore((state) => state.clearConsole);
  const markSolved = useAppStore((state) => state.markSolved);

  const executeWith = useCallback(
    async (
      next: LanguageId,
      code: string,
      selected: TestCase[],
      mode: 'run' | 'submit',
    ): Promise<void> => {
      if (running) return;
      setRunning(true);
      setResults(undefined);
      clearConsole();
      try {
        // Read the buffer at run time rather than closing over it: this keeps
        // the callback stable while the user types.
        const result = await runCode(
          { language: next, code, problem, cases: selected },
          (line) => appendConsole({ method: 'log', text: line }),
        );
        setResults(result);
        if (mode === 'submit' && result.status === 'pass') markSolved(problem.id);
      } catch (error) {
        setResults({
          status: 'error',
          cases: [],
          compileError: error instanceof Error ? error.message : String(error),
          durationMs: 0,
        });
      } finally {
        setRunning(false);
      }
    },
    [running, problem, setRunning, setResults, clearConsole, appendConsole, markSolved],
  );

  const execute = useCallback(
    (selected: TestCase[], mode: 'run' | 'submit'): Promise<void> =>
      executeWith(language, currentSource(language, problem), selected, mode),
    [executeWith, language, problem],
  );

  const run = useCallback(() => void execute(cases, 'run'), [execute, cases]);
  const submit = useCallback(() => void execute(cases, 'submit'), [execute, cases]);
  const runCase = useCallback(
    (id: string) => {
      const testCase = cases.find((candidate) => candidate.id === id);
      if (testCase) void execute([testCase], 'run');
    },
    [cases, execute],
  );
  const runSolution = useCallback(
    (next: LanguageId, code: string) => {
      setLanguageCode(next, code);
      void executeWith(next, code, cases, 'run');
    },
    [executeWith, cases, setLanguageCode],
  );
  return { execute, run, submit, runCase, runSolution };
}

/** Copying a published solution into the editor. */
function useSolutionActions(): Pick<WorkspaceActions, 'useSolution'> {
  const setLanguageCode = useAppStore((state) => state.setLanguageCode);
  const useSolution = useCallback(
    (language: LanguageId, code: string) => setLanguageCode(language, code),
    [setLanguageCode],
  );
  return { useSolution };
}

/** Moving through the problem list. */
function useProblemActions(problem: Problem): Pick<WorkspaceActions, 'prevProblem' | 'nextProblem' | 'shuffleProblem'> {
  const openProblem = useOpenProblem();
  const prevProblem = useCallback(
    () => selectAdjacent(problem, -1, openProblem),
    [problem, openProblem],
  );
  const nextProblem = useCallback(
    () => selectAdjacent(problem, 1, openProblem),
    [problem, openProblem],
  );
  const shuffleProblem = useCallback(
    () => selectRandom(problem, openProblem),
    [problem, openProblem],
  );
  return { prevProblem, nextProblem, shuffleProblem };
}

/** Buffer reset and the local test-case overrides. */
function useCaseActions(
  problem: Problem,
  cases: TestCase[],
  setCaseOverrides: Dispatch<SetStateAction<Record<number, TestCase[]>>>,
): Pick<WorkspaceActions, 'resetCode' | 'addCase' | 'updateCase'> {
  const clearCode = useAppStore((state) => state.clearCode);
  const setActiveCase = useAppStore((state) => state.setActiveCase);

  const resetCode = useCallback(() => clearCode(), [clearCode]);
  const addCase = useCallback(() => {
    const next: TestCase = {
      id: `case-${cases.length + 1}-${Date.now()}`,
      args: Object.fromEntries(problem.params.map((param) => [param.name, ''])),
      expected: '',
    };
    setCaseOverrides((map) => appendCase(map, problem.id, cases, next));
    setActiveCase(next.id);
  }, [cases, problem, setCaseOverrides, setActiveCase]);
  const updateCase = useCallback(
    (updated: TestCase) => {
      setCaseOverrides((map) => replaceCase(map, problem.id, cases, updated));
    },
    [cases, problem, setCaseOverrides],
  );
  return { resetCode, addCase, updateCase };
}

/** Every action the workspace panels need, in one stable object. */
export function useWorkspaceActions(
  problem: Problem,
  cases: TestCase[],
  setCaseOverrides: Dispatch<SetStateAction<Record<number, TestCase[]>>>,
): WorkspaceActions {
  const runActions = useRunActions(problem, cases);
  const problemActions = useProblemActions(problem);
  const caseActions = useCaseActions(problem, cases, setCaseOverrides);
  const solutionActions = useSolutionActions();
  return { ...runActions, ...problemActions, ...caseActions, ...solutionActions };
}
