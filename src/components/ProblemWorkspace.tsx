import { Box, CircularProgress } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect, type ReactNode } from 'react';
import { PROBLEM_SUMMARIES, starterFor } from '../data/problems';
import { installVmPreload } from '../engine/vm/preload';
import { useOpenProblem, useOpenProblemset } from '../navigation';
import { PROBLEMSET_PATH } from '../paths';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import type { Problem, ProblemSummary } from '../types';
import CodePanel from './CodePanel';
import DebugDock from './DebugDock';
import Header from './Header';
import MobileWorkspace, { type MobileTab } from './MobileWorkspace';
import ProblemListDrawer from './ProblemListDrawer';
import ProblemPanel from './ProblemPanel';
import SplitLayout from './SplitLayout';
import TestPanel from './TestPanel';
import { useCorpusProblem } from './use-corpus-problem';
import { useLayoutState } from './use-layout-state';
import { useWorkspaceActions } from './use-workspace-actions';
import { useWorkspaceState } from './use-workspace-state';
import { useWorkspaceTabs } from './use-workspace-tabs';

interface WorkspaceProps {
  mobile: boolean;
  mobileTab: MobileTab;
  onMobileTabChange(tab: MobileTab): void;
  problem: ReactNode;
  code: ReactNode;
  tests: ReactNode;
}

/** Desktop splits the panes; on mobile one pane shows at a time behind a bottom tab bar. */
function Workspace(props: WorkspaceProps) {
  if (props.mobile) {
    return (
      <MobileWorkspace
        tab={props.mobileTab}
        onTabChange={props.onMobileTabChange}
        problem={props.problem}
        code={props.code}
        tests={props.tests}
      />
    );
  }
  return <SplitLayout left={props.problem} rightTop={props.code} rightBottom={props.tests} />;
}

function WorkspaceLoading() {
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress size={26} sx={{ color: colors.orange }} />
    </Box>
  );
}

type LayoutState = ReturnType<typeof useLayoutState>;

/** The workspace for the active problem: statement, editor, tests and debugger. */
function LoadedWorkspace({
  problem,
  layout,
  backTo,
  casesLoading,
  tab,
  solutionLanguage,
}: {
  problem: Problem;
  layout: LayoutState;
  backTo?: string;
  casesLoading: boolean;
  tab?: string;
  solutionLanguage?: string;
}) {
  const {
    language,
    codeByProblem,
    solved,
    results,
    running,
    consoleLines,
    debugOpen,
    activeCaseId,
    setLanguage,
    setCode,
    setActiveCase,
  } = useWorkspaceState();
  const openProblemset = useOpenProblemset();
  const navigate = useNavigate();
  const onHome = useCallback(() => {
    if (backTo) void navigate({ href: backTo });
    else openProblemset();
  }, [backTo, navigate, openProblemset]);

  const code = codeByProblem[problem.id]?.[language] ?? starterFor(problem, language);
  const cases = layout.caseOverrides[problem.id] ?? problem.testCases;
  const isSolved = solved.includes(problem.id);

  const tabs = useWorkspaceTabs({
    problemId: problem.id,
    slug: problem.slug,
    tab,
    solutionLanguage,
  });

  const {
    execute,
    run,
    submit,
    prevProblem,
    nextProblem,
    shuffleProblem,
    resetCode,
    addCase,
    updateCase,
    runCase,
    useSolution,
    runSolution,
  } = useWorkspaceActions(problem, cases, layout.setCaseOverrides);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        void execute(cases, 'run');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [execute, cases]);

  const problemPanel = (
    <ProblemPanel
      problem={problem}
      solved={isSolved}
      language={language}
      tab={tabs.tab}
      solutionLanguage={tabs.solutionLanguage}
      onTabChange={tabs.changeTab}
      onSolutionLanguageChange={tabs.changeSolutionLanguage}
      onUseSolution={useSolution}
      onRunSolution={runSolution}
    />
  );
  const codePanel = (
    <CodePanel
      language={language}
      problem={problem}
      code={code}
      cursor={layout.cursor}
      running={running}
      onChange={setCode}
      onLanguageChange={setLanguage}
      onReset={resetCode}
      onCursorChange={layout.setCursor}
    />
  );
  const testPanel = (
    <TestPanel
      problem={problem}
      cases={cases}
      casesLoading={casesLoading}
      activeCaseId={activeCaseId}
      results={results}
      running={running}
      consoleLines={consoleLines}
      debug={
        <DebugDock
          open={debugOpen}
          problem={problem}
          language={language}
          code={code}
          onClose={layout.closeDebug}
        />
      }
      debugOpen={debugOpen}
      onDebugChange={layout.setDebugOpen}
      onSelectCase={setActiveCase}
      onAddCase={addCase}
      onUpdateCase={updateCase}
      onRunCase={runCase}
    />
  );

  return (
    <>
      <Header
        problem={problem}
        onHome={onHome}
        language={language}
        running={running || casesLoading}
        debugOpen={debugOpen}
        onRun={run}
        onSubmit={submit}
        onToggleProblemList={layout.toggleProblemList}
        onPrev={prevProblem}
        onNext={nextProblem}
        onShuffle={shuffleProblem}
        onToggleDebug={layout.toggleDebugDock}
      />
      <Box sx={{ flex: 1, minHeight: 0, position: 'relative' }}>
        <Workspace
          mobile={layout.isMobile}
          mobileTab={layout.mobileTab}
          onMobileTabChange={layout.setMobileTab}
          problem={problemPanel}
          code={codePanel}
          tests={testPanel}
        />
        <ProblemListDrawer
          open={layout.listOpen}
          problems={PROBLEM_SUMMARIES}
          activeId={problem.id}
          solved={solved}
          onSelect={layout.selectFromList}
          onClose={layout.closeList}
        />
      </Box>
    </>
  );
}

