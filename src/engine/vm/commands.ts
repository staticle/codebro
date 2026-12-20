/**
 * Per-language command templates for the unkernel VM.
 *
 * Only Racket is routed to the VM by default (src/languages.ts), and it is the
 * only language with an automatic test harness: the engine appends
 * `racketHarness()` to the user's code so that the program reads
 * `/work/cases.json`, calls the user's function and prints one
 * `__CODEBRO_RESULT__ <json>` line per case.
 *
 * The other languages are best-effort compile + run recipes used by the debug
 * track. They assume a conventional entry point (see each `notes`), and the
 * distro has to provide the toolchain (the install hints are Debian/Alpine).
 */
import { LANGUAGE_BY_ID } from '../../languages';
import type { LanguageId, Problem, TestCase } from '../../types';
import { driverSpecFor, entryName, parseCaseArgs, vmArgText } from '../driver';

export const VM_RESULT_MARKER = '__CODEBRO_RESULT__';
const CASES_PATH = '/work/cases.json';

/** One program invocation inside the guest. */
export interface CommandStep {
  program: string;
  args: string[];
  env?: Record<string, string>;
}

/** Everything the VM needs to compile and run one language. */
export interface LanguageCommands {
  language: LanguageId;
  /** Absolute guest path of the source file, e.g. /work/solution.rkt. */
  file: string;
  /** Guest binaries the recipe needs. */
  requires: string[];
  /** Human-readable install hint for a missing toolchain. */
  install: string;
  /** Build step; a non-zero exit is reported as a compile error. */
  compile?: CommandStep;
  /** Program to run after the build step. */
  run: CommandStep;
  /** Build outputs removed before compiling, so a failed build never runs a stale binary. */
  artifacts: string[];
  notes?: string;
}

interface Template {
  requires: string[];
  install: string;
  compile?: CommandStep;
  run: CommandStep;
  artifacts?: string[];
  notes?: string;
}

/** The guest started a step but the toolchain is not installed there. */
export class VmToolchainError extends Error {
  constructor(commands: LanguageCommands, program: string) {
    const tool = commands.requires[0] ?? program;
    super(
      `The VM guest does not have \`${tool}\` (needed for ${commands.language}). ` +
        `Install it in the guest (${commands.install}), then run again.`,
    );
    this.name = 'VmToolchainError';
  }
}

