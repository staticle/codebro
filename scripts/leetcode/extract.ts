/**
 * Stage 1: read doocs/leetcode into a raw problem set.
 *
 * Five sets live in the repository: `solution/` (LeetCode, described by
 * `solution/result.json`), `lcof` and `lcci` (catalog JSON with English and
 * Chinese statements), and `lcof2`, `lcp`, `lcs` (a set README table plus one
 * README per problem). Every set's problem folder adds the community
 * solutions. Everything is written to `build/leetcode/raw.json` for the later
 * stages.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { LanguageId } from '../../src/types';
import { parseStatement } from './html';
import { EXTENSION_LANGUAGES, type ProblemSource, type RawProblem } from './model';
import { deriveSignature } from './signature';

/** Where the repository's images and relative links resolve from. */
const REPOSITORY = 'https://fastly.jsdelivr.net/gh/doocs/leetcode@main';

/** One entry of doocs' `solution/result.json`. */
interface ResultEntry {
  frontend_question_id: number | string;
  question_title_slug: string;
  title_en: string;
  difficulty_en: string;
  category: string;
  paid_only: boolean;
  url_en: string;
  tags_en: string[];
  content_en: string;
  relative_path_en: string;
  code_snippets?: { langSlug: string; code: string }[];
}

/** One entry of `lcof/lcof.json` or `lcci/lcci.json`. */
interface CatalogEntry {
  id: number;
  frontend_id: string;
  title: string;
  title_cn: string;
  content: string;
  content_cn: string;
  url: string;
  url_cn: string;
  path: string;
  path_cn: string;
  tags: string[];
  difficulty: string;
}

/** One row of a set README's problem table. */
interface ReadmeRow {
  number: string;
  url: string;
  folder: string;
  tags: string[];
  difficulty: RawProblem['difficulty'];
}

/** Everything a set extractor hands to the shared problem builder. */
interface ProblemInput {
  id: number;
  slug: string;
  title: string;
  displayId: string;
  source: ProblemSource;
  difficulty: RawProblem['difficulty'];
  category: string;
  url: string;
  tags: string[];
  contentHtml: string;
  problemDir: string;
  base: string;
}

/** The difficulty spellings LeetCode uses. */
function difficulty(text: string): RawProblem['difficulty'] {
  const lower = text.toLowerCase();
  if (lower === 'easy') return 'Easy';
  if (lower === 'hard') return 'Hard';
  return 'Medium';
}

/** The Chinese difficulty spellings doocs' tables use. */
function chineseDifficulty(text: string): RawProblem['difficulty'] {
  if (text.includes('简单')) return 'Easy';
  if (text.includes('困难')) return 'Hard';
  return 'Medium';
}

/** Reads every `Solution.<ext>` file in a problem folder. */
function readSolutions(dir: string): Partial<Record<LanguageId, string>> {
  const solutions: Partial<Record<LanguageId, string>> = {};
  for (const [extension, language] of Object.entries(EXTENSION_LANGUAGES)) {
    const file = path.join(dir, `Solution.${extension}`);
    if (!existsSync(file)) continue;
    const source = readFileSync(file, 'utf8').trim();
    if (source) solutions[language] = source;
  }
  return solutions;
}

/** The signature parser's snippet keys, derived from the solution files. */
function snippetMap(solutions: Partial<Record<LanguageId, string>>): Record<string, string> {
  const snippets: Record<string, string> = {};
  if (solutions.python3) snippets.python3 = solutions.python3;
  if (solutions.java) snippets.java = solutions.java;
  if (solutions.cpp) snippets.cpp = solutions.cpp;
  if (solutions.go) snippets.golang = solutions.go;
  if (solutions.javascript) snippets.javascript = solutions.javascript;
  return snippets;
}

/** Appends the constraints section to the statement markdown. */
function withConstraints(description: string, constraints: string[]): string {
  if (!constraints.length) return description;
  const items = constraints.map((line) => `- ${line}`).join('\n');
  return `${description}\n\n**Constraints:**\n\n${items}`;
}

/** The URL images and relative links in one problem folder resolve against. */
function folderBase(source: ProblemSource, folder: string): string {
  return `${REPOSITORY}/${source}/${encodeURIComponent(folder)}/`;
}

