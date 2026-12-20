#!/usr/bin/env node
/**
 * Ingest problem JSON into the app's typed problem data.
 *
 * Input files (or directories of *.json) may contain one problem, an array of
 * problems, or `{ "problems": [...] }`. A problem keeps the fields the IDE
 * models directly (markdown statement, params, test cases, starters) and the
 * per-language assets it does not (markdown overrides, solutions, driver code,
 * test cases) under `languages`, with every unmodeled parameter preserved under
 * `extra`. LeetCode-style metadata (companies, tags, hints, likes, ...) is
 * normalized into `extra`; `metaData` and `codeSnippets` can also fill
 * `functionName`, `params`, `returns` and `starter` when those are absent.
 *
 * Usage:
 *   node scripts/ingest-problems.mjs <problem.json|dir> [...] [--out dir] [--check]
 *
 * The output is a directory: `index.generated.ts` (the list view the app loads
 * eagerly) plus one `<slug>.json` per problem (loaded on selection), so a large
 * problem set does not become one huge bundle. Test cases never ride in the
 * problem's chunk: they are written to `cases/<slug>-<n>.json` pages named by
 * `caseFiles`, so the page renders before they arrive and the loader merges
 * them back in the background. `--check` validates the inputs and exits
 * non-zero when any output file is stale instead of writing it. `--allow-empty`
 * accepts an input with no JSON files, which compiles to an empty problem set.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '../src/languages.ts';
import { summaryOf } from '../src/data/problem-summary.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_OUT = path.join(ROOT, 'src/data/problems');
const LANGUAGE_IDS = LANGUAGES.map((language) => language.id);
const LANGUAGE_SET = new Set(LANGUAGE_IDS);
const DIFFICULTIES = new Map([
  ['easy', 'Easy'],
  ['medium', 'Medium'],
  ['hard', 'Hard'],
]);
const PROBLEM_GROUPS = new Set(['leetcode', 'lcof', 'lcof2', 'lcci', 'lcp', 'lcs']);
const PROBLEM_FIELDS = new Set([
  'id',
  'slug',
  'title',
  'displayId',
  'group',
  'companies',
  'companyTags',
  'difficulty',
  'description',
  'examples',
  'functionName',
  'params',
  'returns',
  'testCases',
  'starter',
  'languages',
  'extra',
]);
const LANGUAGE_FIELDS = new Set(['markdown', 'solution', 'driver']);

/**
 * LeetCode-style metadata preserved under `extra`. Each entry lists the
 * canonical key and the spellings accepted for it; the first present spelling
 * wins (the canonical key is preferred over an alias).
 */
const METADATA_FIELDS = new Map([
  ['tags', { aliases: ['topics', 'topicTags'], normalize: nameList }],
  ['hints', { aliases: [], normalize: stringList }],
  ['likes', { aliases: [], normalize: count }],
  ['dislikes', { aliases: [], normalize: count }],
  ['acceptanceRate', { aliases: ['acRate'], normalize: rate }],
  ['category', { aliases: ['categoryTitle'], normalize: nonEmptyText }],
  ['url', { aliases: ['link'], normalize: nonEmptyText }],
  ['premium', { aliases: ['isPaidOnly'], normalize: flag }],
  ['constraints', { aliases: [], normalize: textLines }],
  ['followUp', { aliases: [], normalize: nonEmptyText }],
  ['relatedQuestions', { aliases: ['similarQuestions'], normalize: jsonValue }],
  ['source', { aliases: [], normalize: nonEmptyText }],
  ['frequency', { aliases: [], normalize: count }],
  ['metaData', { aliases: ['metadata'], normalize: jsonValue }],
  ['codeSnippets', { aliases: [], normalize: jsonValue }],
  ['exampleTestcases', { aliases: [], normalize: nonEmptyText }],
  ['sampleTestCase', { aliases: [], normalize: nonEmptyText }],
  ['stats', { aliases: [], normalize: jsonValue }],
]);

/** LeetCode code-snippet slugs that differ from the editor's language ids. */
const LANGUAGE_SLUGS = new Map([['golang', 'go']]);