const TEMPLATES: Record<LanguageId, Template> = {
  racket: {
    requires: ['racket'],
    install: 'Debian: sudo apt-get install -y racket · Alpine: sudo apk add racket',
    run: { program: 'racket', args: ['{file}'] },
    notes: 'The VM appends a harness that reads /work/cases.json and prints __CODEBRO_RESULT__ lines.',
  },
  python3: {
    requires: ['python3'],
    install: 'Debian: sudo apt-get install -y python3 · Alpine: sudo apk add python3',
    run: { program: 'python3', args: ['-u', '{file}'] },
  },
  python: {
    requires: ['python3'],
    install: 'Debian: sudo apt-get install -y python3 · Alpine: sudo apk add python3',
    run: { program: 'python3', args: ['-u', '{file}'] },
    notes: 'Runs with python3; a distro `python` may be Python 2.',
  },
  javascript: {
    requires: ['node'],
    install: 'Debian: sudo apt-get install -y nodejs · Alpine: sudo apk add nodejs',
    run: { program: 'node', args: ['{file}'] },
  },
  typescript: {
    requires: ['tsc', 'node'],
    install: 'npm install -g typescript (needs node)',
    compile: {
      program: 'tsc',
      args: ['--target', 'ES2020', '--module', 'commonjs', '--outDir', '{dir}/build', '{file}'],
    },
    run: { program: 'node', args: ['{dir}/build/solution.js'] },
    artifacts: ['{dir}/build'],
    notes: 'Compiles with tsc, then runs the emitted CommonJS with node.',
  },
  c: {
    requires: ['gcc'],
    install: 'Debian: sudo apt-get install -y gcc · Alpine: sudo apk add gcc musl-dev',
    compile: {
      program: 'gcc',
      args: ['-O2', '-std=c17', '-Wall', '-o', '{dir}/{stem}', '{file}', '-lm'],
    },
    run: { program: '{dir}/{stem}', args: [] },
    artifacts: ['{dir}/{stem}'],
    notes: 'Needs a `main()` entry point.',
  },
  cpp: {
    requires: ['g++'],
    install: 'Debian: sudo apt-get install -y g++ · Alpine: sudo apk add g++ musl-dev',
    compile: {
      program: 'g++',
      args: ['-O2', '-std=c++17', '-Wall', '-o', '{dir}/{stem}', '{file}'],
    },
    run: { program: '{dir}/{stem}', args: [] },
    artifacts: ['{dir}/{stem}'],
    notes: 'Needs a `main()` entry point.',
  },
  go: {
    requires: ['go'],
    install: 'Debian: sudo apt-get install -y golang-go · Alpine: sudo apk add go',
    compile: {
      program: 'go',
      args: ['build', '-o', '{dir}/{stem}', '{file}'],
      env: { GO111MODULE: 'off' },
    },
    run: { program: '{dir}/{stem}', args: [] },
    artifacts: ['{dir}/{stem}'],
    notes: 'Needs `package main` and `func main()`; GO111MODULE=off so a single file builds without go.mod.',
  },
  rust: {
    requires: ['rustc'],
    install: 'Debian: sudo apt-get install -y rustc · Alpine: sudo apk add rust',
    compile: {
      program: 'rustc',
      args: ['--edition', '2021', '-O', '-o', '{dir}/{stem}', '{file}'],
    },
    run: { program: '{dir}/{stem}', args: [] },
    artifacts: ['{dir}/{stem}'],
    notes: 'Needs a `fn main()` entry point.',
  },
  java: {
    requires: ['javac', 'java'],
    install: 'Debian: sudo apt-get install -y default-jdk · Alpine: sudo apk add openjdk17',
    compile: { program: 'javac', args: ['-d', '{dir}/classes', '{file}'] },
    run: { program: 'java', args: ['-cp', '{dir}/classes', '{class}'] },
    artifacts: ['{dir}/classes'],
    notes:
      'The file is solution.java: declare `class Solution` (not public) or rename the class to `solution`.',
  },
  kotlin: {
    requires: ['kotlinc', 'java'],
    install: 'Debian: sudo apt-get install -y kotlin · Alpine: sudo apk add kotlin',
    compile: {
      program: 'kotlinc',
      args: ['{file}', '-include-runtime', '-d', '{dir}/{stem}.jar'],
    },
    run: { program: 'java', args: ['-jar', '{dir}/{stem}.jar'] },
    artifacts: ['{dir}/{stem}.jar'],
    notes: 'Needs a `fun main()` entry point for the run step.',
  },
  csharp: {
    requires: ['mcs', 'mono'],
    install: 'Debian: sudo apt-get install -y mono-mcs mono-runtime · Alpine: sudo apk add mono',
    compile: { program: 'mcs', args: ['-out:{dir}/{stem}.exe', '{file}'] },
    run: { program: 'mono', args: ['{dir}/{stem}.exe'] },
    artifacts: ['{dir}/{stem}.exe'],
    notes: 'Mono (mcs + mono). With the .NET SDK use `dotnet` and a project file instead.',
  },
  ruby: {
    requires: ['ruby'],
    install: 'Debian: sudo apt-get install -y ruby · Alpine: sudo apk add ruby',
    run: { program: 'ruby', args: ['{file}'] },
  },
  php: {
    requires: ['php'],
    install: 'Debian: sudo apt-get install -y php-cli · Alpine: sudo apk add php',
    run: { program: 'php', args: ['{file}'] },
  },
  dart: {
    requires: ['dart'],
    install: 'Debian: sudo apt-get install -y dart · Alpine: sudo apk add dart',
    run: { program: 'dart', args: ['{file}'] },
  },
  scala: {
    requires: ['scalac', 'scala'],
    install: 'Debian: sudo apt-get install -y scala · Alpine: sudo apk add scala',
    compile: { program: 'scalac', args: ['-d', '{dir}/classes', '{file}'] },
    run: { program: 'scala', args: ['-cp', '{dir}/classes', '{class}'] },
    artifacts: ['{dir}/classes'],
    notes: 'Needs an `object Solution extends App` (or a main method) for the run step.',
  },
  elixir: {
    requires: ['elixir'],
    install: 'Debian: sudo apt-get install -y elixir · Alpine: sudo apk add elixir',
    run: { program: 'elixir', args: ['{file}'] },
  },
  erlang: {
    requires: ['erlc', 'erl'],
    install: 'Debian: sudo apt-get install -y erlang · Alpine: sudo apk add erlang',
    compile: { program: 'erlc', args: ['-o', '{dir}', '{file}'] },
    run: { program: 'erl', args: ['-noshell', '-pa', '{dir}', '-eval', 'solution:{fn}(), halt().'] },
    artifacts: ['{dir}/solution.beam'],
    notes: 'The module must be `solution` and `{fn}` must be exported with arity 0 for the run step.',
  },
  swift: {
    requires: ['swiftc'],
    install: 'Debian: sudo apt-get install -y swiftlang · Alpine: sudo apk add swift',
    compile: { program: 'swiftc', args: ['-O', '-o', '{dir}/{stem}', '{file}'] },
    run: { program: '{dir}/{stem}', args: [] },
    artifacts: ['{dir}/{stem}'],
    notes: 'Needs top-level code or a main entry point.',
  },
};

export const WORK_DIR = '/work';

const vars = (language: LanguageId, problem: Problem, file: string): Record<string, string> => ({
  file,
  dir: WORK_DIR,
  stem: 'solution',
  class: 'Solution',
  fn: entryName(language, problem.functionName),
  cases: CASES_PATH,
});

