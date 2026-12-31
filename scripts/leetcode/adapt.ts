/**
 * Adapts doocs' reference solutions to the playground's driver conventions.
 *
 * The community solutions already use LeetCode's `Solution` shapes. The one
 * mismatch is the entry point: the driver calls each language's conventional
 * spelling (`two_sum` in Rust/Ruby/Python, `TwoSum` in C#), while doocs follows
 * LeetCode's own per-language naming. The adapter renames the declaration and
 * its recursive calls to that spelling, strips the commented node definitions
 * LeetCode ships (they would suppress the harness's own node classes), and
 * skips languages whose driver cannot carry the problem's types.
 */
import type { LanguageId } from '../../src/types';
import { parseValueType } from '../../src/engine/driver/types';
import { entryName } from '../../src/engine/driver/signatures';
import { NODE_LANGUAGES, type AdaptedSolution, type RawProblem } from './model';

/** True when the problem uses LeetCode's node types. */
function usesNodes(problem: RawProblem): boolean {
  const types = [
    ...problem.signature.params.map((param) => parseValueType(param.type)),
    parseValueType(problem.signature.returns),
  ];
  return types.some((type) => type === 'ListNode' || type === 'TreeNode');
}

/** Removes LeetCode's "Definition for ..." comments, which declare node classes. */
function stripDefinitionComments(code: string): string {
  const withoutBlocks = code.replace(/\/\*[\s\S]*?\*\//g, (block) =>
    /Definition for/i.test(block) ? '' : block,
  );
  // Rust, Swift and Python write the definition as a run of line comments.
  return withoutBlocks.replace(/(?:^[ \t]*(?:\/\/|#)[^\n]*(?:\n|$))+/gm, (run) =>
    /Definition for/i.test(run) ? '' : run,
  );
}

/** Drops the module declarations the Racket harness synthesizes itself. */
function stripRacketModule(code: string): string {
  return code
    .replace(/^\s*#lang\s+[A-Za-z0-9_/-]+[ \t]*\r?\n?/, '')
    .replace(/\(\s*provide\b[^)]*\)/g, '');
}

/** Drops the imports the Rust harness already provides. */
/**
 * Drops the `Rc`/`RefCell` imports a solution repeats from LeetCode's node
 * definition: the harness declares them itself, and a second `use` is a
 * duplicate-definition error. Handles both separate `use std::rc::Rc;` lines
 * and the combined `use std::{cell::RefCell, rc::Rc};` form.
 */
function stripRustImports(code: string): string {
  return code
    .replace(/^\s*use\s+std::cell::RefCell;\s*$/gm, '')
    .replace(/^\s*use\s+std::rc::Rc;\s*$/gm, '')
    .replace(
      /^(\s*)use\s+std::\{([^}]*)\};\s*$/gm,
      (_line: string, indent: string, items: string) => {
        const kept = items
          .split(',')
          .map((item) => item.trim())
          .filter((item) => item && item !== 'cell::RefCell' && item !== 'rc::Rc');
        return kept.length ? `${indent}use std::{${kept.join(', ')}};` : '';
      },
    );
}

/**
 * True when the code declares the entry point as a method or function.
 * JavaScript and TypeScript solutions usually bind an anonymous function
 * (`var twoSum = function (nums, target) {`), which the bare-call form misses.
 */
function declaresEntry(language: LanguageId, code: string, functionName: string): boolean {
  const name = `\\b${functionName}\\b`;
  if (language === 'racket') {
    // The Racket driver splices the module body into its own `#lang racket`
    // program, so the entry is bound with `(define (name ...))` or a provided
    // alias. A `(provide name)` alone is not enough to define it.
    return new RegExp(`\\(define\\s*\\(\\s*${name}\\b`).test(code);
  }
  return (
    new RegExp(`${name}\\s*\\(`).test(code) ||
    new RegExp(`${name}\\s*=\\s*(?:async\\s+)?function\\b`).test(code) ||
    new RegExp(`${name}\\s*=\\s*(?:async\\s*)?\\(`).test(code)
  );
}

/**
 * Rewrites the entry point (and recursive calls) to the language-conventional
 * name. Returns undefined when the solution has no entry point at all.
 */
function renameEntry(language: LanguageId, code: string, functionName: string): string | undefined {
  const target = entryName(language, functionName);
  if (declaresEntry(language, code, target)) return code;
  if (declaresEntry(language, code, functionName)) {
    return code.replace(new RegExp(`\\b${functionName}\\b`, 'g'), target);
  }
  return undefined;
}

/** Adapts every available solution for one problem. */
export function adaptSolutions(problem: RawProblem): Partial<Record<LanguageId, AdaptedSolution>> {
  const nodeProblem = usesNodes(problem);
  const adapted: Partial<Record<LanguageId, AdaptedSolution>> = {};
  for (const [language, source] of Object.entries(problem.solutions) as [LanguageId, string][]) {
    if (nodeProblem && !NODE_LANGUAGES.has(language)) {
      adapted[language] = { code: '', skip: 'driver cannot build node types' };
      continue;
    }
    const prepared =
      language === 'rust'
        ? stripRustImports(stripDefinitionComments(source))
        : language === 'racket'
          ? stripRacketModule(stripDefinitionComments(source))
          : stripDefinitionComments(source);
    const code = renameEntry(language, prepared, problem.signature.functionName);
    if (!code) {
      adapted[language] = { code: '', skip: 'entry point not found' };
      continue;
    }
    adapted[language] = { code };
  }
  return adapted;
}
