import { useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect, useState } from 'react';
import type { LanguageId } from '../types';
import type { ChangeOptions, TabId } from './ProblemPanel';

interface WorkspaceTabsInput {
  problemId: number;
  slug: string;
  /** The tab from the URL, when this workspace is on a routed problem page. */
  tab?: string;
  /** The solution language from the URL, when the URL names one. */
  solutionLanguage?: string;
}

/**
 * The problem panel's tab and solution language. On `/problems/<slug>/<tab>`
 * the URL owns both; views that reuse the workspace without those segments
 * (the Ultra sheet) keep the same state locally.
 */
export function useWorkspaceTabs({ problemId, slug, tab, solutionLanguage }: WorkspaceTabsInput) {
  const navigate = useNavigate();
  const routed = tab !== undefined;
  const [localTab, setLocalTab] = useState<TabId>('description');
  const [localSolutionLanguage, setLocalSolutionLanguage] = useState<LanguageId>();

  // A problem switch starts on Description, exactly like opening its URL.
  useEffect(() => {
    setLocalTab('description');
    setLocalSolutionLanguage(undefined);
  }, [problemId]);

  const changeTab = useCallback(
    (next: TabId, options?: ChangeOptions) => {
      if (!routed) {
        setLocalTab(next);
        return;
      }
      void navigate({
        to: '/problems/$slug/$tab',
        params: { slug, tab: next },
        replace: options?.replace,
      });
    },
    [navigate, routed, slug],
  );

  const changeSolutionLanguage = useCallback(
    (next: LanguageId, options?: ChangeOptions) => {
      if (!routed) {
        setLocalSolutionLanguage(next);
        return;
      }
      void navigate({
        to: '/problems/$slug/solutions/$language',
        params: { slug, language: next },
        replace: options?.replace,
      });
    },
    [navigate, routed, slug],
  );

  return {
    tab: tab ?? localTab,
    solutionLanguage: solutionLanguage ?? localSolutionLanguage,
    changeTab,
    changeSolutionLanguage,
  };
}
