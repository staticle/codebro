/**
 * Locally authored editorials: one markdown file per problem slug under
 * `./editorials/`, loaded on demand like the problem chunks. The Editorial tab
 * prefers one of these over an imported Pro lesson.
 */
const EDITORIALS = import.meta.glob<string>('./editorials/*.md', {
  query: '?raw',
  import: 'default',
});

/** The chunk path for a problem's editorial. */
function editorialPath(slug: string): string {
  return `./editorials/${slug}.md`;
}

/** Loads one problem's editorial markdown, when it has one. */
export async function loadEditorial(slug: string): Promise<string | undefined> {
  const loader = EDITORIALS[editorialPath(slug)];
  return loader ? loader() : undefined;
}

/** Whether a locally authored editorial exists for the slug, without loading it. */
export function hasEditorial(slug: string): boolean {
  return Boolean(EDITORIALS[editorialPath(slug)]);
}