/**
 * Test cases never ride in a problem's own chunk: they move to `cases/` pages
 * of at most this many bytes, named by `caseFiles`, and the app's loader
 * merges them back in the background. A problem's chunk then holds only what
 * the page renders (statement, starters, solutions), so opening it is fast
 * even when its cases are megabytes wide: `fizz-buzz` with n = 10^4 is ~100 KB
 * per case, and its cases alone are ~6.5 MB.
 */
const CASE_PAGE_BYTES = 400 * 1024;


function fail(where, message) {
  throw new Error(`${where}: ${message}`);
}

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Strings are kept as-is; every other JSON value becomes its JSON text. */
function asText(value) {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

function requiredText(value, where) {
  if (typeof value !== 'string' || !value.trim()) fail(where, 'expected a non-empty string');
  return value;
}

function optionalText(value, where) {
  return value === undefined ? undefined : requiredText(value, where);
}

/** Raw values may be given as JSON (numbers, arrays, ...) instead of text. */
function textOrJson(value, where) {
  if (value === undefined || value === null) fail(where, 'is required');
  const text = asText(value);
  if (text === undefined) fail(where, 'expected a string, number, boolean, array or object');
  return text;
}

function extrasOf(source, known) {
  const extra = {};
  for (const [key, value] of Object.entries(source)) {
    if (!known.has(key)) extra[key] = value;
  }
  return extra;
}

/* ------------------------- LeetCode-style metadata ------------------------- */

function nameList(value, where) {
  if (!Array.isArray(value)) fail(where, 'expected an array of names');
  return value.map((item, index) => {
    const at = `${where}[${index}]`;
    if (isObject(item)) return requiredText(item.name, `${at}.name`);
    return requiredText(item, at);
  });
}

function stringList(value, where) {
  if (!Array.isArray(value)) fail(where, 'expected an array of strings');
  return value.map((item, index) => requiredText(item, `${where}[${index}]`));
}

function count(value, where) {
  if (!Number.isInteger(value) || value < 0) fail(where, 'expected a non-negative integer');
  return value;
}

function rate(value, where) {
  const number = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (typeof number !== 'number' || Number.isNaN(number) || number < 0 || number > 100) {
    fail(where, 'expected a percentage between 0 and 100');
  }
  return number;
}

function nonEmptyText(value, where) {
  return requiredText(value, where);
}

function flag(value, where) {
  if (typeof value !== 'boolean') fail(where, 'expected a boolean');
  return value;
}

/** A markdown string or a list of lines (`constraints`). */
function textLines(value, where) {
  if (typeof value === 'string') return value;
  return stringList(value, where);
}

/** Any JSON value is preserved verbatim (`stats`, `metaData`, `codeSnippets`). */
function jsonValue(value) {
  return value;
}

function positiveInteger(value, where) {
  const number = typeof value === 'string' ? Number(value) : value;
  if (!Number.isInteger(number) || number <= 0) fail(where, 'expected a positive integer');
  return number;
}

/** LeetCode `metaData` is an object or a JSON string of one. */
function parseMetaData(value, where) {
  if (value === undefined) return undefined;
  let data = value;
  if (typeof value === 'string') {
    try {
      data = JSON.parse(value);
    } catch (error) {
      fail(where, `invalid JSON: ${error.message}`);
    }
  }
  if (!isObject(data)) fail(where, 'expected an object or a JSON object string');
  return data;
}

/** Canonical metadata under `extra`, plus every spelling it consumed. */
function normalizeMetadata(source, where) {
  const metadata = {};
  const consumed = new Set();
  for (const [key, { aliases, normalize }] of METADATA_FIELDS) {
    const present = [key, ...aliases].filter((name) => source[name] !== undefined);
    if (present.length === 0) continue;
    const name = present.includes(key) ? key : present[0];
    metadata[key] = normalize(source[name], `${where}.${name}`);
    for (const alias of present) consumed.add(alias);
  }
  return { metadata, consumed };
}

/** LeetCode `codeSnippets` -> per-language starter code, when `starter` is absent. */
function starterFromSnippets(value, where) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) fail(where, 'expected an array of code snippets');
  const starter = {};
  value.forEach((snippet, index) => {
    const at = `${where}[${index}]`;
    if (!isObject(snippet)) fail(at, 'expected { langSlug, code }');
    const slug = requiredText(snippet.langSlug, `${at}.langSlug`);
    const language = LANGUAGE_SLUGS.get(slug) ?? slug;
    if (LANGUAGE_SET.has(language)) starter[language] = requiredText(snippet.code, `${at}.code`);
  });
  return Object.keys(starter).length ? starter : undefined;
}

