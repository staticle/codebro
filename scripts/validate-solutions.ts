/**
 * Static integrity gate for shipped solutions.
 *
 * Every embedded solution must define the entry point the driver will call for
 * its language (`entryName`), and racket solutions must additionally be
 * well-formed: a spaced `(provide <entry>)`, a `(define (<entry> ...)` header,
 * balanced parentheses and no redeclaration of the harness-provided node
 * structs. This catches the corruption class that `verify:problems` only
 * surfaces after a Docker run, in seconds and without a toolchain.
 *
 *   npm run validate:solutions
 *   npm run validate:solutions -- --slug balanced-binary-tree
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { entryName } from '../src/engine/driver';
import type { LanguageId } from '../src/types';

const ROOT = process.env.CODEBRO_ROOT ?? process.cwd();
const PROBLEM_DIR = path.join(ROOT, 'problems/leetcode');

interface StoredProblem {
  functionName?: string;
  languages?: Record<string, { solution?: string }>;
}

interface Finding {
  slug: string;
  language: string;
  detail: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Languages whose entry is introduced by a `def`-style keyword. */
const DEF_KEYWORD: Partial<Record<LanguageId, string>> = {
  scala: 'def',
  python: 'def',
  python3: 'def',
  ruby: 'def',
  elixir: 'def|defn',
  rust: 'fn',
  go: 'func',
  kotlin: 'fun',
  swift: 'func',
};

/** How each language spells a definition of `name`. */
function definesEntry(language: LanguageId, name: string): RegExp {
  const n = escapeRegExp(name);
  const keyword = DEF_KEYWORD[language];
  if (keyword) return new RegExp(String.raw`\b(?:${keyword}) ${n}\b`);
  if (language === 'racket') return new RegExp(String.raw`\(define \(${n}\s`);
  if (language === 'csharp') return new RegExp(String.raw`\b${n}\s*\(`);
  // C-family / JS / PHP: `name(`, `var name =`, `function name`, `const name`.
  return new RegExp(String.raw`\b${n}\s*(?:\(|=\s*(?:function|\())|function ${n}\b`);
}

/** Paren balance ignoring string literals and `;` line comments. */
function parenBalance(code: string): number {
  // Character literals like #\( and #\) carry parens that are not forms.
  const stripped = code
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/#\\./g, '')
    .replace(/;[^\n]*/g, '');
  let balance = 0;
  for (const char of stripped) {
    if (char === '(') balance += 1;
    else if (char === ')') balance -= 1;
  }
  return balance;
}

function racketFindings(code: string, entry: string, slug: string): Finding[] {
  const findings: Finding[] = [];
  const at = (detail: string) => findings.push({ slug, language: 'racket', detail });
  // The harness evaluates forms with `eval` inside a namespace, not as a module,
  // so `provide` is never at module level and must not appear.
  if (/^\(provide\b/m.test(code)) at('uses `(provide ...)`, which the eval harness rejects');
  if (!definesEntry('racket', entry).test(code)) at(`no \`(define (${entry} ...)\``);
  if (/^\(struct\s+(?:ListNode|TreeNode)\b/m.test(code)) {
    at('redeclares a harness-provided struct');
  }
  const balance = parenBalance(code);
  if (balance !== 0) at(`unbalanced parentheses (${balance > 0 ? '+' : ''}${balance})`);
  return findings;
}

/**
 * The BEAM and Racket harnesses compile the solution into a module of their
 * own, so a stored solution carries the entry point alone: no `-module` or
 * `-export` attributes, no `defmodule` wrapper and no `#lang` line.
 */
const MODULE_WRAPPER: Partial<Record<LanguageId, RegExp>> = {
  erlang: /^-(module|export)\b/,
  elixir: /^\s*defmodule\b/,
  racket: /^\s*#lang\b/m,
};

function problemFindings(item: StoredProblem, slug: string): Finding[] {
  const functionName = item.functionName;
  if (!functionName) return [];
  const findings: Finding[] = [];
  for (const [language, entry] of Object.entries(item.languages ?? {})) {
    const code = entry?.solution;
    if (!code) continue;
    const lang = language as LanguageId;
    const name = entryName(lang, functionName);
    if (MODULE_WRAPPER[lang]?.test(code)) {
      findings.push({
        slug,
        language,
        detail: 'carries a module wrapper; the harness synthesizes it from the driver spec',
      });
    }
    if (lang === 'racket') {
      findings.push(...racketFindings(code, name, slug));
    } else if (!definesEntry(lang, name).test(code)) {
      findings.push({
        slug,
        language,
        detail: `does not define entry \`${name}\` (functionName \`${functionName}\`)`,
      });
    }
  }
  return findings;
}

function collect(): { findings: Finding[]; checked: number; files: number } {
  const slugFilter = process.argv.find((arg) => arg.startsWith('--slug='))?.slice('--slug='.length);
  const files = readdirSync(PROBLEM_DIR)
    .filter((file) => file.endsWith('.json'))
    .filter((file) => !slugFilter || file === `${slugFilter}.json`);

  const findings: Finding[] = [];
  let checked = 0;
  for (const file of files) {
    const slug = file.slice(0, -'.json'.length);
    const raw = JSON.parse(readFileSync(path.join(PROBLEM_DIR, file), 'utf8')) as
      | StoredProblem
      | StoredProblem[]
      | { problems: StoredProblem[] };
    const items = Array.isArray(raw) ? raw : 'problems' in raw ? raw.problems : [raw as StoredProblem];
    for (const item of items) {
      checked += Object.values(item.languages ?? {}).filter((entry) => entry?.solution).length;
      findings.push(...problemFindings(item, slug));
    }
  }
  return { findings, checked, files: files.length };
}

function main(): void {
  const { findings, checked, files } = collect();
  if (findings.length) {
    console.error(`validate-solutions: ${findings.length} finding(s) across ${files} file(s):`);
    for (const finding of findings) {
      console.error(`  ${finding.slug} [${finding.language}] ${finding.detail}`);
    }
    process.exit(1);
  }
  console.log(`validate-solutions: ok (${checked} solutions across ${files} files)`);
}

main();