/**
 * The workspace for one URL's problem. The URL is the source of truth: a deep
 * link or a history entry selects the problem the editor's buffers are keyed
 * by.
 */
function LoadedProblemWorkspace({
  summary,
  backTo,
  tab,
  solutionLanguage,
}: {
  summary: ProblemSummary;
  backTo?: string;
  tab?: string;
  solutionLanguage?: string;
}) {
  const toggleDebug = useAppStore((state) => state.toggleDebug);
  const selectProblem = useAppStore((state) => state.selectProblem);
  const openProblem = useOpenProblem();
  const layout = useLayoutState(toggleDebug, openProblem);
  const { problem, casesLoading } = useCorpusProblem(summary.slug);

  useEffect(() => {
    selectProblem(summary.id);
  }, [summary.id, selectProblem]);

  if (!problem) return <WorkspaceLoading />;
  return (
    <LoadedWorkspace
      problem={problem}
      layout={layout}
      backTo={backTo}
      tab={tab}
      solutionLanguage={solutionLanguage}
      casesLoading={casesLoading}
    />
  );
}

/**
 * The route component for `/problems/$slug`. An unknown slug lands on the
 * problemset page instead of a blank workspace.
 */
export function ProblemWorkspace({
  slug,
  backTo,
  tab,
  solutionLanguage,
}: {
  slug: string;
  backTo?: string;
  tab?: string;
  solutionLanguage?: string;
}) {
  const navigate = useNavigate();
  const summary = PROBLEM_SUMMARIES.find((problem) => problem.slug === slug);

  // Warm the guest once the user starts working here, so the first run,
  // debug session or language server request finds it ready. Leaving the
  // page before that cancels the warm-up.
  useEffect(() => installVmPreload(), []);

  useEffect(() => {
    if (!summary) void navigate({ href: PROBLEMSET_PATH, replace: true });
  }, [summary, navigate]);

  if (!summary) return <WorkspaceLoading />;
  return (
    <LoadedProblemWorkspace
      summary={summary}
      backTo={backTo}
      tab={tab}
      solutionLanguage={solutionLanguage}
    />
  );
}