function normalizeExtra(value, where) {
  if (value === undefined) return {};
  if (!isObject(value)) fail(where, 'expected an object');
  return { ...value };
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeGroup(value, where) {
  const group = requiredText(value, where);
  if (!PROBLEM_GROUPS.has(group)) {
    fail(where, `expected one of ${[...PROBLEM_GROUPS].join(', ')}`);
  }
  return group;
}

function normalizeDifficulty(value, where) {
  const difficulty = DIFFICULTIES.get(requiredText(value, where).toLowerCase());
  if (!difficulty) fail(where, `expected one of ${[...DIFFICULTIES.values()].join(', ')}`);
  return difficulty;
}

function normalizeParams(value, where) {
  if (!Array.isArray(value) || value.length === 0) fail(where, 'expected a non-empty array');
  const seen = new Set();
  return value.map((param, index) => {
    const at = `${where}[${index}]`;
    if (!isObject(param)) fail(at, 'expected { name, type }');
    const name = requiredText(param.name, `${at}.name`);
    if (seen.has(name)) fail(`${at}.name`, `duplicate parameter "${name}"`);
    seen.add(name);
    return { name, type: requiredText(param.type, `${at}.type`) };
  });
}

function normalizeExamples(value, where) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) fail(where, 'expected an array');
  return value.map((example, index) => {
    const at = `${where}[${index}]`;
    if (!isObject(example)) fail(at, 'expected { input, output, explanation? }');
    const input = textOrJson(example.input, `${at}.input`);
    const output = textOrJson(example.output, `${at}.output`);
    if (example.explanation === undefined) return { input, output };
    return { input, output, explanation: textOrJson(example.explanation, `${at}.explanation`) };
  });
}

function normalizeArgs(value, where) {
  if (value === undefined) return {};
  if (!isObject(value)) fail(where, 'expected an object of parameter values');
  return Object.fromEntries(
    Object.entries(value).map(([name, arg]) => [name, textOrJson(arg, `${where}.${name}`)]),
  );
}

/** Validates one test case and returns its normalized form. */
function normalizeCase(testCase, index, where, seen) {
  const at = `${where}[${index}]`;
  if (!isObject(testCase)) fail(at, 'expected a test case object');
  const id = testCase.id === undefined ? `case-${index + 1}` : requiredText(testCase.id, `${at}.id`);
  if (seen.has(id)) fail(`${at}.id`, `duplicate test case id "${id}"`);
  seen.add(id);
  const args = normalizeArgs(testCase.args, `${at}.args`);
  const stdin = optionalText(testCase.stdin, `${at}.stdin`);
  if (stdin === undefined && Object.keys(args).length === 0) fail(at, 'needs "args" or "stdin"');
  const result = { id, args };
  if (stdin !== undefined) result.stdin = stdin;
  result.expected = textOrJson(testCase.expected, `${at}.expected`);
  return result;
}

function normalizeCases(value, where) {
  if (!Array.isArray(value) || value.length === 0) fail(where, 'expected at least one test case');
  const seen = new Set();
  return value.map((testCase, index) => normalizeCase(testCase, index, where, seen));
}

/** Packs cases into pages of at most CASE_PAGE_BYTES, keeping their order. */
function paginateCases(cases) {
  const pages = [];
  let page = [];
  let bytes = 0;
  for (const testCase of cases) {
    const size = JSON.stringify(testCase).length;
    if (page.length && bytes + size > CASE_PAGE_BYTES) {
      pages.push(page);
      page = [];
      bytes = 0;
    }
    page.push(testCase);
    bytes += size;
  }
  if (page.length) pages.push(page);
  return pages;
}