/** Converts one problem into the pipeline's raw shape. */
function toRawProblem(input: ProblemInput): RawProblem {
  const statement = parseStatement(input.contentHtml, input.base);
  const solutions = readSolutions(input.problemDir);
  const snippets = snippetMap(solutions);
  const derived = deriveSignature(snippets);
  const raw: RawProblem = {
    id: input.id,
    slug: input.slug,
    title: input.title,
    displayId: input.displayId,
    source: input.source,
    difficulty: input.difficulty,
    category: input.category,
    premium: false,
    url: input.url,
    tags: input.tags,
    contentHtml: input.contentHtml,
    description: withConstraints(statement.description, statement.constraintMarkdown),
    examples: statement.examples,
    constraints: statement.constraints,
    snippets,
    solutions,
    signature: derived.signature ?? { functionName: '', params: [] },
  };
  if (derived.skip) raw.skip = derived.skip;
  else if (!Object.keys(solutions).length) raw.skip = 'no solutions';
  return raw;
}

/** The URL images and relative links in one LeetCode entry resolve against. */
function statementBase(entry: ResultEntry): string {
  const dir = path.posix.dirname(entry.relative_path_en.replace(/^\//, ''));
  return `${REPOSITORY}/${dir}/`;
}

/** Converts one `solution/result.json` entry into a raw problem. */
function toLeetCodeProblem(repo: string, entry: ResultEntry): RawProblem {
  const dir = path.join(repo, decodeURIComponent(entry.relative_path_en));
  const snippets = Object.fromEntries(
    (entry.code_snippets ?? []).map((snippet) => [snippet.langSlug, snippet.code]),
  );
  const derived = deriveSignature(snippets);
  const statement = parseStatement(entry.content_en, statementBase(entry));
  const raw: RawProblem = {
    id: Number(entry.frontend_question_id),
    slug: entry.question_title_slug,
    title: entry.title_en,
    source: 'leetcode',
    difficulty: difficulty(entry.difficulty_en),
    category: entry.category,
    premium: entry.paid_only,
    url: entry.url_en,
    tags: entry.tags_en ?? [],
    contentHtml: entry.content_en,
    description: withConstraints(statement.description, statement.constraintMarkdown),
    examples: statement.examples,
    constraints: statement.constraints,
    snippets,
    solutions: readSolutions(path.dirname(dir)),
    signature: derived.signature ?? { functionName: '', params: [] },
  };
  if (derived.skip) raw.skip = derived.skip;
  else if (!Object.keys(raw.solutions).length) raw.skip = 'no solutions';
  return raw;
}

/** The `question_id` to slug map doocs' LeetCode catalog provides. */
function lcofSlugs(repo: string): Map<number, string> {
  const file = path.join(repo, 'lcof/lcof_list.json');
  if (!existsSync(file)) return new Map();
  const data = JSON.parse(readFileSync(file, 'utf8')) as {
    stat_status_pairs?: { stat: { question_id: number; question__title_slug: string } }[];
  };
  return new Map(
    (data.stat_status_pairs ?? []).map((pair) => [
      pair.stat.question_id,
      pair.stat.question__title_slug,
    ]),
  );
}

/** The digits of a display id (`面试题 17.26` -> `17-26`). */
function slugDigits(text: string): string {
  return text
    .replace(/[^0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The problem folder a catalog entry describes. */
function catalogFolder(
  repo: string,
  source: 'lcof' | 'lcci',
  entry: CatalogEntry,
): string | undefined {
  for (const candidate of [entry.path_cn, entry.path]) {
    if (!candidate) continue;
    const dir = path.dirname(path.join(repo, decodeURIComponent(candidate)));
    if (existsSync(dir)) return dir;
  }
  const root = path.join(repo, source);
  if (!existsSync(root)) return undefined;
  const prefix = entry.frontend_id.replace(/\s+/g, '');
  const match = readdirSync(root, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .find((item) => item.name.replace(/\s+/g, '').startsWith(prefix));
  return match ? path.join(root, match.name) : undefined;
}

/** Every problem in `lcof/lcof.json` or `lcci/lcci.json`. */
function catalogProblems(
  repo: string,
  source: 'lcof' | 'lcci',
  ids?: Set<number>,
): RawProblem[] {
  const file = path.join(repo, source, `${source}.json`);
  if (!existsSync(file)) return [];
  const entries = JSON.parse(readFileSync(file, 'utf8')) as CatalogEntry[];
  const slugs = source === 'lcof' ? lcofSlugs(repo) : new Map<number, string>();
  const problems: RawProblem[] = [];
  for (const entry of entries) {
    if (ids && !ids.has(entry.id)) continue;
    const problemDir = catalogFolder(repo, source, entry);
    if (!problemDir) continue;
    const english = Boolean(entry.content) && !/English description is not available/i.test(entry.content);
    const slug =
      source === 'lcof'
        ? slugs.get(entry.id) ?? `lcof-${slugDigits(entry.frontend_id)}`
        : `lcci-${slugDigits(entry.frontend_id)}`;
    problems.push(
      toRawProblem({
        id: entry.id,
        slug,
        title: english ? entry.title : entry.title_cn || entry.title,
        displayId: entry.frontend_id,
        source,
        difficulty: difficulty(entry.difficulty),
        category: source === 'lcof' ? '剑指 Offer' : '程序员面试金典',
        url: entry.url || entry.url_cn || '',
        tags: entry.tags ?? [],
        contentHtml: english ? entry.content : entry.content_cn,
        problemDir,
        base: folderBase(source, path.basename(problemDir)),
      }),
    );
  }
  return problems;
}

/** The table rows in one set README (`lcof2`, `lcp`, `lcs`). */
function readmeRows(repo: string, source: ProblemSource): ReadmeRow[] {
  const file = path.join(repo, source, 'README.md');
  if (!existsSync(file)) return [];
  const rows: ReadmeRow[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (cells.length < 4) continue;
    const number = /^\[([^\]]+)\]/.exec(cells[0])?.[1]?.trim();
    const link = /^\[([^\]]*)\]\(([^)]+)\)/.exec(cells[1]);
    if (!number || !link) continue;
    const difficultyCell = cells.find((cell) => /简单|中等|困难/.test(cell)) ?? '';
    const tagCell = cells.find((cell) => cell.includes('`')) ?? '';
    rows.push({
      number,
      url: /\(([^)]+)\)/.exec(cells[0])?.[1] ?? '',
      folder: decodeURIComponent(link[2]),
      tags: tagCell
        .split(/[,，]/)
        .map((tag) => tag.replace(/`/g, '').trim())
        .filter(Boolean),
      difficulty: chineseDifficulty(difficultyCell),
    });
  }
  return rows;
}

/** Inline markdown in a README: images, links, code and bold text. */
function readmeInline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/**
 * Converts a README problem statement's markdown subset into the HTML the
 * statement parser reads: paragraphs, headings, lists, blockquotes (the LCP
 * examples) and inline markup.
 */
function readmeMarkdownToHtml(markdown: string): string {
  const html: string[] = [];
  let list: string[] | null = null;
  let quote: string[] | null = null;
  const flushList = (): void => {
    if (!list) return;
    html.push(`<ul>${list.map((item) => `<li>${readmeInline(item)}</li>`).join('')}</ul>`);
    list = null;
  };
  const flushQuote = (): void => {
    if (!quote) return;
    html.push(`<pre>${quote.join('\n')}</pre>`);
    quote = null;
  };
  for (const raw of markdown.split('\n')) {
    const trimmed = raw.trim();
    // A blank line does not end a list or a blockquote; the next non-blank
    // line decides which block continues.
    if (!trimmed) continue;
    if (trimmed.startsWith('>')) {
      flushList();
      (quote ??= []).push(trimmed.replace(/^>\s?/, ''));
      continue;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      flushQuote();
      (list ??= []).push(trimmed.replace(/^[-*]\s+/, ''));
      continue;
    }
    flushQuote();
    flushList();
    const heading = /^#{1,6}\s+(.*)$/.exec(trimmed);
    html.push(`<p>${readmeInline(heading ? heading[1] : trimmed)}</p>`);
  }
  flushQuote();
  flushList();
  return html.join('\n');
}

/** The synthetic id range each README set owns. */
const README_BASES: Record<'lcof2' | 'lcp' | 'lcs', number> = {
  lcof2: 200000,
  lcp: 300000,
  lcs: 400000,
};

/** Every problem in a README-only set (`lcof2`, `lcp`, `lcs`). */
function readmeProblems(
  repo: string,
  source: 'lcof2' | 'lcp' | 'lcs',
  ids?: Set<number>,
): RawProblem[] {
  const problems: RawProblem[] = [];
  for (const [index, row] of readmeRows(repo, source).entries()) {
    const file = path.join(repo, row.folder);
    if (!existsSync(file)) continue;
    const markdown = readFileSync(file, 'utf8');
    const heading = /^#\s*\[([^\]]+)\]\(([^)]+)\)/m.exec(markdown);
    const start = markdown.indexOf('<!-- description:start -->');
    const end = markdown.indexOf('<!-- description:end -->');
    if (!heading || start < 0 || end <= start) continue;
    const rawTitle = heading[1].trim();
    const dot = rawTitle.indexOf('. ');
    const displayId = dot > 0 ? rawTitle.slice(0, dot) : row.number;
    const title = dot > 0 ? rawTitle.slice(dot + 2).trim() : rawTitle;
    const numeric = Number(row.number.replace(/[^0-9]/g, '')) || index + 1;
    const id = README_BASES[source] + numeric;
    if (ids && !ids.has(id)) continue;
    const problemDir = path.dirname(file);
    const slug =
      source === 'lcof2'
        ? `lcof2-${row.number.replace(/[^0-9]/g, '').padStart(3, '0')}`
        : `${source}-${row.number.replace(/[^0-9]/g, '').padStart(2, '0')}`;
    problems.push(
      toRawProblem({
        id,
        slug,
        title,
        displayId,
        source,
        difficulty: row.difficulty,
        category: source === 'lcof2' ? '剑指 Offer II' : source === 'lcp' ? '力扣杯' : '力扣竞赛',
        url: heading[2] || row.url,
        tags: row.tags,
        contentHtml: readmeMarkdownToHtml(
          markdown.slice(start + '<!-- description:start -->'.length, end),
        ),
        problemDir,
        base: folderBase(source, path.basename(problemDir)),
      }),
    );
  }
  return problems;
}

/** Reads every problem set. `ids` narrows the run for local iteration. */
export function extractProblems(repo: string, ids?: Set<number>): RawProblem[] {
  const resultFile = path.join(repo, 'solution/result.json');
  if (!existsSync(resultFile)) {
    throw new Error(`no solution/result.json under ${repo}; clone doocs/leetcode first`);
  }
  const entries = JSON.parse(readFileSync(resultFile, 'utf8')) as ResultEntry[];
  const problems: RawProblem[] = [];
  for (const entry of entries) {
    if (ids && !ids.has(Number(entry.frontend_question_id))) continue;
    problems.push(toLeetCodeProblem(repo, entry));
  }
  problems.push(...catalogProblems(repo, 'lcof', ids));
  problems.push(...catalogProblems(repo, 'lcci', ids));
  problems.push(...readmeProblems(repo, 'lcof2', ids));
  problems.push(...readmeProblems(repo, 'lcp', ids));
  problems.push(...readmeProblems(repo, 'lcs', ids));
  return problems.sort((left, right) => left.id - right.id);
}

/** Writes the raw set to the build directory. */
export function writeRawProblems(root: string, problems: RawProblem[]): string {
  const out = path.join(root, 'build/leetcode/raw.json');
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(problems, null, 1)}\n`);
  return out;
}

/** Reads the raw set written by `extractProblems`. */
export function readRawProblems(root: string): RawProblem[] {
  const file = path.join(root, 'build/leetcode/raw.json');
  return JSON.parse(readFileSync(file, 'utf8')) as RawProblem[];
}

/**
 * Re-parses the statement HTML already stored in `raw.json` for problems whose
 * examples came back empty, so a parser fix lands without the doocs clone. Only
 * `description` and `examples` are rewritten; signatures, solutions and skip
 * reasons are left as they are. The base is empty because these statements
 * carry no relative links, so nothing resolves against it.
 */
export function reparseStatements(root: string): void {
  const file = path.join(root, 'build/leetcode/raw.json');
  const problems = readRawProblems(root);
  let repaired = 0;
  let recovered = 0;
  for (const problem of problems) {
    if (problem.examples.length) continue;
    const statement = parseStatement(problem.contentHtml, '');
    if (!statement.examples.length) continue;
    problem.examples = statement.examples;
    problem.description = withConstraints(statement.description, statement.constraintMarkdown);
    repaired++;
    recovered += statement.examples.length;
  }
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(problems, null, 1)}\n`);
  renameSync(tmp, file);
  console.log(`re-parsed ${repaired} problems, recovered ${recovered} examples`);
}
