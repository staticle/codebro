import { readFileSync } from 'node:fs';
import { test, expect, openHarness } from './fixtures';
import type { EngineRunRequest, LanguageId, Problem } from '../src/types';

/**
 * Runtime integrity for shipped solutions.
 *
 * `scripts/validate-solutions.ts` checks every solution's entry point static-
 * ally; this spec drives real stored solutions through the same worker the
 * editor uses, so a solution whose entry name drifted from the driver schema,
 * or whose generated program does not compile, fails here too.
 *
 * The racket cases are regression locks for the entry-name/struct corruption
 * that broke tree solutions (`(provide<slug>)`, redeclared `TreeNode`); the
 * scala/dart cases cover the other hand-written solution languages.
 */

const SLUGS = [
  'balanced-binary-tree',
  'binary-tree-level-order-traversal',
  'binary-tree-preorder-traversal',
  'add-two-numbers',
  'reverse-linked-list',
  'merge-two-sorted-lists',
  'remove-linked-list-elements',
  'palindrome-linked-list',
  'alien-dictionary',
  'assign-cookies',
  'two-sum',
  'reverse-integer',
  'add-two-numbers-ii',
  // Batch 12: elixir/erlang/dart tree-node and graph solutions.
  'closest-binary-search-tree-value',
  'convert-sorted-array-to-binary-search-tree',
  'count-good-nodes-in-binary-tree',
  'cousins-in-binary-tree',
  'find-the-town-judge',
  'flower-planting-with-no-adjacent',
];

const LANGUAGES: LanguageId[] = [
  'c',
  'cpp',
  'csharp',
  'dart',
  'go',
  'java',
  'kotlin',
  'racket',
  'rust',
  'scala',
  'swift',
  'python',
  'python3',
  'elixir',
  'erlang',
];

function loadProblem(slug: string): Problem {
  return JSON.parse(
    readFileSync(new URL(`../problems/leetcode/${slug}.json`, import.meta.url), 'utf8'),
  ) as Problem;
}

/** One runnable case: a slug whose problem carries a solution in `language`. */
const CASES: { slug: string; language: LanguageId; problem: Problem; code: string }[] = [];
for (const slug of SLUGS) {
  const problem = loadProblem(slug);
  for (const language of LANGUAGES) {
    const code = problem.languages?.[language]?.solution;
    if (code) CASES.push({ slug, language, problem, code });
  }
}

for (const { slug, language, problem, code } of CASES) {
  test(`${language}: ${slug} solution compiles and runs`, async ({ workerPage }) => {
    await openHarness(workerPage);
    const request: EngineRunRequest = { language, code, problem, cases: problem.testCases };
    const result = await workerPage.evaluate((req) => window.e2e.run(req), request);
    expect(result.compileError, `${slug} [${language}]`).toBeUndefined();
    expect(result.cases, `${slug} [${language}]`).toHaveLength(problem.testCases.length);
  });
}