/**
 * Moves every case out of a problem's own file and returns the pages. The
 * problem keeps `testCases: []`: the loader fills it from `caseFiles`, so the
 * chunk the page imports never carries case payload.
 */
function detachCases(problem) {
  const pages = paginateCases(problem.testCases);
  problem.testCases = [];
  return pages;
}

/** Validates a language key and returns the entry's normalized fields. */
function normalizeLanguageEntry(language, assets, where) {
  if (!LANGUAGE_SET.has(language)) {
    fail(where, `unknown language "${language}" (expected one of ${LANGUAGE_IDS.join(', ')})`);
  }
  if (!isObject(assets)) fail(where, 'expected an object');
  const entry = {};
  for (const field of LANGUAGE_FIELDS) {
    const text = optionalText(assets[field], `${where}.${field}`);
    if (text !== undefined) entry[field] = text;
  }
  const extra = extrasOf(assets, LANGUAGE_FIELDS);
  if (assets.testCases !== undefined) {
    extra.testCases = normalizeCases(assets.testCases, `${where}.testCases`);
  }
  if (Object.keys(extra).length) entry.extra = extra;
  return entry;
}

function normalizeStarter(value, where) {
  if (value === undefined) return undefined;
  if (!isObject(value)) fail(where, 'expected an object keyed by language');
  const starter = {};
  for (const [language, code] of Object.entries(value)) {
    if (!LANGUAGE_SET.has(language)) {
      fail(`${where}.${language}`, `unknown language (expected one of ${LANGUAGE_IDS.join(', ')})`);
    }
    starter[language] = requiredText(code, `${where}.${language}`);
  }
  return Object.keys(starter).length ? starter : undefined;
}

function normalizeLanguages(value, where) {
  if (value === undefined) return undefined;
  if (!isObject(value)) fail(where, 'expected an object keyed by language');
  const languages = {};
  for (const [language, assets] of Object.entries(value)) {
    languages[language] = normalizeLanguageEntry(language, assets, `${where}.${language}`);
  }
  return Object.keys(languages).length ? languages : undefined;
}

/** Id, slug, title and LeetCode `metaData` shared by the problem normalizer. */
function normalizeIdentity(raw, where) {
  const metaData = parseMetaData(raw.metaData ?? raw.metadata, `${where}.metaData`);
  const id = positiveInteger(raw.id ?? raw.questionId ?? raw.questionFrontendId, `${where}.id`);
  const title = requiredText(raw.title, `${where}.title`);
  const slugValue = raw.slug ?? raw.titleSlug;
  const slug = slugValue === undefined ? slugify(title) : requiredText(slugValue, `${where}.slug`);
  if (!slug) fail(`${where}.slug`, 'is empty; pass an explicit slug');
  if (/[\\/]/.test(slug)) fail(`${where}.slug`, 'must not contain path separators');
  return { metaData, id, title, slug };
}

/** `extra` from the explicit object, unknown keys and canonical LeetCode metadata. */
function normalizeProblemExtra(raw, where) {
  const { metadata, consumed } = normalizeMetadata(raw, where);
  return {
    ...normalizeExtra(raw.extra, `${where}.extra`),
    ...extrasOf(raw, new Set([...PROBLEM_FIELDS, ...consumed])),
    ...metadata,
  };
}

/** Optional fields: return type, starter, per-language assets and `extra`. */
function addProblemExtras(problem, raw, metaData, where) {
  const returns = optionalText(raw.returns ?? metaData?.return?.type, `${where}.returns`);
  if (returns !== undefined) problem.returns = returns;
  const starter =
    normalizeStarter(raw.starter, `${where}.starter`) ??
    starterFromSnippets(raw.codeSnippets, `${where}.codeSnippets`);
  if (starter) problem.starter = starter;
  const languages = normalizeLanguages(raw.languages, `${where}.languages`);
  if (languages) problem.languages = languages;
  const extra = normalizeProblemExtra(raw, where);
  if (Object.keys(extra).length) problem.extra = extra;
}

