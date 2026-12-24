import { useEffect, useState } from 'react';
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
 * `code` is the editor's buffer as React sees it (the uncontrolled editor only
 * publishes external writes), so the preview is rebuilt when the buffer is
 * replaced, not on every keystroke. A result for a previous language or
 * problem is ignored until the matching one arrives.
 */
export function useDriverPreview(
  language: LanguageId,
  problem: Problem,
  code: string,
): DriverSections | null {
  const [preview, setPreview] = useState<DriverPreview | null>(null);

  useEffect(() => {
    let cancelled = false;
    driverSectionsFor(language, problem, code).then(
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
  }, [language, problem, code]);

  if (!preview || preview.language !== language || preview.problemId !== problem.id) return null;
  return preview.sections;
}
