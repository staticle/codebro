/** The CodeLingo courses hub at /learning/courses. */
import { CodeLingoCoursesPage } from './CodeLingo';
import { LearnShell } from './LearnShell';

export function CodeLingoPage() {
  return (
    <LearnShell tab="codelingo">
      <CodeLingoCoursesPage />
    </LearnShell>
  );
}
