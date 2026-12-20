/**
 * The embedded workspace: editor, tests and debugger for one problem, without
 * the app header. Used by the knowledge base's lesson pane.
 */
import { useEffect, useState } from 'react';
import { Panel, PanelGroup } from 'react-resizable-panels';
import { starterFor } from '../data/problems';
import { useAppStore } from '../state/store';
import type { Problem, TestCase } from '../types';
import CodePanel from './CodePanel';
import DebugDock from './DebugDock';
import { ResizeHandle } from './SplitLayout';
import TestPanel from './TestPanel';
import { useWorkspaceActions } from './use-workspace-actions';
import { useWorkspaceState } from './use-workspace-state';

export default function PlaygroundPane({ problem }: { problem: Problem }) {
  const {
    language,
    codeByProblem,
    results,
    running,
    consoleLines,
    debugOpen,
    activeCaseId,
    setLanguage,
    setCode,
    setActiveCase,
    toggleDebug,
  } = useWorkspaceState();
  const selectProblem = useAppStore((state) => state.selectProblem);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [caseOverrides, setCaseOverrides] = useState<Record<number, TestCase[]>>({});

  const code = codeByProblem[problem.id]?.[language] ?? starterFor(problem, language);
  const cases = caseOverrides[problem.id] ?? problem.testCases;
  const { runCase, addCase, updateCase, resetCode } = useWorkspaceActions(
    problem,
    cases,
    setCaseOverrides,
  );

  // The store's buffers and results are keyed by the active problem id.
  useEffect(() => {
    selectProblem(problem.id);
  }, [problem.id, selectProblem]);

  return (
    <PanelGroup direction="vertical" autoSaveId="codebro-learn-playground" style={{ height: '100%' }}>
      <Panel defaultSize={58} minSize={25} style={{ overflow: 'hidden' }}>
        <CodePanel
          language={language}
          problem={problem}
          code={code}
          cursor={cursor}
          running={running}
          onChange={setCode}
          onLanguageChange={setLanguage}
          onReset={resetCode}
          onCursorChange={setCursor}
        />
      </Panel>
      <ResizeHandle axis="y" />
      <Panel defaultSize={42} minSize={20} style={{ overflow: 'hidden' }}>
        <TestPanel
          problem={problem}
          cases={cases}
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
              onClose={() => toggleDebug(false)}
            />
          }
          debugOpen={debugOpen}
          onDebugChange={toggleDebug}
          onSelectCase={setActiveCase}
          onAddCase={addCase}
          onUpdateCase={updateCase}
          onRunCase={runCase}
        />
      </Panel>
    </PanelGroup>
  );
}
