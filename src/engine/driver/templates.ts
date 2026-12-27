/**
 * Starter templates: the minimal skeleton the editor opens for a language.
 *
 * A template is the user-facing half of a driver: it declares the solution
 * entry point with the problem's parameter names and native types, so the code
 * the user starts from already matches the signature the hidden harness calls.
 * The type spelling comes from `signatures.ts`, the same schema the harnesses
 * use to decode arguments and render literals.
 *
 * Every body opens with the same writable section - `write code below`, an
 * empty line, `write code above` - so the editor has a visible, unmistakable
 * place to type in all 19 languages. The stub statement a language needs to
 * compile (Python's `pass`, C's return) follows the markers.
 */
import type { LanguageId } from '../../types';
import { entryPointFor, nativeType } from './signatures';
import type { DriverSpec, ParamSpec, ValueType } from './types';

/** Values every starter template can interpolate. */
interface TemplateContext {
  fnName: string;
  /** Bare parameter names, e.g. `nums, target`. */
  names: string;
  /** Native declarations, e.g. `int[] nums, int target`. */
  typed: string;
  /** PHP-style names, e.g. `$nums, $target`. */
  dollarNames: string;
  params: ParamSpec[];
  returns: ValueType;
}

const SOLUTION_CLASS = (body: string): string => `class Solution {\n${body}\n}\n`;

/** The writable section inside the entry point's body, as the editor shows it. */
function writableSection(indent: string, comment: string): string {
  return `${indent}${comment} write code below\n\n${indent}${comment} write code above`;
}

/** A return type that can be stubbed with `return {};` (C++). */
function cppReturn(returns: ValueType): string {
  return returns === 'any' ? 'void' : nativeType('cpp', returns);
}

/** A safe stub body for a C starter: out-params set, a zero value returned. */
function cBody(returns: ValueType): string {
  if (returns === 'void') return '';
  if (returns.endsWith('[]')) return '    *returnSize = 0;\n    return NULL;\n';
  if (returns === 'string') return '    return "";\n';
  if (returns === 'object' || returns === 'ListNode' || returns === 'TreeNode') {
    return '    return NULL;\n';
  }
  if (returns === 'bool') return '    return false;\n';
  if (returns === 'double') return '    return 0.0;\n';
  return '    return 0;\n';
}

/** C entry point in LeetCode's convention: array sizes and return size are params. */
function cTemplate({ fnName, typed, returns }: TemplateContext): string {
  const ret = returns === 'any' ? 'void' : returns;
  return `${nativeType('c', ret)} ${fnName}(${typed}) {\n${writableSection('    ', '//')}\n${cBody(ret)}}\n`;
}

function cppTemplate({ fnName, typed, returns }: TemplateContext): string {
  const ret = cppReturn(returns);
  const body = ret === 'void' ? '' : '        return {};';
  return `class Solution {\npublic:\n    ${ret} ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n${body}\n    }\n};\n`;
}

/** Erlang variables must start uppercase; `nums` becomes `Nums`. */
function erlangName(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
}

/** Spec return type for the typespec languages: `any` and `void` are special. */
function specReturn(language: 'elixir' | 'erlang', returns: ValueType): string {
  if (returns === 'void') return 'no_return()';
  if (returns === 'any') return 'term()';
  return specParamType(language, returns);
}

/** A spec parameter type; node arguments may be empty, so they allow the tail. */
function specParamType(language: 'elixir' | 'erlang', type: ValueType): string {
  if (type === 'ListNode' || type === 'TreeNode') {
    return `${nativeType(language, type)} | nil`;
  }
  return nativeType(language, type);
}

/**
 * The node type declarations a starter template needs: the harness hands node
 * arguments as maps, so the template declares their shape and the spec points
 * at it. Only the types the problem uses are emitted.
 */
function nodeTypeDecls(language: 'elixir' | 'erlang', params: ParamSpec[], returns: ValueType): string[] {
  const kinds = new Set<ValueType>(params.map((param) => param.type));
  kinds.add(returns);
  const decls: string[] = [];
  if (kinds.has('ListNode')) {
    decls.push(
      language === 'elixir'
        ? '@type list_node() :: %{val: term(), next: list_node() | nil}'
        : '-type list_node() :: #{val => term(), next => list_node() | nil}.',
    );
  }
  if (kinds.has('TreeNode')) {
    decls.push(
      language === 'elixir'
        ? '@type tree_node() :: %{val: term(), left: tree_node() | nil, right: tree_node() | nil}'
        : '-type tree_node() :: #{val => term(), left => tree_node() | nil, right => tree_node() | nil}.',
    );
  }
  return decls;
}

