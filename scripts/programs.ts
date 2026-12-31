/**
 * Builds the exact programs the fast engine compiles, for native toolchains.
 *
 * Each program is the user's code plus the same hidden harness the browser
 * worker assembles (`buildCHarness`, `buildJavaHarness`, ...). The Docker shim
 * compiles (and, for verification, runs) them, so template and driver mistakes
 * surface in seconds instead of after a WASM runtime download.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { driverSpecFor } from '../src/engine/driver/types';
import { parseCaseArgs } from '../src/engine/driver/cases';
import { functionTemplate } from '../src/engine/driver/templates';
import { programDocument } from '../src/engine/driver-source';
import { buildCHarness } from '../src/engine/fast/c-harness';
import { buildCppHarness } from '../src/engine/fast/cpp-harness';
import { buildCSharpHarness } from '../src/engine/fast/csharp-harness';
import { buildDartHarness } from '../src/engine/fast/dart-harness';
import { buildElixirCase, buildElixirSetup } from '../src/engine/fast/elixir-harness';
import {
  buildErlangHarnessCall,
  ERLANG_HARNESS_SOURCE,
  normalizeErlangSource,
} from '../src/engine/fast/erlang-harness';
import { buildGoHarness } from '../src/engine/fast/go-harness';
import { buildJavaHarness } from '../src/engine/fast/java-harness';
import { buildJsHarness, buildJsProgram, buildPythonHarness } from '../src/engine/fast/harness';
import { buildKotlinProgram } from '../src/engine/fast/kotlin-harness';
import { buildPhpHarness, normalizePhpSource } from '../src/engine/fast/php-harness';
import { buildRubyHarness, rubyNodePrelude } from '../src/engine/fast/ruby-harness';
import { buildRustHarness } from '../src/engine/fast/rust-harness';
import { buildScalaHarness } from '../src/engine/fast/scala-harness';
import { buildSwiftHarness } from '../src/engine/fast/swift-harness';
import { racketProgram } from '../src/engine/fast/racket-harness';
import type { LanguageId, Problem, TestCase } from '../src/types';

/** One parsed case handed to a harness builder. */
interface HarnessCase {
  caseId: string;
  args: unknown[];
}

/** File extension and compile check for each language. */
export const CHECKS: Record<LanguageId, { file: string; check: string }> = {
  c: { file: 'Main.c', check: 'c' },
  cpp: { file: 'Main.cpp', check: 'cpp' },
  java: { file: 'Main.java', check: 'java' },
  kotlin: { file: 'Main.kt', check: 'kotlin' },
  python3: { file: 'Main.py', check: 'python' },
  python: { file: 'Main.py', check: 'python' },
  javascript: { file: 'Main.js', check: 'javascript' },
  typescript: { file: 'Main.js', check: 'javascript' },
  csharp: { file: 'Main.cs', check: 'csharp' },
  go: { file: 'Main.go', check: 'go' },
  rust: { file: 'Main.rs', check: 'rust' },
  ruby: { file: 'Main.rb', check: 'ruby' },
  php: { file: 'Main.php', check: 'php' },
  dart: { file: 'Main.dart', check: 'dart' },
  scala: { file: 'Main.scala', check: 'scala' },
  elixir: { file: 'Main.ex', check: 'elixir' },
  erlang: { file: 'solution.erl', check: 'erlang' },
  racket: { file: 'Main.rkt', check: 'racket' },
  swift: { file: 'Main.swift', check: 'swift' },
};

