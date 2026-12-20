import { useDeferredValue, useEffect, useState } from 'react';
import { driverSectionsFor, type DriverSections } from '../engine/driver-source';
import type { LanguageId, Problem } from '../types';

/** Generated sections tagged with the target they were built for. */
interface DriverPreview {
  language: LanguageId;
  problemId: number;
  sections: DriverSections | null;
}

/**
 * The generated driver for the current problem and language, split around the
 * solution so the editor can place it above the code.
 *
 * Regeneration is deferred so the editor document is not rebuilt on every
 * keystroke, and a result for a previous language or problem is ignored until
 * the matching one arrives.
 */
export function useDriverPreview(
  language: LanguageId,
  problem: Problem,
  code: string,
): DriverSections | null {
  const deferredCode = useDeferredValue(code);
  const [preview, setPreview] = useState<DriverPreview | null>(null);

  useEffect(() => {
    let cancelled = false;
    driverSectionsFor(language, problem, deferredCode).then(
      (sections) => {
        if (!cancelled) setPreview({ language, problemId: problem.id, sections });
      },
      (reason: unknown) => {
        if (cancelled) return;
        console.warn('[driver] could not generate the driver preview', reason);
        setPreview({ language, problemId: problem.id, sections: null });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [language, problem, deferredCode]);

  if (!preview || preview.language !== language || preview.problemId !== problem.id) return null;
  return preview.sections;
}
