/**
 * Generates the programs the fast engine compiles, for the Docker shim.
 *
 * Each entry is the user's starter template plus the same hidden harness the
 * browser worker builds (`buildCHarness`, `buildJavaHarness`, ...). The shim
 * compiles them with native toolchains, so harness/template mistakes surface
 * in seconds instead of after a WASM runtime download. Run it through
 * `scripts/harness-fixtures.mjs`, which bundles this file for Node.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { LanguageId, Problem } from '../src/types';
import { CHECKS, parsedCases, templateFor, writeProgram } from './programs';

// The wrapper runs this bundle from the repository root.
const ROOT = process.env.CODEBRO_ROOT ?? process.cwd();

/** The fixtures that exercise every driver type. */
function fixtureProblems(): Problem[] {
  return (
    JSON.parse(readFileSync(path.join(ROOT, 'e2e/fixtures/all-types.json'), 'utf8')) as {
      problems: Problem[];
    }
  ).problems;
}

/**
 * The knowledge base's generated lesson problems, so their templates and
 * drivers are compiled by the same shim. `TEMPLATE_LEARN=0` skips them.
 */
function lessonProblems(): Problem[] {
  if (process.env.TEMPLATE_LEARN === '0') return [];
  const dir = path.join(ROOT, 'src/data/learn/pro/lessons');
  if (!existsSync(dir)) return [];
  const problems: Problem[] = [];
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith('.json')) continue;
    const lesson = JSON.parse(readFileSync(path.join(dir, file), 'utf8')) as {
      lessonProblem?: Problem;
    };
    if (lesson.lessonProblem) problems.push(lesson.lessonProblem);
  }
  return problems;
}

const PROBLEMS = [...fixtureProblems(), ...lessonProblems()];

/** Problems a language's driver does not model (kept in sync with the e2e spec). */
const SKIPPED: Partial<Record<LanguageId, string[]>> = {
  // `floor` collides with libc/math.h and PHP's built-in floor().
  c: ['deep-arrays', 'learn-floor-in-bst'],
  // `floor`, `serialize` and `strStr` collide with PHP's built-ins.
  php: ['learn-floor-in-bst', 'learn-serialize-and-deserialize-binary-tree', 'learn-kmp-algo-lps-pi-array'],
};

function main(): void {
  const out = path.join(ROOT, 'docker/fixtures');
  // Remove only the directories this shim owns: the LeetCode verifier used to
  // keep its fixtures beside them, and Docker can leave root-owned files the
  // host user cannot delete.
  for (const language of Object.keys(CHECKS)) {
    rmSync(path.join(out, language), { recursive: true, force: true });
  }
  rmSync(path.join(out, 'manifest.json'), { force: true });
  const entries: { language: LanguageId; slug: string; dir: string; check: string }[] = [];
  for (const language of Object.keys(CHECKS) as LanguageId[]) {
    const skipped = SKIPPED[language] ?? [];
    for (const problem of PROBLEMS) {
      if (skipped.includes(problem.slug)) continue;
      const dir = path.join(out, language, problem.slug);
      mkdirSync(dir, { recursive: true });
      writeProgram(
        dir,
        language,
        problem,
        templateFor(language, problem),
        parsedCases(problem, problem.testCases),
      );
      entries.push({
        language,
        slug: problem.slug,
        dir: path.relative(out, dir),
        check: CHECKS[language].check,
      });
    }
  }
  writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify({ entries }, null, 2)}\n`);
  console.log(`wrote ${entries.length} programs to ${path.relative(ROOT, out)}`);
}

main();
