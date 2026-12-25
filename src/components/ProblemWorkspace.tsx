import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CodeIcon from '@mui/icons-material/Code';
import { Box, CircularProgress } from '@mui/material';
import { useLoaderData, useNavigate, useParams } from '@tanstack/react-router';
import { useCallback, useEffect, type ReactNode } from 'react';
import { PROBLEM_SUMMARIES } from '../data/problems';
import { useOpenProblem, useOpenProblemset } from '../navigation';
import { PROBLEMSET_PATH } from '../paths';
import { useAppStore } from '../state/store';
import { colors } from '../theme';
import type { Problem } from '../types';
import CodePanel from './CodePanel';
import DebugDock from './DebugDock';
import Header from './Header';
import MobileWorkspace, { type MobileTab } from './MobileWorkspace';
import ProblemListDrawer from './ProblemListDrawer';
import ProblemPanel from './ProblemPanel';
import SplitLayout from './SplitLayout';
import TestPanel from './TestPanel';
import { useProblemCases } from './use-corpus-problem';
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
        panes={[
          { id: 'problem', label: 'Problem', Icon: ArticleOutlinedIcon, content: props.problem },
          { id: 'code', label: 'Code', Icon: CodeIcon, content: props.code },
          { id: 'tests', label: 'Tests', Icon: CheckCircleOutlineIcon, content: props.tests },
        ]}
      />
    );
  }
  return <SplitLayout left={props.problem} rightTop={props.code} rightBottom={props.tests} />;
}

function WorkspaceLoading() {
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <CircularProgress size={26} sx={{ color: colors.accent }} />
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
      running={running}
      onChange={setCode}
      onLanguageChange={setLanguage}
      onReset={resetCode}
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
  problem,
  backTo,
  tab,
  solutionLanguage,
}: {
  problem: Problem;
  backTo?: string;
  tab?: string;
  solutionLanguage?: string;
}) {
  const toggleDebug = useAppStore((state) => state.toggleDebug);
  const selectProblem = useAppStore((state) => state.selectProblem);
  const openProblem = useOpenProblem();
  const layout = useLayoutState(toggleDebug, openProblem);
  const { problem: withCases, casesLoading } = useProblemCases(problem);

  useEffect(() => {
    selectProblem(problem.id);
  }, [problem.id, selectProblem]);

  return (
    <LoadedWorkspace
      problem={withCases}
      layout={layout}
      backTo={backTo}
      tab={tab}
      solutionLanguage={solutionLanguage}
      casesLoading={casesLoading}
    />
  );
}

/**
 * The route component for `/problems/$slug`. The shell arrives from the route
 * loader (see router.tsx), so the static prerender of the page already carries
 * the statement. An unknown slug lands on the problemset page instead of a
 * blank workspace.
 */
export function ProblemWorkspace({
  problem,
  backTo,
  tab,
  solutionLanguage,
}: {
  problem: Problem | undefined;
  backTo?: string;
  tab?: string;
  solutionLanguage?: string;
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!problem) void navigate({ href: PROBLEMSET_PATH, replace: true });
  }, [problem, navigate]);

  if (!problem) return <WorkspaceLoading />;
  return (
    <LoadedProblemWorkspace
      problem={problem}
      backTo={backTo}
      tab={tab}
      solutionLanguage={solutionLanguage}
    />
  );
}

/**
 * The route-level components for the problem URLs. Both are lazy route
 * components (router.tsx), which is what the build-time prerender can render
 * completely: `router.load()` awaits route-level lazy components, and
 * renderToString cannot suspend a nested one. The shell arrives from the route
 * loader, so the static page carries the statement.
 */
export function ProblemWorkspaceRoute() {
  const { tab, language } = useParams({ strict: false }) as {
    tab?: string;
    language?: string;
  };
  // The route id, not the route tree: importing router.tsx here would close
  // an import cycle through the lazy component edge.
  const problem = useLoaderData({ from: '/problems/$slug' }) as Problem | undefined;
  return (
    <ProblemWorkspace
      problem={problem}
      tab={tab ?? (language ? 'solutions' : 'description')}
      solutionLanguage={language}
    />
  );
}

/** The Ultra sheet opens the same workspace, but keeps the learning URL. */
export function UltraProblemWorkspaceRoute() {
  const problem = useLoaderData({ from: '/learning/library/$slug' }) as Problem | undefined;
  return <ProblemWorkspace problem={problem} backTo="/learning/library" />;
}
