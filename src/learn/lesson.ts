/**
 * Lesson reading helpers: the cleaned markdown is split at its headings so the
 * page can show the problem first and keep the worked solution behind a
 * reveal, and so a lesson without a solution still reads as one block.
 */

/** One heading-delimited slice of a lesson. */
interface LessonSection {
  /** The heading text, absent before the first heading. */
  heading?: string;
  /** Heading depth (1-6), absent with `heading`. */
  level?: number;
  /** Markdown under the heading. */
  body: string;
  /** Offset of the section in the source, for stable keys. */
  start: number;
}

const HEADING = /^(#{1,6})\s+(.*)$/;
const FENCE = /^```/;

/** Splits markdown into sections, ignoring `#` lines inside fenced code. */
function lessonSections(markdown: string): LessonSection[] {
  const sections: LessonSection[] = [];
  let heading: string | undefined;
  let level: number | undefined;
  let body: string[] = [];
  let start = 0;
  let offset = 0;
  let fence = false;

  const flush = (): void => {
    const text = body.join('\n').trim();
    if (text || heading) sections.push({ heading, level, body: text, start });
    body = [];
  };

  for (const line of markdown.split('\n')) {
    if (FENCE.test(line)) fence = !fence;
    const match = fence ? null : HEADING.exec(line);
    if (match) {
      flush();
      heading = match[2].trim();
      level = match[1].length;
      start = offset;
    } else {
      body.push(line);
    }
    offset += line.length + 1;
  }
  flush();
  return sections;
}

/** Rebuilds markdown from sections, keeping each heading. */
export function sectionsMarkdown(sections: LessonSection[]): string {
  return sections
    .map((section) => {
      const heading = section.heading ? `${'#'.repeat(section.level ?? 2)} ${section.heading}` : '';
      return [heading, section.body].filter(Boolean).join('\n\n');
    })
    .filter(Boolean)
    .join('\n\n');
}

/** True when a section heading starts the worked solution. */
function isSolutionHeading(heading?: string): boolean {
  return Boolean(heading && /\bsolution\b/i.test(heading));
}

/** The lesson split into what to read first and the solution to reveal later. */
interface LessonParts {
  prompt: LessonSection[];
  solution: LessonSection[];
}

/** Splits a lesson at its first solution heading. */
export function lessonParts(markdown: string): LessonParts {
  const sections = lessonSections(markdown);
  const at = sections.findIndex((section) => isSolutionHeading(section.heading));
  if (at < 0) return { prompt: sections, solution: [] };
  return { prompt: sections.slice(0, at), solution: sections.slice(at) };
}
