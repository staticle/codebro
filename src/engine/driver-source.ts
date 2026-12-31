/**
 * The generated driver source shown read-only under the editor.
 *
 * These are the same harness builders the workers compile at run time, so the
 * preview is exactly the driver that parses the case arguments and calls the
 * solution - never a hand-written approximation. Each language is imported on
 * demand so opening the app does not pay for all of them.
 */
import type { LanguageId, Problem } from '../types';
import { driverSpecFor, parseCaseArgs } from './driver';
import type { HarnessCase } from './fast/protocol';

/** Everything a driver builder needs for one preview. */
interface DriverContext {
  problem: Problem;
  /** The editor's current source, so the preview matches the next run. */
  code: string;
  cases: HarnessCase[];
}

type DriverLoader = (context: DriverContext) => Promise<string>;

/** The problem's first case, already parsed into typed arguments. */
function previewCases(problem: Problem): HarnessCase[] {
  const testCase = problem.testCases[0];
  if (!testCase) return [];
  return [{ caseId: testCase.id, args: parseCaseArgs(problem, testCase) }];
}

/**
 * The forms the user's source takes inside a generated program. Most harnesses
 * embed it verbatim; the ones that normalize it (Java drops `package` and
 * `public`, Kotlin renames a user `main`, PHP opens the tag, Erlang terminates
 * the form, Racket drops the `#lang` line) list the rewritten text too, so the
 * split still finds it.
 */