function expandVars(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function expandStep(step: CommandStep | undefined, values: Record<string, string>): CommandStep | undefined {
  if (!step) return undefined;
  return {
    program: expandVars(step.program, values),
    args: step.args.map((arg) => expandVars(arg, values)),
    ...(step.env ? { env: step.env } : {}),
  };
}

/** The compile/run recipe for a language, with `{file}`-style placeholders expanded. */
export function commandFor(language: LanguageId, problem: Problem): LanguageCommands {
  const template = TEMPLATES[language];
  const ext = LANGUAGE_BY_ID[language]?.ext ?? 'txt';
  const file = `${WORK_DIR}/solution.${ext}`;
  const values = vars(language, problem, file);
  return {
    language,
    file,
    requires: template.requires,
    install: template.install,
    compile: expandStep(template.compile, values),
    run: expandStep(template.run, values) as CommandStep,
    artifacts: (template.artifacts ?? []).map((artifact) => expandVars(artifact, values)),
    notes: template.notes,
  };
}

/** Human-readable form of a step, for the console. */
export function renderStep(step: CommandStep): string {
  return [step.program, ...step.args].join(' ');
}

/** The JSON the harness reads: the function, its parameter order and every case. */
export function buildCasesFile(language: LanguageId, problem: Problem, cases: TestCase[]): string {
  const spec = driverSpecFor(problem);
  const entries = cases.map((testCase) => {
    if (!spec.params.length) return { id: testCase.id, args: testCase.args };
    const values = parseCaseArgs(problem, testCase);
    const args = Object.fromEntries(
      spec.params.map((param, index) => [param.name, vmArgText(param.type, values[index])]),
    );
    return { id: testCase.id, args };
  });
  return `${JSON.stringify(
    {
      function: entryName(language, spec.functionName),
      params: spec.params.map((param) => param.name),
      returns: spec.returns,
      cases: entries,
    },
    null,
    2,
  )}\n`;
}

interface SourceContext {
  problem: Problem;
  cases: TestCase[];
}

/** The source written into the guest; for Racket the test harness is appended. */
export function prepareSource(language: LanguageId, code: string, ctx: SourceContext): string {
  if (language !== 'racket') return code;
  const hasLang = /^\s*#lang\s/.test(code);
  const base = hasLang ? code : `#lang racket\n${code}`;
  return `${base.replace(/\s*$/, '')}\n${racketHarness(ctx.problem)}`;
}

/**
 * Racket harness. Reads /work/cases.json, parses each argument string as JSON
 * (falling back to the raw string), calls the problem function and prints
 * `__CODEBRO_RESULT__ {"caseId":…,"status":"ok","actual":…}` or an error marker.
 * JSON arrays become Racket lists, which is what Racket solutions expect.
 */
export function racketHarness(problem: Problem): string {
  return [
    '',
    '(require json)',
    '',
    '(define codebro-cases',
    '  (call-with-input-file "/work/cases.json"',
    '    (lambda (in) (read-json in))))',
    '',
    '(define (codebro-json->racket v)',
    '  (cond',
    '    [(vector? v) (map codebro-json->racket (vector->list v))]',
    '    [(hash? v) (for/hash ([(k x) (in-hash v)]) (values k (codebro-json->racket x)))]',
    '    [else v]))',
    '',
    '(define (codebro-arg text)',
    '  (with-handlers ([(lambda (e) #t) (lambda (e) text)])',
    '    (codebro-json->racket (string->jsexpr text))))',
    '',
    '(define (codebro->jsexpr v)',
    '  (cond',
    '    [(hash? v) (for/hash ([(k x) (in-hash v)])',
    '                 (values (if (symbol? k) (symbol->string k) k) (codebro->jsexpr x)))]',
    '    [(list? v) (for/list ([x v]) (codebro->jsexpr x))]',
    '    [(vector? v) (for/vector ([x v]) (codebro->jsexpr x))]',
    '    [(boolean? v) v]',
    '    [(number? v) v]',
    '    [(string? v) v]',
    '    [(symbol? v) (symbol->string v)]',
    '    [else (format "~a" v)]))',
    '',
    '(define (codebro-emit h)',
    '  (printf "__CODEBRO_RESULT__ ~a\\n" (jsexpr->string h))',
    '  (flush-output))',
    '',
    "(for ([c (hash-ref codebro-cases 'cases)])",
    "  (let ([case-id (hash-ref c 'id)]",
    "        [args (hash-ref c 'args)])",
    '    (with-handlers ([(lambda (e) #t)',
    '                     (lambda (e)',
    '                       (codebro-emit',
    "                        (hash 'caseId case-id 'status \"error\"",
    "                              'message (if (exn? e) (exn-message e) (format \"~a\" e)))))])",
    "      (let* ([values (for/list ([p (hash-ref codebro-cases 'params)])",
    "                       (codebro-arg (hash-ref args (string->symbol p))))]",
    `             [result (apply ${entryName('racket', problem.functionName)} values)])`,
    '        (codebro-emit',
    "         (hash 'caseId case-id 'status \"ok\"",
    "               'actual (jsexpr->string (codebro->jsexpr result))))))))",
    '',
  ].join('\n');
}
