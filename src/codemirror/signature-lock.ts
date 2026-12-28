import { entryPointFor, type DriverSpec } from '../engine/driver';
import type { LanguageId } from '../types';

/**
 * Read-only spans inside the user's own code.
 *
 * The solution's class name, entry-point signature and closing delimiters
 * steer the generated driver, so they are locked while the function body stays
 * editable. The spans are relative to the start of the user's code, and the
 * entry point is described by the SDK's `DriverSpec` (name plus argument
 * shapes), the same config that generates the starter template.
 */
interface LockSpan {
  from: number;
  to: number;
}

/** Languages whose function body is a brace block. */
const BRACE_LANGUAGES = new Set<LanguageId>([
  'javascript',
  'typescript',
  'java',
  'cpp',
  'c',
  'csharp',
  'kotlin',
  'swift',
  'dart',
  'scala',
  'go',
  'rust',
  'php',
]);

/** Languages whose blocks close with `end`. */
const END_LANGUAGES = new Set<LanguageId>(['ruby', 'elixir']);

/** Language-specific declaration lines used when no body is found. */
const DECLARATION_LINES: Partial<Record<LanguageId, RegExp>> = {
  ruby: /^\s*(?:class|module|def)\b/,
  elixir: /^\s*(?:defmodule|def|defp)\b/,
  erlang: /^\s*(?:-(?:module|export|include|spec|type)\b|[a-z][\w@]*\()/,
  racket: /^\s*(?:#lang\b|\(define\s+\()/,
};

/**
 * A line that belongs to the editable prefix rather than the solution.
 *
 * PHP's open tag is deliberately absent: unlike an import, it is not
 * something the solution can change, so the signature lock covers it.
 */
const PREFIX_LINE = /^(?:import\b|#include\b|#import\b|using\b|use\b|from\b|require\b|package\b)/;

const COMMENT_LINE = /^(?:\/\/|\/\*|\*|#(?!include|import)|--|%|;)/;

/** Trailing lines that only close a block, per language. */
const CLOSING_LINES: Partial<Record<LanguageId, RegExp>> = {
  ruby: /^\s*end\b(?:\s*#.*)?$/,
  elixir: /^\s*end\b(?:\s*#.*)?$/,
  racket: /^\s*\)+\s*$/,
};

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** End offset of the leading imports in the user's code. */
function leadingImportsEnd(code: string): number {
  let end = 0;
  let offset = 0;
  for (const line of code.split('\n')) {
    const text = line.trim();
    const next = offset + line.length + 1;
    if (!text) {
      if (end > 0) end = next;
    } else if (PREFIX_LINE.test(text)) {
      end = next;
    } else if (end === 0 && COMMENT_LINE.test(text)) {
      // A comment above the imports moves with them.
    } else {
      break;
    }
    offset = next;
  }
  return Math.min(end, code.length);
}

/** True for a single-quoted character literal, not a Rust lifetime. */
function isCharLiteral(code: string, index: number): boolean {
  if (code[index] !== "'") return false;
  if (code[index + 1] === '\\') return code[index + 3] === "'";
  return code[index + 2] === "'";
}

function skipString(code: string, start: number): number {
  const quote = code[start];
  let index = start + 1;
  while (index < code.length) {
    const char = code[index];
    if (char === '\\') {
      index += 2;
      continue;
    }
    if (char === quote) return index + 1;
    if (char === '\n' && quote !== '`') return index;
    index++;
  }
  return index;
}

/** End of the line comment starting at `index`. */
function skipLineComment(code: string, index: number): number {
  const end = code.indexOf('\n', index);
  return end < 0 ? code.length : end;
}

/** End of a comment at `index`, or null when there is none. */
function skipComment(code: string, index: number): number | null {
  const char = code[index];
  const next = code[index + 1];
  if (char === '/' && next === '/') return skipLineComment(code, index);
  if (char === '/' && next === '*') {
    const end = code.indexOf('*/', index + 2);
    return end < 0 ? code.length : end + 2;
  }
  if (char === '#') return skipLineComment(code, index);
  return null;
}

/** End of the string or character literal at `index`, or null when there is none. */
function skipStringAt(code: string, index: number): number | null {
  const char = code[index];
  if (char === '"' || char === '`' || isCharLiteral(code, index)) return skipString(code, index);
  return null;
}

/** Next position that is real code, skipping comments and string contents. */
function skipTrivia(code: string, start: number): number {
  let index = start;
  while (index < code.length) {
    const skipped = skipComment(code, index) ?? skipStringAt(code, index);
    if (skipped === null) return index;
    index = skipped;
  }
  return index;
}

function nextOpenBrace(code: string, start: number): number {
  let index = start;
  while (index < code.length) {
    index = skipTrivia(code, index);
    if (index >= code.length) return -1;
    if (code[index] === '{') return index;
    index++;
  }
  return -1;
}

/** Index of the delimiter matching `open`, or -1. */
function matchingDelimiter(code: string, open: number, close: string): number {
  const opener = code[open];
  let depth = 0;
  let index = open;
  while (index < code.length) {
    index = skipTrivia(code, index);
    if (index >= code.length) return -1;
    if (code[index] === opener) depth++;
    else if (code[index] === close) {
      depth--;
      if (depth === 0) return index;
    }
    index++;
  }
  return -1;
}

/** Start of the line containing `pos`. */
function lineStart(code: string, pos: number): number {
  return code.lastIndexOf('\n', pos - 1) + 1;
}

/**
 * Start of the lock after a body: the closing delimiter's whole line when
 * nothing but whitespace precedes it, so the bracket itself is read-only.
 */
function closingStart(code: string, pos: number): number {
  const start = lineStart(code, pos);
  return code.slice(start, pos).trim() ? pos : start;
}

/**
 * The argument list as a pattern where every chunk must appear as a whole
 * token: a short name (`n`) must not match inside `list_node()` or
 * `integer()`, only as the standalone argument the entry point declares.
 */
function anchorPattern(args: string): RegExp {
  const chunks = args.split(' ').filter(Boolean);
  const pattern = chunks.map((chunk) => {
    const escaped = escapeRegExp(chunk);
    const lead = /^\w/.test(chunk) ? '\\b' : '';
    const trail = /\w$/.test(chunk) ? '\\b' : '';
    return `${lead}${escaped}${trail}`;
  });
  return new RegExp(pattern.join('\\s+'));
}

/**
 * Index just past the entry point's name. A line that also carries the typed
 * argument list wins over an earlier mention in a comment.
 */
function findEntry(code: string, language: LanguageId, spec: DriverSpec): number {
  const entry = entryPointFor(language, spec);
  const pattern = new RegExp(`\\b${escapeRegExp(entry.name)}\\b`, 'g');
  const args = entry.args.replace(/\s+/g, ' ');
  const anchor = args ? anchorPattern(args) : null;
  let fallback = -1;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(code))) {
    const end = match.index + match[0].length;
    if (fallback < 0) fallback = end;
    if (!anchor) return end;
    const lineEnd = code.indexOf('\n', end);
    const rest = code.slice(end, lineEnd < 0 ? code.length : lineEnd).replace(/\s+/g, ' ');
    if (anchor.test(rest)) return end;
  }
  return fallback;
}

/** The inside of the entry point's brace block, or null when it is not found. */
function braceBody(code: string, entry: number): LockSpan | null {
  const open = nextOpenBrace(code, entry);
  if (open < 0) return null;
  const close = matchingDelimiter(code, open, '}');
  if (close <= open) return null;
  return { from: open + 1, to: closingStart(code, close) };
}

/** Index just past the entry point's name on its `def` line, or -1. */
function pythonEntry(code: string, functionName: string): number {
  const pattern = new RegExp(`\\bdef\\s+${escapeRegExp(functionName)}\\b`);
  const match = pattern.exec(code);
  return match ? match.index + match[0].length : -1;
}

/** Python's body starts after the entry point's `def` line and runs to the end. */
function pythonBody(code: string, entry: number): LockSpan {
  const lineEnd = code.indexOf('\n', entry);
  return { from: lineEnd < 0 ? code.length : lineEnd, to: code.length };
}

/**
 * Start of the trailing run of closing lines (`end`, `)`), or null when the
 * document does not end with one. Only closers after `start` count.
 */
function trailingClosersStart(code: string, start: number, closer: RegExp): number | null {
  const lines = code.slice(start).split('\n');
  let index = lines.length - 1;
  while (index >= 0 && !lines[index].trim()) index--;
  const last = index;
  while (index >= 0 && closer.test(lines[index])) index--;
  if (index === last) return null;
  const before = lines.slice(0, index + 1).join('\n');
  return start + before.length + (index >= 0 ? 1 : 0);
}

/** A body that ends at the document's trailing closing lines. */
function trailingBody(language: LanguageId, code: string, entry: number): LockSpan | null {
  const closer = CLOSING_LINES[language];
  const lineEnd = code.indexOf('\n', entry);
  if (!closer || lineEnd < 0) return null;
  const close = trailingClosersStart(code, lineEnd + 1, closer);
  if (close === null) return null;
  return { from: lineEnd, to: close };
}

/** The entry point's body span, or null when the language has no matcher. */
function bodySpan(language: LanguageId, code: string, spec: DriverSpec): LockSpan | null {
  const entryName = entryPointFor(language, spec).name;
  if (language === 'python' || language === 'python3') {
    const entry = pythonEntry(code, entryName);
    return entry < 0 ? null : pythonBody(code, entry);
  }
  const entry = findEntry(code, language, spec);
  if (entry < 0) return null;
  if (BRACE_LANGUAGES.has(language)) return braceBody(code, entry);
  if (END_LANGUAGES.has(language) || language === 'racket') {
    return trailingBody(language, code, entry);
  }
  return null;
}

/**
 * End offset of the entry point's declaration line: the signature region of
 * the languages without a body matcher is one contiguous read-only range from
 * the imports up to it, so the blank lines between declarations inside the
 * region stay locked instead of becoming editable holes.
 */
function declarationRegionEnd(language: LanguageId, code: string, functionName: string): number {
  const pattern = DECLARATION_LINES[language];
  if (!pattern) return -1;
  let end = -1;
  let offset = 0;
  for (const line of code.split('\n')) {
    if (pattern.test(line) && line.includes(functionName)) end = offset + line.length;
    offset += line.length + 1;
  }
  return end;
}

function merge(spans: LockSpan[]): LockSpan[] {
  const sorted = spans.filter((span) => span.to > span.from).sort((a, b) => a.from - b.from);
  const merged: LockSpan[] = [];
  for (const span of sorted) {
    const last = merged[merged.length - 1];
    if (last && span.from <= last.to) last.to = Math.max(last.to, span.to);
    else merged.push({ ...span });
  }
  return merged;
}

/**
 * Spans of the user's code that cannot be edited: everything outside the
 * entry point's body except the leading imports. The body is the editable
 * region; the signature, the class wrapper and every closing delimiter around
 * it stay read-only.
 */
export function signatureLocks(
  language: LanguageId,
  code: string,
  spec: DriverSpec,
): LockSpan[] {
  if (!code) return [];
  const importsEnd = leadingImportsEnd(code);
  const body = bodySpan(language, code, spec);
  if (body) {
    return merge([
      { from: importsEnd, to: body.from },
      { from: body.to, to: code.length },
    ]);
  }
  const regionEnd = declarationRegionEnd(language, code, entryPointFor(language, spec).name);
  if (regionEnd < 0) return [];
  return [{ from: importsEnd, to: regionEnd }];
}
