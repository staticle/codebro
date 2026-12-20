/**
 * Solutions the doocs set does not carry.
 *
 * Each file under `scripts/leetcode/solutions/` is named for a problem slug and
 * maps a language id to its source. They come from `solgen`: the slots that
 * follow mechanically from a solution already present (`derive`), and the ones
 * translated by hand into a language doocs has none for. `applySolutions`
 * merges them into `build/leetcode/raw.json` and clears the `no solutions` skip
 * reason, and `extract` replays them, so re-extracting never loses them.
 */
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { readRawProblems } from './extract';

/**
 * Merges the staged solutions into the raw set. The derived directory is read
 * first so a hand-written or translated entry always wins over the one
 * `solgen derive` copied from another language.
 */
export function applySolutions(root: string): void {
  const problems = readRawProblems(root);
  const bySlug = new Map(problems.map((problem) => [problem.slug, problem]));
  let applied = 0;
  let languages = 0;
  const unknown: string[] = [];
  for (const dir of solutionDirectories(root)) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((name) => name.endsWith('.json')).sort()) {
      const slug = file.slice(0, -'.json'.length);
      const problem = bySlug.get(slug);
      if (!problem) {
        unknown.push(slug);
        continue;
      }
      const solutions = JSON.parse(readFileSync(path.join(dir, file), 'utf8')) as Record<
        string,
        string
      >;
      for (const [language, code] of Object.entries(solutions)) {
        problem.solutions[language as keyof typeof problem.solutions] = code;
        languages++;
      }
      if (problem.skip === 'no solutions') delete problem.skip;
      applied++;
    }
  }
  const target = path.join(root, 'build/leetcode/raw.json');
  const tmp = `${target}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(problems, null, 1)}\n`);
  renameSync(tmp, target);
  console.log(`applied ${languages} solutions for ${applied} problems`);
  if (unknown.length) console.log(`unknown slugs: ${unknown.join(', ')}`);
}

/** The directories holding solutions, lowest precedence first. */
function solutionDirectories(root: string): string[] {
  return [
    path.join(root, 'build', 'leetcode', 'derived'),
    path.join(root, 'scripts', 'leetcode', 'solutions'),
  ];
}
