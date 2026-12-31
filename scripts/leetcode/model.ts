/**
 * Shared shapes for the LeetCode ingestion pipeline.
 *
 * `extract` reads doocs/leetcode into `RawProblem`s, `adapt` turns each
 * language's solution into a playground-ready program, `generate` builds
 * candidate test cases, `verify` runs them through the Docker shim and
 * `ingest` writes the playground's problem JSON.
 */
import type { LanguageId } from '../../src/types';

/** The doocs problem sets the pipeline reads. */
export type ProblemSource = 'leetcode' | 'lcof' | 'lcof2' | 'lcci' | 'lcp' | 'lcs';

/** One language's reference solution, after adaptation. */
export interface AdaptedSolution {
  /** Solution text the playground can run (entry point renamed, prelude added). */
  code: string;
  /** Why the solution cannot run in the playground, when it cannot. */
  skip?: string;
}

/** A problem as read from doocs/leetcode, before any adaptation. */
export interface RawProblem {
  id: number;
  slug: string;
  title: string;
  /** The set's own id (`LCP 01`, `面试题 03`, `01.01`), shown instead of `id`. */
  displayId?: string;
  source: ProblemSource;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  premium: boolean;
  url: string;
  tags: string[];
  /** English statement HTML from `result.json`. */
  contentHtml: string;
  /** Markdown statement shown by the problem panel. */
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  /** LeetCode starter snippets keyed by `langSlug`. */
  snippets: Record<string, string>;
  /** Raw solution sources keyed by playground language id. */
  solutions: Partial<Record<LanguageId, string>>;
  signature: {
    functionName: string;
    params: { name: string; type: string }[];
    returns?: string;
  };
  /** Problems the playground cannot drive (design classes, void in-place, ...). */
  skip?: string;
}

/** One generated argument set plus the reference output once verified. */
export interface GeneratedCase {
  id: string;
  /** Raw argument values, keyed by parameter name. */
  args: Record<string, unknown>;
  /** Reference output, set by `verify`. */
  expected?: string;
}

/** One case that survived verification, with its reference output. */
export interface VerifiedCase extends GeneratedCase {
  expected: string;
}

/** Per-problem verification outcome. */
interface VerifiedProblem {
  slug: string;
  /** Language whose output defined the expected values. */
  reference: LanguageId;
  /** Cases that survived generation, reference execution and cross-language agreement. */
  cases: VerifiedCase[];
  /** Languages whose solution matched the reference on every surviving case. */
  languages: LanguageId[];
  /** Languages dropped during verification, with the reason. */
  dropped: Partial<Record<LanguageId, string>>;
}

/** The generated-cases file. */
export interface CasesFile {
  cases: Record<string, GeneratedCase[]>;
}

/** The verified-problems file. */
export interface VerifiedFile {
  problems: Record<string, VerifiedProblem>;
}

/** doocs language file extension to playground language id. */
export const EXTENSION_LANGUAGES: Record<string, LanguageId> = {
  py: 'python3',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  go: 'go',
  ts: 'typescript',
  js: 'javascript',
  rs: 'rust',
  cs: 'csharp',
  php: 'php',
  kt: 'kotlin',
  swift: 'swift',
  rb: 'ruby',
  scala: 'scala',
  dart: 'dart',
};

/** Languages whose fast-engine driver builds LeetCode node objects from arrays. */
export const NODE_LANGUAGES: ReadonlySet<LanguageId> = new Set([
  'java',
  'cpp',
  'c',
  'go',
  'rust',
  'csharp',
  'kotlin',
  'swift',
  'scala',
  'dart',
  // Elixir and Erlang receive nodes as atom-keyed maps (`%{val:, next:}` /
  // `#{val =>, next =>}`) and encode returned chains back to array form.
  'elixir',
  'erlang',
  // Racket's driver prelude defines ListNode/TreeNode structs and converts
  // hash-chain arguments to structs, matching the other node-capable runtimes.
  'racket',
]);

/** Languages with a doocs solution file we can adapt. */
export const SOLUTION_LANGUAGES: LanguageId[] = [
  'python3',
  'java',
  'cpp',
  'go',
  'typescript',
  'javascript',
  'rust',
  'csharp',
  'c',
  'php',
  'kotlin',
  'swift',
  'ruby',
  'scala',
  'dart',
];