/** Everything a per-language program builder needs. */
interface BuildContext {
  problem: Problem;
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/** One small builder per language, mirroring how its worker assembles the program. */
const BUILDERS: Record<LanguageId, (ctx: BuildContext) => string> = {
  c: ({ code, functionName, cases }) => {
    const result = buildCHarness({ code, functionName, cases });
    if ('error' in result) throw new Error(result.error);
    return result.source;
  },
  cpp: ({ code, functionName, cases }) => buildCppHarness({ code, functionName, cases }),
  java: ({ code, functionName, cases }) => buildJavaHarness({ code, functionName, cases }),
  kotlin: ({ code, functionName, cases }) => buildKotlinProgram({ code, functionName, cases }),
  python: ({ code, functionName, cases, problem }) =>
    buildPythonHarness({
      code,
      functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    }),
  python3: ({ code, functionName, cases, problem }) =>
    buildPythonHarness({
      code,
      functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    }),
  javascript: ({ code, functionName }) => buildJsHarness({ code, functionName }),
  typescript: ({ code, functionName }) => buildJsHarness({ code, functionName }),
  // The harness carries every case in one payload and prints a record per case.
  // The browser worker compiles once per case and hands over a single-element
  // list, so the same builder serves both without a second code path.
  csharp: ({ code, functionName, cases }) => buildCSharpHarness({ code, functionName, cases }),
  // Yaegi evaluates the source and then calls `__codebroMain()`; native
  // `go build` needs the same entry point as a real `main`.
  go: ({ code, functionName, cases }) =>
    `${buildGoHarness({ code, functionName, cases })}\nfunc main() { __codebroMain() }\n`,
  rust: ({ code, functionName, cases }) => buildRustHarness({ code, functionName, cases }),
  ruby: ({ code, functionName, cases, problem }) =>
    `${rubyNodePrelude(code)}\n${code}\n${buildRubyHarness({
      functionName,
      cases,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    })}`,
  php: ({ code, functionName, cases, problem }) =>
    `${normalizePhpSource(code)}\n${buildPhpHarness({
      functionName,
      cases,
      code,
      params: driverSpecFor(problem).params,
      returns: driverSpecFor(problem).returns,
    })}`,
  dart: ({ code, functionName, cases }) =>
    buildDartHarness({
      code,
      functionName,
      cases,
      invocation: /class\s+Solution/.test(code) ? 'instance' : 'function',
    }),
  scala: ({ code, functionName, cases }) => buildScalaHarness({ code, functionName, cases }),
  // The AtomVM harness needs Jason and runs as a script; compile the user's module.
  elixir: ({ code }) => code,
  // The AtomVM harness is evaluated, not compiled; the module is what must parse.
  erlang: ({ code }) => normalizeErlangSource(code),
  racket: ({ code, functionName, cases, problem }) =>
    `#lang racket\n${racketProgram({ functionName, cases, params: driverSpecFor(problem).params, returns: driverSpecFor(problem).returns }, code)}`,
  swift: ({ code, functionName, cases }) => buildSwiftHarness({ code, functionName, cases }),
};

/** Parsed cases for a problem's test cases. */
export function parsedCases(problem: Problem, cases: TestCase[]): HarnessCase[] {
  return cases.map((testCase) => ({ caseId: testCase.id, args: parseCaseArgs(problem, testCase) }));
}

/**
 * The full program a worker compiles for one language and problem. It is laid
 * out like the editor document: generated driver above the solution, then the
 * solution, with any code that has to run afterwards below it.
 */
function programFor(
  language: LanguageId,
  problem: Problem,
  code: string,
  cases: HarnessCase[],
): string {
  const built = BUILDERS[language]({ problem, code, functionName: problem.functionName, cases });
  // The JS/TS worker compiles a function body for `new Function`, not a
  // standalone document, so the editor layout does not apply to it. Racket's
  // builder already splices the solution into its own `#lang racket` driver,
  // so re-composing around the `#lang`-bearing source would duplicate it.
  if (language === 'javascript' || language === 'typescript' || language === 'racket') return built;
  return programDocument(language, built, code);
}

/**
 * The document the editor shows and the debugger runs. For JS/TS that is a
 * standalone program, not the worker's `new Function` body, so it is checked
 * separately.
 */
function editorProgramFor(
  language: LanguageId,
  problem: Problem,
  code: string,
  cases: HarnessCase[],
): string {
  if (language !== 'javascript' && language !== 'typescript') {
    return programFor(language, problem, code, cases);
  }
  const built = buildJsProgram({ code, functionName: problem.functionName, cases });
  return programDocument(language, built, code);
}

/**
 * JavaScript the browser evaluates with `new Function('__bridge', source)`.
 * `Editor.js` is the standalone document the editor shows and the debugger
 * runs; it is checked the same way so a broken layout fails here too.
 */
function jsCheck(): string {
  return `const fs = require('node:fs');
const path = require('node:path');
new Function('__bridge', fs.readFileSync(path.join(__dirname, 'Main.js'), 'utf8'));
new Function('__bridge', fs.readFileSync(path.join(__dirname, 'Editor.js'), 'utf8'));
`;
}

/** Node runner that supplies the bridge the browser worker normally provides. */
function jsRun(cases: HarnessCase[]): string {
  return `const fs = require('node:fs');
const path = require('node:path');
const cases = ${JSON.stringify(cases)};
const source = fs.readFileSync(path.join(__dirname, 'Main.js'), 'utf8');
const serialize = (value) => {
  if (value === undefined) return 'undefined';
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
};
const errorText = (error) => (error && error.stack) || String(error);
const bridge = {
  cases,
  serialize,
  errorText,
  caseStart: (caseId) => console.log('__CODEBRO_CASE__' + caseId),
  caseDone: (record) => console.log('__CODEBRO_RESULT__' + JSON.stringify(record)),
};
(async () => {
  const run = new Function('__bridge', source);
  await run(bridge);
})().catch((error) => {
  console.error(errorText(error));
  process.exitCode = 1;
});
`;
}

/** Ruby evaluates the harness as a script and prints its final JSON value. */
function rubyRun(): string {
  return `result = eval(File.read(File.join(__dir__, 'Main.rb')))
puts(result)
`;
}

/**
 * Kotlin/JS emits a plain script whose top level runs the harness. The legacy
 * backend links against a global `kotlin` object rather than bundling the
 * stdlib, so it is evaluated first — indirect eval runs in global scope, where
 * the stdlib's UMD wrapper assigns `globalThis.kotlin`.
 */
function kotlinRun(): string {
  return `import { readFileSync } from 'node:fs';
(0, eval)(readFileSync('/opt/kotlinc/lib/kotlin.js', 'utf8'));
import('./out.js').catch((error) => {
  console.error(error && error.stack ? error.stack : String(error));
  process.exitCode = 1;
});
`;
}

/** The worker's setup script plus one script per case, as one Elixir file. */
function elixirRunner(problem: Problem, code: string, cases: HarnessCase[]): string {
  const arities = [...new Set(cases.map((testCase) => testCase.args.length))];
  const spec = driverSpecFor(problem);
  const scripts = [
    buildElixirSetup({ code, functionName: problem.functionName, arities }),
    ...cases.map((testCase) =>
      buildElixirCase({
        testCase,
        functionName: problem.functionName,
        modules: [],
        returns: spec.returns,
        params: spec.params,
      }),
    ),
  ];
  return scripts.join('\n');
}

/** The harness module and an escript that invokes it with the embedded cases. */
function erlangRunner(call: string): { harness: string; runner: string } {
  const body = call
    .trim()
    .split('\n')
    .map((line) => `    ${line}`)
    .join('\n');
  return {
    harness: ERLANG_HARNESS_SOURCE,
    runner: `#!/usr/bin/env escript
main(_) ->
    code:add_patha("out"),
${body}
`,
  };
}

/** Writes one language program (and its run helper) into `dir`. */
export function writeProgram(
  dir: string,
  language: LanguageId,
  problem: Problem,
  code: string,
  cases: HarnessCase[],
): void {
  const check = CHECKS[language];
  let program = programFor(language, problem, code, cases);
  if (language === 'typescript') {
    // The worker transpiles with `transpileModule` and never type-checks.
    program = ts.transpileModule(program, {
      compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
      fileName: 'solution.ts',
    }).outputText;
  }
  if (language === 'javascript' || language === 'typescript') {
    let editor = editorProgramFor(language, problem, code, cases);
    if (language === 'typescript') {
      editor = ts.transpileModule(editor, {
        compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.ESNext },
        fileName: 'editor.ts',
      }).outputText;
    }
    writeFileSync(path.join(dir, 'Main.js'), program);
    writeFileSync(path.join(dir, 'Editor.js'), editor);
    writeFileSync(path.join(dir, 'check.cjs'), jsCheck());
    writeFileSync(path.join(dir, 'run.cjs'), jsRun(cases));
    return;
  }
  writeFileSync(path.join(dir, check.file), program);
  if (language === 'ruby') writeFileSync(path.join(dir, 'run.rb'), rubyRun());
  if (language === 'kotlin') writeFileSync(path.join(dir, 'run.mjs'), kotlinRun());
  if (language === 'elixir') writeFileSync(path.join(dir, 'run.exs'), elixirRunner(problem, program, cases));
  if (language === 'csharp') {
    writeFileSync(
      path.join(dir, 'Main.csproj'),
      `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net9.0</TargetFramework>
    <ImplicitUsings>disable</ImplicitUsings>
    <Nullable>disable</Nullable>
    <RestorePackages>false</RestorePackages>
  </PropertyGroup>
</Project>
`,
    );
  }
  if (language === 'erlang') {
    const spec = driverSpecFor(problem);
    const runner = erlangRunner(
      buildErlangHarnessCall({
        source: program,
        functionName: problem.functionName,
        cases,
        returns: spec.returns,
        params: spec.params,
      }),
    );
    writeFileSync(path.join(dir, 'codebro_fast_harness.erl'), runner.harness);
    writeFileSync(path.join(dir, 'run.escript'), runner.runner);
  }
}

/** The starter template for a problem in one language. */
export function templateFor(language: LanguageId, problem: Problem): string {
  return functionTemplate(language, driverSpecFor(problem));
}

/**
 * Writes one program, turning a builder error into a message instead of
 * throwing: one broken language must not stop a batch.
 */
export function writeProgramSafe(
  dir: string,
  language: LanguageId,
  problem: Problem,
  code: string,
  cases: HarnessCase[],
): string | undefined {
  try {
    mkdirSync(dir, { recursive: true });
    writeProgram(dir, language, problem, code, cases);
    return undefined;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}