function normalizeProblem(raw, where) {
  if (!isObject(raw)) fail(where, 'expected a problem object');
  const { metaData, id, title, slug } = normalizeIdentity(raw, where);
  const problem = {
    id,
    slug,
    title,
    ...(raw.displayId === undefined
      ? {}
      : { displayId: requiredText(raw.displayId, `${where}.displayId`) }),
    ...(raw.group === undefined ? {} : { group: normalizeGroup(raw.group, `${where}.group`) }),
    ...(raw.companies === undefined && raw.companyTags === undefined
      ? {}
      : {
          companies: nameList(raw.companies ?? raw.companyTags, `${where}.companies`),
        }),
    difficulty: normalizeDifficulty(raw.difficulty, `${where}.difficulty`),
    description: requiredText(raw.description, `${where}.description`),
    examples: normalizeExamples(raw.examples, `${where}.examples`),
    functionName: requiredText(raw.functionName ?? metaData?.name, `${where}.functionName`),
    params: normalizeParams(raw.params ?? metaData?.params, `${where}.params`),
    testCases: normalizeCases(raw.testCases, `${where}.testCases`),
  };
  addProblemExtras(problem, raw, metaData, where);
  return problem;
}

function assertUnique(problems) {
  for (const field of ['id', 'slug']) {
    const seen = new Map();
    for (const problem of problems) {
      const value = problem[field];
      if (seen.has(value)) {
        fail(`problem ${problem.id}`, `duplicate ${field} "${value}" (also problem ${seen.get(value)})`);
      }
      seen.set(value, problem.id);
    }
  }
}

/** Entries per annotated array. One literal for the whole corpus is past the
 *  point where tsc gives up inferring the element union (TS2590), so the index
 *  is emitted as bounded chunks that are concatenated. */
const INDEX_CHUNK = 250;

/** The `index.generated.ts` source, importing the app's types by relative path. */
function renderIndex(summaries, out) {
  const relative = path.relative(out, path.join(ROOT, 'src/types')).replace(/\\/g, '/');
  const types = relative.startsWith('.') ? relative : `./${relative}`;
  const chunks = [];
  for (let index = 0; index < summaries.length; index += INDEX_CHUNK) {
    chunks.push(summaries.slice(index, index + INDEX_CHUNK));
  }
  const lines = [
    '// Generated by scripts/ingest-problems.mjs - do not edit.',
    `import type { ProblemSummary } from '${types}';`,
    '',
  ];
  for (const [index, chunk] of chunks.entries()) {
    lines.push(`const CHUNK_${index}: ProblemSummary[] = ${JSON.stringify(chunk, null, 2)};`, '');
  }
  lines.push(
    'export const PROBLEM_INDEX: ProblemSummary[] = [',
    ...chunks.map((_, index) => `  ...CHUNK_${index},`),
    '];',
    '',
  );
  return lines.join('\n');
}

/** One problem's full record, written to `<slug>.json`. */
function renderProblem(problem) {
  return `${JSON.stringify(problem)}\n`;
}

/** One page of a problem's cases, written under `cases/`. */
function renderCasePage(cases) {
  return `${JSON.stringify({ cases })}\n`;
}

/**
 * Moves a problem's cases to `cases/` pages, records them on the problem and
 * returns the rendered pages keyed by their path.
 */
function splitProblemCases(problem) {
  const pages = detachCases(problem);
  if (!pages.length) return [];
  problem.caseFiles = pages.map((_, index) => `cases/${problem.slug}-${index + 1}.json`);
  return pages.map((cases, index) => [problem.caseFiles[index], renderCasePage(cases)]);
}

/** Output files that belong to a previous run and are no longer expected. */
async function staleFiles(out, expected) {
  if (!existsSync(out)) return [];
  const entries = await readdir(out, { withFileTypes: true });
  const names = entries
    .filter((entry) => entry.isFile() && (entry.name.endsWith('.json') || entry.name === 'index.generated.ts'))
    .map((entry) => entry.name);
  const caseDir = path.join(out, 'cases');
  if (existsSync(caseDir)) {
    const pages = await readdir(caseDir, { withFileTypes: true });
    names.push(...pages.filter((entry) => entry.isFile()).map((entry) => `cases/${entry.name}`));
  }
  return names.filter((name) => !expected.has(name));
}

