/** Loads one corpus problem's shell, then streams its cases in behind it. */
import { useEffect, useState } from 'react';
import { loadProblem, loadProblemCases } from '../data/problems';
import type { Problem } from '../types';

interface CorpusProblem {
  problem: Problem | undefined;
  /** True while the shell is loading or its case pages have not arrived. */
  casesLoading: boolean;
}

/**
 * The problem for `slug`, or undefined while it loads. The shell (statement,
 * starters, solutions) renders as soon as it arrives; its cases load in the
 * background and merge in when they do, so a heavy case payload never delays
 * the first paint. The previous problem is dropped as soon as the slug changes,
 * so a caller never renders one problem's statement with another's cases.
 */
export function useCorpusProblem(slug: string | undefined): CorpusProblem {
  const [loaded, setLoaded] = useState<{ slug: string; problem: Problem; casesLoading: boolean }>();

  useEffect(() => {
    if (!slug) return undefined;
    let active = true;
    void loadProblem(slug).then((problem) => {
      if (!active || !problem) return;
      const casesLoading = Boolean(problem.caseFiles?.length);
      setLoaded({ slug, problem, casesLoading });
      if (!casesLoading) return;
      void loadProblemCases(problem).then(
        (testCases) => {
          if (active) setLoaded({ slug, problem: { ...problem, testCases }, casesLoading: false });
        },
        () => {
          // A failed page leaves the problem usable without its cases.
          if (active) setLoaded({ slug, problem, casesLoading: false });
        },
      );
    });
    return () => {
      active = false;
    };
  }, [slug]);

  const current = loaded && loaded.slug === slug ? loaded : undefined;
  return { problem: current?.problem, casesLoading: current?.casesLoading ?? Boolean(slug) };
}
