import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { LANGUAGES } from '../src/languages';
import { parseCaseArgs } from '../src/engine/driver/cases';
import { renderLiteral } from '../src/engine/driver/literals';
import { entryPointFor } from '../src/engine/driver/signatures';
import { chunkCases, parallelWorkers } from '../src/engine/fast/parallel';
import { parseStdinArgs } from '../src/engine/driver/stdin';
import { functionTemplate } from '../src/engine/driver/templates';
import { signatureLocks } from '../src/codemirror/signature-lock';
import { arrayDepth, driverSpecFor, paramSpecs, type ValueType } from '../src/engine/driver/types';
import type { LanguageId, Problem, TestCase } from '../src/types';

/**
 * The problem pipeline without a browser: ingestion, the stdin codec, the type
 * schema, the per-language literals and the starter templates.
 *
 * The compile/run side lives in `run-all.spec.ts`, which drives the real
 * workers; this spec pins the data transformations they consume.
 */

const ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const INGEST = path.join(ROOT, 'scripts/ingest-problems.mjs');
const ALL_TYPES = path.join(ROOT, 'e2e/fixtures/all-types.json');
const LEETCODE = path.join(ROOT, 'e2e/fixtures/leetcode-style.json');

/** Runs the ingest CLI and returns its output instead of throwing. */
function ingest(args: string[]): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [INGEST, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

const INDEX = 'export const PROBLEM_INDEX: ProblemSummary[] = ';
/** One `CHUNK_n` array literal the index is compiled into. */
const CHUNK_DEF = /const (CHUNK_\d+): ProblemSummary\[\] = (\[[\s\S]*?\n\]);/g;
/** A `...CHUNK_n` spread inside the `PROBLEM_INDEX` export. */
const CHUNK_SPREAD = /\.\.\.(CHUNK_\d+)/g;

/** The problem slugs a generated index lists, in order. */
function indexedSlugs(source: string): string[] {
  const start = source.indexOf(INDEX);
  if (start < 0) throw new Error('No PROBLEM_INDEX export in the output');
  const body = source.slice(start + INDEX.length, source.lastIndexOf(';'));
  // A large index is compiled into `CHUNK_n` arrays spread into the export,
  // because a single array literal overflows the TypeScript compiler.
  // Concatenate the chunks in spread order rather than parsing the export as
  // one JSON array.
  const chunks = new Map(
    [...source.matchAll(CHUNK_DEF)].map((match) => [match[1], match[2]]),
  );
  const spread = [...body.matchAll(CHUNK_SPREAD)].map((match) => match[1]);
  const summaries = spread.length
    ? spread.flatMap((name) => {
        const chunk = chunks.get(name);
        if (!chunk) throw new Error(`No ${name} in the output`);
        return JSON.parse(chunk) as { slug: string }[];
      })
    : (JSON.parse(body) as { slug: string }[]);
  return summaries.map((summary) => summary.slug);
}

/** Ingests `inputs` into a temporary directory and returns the compiled problems. */
function ingestInto(inputs: string[], extraArgs: string[] = []): Problem[] {
  const dir = mkdtempSync(path.join(tmpdir(), 'codebro-ingest-'));
  try {
    const out = path.join(dir, 'problems');
    const result = ingest([...inputs, '--out', out, ...extraArgs]);
    if (result.status !== 0) throw new Error(`ingest failed: ${result.stderr}`);
    const index = readFileSync(path.join(out, 'index.generated.ts'), 'utf8');
    return indexedSlugs(index).map((slug) => {
      const problem = JSON.parse(readFileSync(path.join(out, `${slug}.json`), 'utf8')) as Problem;
      // Cases never ride in the problem's own file: the app's loader merges
      // the pages back, and this helper mirrors it.
      const pages = (problem.caseFiles ?? []).flatMap((file) => {
        const page = JSON.parse(readFileSync(path.join(out, file), 'utf8')) as { cases: TestCase[] };
        return page.cases;
      });
      return { ...problem, testCases: [...problem.testCases, ...pages] };
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** A minimal problem object for the pure helpers. */
function problemWith(params: [string, string][], returns = 'int'): Problem {
  return {
    id: 1,
    slug: 'fixture',
    title: 'Fixture',
    difficulty: 'Easy',
    description: '',
    examples: [],
    functionName: 'solve',
    params: params.map(([name, type]) => ({ name, type })),
    returns,
    testCases: [],
  };
}

function specs(params: [string, string][]) {
  return paramSpecs(problemWith(params));
}

function parse(text: string, params: [string, string][]): unknown[] {
  return parseStdinArgs(text, specs(params));
}

/* --------------------------------- Ingestion -------------------------------- */

test('ingest compiles every scalar, array, nested-array and dynamic type', () => {
  const problems = ingestInto([ALL_TYPES]);
  expect(problems.map((problem) => problem.slug)).toEqual([
    'scalar-params',
    'array-params',
    'deep-arrays',
    'dynamic-params',
    'node-params',
  ]);

  const scalars = problems[0];
  // Cases live in their own pages so the problem chunk renders first; the
  // helper above merged them back for the assertions below.
  expect(scalars.caseFiles?.length).toBeGreaterThan(0);
  expect(scalars.params).toEqual([
    { name: 'count', type: 'int' },
    { name: 'total', type: 'long' },
    { name: 'ratio', type: 'double' },
    { name: 'enabled', type: 'bool' },
    { name: 'label', type: 'string' },
    { name: 'marker', type: 'char' },
  ]);
  expect(scalars.returns).toBe('string');
  expect(scalars.testCases[0].args).toEqual({
    count: '-7',
    total: '9007199254740991',
    ratio: '1.5',
    enabled: 'true',
    label: '"hello, world"',
    marker: 'x',
  });
  expect(scalars.testCases[1].stdin).toContain('marker = z');

  const arrays = problems[1];
  expect(arrays.params.map((param) => param.type)).toEqual([
    'int[]',
    'int[][]',
    'string[]',
    'char[]',
    'bool[]',
    'long[]',
    'double[]',
  ]);
  expect(arrays.testCases[1].stdin).toContain('((1, 2), (3, 4))');

  const deep = problems[2];
  expect(deep.params.map((param) => param.type)).toEqual(['int[][][]', 'string[][]', 'char[][]']);
  expect(deep.returns).toBe('int[][]');
  // Multiline stdin survives verbatim.
  expect(deep.testCases[1].stdin).toContain('cube = [\n  [[1, 2], [3]],\n  [[4]],\n]');

  const dynamic = problems[3];
  expect(dynamic.params.map((param) => param.type)).toEqual(['any', 'object']);
  expect(dynamic.returns).toBe('any');
  expect(dynamic.testCases[0].args.payload).toBe('{"a": [1, true, null, "x"], "b": {"c": 2}}');

  const nodes = problems[4];
  expect(nodes.params.map((param) => param.type)).toEqual(['ListNode', 'TreeNode']);
  expect(nodes.returns).toBe('ListNode');
});

test('ingest fills the model from LeetCode metaData and codeSnippets', () => {
  const [problem] = ingestInto([LEETCODE]);
  expect(problem.id).toBe(7);
  expect(problem.slug).toBe('reverse-integer');
  expect(problem.functionName).toBe('reverse');
  expect(problem.params).toEqual([{ name: 'x', type: 'integer' }]);
  expect(problem.returns).toBe('integer');
  expect(Object.keys(problem.starter ?? {}).sort()).toEqual(['cpp', 'go', 'python3']);
  expect(problem.starter?.go).toContain('func reverse(x int) int');

  expect(problem.companies).toEqual(['Adobe', 'Google']);
  expect(problem.extra).toMatchObject({
    tags: ['Math'],
    hints: ['Pop and push digits.', 'Check the overflow.'],
    likes: 1234,
    dislikes: 56,
    acceptanceRate: 27.1,
    category: 'Algorithms',
    premium: false,
    exampleTestcases: '123\n-123\n120',
    sampleTestCase: '123',
    customField: { nested: [1, 2, 3] },
  });
  // `metaData` is preserved verbatim: the string is kept as written.
  expect(problem.extra?.metaData).toContain('"name":"reverse"');
  expect(problem.extra?.codeSnippets).toHaveLength(4);
});

test('ingest rejects invalid problems with a located message', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'codebro-invalid-'));
  try {
    const base = {
      id: 1,
      slug: 'a',
      title: 'A',
      difficulty: 'Easy',
      description: 'd',
      functionName: 'f',
      params: [{ name: 'x', type: 'int' }],
      testCases: [{ args: { x: 1 }, expected: 1 }],
    };
    const cases: [string, unknown, RegExp][] = [
      ['unknown difficulty', { ...base, difficulty: 'Trivial' }, /difficulty: expected one of/],
      ['empty params', { ...base, params: [] }, /params: expected a non-empty array/],
      ['duplicate param', { ...base, params: [{ name: 'x', type: 'int' }, { name: 'x', type: 'int' }] }, /duplicate parameter "x"/],
      ['missing expected', { ...base, testCases: [{ args: { x: 1 } }] }, /testCases\[0\].expected: is required/],
      ['empty test cases', { ...base, testCases: [] }, /testCases: expected at least one test case/],
      ['unknown starter language', { ...base, starter: { cobol: 'x' } }, /starter\.cobol: unknown language/],
      ['duplicate id', [base, { ...base, slug: 'b' }], /duplicate id "1"/],
    ];
    for (const [label, value, pattern] of cases) {
      const file = path.join(dir, `${label.replaceAll(' ', '-')}.json`);
      writeFileSync(file, JSON.stringify(value));
      const result = ingest([file, '--out', path.join(dir, 'out')]);
      expect(result.status, label).not.toBe(0);
      expect(result.stderr, label).toMatch(pattern);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ingest --check is clean for a fresh output and stale after an edit', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'codebro-check-'));
  try {
    const out = path.join(dir, 'problems');
    expect(ingest([ALL_TYPES, '--out', out]).status).toBe(0);
    expect(ingest([ALL_TYPES, '--out', out, '--check']).stdout).toContain('up to date');
    writeFileSync(path.join(out, 'index.generated.ts'), '// stale\n');
    const stale = ingest([ALL_TYPES, '--out', out, '--check']);
    expect(stale.status).not.toBe(0);
    expect(stale.stderr).toContain('is out of date');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ingest --allow-empty compiles an empty set', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'codebro-empty-'));
  try {
    const out = path.join(dir, 'problems');
    expect(ingest([dir, '--out', out]).status).not.toBe(0);
    const allowed = ingest([dir, '--out', out, '--allow-empty']);
    expect(allowed.status).toBe(0);
    expect(indexedSlugs(readFileSync(path.join(out, 'index.generated.ts'), 'utf8'))).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/* ---------------------------------- Stdin ---------------------------------- */

test('stdin parses every scalar spelling', () => {
  const params: [string, string][] = [
    ['count', 'int'],
    ['total', 'long'],
    ['ratio', 'double'],
    ['enabled', 'bool'],
    ['label', 'string'],
    ['marker', 'char'],
  ];
  expect(
    parse("42 9007199254740991 1.5 false \"hello, world\" q", params),
  ).toEqual([42, 9007199254740991, 1.5, false, 'hello, world', 'q']);
  expect(
    parse(
      "count = -7\ntotal = 123456789012\nratio = 1e-3\nenabled = True\nlabel = 'multi word, string'\nmarker = 'z'",
      params,
    ),
  ).toEqual([-7, 123456789012, 0.001, true, 'multi word, string', 'z']);
  // Unquoted text after the last parameter is folded into a string.
  expect(parse('hello world', [['text', 'string']])).toEqual(['hello world']);
  // Single-quoted escapes become JSON strings.
  expect(parse("'it\\'s'", [['text', 'string']])).toEqual(["it's"]);
});

test('stdin parses one-, two- and three-dimensional arrays', () => {
  expect(parse('[1, 2, 3]', [['nums', 'int[]']])).toEqual([[1, 2, 3]]);
  expect(parse('[[1, 2], [3, 4]]', [['matrix', 'int[][]']])).toEqual([
    [
      [1, 2],
      [3, 4],
    ],
  ]);
  expect(parse('[[[1, 2], [3]], [[4]]]', [['cube', 'int[][][]']])).toEqual([
    [[[1, 2], [3]], [[4]]],
  ]);
  // Multiline literals, trailing commas, tuples and Python keywords.
  expect(
    parse(
      "nums = [\n 1,\n 2,\n]\nmatrix = ((1, 2), (3, 4))\nwords = ['a', 'b c']\nflags = [True, False, None]",
      [
        ['nums', 'int[]'],
        ['matrix', 'int[][]'],
        ['words', 'string[]'],
        ['flags', 'bool[]'],
      ],
    ),
  ).toEqual([[1, 2], [[1, 2], [3, 4]], ['a', 'b c'], [true, false, false]]);
  // A string is a char sequence, and char matrices accept row strings.
  expect(
    parse("letters = 'xyz'\nboard = ['ab', 'cd']", [
      ['letters', 'char[]'],
      ['board', 'char[][]'],
    ]),
  ).toEqual([
    ['x', 'y', 'z'],
    [
      ['a', 'b'],
      ['c', 'd'],
    ],
  ]);
});

test('stdin handles labels, comments and labelled arrays', () => {
  expect(
    parse('# leading comment\nnums = [2, 7, 11, 15] // trailing note\ntarget = 9', [
      ['nums', 'int[]'],
      ['target', 'int'],
    ]),
  ).toEqual([[2, 7, 11, 15], 9]);
});

test('stdin coerces objects, dynamic values and node shapes', () => {
  expect(
    parse('payload = {"a": [1, true, null, "x"]}\noptions = [["limit", 3], ["tags", ["a"]]]', [
      ['payload', 'any'],
      ['options', 'object'],
    ]),
  ).toEqual([{ a: [1, true, null, 'x'] }, { limit: 3, tags: ['a'] }]);

  expect(parse('[1, 2, 3]', [['head', 'ListNode']])).toEqual([
    { val: 1, next: { val: 2, next: { val: 3, next: null } } },
  ]);
  expect(parse('[1, null, 2, 3]', [['root', 'TreeNode']])).toEqual([
    {
      val: 1,
      left: null,
      right: {
        val: 2,
        left: { val: 3, left: null, right: null },
        right: null,
      },
    },
  ]);
});

test('stdin reports a missing value with the parameter name and type', () => {
  expect(() => parse('1', [['a', 'int'], ['b', 'int[]']])).toThrow(
    /stdin is missing a value for "b" \(int\[\]\)/,
  );
});

test('case args go through the same coercion as stdin', () => {
  const problem = problemWith([
    ['nums', 'int[]'],
    ['matrix', 'int[][]'],
    ['letters', 'char[]'],
  ]);
  const testCase: TestCase = {
    id: 'case',
    args: { nums: '[1, 2]', matrix: '[[3], [4]]', letters: '"ab"' },
    expected: '[]',
  };
  expect(parseCaseArgs(problem, testCase)).toEqual([[1, 2], [[3], [4]], ['a', 'b']]);

  const viaStdin: TestCase = {
    id: 'stdin',
    args: { nums: 'ignored' },
    stdin: 'nums = [5]\nmatrix = [[6]]\nletters = "z"',
    expected: '[]',
  };
  expect(parseCaseArgs(problem, viaStdin)).toEqual([[5], [[6]], ['z']]);
});

/* ------------------------------- Type schema -------------------------------- */

test('type text normalizes to the driver schema', () => {
  const cases: [string, ValueType][] = [
    ['int', 'int'],
    ['integer', 'int'],
    ['long long', 'long'],
    ['boolean', 'bool'],
    ['float', 'double'],
    ['char*', 'string'],
    ['List[int]', 'int[]'],
    ['List[List[int]]', 'int[][]'],
    ['vector<vector<int>>', 'int[][]'],
    ['[][]int', 'int[][]'],
    ['List[List[List[int]]]', 'int[][][]'],
    ['Map<String, Integer>', 'object'],
    ['dict', 'object'],
    ['Optional[ListNode]', 'ListNode'],
    ['TreeNode*', 'TreeNode'],
    ['int | string', 'any'],
    ['const int[]', 'int[]'],
    ['unknown', 'any'],
  ];
  for (const [text, expected] of cases) {
    expect(specs([['x', text]])[0].type, text).toBe(expected);
  }
  expect(arrayDepth('int[][][]')).toBe(3);
});

/* --------------------------------- Literals --------------------------------- */

const LITERAL_VALUES: [ValueType, unknown][] = [
  ['int', -7],
  ['long', 9007199254740991],
  ['double', 1.5],
  ['bool', true],
  ['string', 'a"b\nc'],
  ['char', 'x'],
  ['int[]', [1, 2, 3]],
  ['int[][]', [[1, 2], [3]]],
  ['int[][][]', [[[1], [2, 3]], [[4]]]],
  ['string[]', ['a', 'b c']],
  ['char[]', ['a', 'b']],
  ['bool[]', [true, false]],
  ['double[]', [1, 2.5]],
  ['any', { a: [1, true, null, 'x'], b: { c: 2 } }],
  ['object', { k: 'v', n: 1 }],
  ['ListNode', [1, 2, 3]],
  ['TreeNode', [1, null, 2, 3]],
];

test('every language renders every value type as non-empty source', () => {
  for (const language of LANGUAGES) {
    for (const [type, value] of LITERAL_VALUES) {
      const literal = renderLiteral(language.id, type, value);
      expect(literal.trim(), `${language.id} ${type}`).not.toBe('');
      expect(literal, `${language.id} ${type}`).not.toContain('[object Object]');
    }
  }
});

test('nested arrays render with the declared depth', () => {
  const cube: unknown = [[[1, 2], [3]], [[4]]];
  expect(renderLiteral('python3', 'int[][][]', cube)).toBe('[[[1, 2], [3]], [[4]]]');
  expect(renderLiteral('javascript', 'int[][][]', cube)).toBe('[[[1,2],[3]],[[4]]]');
  expect(renderLiteral('java', 'int[][]', [[1, 2], [3]])).toBe(
    'new int[][]{new int[]{1, 2}, new int[]{3}}',
  );
  expect(renderLiteral('c', 'int[][]', [[1, 2], [3]])).toBe(
    '(int*[]){(int[]){1, 2}, (int[]){3}}',
  );
  expect(renderLiteral('cpp', 'int[][]', [[1, 2], [3]])).toBe(
    'std::vector<std::vector<int>>{std::vector<int>{1, 2}, std::vector<int>{3}}',
  );
  expect(renderLiteral('go', 'int[][]', [[1, 2], [3]])).toBe(
    '[]interface{}{[]interface{}{float64(1), float64(2)}, []interface{}{float64(3)}}',
  );
  expect(renderLiteral('rust', 'int[][]', [[1, 2]])).toContain('vec![vec![');
});

test('node values become node objects for JS and arrays elsewhere', () => {
  const head: unknown = { val: 1, next: { val: 2, next: null } };
  expect(renderLiteral('javascript', 'ListNode', head)).toBe('{"val":1,"next":{"val":2,"next":null}}');
  expect(renderLiteral('python3', 'ListNode', head)).toBe('[1, 2]');
  expect(renderLiteral('java', 'ListNode', head)).toBe('new int[]{1, 2}');
});

/* -------------------------------- Templates --------------------------------- */

const TEMPLATE_TYPES: [string, string][] = [
  ['int', 'int'],
  ['long', 'long'],
  ['double', 'double'],
  ['bool', 'bool'],
  ['string', 'string'],
  ['char', 'char'],
  ['nums', 'int[]'],
  ['matrix', 'int[][]'],
  ['cube', 'int[][][]'],
  ['words', 'string[]'],
  ['letters', 'char[]'],
  ['board', 'char[][]'],
  ['payload', 'any'],
  ['options', 'object'],
  ['head', 'ListNode'],
  ['root', 'TreeNode'],
];

/** Counts delimiters outside quoted text, so a template must balance. */
function delimitersBalanced(source: string): boolean {
  const counts: Record<string, number> = { '(': 0, '[': 0, '{': 0 };
  const closers: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  let quote: string | null = null;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (char === '\\') index++;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === '`') {
      quote = char;
      continue;
    }
    if (char in counts) counts[char]++;
    else if (char in closers) counts[closers[char]]--;
  }
  return Object.values(counts).every((count) => count === 0);
}

test('every language has a balanced starter for every value type', () => {
  for (const language of LANGUAGES) {
    for (const [name, type] of TEMPLATE_TYPES) {
      const spec = driverSpecFor(problemWith([[name, type]], 'int'));
      const template = functionTemplate(language.id, spec);
      expect(template.toLowerCase(), `${language.id} ${type}`).toContain('solve');
      expect(template, `${language.id} ${type}`).not.toContain('undefined');
      expect(delimitersBalanced(template), `${language.id} ${type}\n${template}`).toBe(true);
    }
  }
});

test('templates spell the signature in each language', () => {
  const spec = driverSpecFor(
    problemWith(
      [
        ['nums', 'int[]'],
        ['matrix', 'int[][]'],
        ['label', 'string'],
        ['payload', 'any'],
        ['options', 'object'],
      ],
      'int[]',
    ),
  );
  const typed = (language: LanguageId) => entryPointFor(language, spec).args;
  expect(typed('typescript')).toBe(
    'nums: number[], matrix: number[][], label: string, payload: unknown, options: Record<string, unknown>',
  );
  expect(typed('java')).toBe(
    'int[] nums, int[][] matrix, String label, Object payload, java.util.Map<String, Object> options',
  );
  expect(typed('kotlin')).toBe(
    'nums: List<Int>, matrix: List<List<Int>>, label: String, payload: Any?, options: Map<String, Any?>',
  );
  expect(typed('go')).toBe(
    'nums []int, matrix [][]int, label string, payload any, options map[string]any',
  );
  expect(typed('rust')).toBe(
    'nums: Vec<i32>, matrix: Vec<Vec<i32>>, label: String, payload: String, options: String',
  );
  expect(typed('swift')).toBe(
    'nums: [Int], matrix: [[Int]], label: String, payload: Any, options: [String: Any]',
  );
  expect(typed('c')).toBe(
    'int* nums, int numsSize, int** matrix, int matrixSize, int* matrixColSize, char* label, char* payload, char* options, int* returnSize',
  );
  // Erlang heads carry capitalized variables; the SDK types live in -spec.
  expect(functionTemplate('erlang', spec)).toContain('-export([solve/5]).');
  expect(functionTemplate('erlang', spec)).toContain('solve(Nums, Matrix, Label, Payload, Options) ->');
  expect(functionTemplate('erlang', spec)).toContain(
    '-spec solve(Nums :: [integer()], Matrix :: [[integer()]], Label :: string(), Payload :: term(), Options :: map()) -> [integer()].',
  );
  expect(functionTemplate('elixir', spec)).toContain(
    '@spec solve(list(integer()), list(list(integer())), String.t(), term(), map()) :: list(integer())',
  );
  expect(functionTemplate('racket', spec)).toContain(
    '(define (solve (nums (listof integer?)) (matrix (listof (listof integer?))) (label string?) (payload any/c) (options hash?))',
  );
  expect(functionTemplate('python', spec)).toContain(
    'def solve(self, nums: List[int], matrix: List[List[int]], label: str, payload: Any, options: dict):',
  );
  expect(functionTemplate('php', spec)).toContain('function solve($nums, $matrix, $label, $payload, $options)');
});

test('entry points follow each language naming convention', () => {
  const problem = { ...problemWith([['nums', 'int[]'], ['target', 'int']], 'int[]'), functionName: 'twoSum' };
  const spec = driverSpecFor(problem);
  expect(entryPointFor('rust', spec).name).toBe('two_sum');
  expect(entryPointFor('ruby', spec).name).toBe('two_sum');
  expect(entryPointFor('python', spec).name).toBe('two_sum');
  expect(entryPointFor('python3', spec).name).toBe('two_sum');
  expect(entryPointFor('csharp', spec).name).toBe('TwoSum');
  expect(entryPointFor('racket', spec).name).toBe('two-sum');
  expect(entryPointFor('erlang', spec).name).toBe('two_sum');
  expect(entryPointFor('java', spec).name).toBe('twoSum');
  expect(entryPointFor('go', spec).name).toBe('twoSum');
  expect(entryPointFor('javascript', spec).name).toBe('twoSum');
  expect(functionTemplate('rust', spec)).toContain('pub fn two_sum(');
  expect(functionTemplate('csharp', spec)).toContain('TwoSum(');
  expect(functionTemplate('python', spec)).toContain('def two_sum(');
  expect(functionTemplate('ruby', spec)).toContain('def two_sum(');
  expect(functionTemplate('racket', spec)).toContain('(define (two-sum ');
  expect(functionTemplate('erlang', spec)).toContain('two_sum(');
  expect(functionTemplate('java', spec)).toContain('twoSum(');
});

test('the signature lock covers the blank lines between Erlang declarations', () => {
  const problem = { ...problemWith([['nums', 'int[]'], ['target', 'int']], 'int[]'), functionName: 'twoSum' };
  const spec = driverSpecFor(problem);
  // The Erlang starter separates its declarations with blank lines; they sit
  // inside the read-only signature region, not in an editable gap.
  const code = functionTemplate('erlang', spec);
  const locks = signatureLocks('erlang', code, spec);
  const lines = code.split('\n');
  const marker = lines.findIndex((line) => line.includes('write code below'));
  let offset = 0;
  for (let index = 0; index < marker; index += 1) {
    const to = offset + lines[index].length;
    expect(locks.some((span) => span.from <= offset && span.to >= to)).toBe(true);
    offset = to + 1;
  }
});

test('case chunks keep order and worker counts are capped', () => {
  const cases: TestCase[] = Array.from({ length: 20 }, (_, index) => ({
    id: `case-${index + 1}`,
    args: {},
    expected: '',
  }));
  const chunks = chunkCases(cases, 4);
  expect(chunks).toHaveLength(4);
  expect(chunks.flat().map((testCase) => testCase.id)).toEqual(cases.map((testCase) => testCase.id));
  expect(parallelWorkers('python', 4)).toBe(1);
  expect(parallelWorkers('python', 64)).toBe(2);
  expect(parallelWorkers('javascript', 64)).toBe(4);
  expect(parallelWorkers('racket', 64)).toBe(1);
});