/** True when every output file already matches what this run would write. */
async function upToDate(out, indexSource, problems, casePages) {
  const indexFile = path.join(out, 'index.generated.ts');
  if (!existsSync(indexFile) || (await readFile(indexFile, 'utf8')) !== indexSource) return false;
  for (const problem of problems) {
    const file = path.join(out, `${problem.slug}.json`);
    if (!existsSync(file) || (await readFile(file, 'utf8')) !== renderProblem(problem)) return false;
  }
  for (const [name, source] of casePages) {
    const file = path.join(out, name);
    if (!existsSync(file) || (await readFile(file, 'utf8')) !== source) return false;
  }
  const expected = new Set([
    'index.generated.ts',
    ...problems.map((problem) => `${problem.slug}.json`),
    ...casePages.keys(),
  ]);
  return (await staleFiles(out, expected)).length === 0;
}

async function inputFiles(input) {
  const info = await stat(input);
  if (!info.isDirectory()) return [input];
  const entries = await readdir(input, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => path.join(input, entry.name))
    .sort();
}

async function loadFile(file) {
  let data;
  try {
    data = JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    fail(file, error.message);
  }
  const list = Array.isArray(data) ? data : isObject(data) && Array.isArray(data.problems) ? data.problems : [data];
  return list.map((raw, index) => normalizeProblem(raw, `${file}[${index}]`));
}

function parseCli(argv) {
  const inputs = [];
  let out = DEFAULT_OUT;
  let check = false;
  let allowEmpty = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--out') {
      const value = argv[index + 1];
      if (!value) fail('cli', '--out needs a path');
      out = path.resolve(value);
      index += 1;
    } else if (arg === '--check') {
      check = true;
    } else if (arg === '--allow-empty') {
      allowEmpty = true;
    } else if (arg.startsWith('--')) {
      fail('cli', `unknown option ${arg}`);
    } else {
      inputs.push(path.resolve(arg));
    }
  }
  if (!inputs.length) {
    fail(
      'cli',
      'usage: node scripts/ingest-problems.mjs <problem.json|dir> [...] [--out dir] [--check] [--allow-empty]',
    );
  }
  return { inputs, out, check, allowEmpty };
}

async function main() {
  const { inputs, out, check, allowEmpty } = parseCli(process.argv.slice(2));
  const files = (await Promise.all(inputs.map(inputFiles))).flat();
  // `--check` validates the committed output, so an empty set is valid there.
  if (!files.length && !allowEmpty && !check) fail('input', 'no JSON files found');
  const problems = [];
  for (const file of files) problems.push(...(await loadFile(file)));
  problems.sort((left, right) => left.id - right.id);
  assertUnique(problems);
  const casePages = new Map(problems.flatMap(splitProblemCases));
  const indexSource = renderIndex(problems.map(summaryOf), out);
  const relativeOut = path.relative(process.cwd(), out);
  if (check) {
    if (!(await upToDate(out, indexSource, problems, casePages))) {
      console.error(`${relativeOut} is out of date; run npm run ingest:problems -- <inputs>`);
      process.exitCode = 1;
      return;
    }
    console.log(`up to date: ${relativeOut} (${problems.length} problems)`);
    return;
  }
  await mkdir(out, { recursive: true });
  const expected = new Set([
    'index.generated.ts',
    ...problems.map((problem) => `${problem.slug}.json`),
    ...casePages.keys(),
  ]);
  for (const name of await staleFiles(out, expected)) await rm(path.join(out, name), { force: true });
  await writeFile(path.join(out, 'index.generated.ts'), indexSource);
  for (const problem of problems) {
    await writeFile(path.join(out, `${problem.slug}.json`), renderProblem(problem));
  }
  if (casePages.size) await mkdir(path.join(out, 'cases'), { recursive: true });
  for (const [name, source] of casePages) await writeFile(path.join(out, name), source);
  console.log(`ingested ${problems.length} problems from ${files.length} files -> ${relativeOut}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