function embeddedVariants(language: LanguageId, code: string): string[] {
  const trimmed = code.trim();
  if (!trimmed) return [];
  const variants = [trimmed];
  if (language === 'java') {
    variants.push(
      trimmed
        .replace(/^\s*package\s+[\w.]+\s*;?\s*$/m, '')
        .replace(
          /^(\s*)public(\s+(?:(?:final|abstract|sealed|non-sealed|strictfp|static)\s+)*(?:class|interface|enum|record)\b)/gm,
          '$1$2',
        )
        .trim(),
    );
  }
  if (language === 'kotlin') {
    variants.push(trimmed.replace(/\bfun\s+main\s*\(/g, 'fun __codebroUserMain('));
  }
  if (language === 'go') {
    // The harness drops the user's package clause and moves its imports into
    // the driver's own block, so the embedded text is the declarations alone.
    variants.push(
      trimmed
        .replace(/^\s*package\s+[A-Za-z_]\w*\s*;?/, '')
        .replace(/^[ \t]*import[ \t]*\([\s\S]*?\)[^\n]*/gm, '')
        .replace(/^[ \t]*import[ \t]+(?:(?:\.|_|[A-Za-z_][A-Za-z0-9_]*)[ \t]+)?("(?:[^"\\]|\\.)*")[^\n]*/gm, '')
        .trim(),
    );
  }
  if (language === 'php') {
    const opened = trimmed.startsWith('<?') ? trimmed : `<?php\n${trimmed}`;
    variants.push(opened.endsWith('?>') ? opened.slice(0, -2) : opened);
  }
  if (language === 'erlang' && !/\.\s*$/.test(trimmed)) {
    variants.push(`${trimmed}\n.`);
  }
  if (language === 'racket') {
    // The driver splices the program into its own module, so the embedded
    // text is the code without the `#lang` line.
    variants.push(trimmed.replace(/^\s*#lang[^\n]*\n?/, '').trim());
  }
  return [...new Set(variants)].filter(Boolean);
}

/** The generated program split around the user's source. */
export interface DriverSections {
  /** Generated code the harness emits before the solution. */
  before: string;
  /** Generated code it emits after the solution (the case runner, usually). */
  after: string;
}

/** Splits a generated program around the user's source, or null when absent. */
function splitSections(source: string, variants: string[]): DriverSections | null {
  for (const needle of variants) {
    const index = source.indexOf(needle);
    if (index < 0) continue;
    return {
      before: source.slice(0, index).trimEnd(),
      after: source.slice(index + needle.length).trimStart(),
    };
  }
  return null;
}

/** One thin loader per language: import its harness and build the driver. */
const LOADERS: Record<LanguageId, DriverLoader> = {
  javascript: async ({ code, problem, cases }) =>
    (await import('./fast/harness')).buildJsProgram({
      code,
      functionName: problem.functionName,
      cases,
    }),
  typescript: async ({ code, problem, cases }) =>
    (await import('./fast/harness')).buildJsProgram({
      code,
      functionName: problem.functionName,
      cases,
    }),
  python: async ({ code, problem, cases }) =>
    (await import('./fast/harness')).buildPythonHarness({
      code,
      functionName: problem.functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    }),
  python3: async ({ code, problem, cases }) =>
    (await import('./fast/harness')).buildPythonHarness({
      code,
      functionName: problem.functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    }),
  java: async ({ code, problem, cases }) =>
    (await import('./fast/java-harness')).buildJavaHarness({
      code,
      functionName: problem.functionName,
      cases,
    }),
  c: async ({ code, problem, cases }) => {
    const result = (await import('./fast/c-harness')).buildCHarness({
      code,
      functionName: problem.functionName,
      cases,
    });
    return 'source' in result ? result.source : result.error;
  },
  cpp: async ({ code, problem, cases }) =>
    (await import('./fast/cpp-harness')).buildCppHarness({
      code,
      functionName: problem.functionName,
      cases,
    }),
  kotlin: async ({ code, problem, cases }) =>
    (await import('./fast/kotlin-harness')).buildKotlinProgram({
      code,
      functionName: problem.functionName,
      cases,
    }),
  dart: async ({ code, problem, cases }) =>
    (await import('./fast/dart-harness')).buildDartHarness({
      code,
      functionName: problem.functionName,
      cases,
      invocation: /class\s+Solution/.test(code) ? 'instance' : 'function',
    }),
  go: async ({ code, problem, cases }) =>
    // Go needs a `main` in package main; the worker calls `__codebroMain`
    // directly, so the wrapper is only in the standalone program.
    `${(await import('./fast/go-harness')).buildGoHarness({
      code,
      functionName: problem.functionName,
      cases,
    })}\nfunc main() { __codebroMain() }\n`,
  rust: async ({ code, problem, cases }) =>
    (await import('./fast/rust-harness')).buildRustHarness({
      code,
      functionName: problem.functionName,
      cases,
    }),
  ruby: async ({ code, problem, cases }) =>
    `${(await import('./fast/ruby-harness')).rubyNodePrelude(code)}\n${code}\n${(
      await import('./fast/ruby-harness')
    ).buildRubyHarness({
      functionName: problem.functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    })}`,
  php: async ({ code, problem, cases }) =>
    `${(await import('./fast/php-harness')).normalizePhpSource(code)}\n${(
      await import('./fast/php-harness')
    ).buildPhpHarness({
      functionName: problem.functionName,
      cases,
      code,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    })}`,
  csharp: async ({ code, problem, cases }) =>
    (await import('./fast/csharp-harness')).buildCSharpHarness({
      code,
      functionName: problem.functionName,
      cases: cases.length ? cases : [{ caseId: 'preview', args: [] }],
    }),
  swift: async ({ code, problem, cases }) =>
    (await import('./fast/swift-harness')).buildSwiftHarness({
      code,
      functionName: problem.functionName,
      cases,
    }),
  scala: async ({ code, problem, cases }) =>
    (await import('./fast/scala-harness')).buildScalaHarness({
      code,
      functionName: problem.functionName,
      cases,
    }),
  // The BEAM runtimes eval their driver scripts against the user's module
  // inside the VM, so neither script contains the code verbatim. The preview
  // composes the real scripts around it: the setup script (Elixir) or the
  // harness module (Erlang) above, the per-case call below.
  elixir: async ({ code, problem, cases }) => {
    const harness = await import('./fast/elixir-harness');
    const spec = driverSpecFor(problem);
    const setup = harness.buildElixirSetup({
      code,
      functionName: problem.functionName,
      arities: [problem.params.length],
    });
    const testCase = cases[0] ?? { caseId: 'preview', args: [] };
    const run = harness.buildElixirCase({
      testCase,
      functionName: problem.functionName,
      modules: [],
      returns: spec.returns,
      params: spec.params,
    });
    return `${setup}\n${code}\n${run}`;
  },
  erlang: async ({ code, problem, cases }) => {
    const harness = await import('./fast/erlang-harness');
    const spec = driverSpecFor(problem);
    const testCase = cases[0] ?? { caseId: 'preview', args: [] };
    const call = harness.buildErlangHarnessCall({
      source: harness.normalizeErlangSource(code),
      functionName: problem.functionName,
      cases: [testCase],
      returns: spec.returns,
      params: spec.params,
    });
    return `${harness.ERLANG_HARNESS_SOURCE}\n${code}\n${call}\n`;
  },
  racket: async ({ code, problem, cases }) =>
    (await import('./fast/racket-harness')).racketProgram(
      {
        functionName: problem.functionName,
        cases,
        params: driverSpecFor(problem).params,
        returns: driverSpecFor(problem).returns,
      },
      code,
    ),
};

/**
 * The generated program split around the solution: `before` is the driver the
 * editor shows above the code, `after` the part that has to run after it.
 * Returns null when the program does not embed the code at all.
 */
export async function driverSectionsFor(
  language: LanguageId,
  problem: Problem,
  code: string,
): Promise<DriverSections | null> {
  const context: DriverContext = { problem, code, cases: previewCases(problem) };
  const source = await LOADERS[language](context);
  const sections = splitSections(source, embeddedVariants(language, code));
  return sections ? deferRunner(language, sections) : null;
}

/**
 * Languages whose generated driver can precede the solution. Their programs
 * resolve names at compile time (or their entry point is a named function the
 * runtime calls), so moving the driver above the solution changes nothing.
 */
const DRIVER_FIRST: ReadonlySet<LanguageId> = new Set<LanguageId>([
  'c',
  'csharp',
  'dart',
  'go',
  'java',
  'kotlin',
  'rust',
  'scala',
]);

/** True when the driver belongs above the solution in the editor. */
function driverFirst(language: LanguageId): boolean {
  return DRIVER_FIRST.has(language);
}

/**
 * Languages whose last generated block only invokes the driver. It runs after
 * the solution but is not part of the editor document, so the document ends
 * with the user's code; the debugger appends it before running.
 */
const HIDDEN_SUFFIX: ReadonlySet<LanguageId> = new Set<LanguageId>([
  'cpp',
  'javascript',
  'python',
  'python3',
  'ruby',
  'swift',
  'typescript',
]);

/** True when the trailing block stays out of the editor document. */
function hiddenSuffix(language: LanguageId): boolean {
  return HIDDEN_SUFFIX.has(language);
}

/** Indents every non-empty line of a block by four spaces. */
function indentBlock(text: string): string {
  return text
    .split('\n')
    .map((line) => (line ? `    ${line}` : line))
    .join('\n');
}

/**
 * Moves a language's top-level case runner into a function the hidden suffix
 * calls after the solution is defined, so the editor can show the runner above
 * the solution and still end with the user's code.
 */
/** Wraps the top-level runner that starts at `pattern` into a function. */
function wrapRunner(
  sections: DriverSections,
  pattern: RegExp,
  open: string,
  close: string,
  call: string,
): DriverSections {
  const index = sections.after.search(pattern);
  if (index < 0) return sections;
  const definitions = sections.after.slice(0, index).trimEnd();
  const calls = sections.after.slice(index).trimEnd();
  return {
    before: [sections.before, definitions, `${open}\n${indentBlock(calls)}${close}`]
      .filter(Boolean)
      .join('\n\n'),
    after: call,
  };
}

function deferRunner(language: LanguageId, sections: DriverSections): DriverSections {
  if (language === 'python' || language === 'python3') {
    return wrapRunner(sections, /^__codebro_run\(/m, 'def __codebro_main():', '', '__codebro_main()');
  }
  if (language === 'swift') {
    // The case calls are top-level statements; they run after the solution.
    return wrapRunner(sections, /^print\("__CODEBRO_CASE__/m, 'func __codebroMain() {', '\n}', '__codebroMain()');
  }
  if (language === 'ruby') {
    // `require` stays at the top; the rest of the harness becomes a method the
    // hidden suffix calls after the solution is defined.
    const lines = sections.after.split('\n');
    let head = 0;
    while (head < lines.length && (/^\s*(?:require|#)/.test(lines[head]) || !lines[head].trim())) head++;
    const requires = lines.slice(0, head).join('\n').trim();
    const body = lines.slice(head).join('\n').trimEnd();
    if (!body) return sections;
    return {
      before: [sections.before, requires, `def __codebro_main\n${indentBlock(body)}\nend`]
        .filter(Boolean)
        .join('\n\n'),
      after: '__codebro_main',
    };
  }
  return sections;
}

/** Splits an already-built program around the solution (the sync path). */
function programSections(
  language: LanguageId,
  source: string,
  code: string,
): DriverSections | null {
  const sections = splitSections(source, embeddedVariants(language, code));
  return sections ? deferRunner(language, sections) : null;
}

/**
 * The editor document for an already-built program: the workers and the Docker
 * shim compile exactly this text, so it is also what the debugger runs.
 */
export function programDocument(language: LanguageId, source: string, code: string): string {
  const sections = programSections(language, source, code);
  return sections ? programText(sections, code, language) : source;
}

/** One editor document: the full program and the offsets of the solution. */
interface EditorDocument {
  /** Imports and driver, then the solution. */
  doc: string;
  /** Offset where the editable solution starts. */
  userFrom: number;
  /** Offset just past the editable solution. */
  userTo: number;
}

/**
 * Composes the editor document: the generated imports and driver, an empty
 * line, then the solution, whose starter template opens with the writable
 * section. The document is the program itself, so the debugger runs exactly
 * what the editor shows and the language server sees the driver too.
 */
export function editorDocument(
  sections: DriverSections | null,
  code: string,
  language: LanguageId,
): EditorDocument {
  const before = sections?.before ?? '';
  const after = sections?.after ?? '';
  // Order-independent languages keep their driver above the solution; the
  // others keep the part that has to run afterwards below it, unless it is a
  // bare invocation that stays hidden.
  const driver = driverFirst(language) ? [before, after].filter(Boolean).join('\n\n') : before;
  const suffix = driverFirst(language) || hiddenSuffix(language) ? '' : after;
  const prefix = driver ? `${driver}\n\n` : '';
  const doc = suffix ? `${prefix}${code}\n\n${suffix}` : `${prefix}${code}`;
  return { doc, userFrom: prefix.length, userTo: prefix.length + code.length };
}

/**
 * Languages whose driver document is a preview only: the BEAM runtimes eval
 * their harness scripts against the user's module inside the VM. Neither
 * debugger nor workers run the composed document - they work from the code
 * alone, exactly as before the preview existed.
 *
 * Racket's driver splices the user's code into its own `#lang racket` module,
 * so its composed document is the real runnable program (see `racketProgram`).
 */
const CODE_ONLY_PROGRAM: ReadonlySet<LanguageId> = new Set<LanguageId>([
  'elixir',
  'erlang',
]);

/** True when the debugger runs the code alone, not the editor document. */
export function debugsCodeAlone(language: LanguageId): boolean {
  return CODE_ONLY_PROGRAM.has(language);
}

/**
 * The editor lines the generated driver adds above the solution. For a
 * code-only language the debugger's lines lag the editor's by exactly this
 * many, so breakpoints and stopped lines need the offset applied.
 */
export function driverLineOffset(
  sections: DriverSections | null,
  code: string,
  language: LanguageId,
): number {
  const { doc, userFrom } = editorDocument(sections, code, language);
  let lines = 0;
  for (let index = 0; index < userFrom; index += 1) {
    if (doc[index] === '\n') lines += 1;
  }
  return lines;
}

/**
 * The program the debugger and the runtimes execute: the editor document plus
 * the hidden invocation a script language needs after the solution.
 */
export function programText(
  sections: DriverSections | null,
  code: string,
  language: LanguageId,
): string {
  if (CODE_ONLY_PROGRAM.has(language)) return code;
  const { doc } = editorDocument(sections, code, language);
  const after = sections?.after ?? '';
  return hiddenSuffix(language) && after ? `${doc}\n\n${after}` : doc;
}