/** One small builder per language keeps each template's complexity flat. */
const STARTERS: Record<LanguageId, (ctx: TemplateContext) => string> = {
  javascript: ({ fnName, names }) =>
    `var ${fnName} = function(${names}) {\n${writableSection('    ', '//')}\n};\n`,
  typescript: ({ fnName, typed }) =>
    `function ${fnName}(${typed}): unknown {\n${writableSection('    ', '//')}\n}\n`,
  python: ({ fnName, typed }) =>
    `class Solution:\n    def ${fnName}(self, ${typed}):\n${writableSection('        ', '#')}\n        pass\n`,
  python3: ({ fnName, typed }) =>
    `class Solution:\n    def ${fnName}(self, ${typed}):\n${writableSection('        ', '#')}\n        pass\n`,
  java: ({ fnName, typed }) =>
    SOLUTION_CLASS(
      `    public Object ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n        return null;\n    }`,
    ),
  cpp: cppTemplate,
  c: cTemplate,
  go: ({ fnName, typed }) =>
    `func ${fnName}(${typed}) {\n${writableSection('\t', '//')}\n}\n`,
  rust: ({ fnName, typed }) =>
    `impl Solution {\n    pub fn ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n    }\n}\n`,
  ruby: ({ fnName, names }) =>
    `def ${fnName}(${names})\n${writableSection('  ', '#')}\nend\n`,
  php: ({ fnName, dollarNames }) =>
    `<?php\nfunction ${fnName}(${dollarNames}) {\n${writableSection('    ', '//')}\n}\n`,
  csharp: ({ fnName, typed }) =>
    `public class Solution {\n    public object ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n        return null;\n    }\n}\n`,
  kotlin: ({ fnName, typed }) =>
    SOLUTION_CLASS(`    fun ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n    }`),
  swift: ({ fnName, typed }) =>
    SOLUTION_CLASS(`    func ${fnName}(${typed}) {\n${writableSection('        ', '//')}\n    }`),
  dart: ({ fnName, typed }) =>
    SOLUTION_CLASS(`  dynamic ${fnName}(${typed}) {\n${writableSection('    ', '//')}\n  }`),
  scala: ({ fnName, typed }) =>
    `object Solution {\n  def ${fnName}(${typed}) = {\n${writableSection('    ', '//')}\n  }\n}\n`,
  // Elixir's `def` line carries bare names (what the signature lock anchors
  // on); the typespec above it spells the SDK's input types unnamed, and node
  // parameters get a `@type` declaration matching the maps the harness passes.
  elixir: ({ fnName, names, params, returns }) =>
    [
      'defmodule Solution do',
      ...nodeTypeDecls('elixir', params, returns).map((line) => `  ${line}`),
      `  @spec ${fnName}(${params.map((param) => specParamType('elixir', param.type)).join(', ')}) :: ${specReturn('elixir', returns)}`,
      `  def ${fnName}(${names}) do`,
      writableSection('    ', '#'),
      '  end',
      'end',
    ].join('\n'),
  erlang: ({ fnName, params, returns }) =>
    [
      '-module(solution).',
      `-export([${fnName}/${params.length}]).`,
      '',
      ...nodeTypeDecls('erlang', params, returns),
      `-spec ${fnName}(${params.map((param) => `${erlangName(param.name)} :: ${specParamType('erlang', param.type)}`).join(', ')}) -> ${specReturn('erlang', returns)}.`,
      '',
      `${fnName}(${params.map((param) => erlangName(param.name)).join(', ')}) ->`,
      writableSection('    ', '%'),
      '    ok.',
      '',
    ].join('\n'),
  racket: ({ fnName, typed }) =>
    `#lang racket\n\n(define (${fnName} ${typed})\n${writableSection('  ', ';')}\n  (void))\n`,
};

/**
 * Minimal per-language skeleton for a problem: the entry point with its input
 * parameters, typed in the language's own spelling, and a marked writable body.
 * The entry point (method name and argument shapes) comes from the `DriverSpec`,
 * so callers can configure it instead of relying on a hardcoded signature.
 */
export function functionTemplate(language: LanguageId, spec: DriverSpec): string {
  const entry = entryPointFor(language, spec);
  return STARTERS[language]({
    fnName: entry.name,
    names: spec.params.map((param) => param.name).join(', '),
    typed: entry.args,
    dollarNames: spec.params.map((param) => `$${param.name}`).join(', '),
    params: spec.params,
    returns: spec.returns,
  });
}
