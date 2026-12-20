/**
 * The stdin codec: turns raw LeetCode-style input into typed argument values.
 *
 * Input is a whitespace-separated sequence of values, one per parameter. A
 * value may be a scalar, a quoted string, or a bracketed JSON-ish literal that
 * spans any number of lines (`[1,\n 2,\n 3]`). Values may be labelled
 * (`nums = [2,7]`), and Python spellings (True/False/None, single quotes,
 * tuples, trailing commas) are accepted alongside strict JSON.
 */
import type { ParamSpec } from './types';
import { coerceValue } from './values';

interface StdinToken {
  label?: string;
  value: unknown;
}

interface Scanned {
  value: unknown;
  end: number;
}

/* -------------------------------- Scanning -------------------------------- */

function skipTrivia(text: string, start: number): number {
  let index = start;
  while (index < text.length) {
    const char = text[index];
    if (/\s/.test(char) || char === ',') {
      index++;
      continue;
    }
    if (char === '#' || (char === '/' && text[index + 1] === '/')) {
      const newline = text.indexOf('\n', index);
      index = newline < 0 ? text.length : newline + 1;
      continue;
    }
    break;
  }
  return index;
}

/** A `name =` prefix, without consuming `==`. */
function readLabel(text: string, start: number): { name: string; end: number } | undefined {
  const match = /^([A-Za-z_]\w*)\s*=(?!=)\s*/.exec(text.slice(start));
  if (!match) return undefined;
  return { name: match[1], end: start + match[0].length };
}

function quotedEnd(text: string, start: number): number {
  const quote = text[start];
  let index = start + 1;
  while (index < text.length) {
    if (text[index] === '\\') {
      index += 2;
      continue;
    }
    if (text[index] === quote) return index + 1;
    index++;
  }
  return text.length;
}

function balancedEnd(text: string, start: number): number {
  const open = text[start];
  const close = open === '(' ? ')' : open === '[' ? ']' : '}';
  let depth = 0;
  let index = start;
  while (index < text.length) {
    const char = text[index];
    if (char === '"' || char === "'") {
      index = quotedEnd(text, index);
      continue;
    }
    if (char === open) depth++;
    else if (char === close) {
      depth--;
      if (depth === 0) return index + 1;
    }
    index++;
  }
  return text.length;
}

/* ------------------------------ Loose parsing ------------------------------ */

/** Python-ish keyword spellings, normalized outside quoted text. */
const LOOSE_KEYWORDS: Record<string, string> = {
  true: 'true',
  false: 'false',
  none: 'null',
  nil: 'null',
  undefined: 'null',
};

/**
 * Normalizes keyword spellings, tuple parentheses and trailing commas in one
 * unquoted chunk. Only text between JSON strings is passed here, so a string
 * containing `None` or a comma-bracket pair is never rewritten.
 */
function normalizeChunk(text: string): string {
  return text
    .replace(/\b(?:True|False|None|null|nil|undefined)\b/g, (word) => LOOSE_KEYWORDS[word.toLowerCase()] ?? word)
    .replace(/[()]/g, (char) => (char === '(' ? '[' : ']'))
    .replace(/,\s*([\]}])/g, '$1');
}

/** Single-quoted strings become JSON strings; double-quoted text is copied as-is. */
function normalizeQuotes(text: string): string {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char !== "'") {
      const end = char === '"' ? quotedEnd(text, index) : index + 1;
      out += text.slice(index, end);
      index = end;
      continue;
    }
    const end = quotedEnd(text, index);
    const closed = end > index + 1 && text[end - 1] === "'";
    const inner = text.slice(index + 1, closed ? end - 1 : end);
    out += JSON.stringify(inner.replace(/\\'/g, "'").replace(/\\\\/g, '\\'));
    index = end;
  }
  return out;
}

/** Applies chunk normalization only outside double-quoted strings. */
function normalizeSegments(text: string): string {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const quote = text.indexOf('"', index);
    if (quote < 0) {
      out += normalizeChunk(text.slice(index));
      break;
    }
    out += normalizeChunk(text.slice(index, quote));
    const end = quotedEnd(text, quote);
    out += text.slice(quote, end);
    index = end;
  }
  return out;
}

function normalizeLoose(raw: string): string {
  return normalizeSegments(normalizeQuotes(raw.trim()));
}

/** JSON first, then a Python-friendly normalization, then the raw text. */
function parseLoose(raw: string): unknown {
  const trimmed = raw.trim();
  for (const attempt of [trimmed, normalizeLoose(trimmed)]) {
    try {
      return JSON.parse(attempt) as unknown;
    } catch {
      /* try the next spelling */
    }
  }
  return trimmed;
}

function parseBare(token: string): unknown {
  const lower = token.toLowerCase();
  if (lower === 'true') return true;
  if (lower === 'false') return false;
  if (lower === 'null' || lower === 'none' || lower === 'nil' || lower === 'undefined') return null;
  if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(token)) return Number(token);
  return token;
}

/* -------------------------------- Tokenizing ------------------------------- */

function readValue(text: string, start: number): Scanned {
  const char = text[start];
  if (char === '[' || char === '{' || char === '(') {
    const end = balancedEnd(text, start);
    return { value: parseLoose(text.slice(start, end)), end };
  }
  if (char === '"' || char === "'") {
    const end = quotedEnd(text, start);
    return { value: parseLoose(text.slice(start, end)), end };
  }
  const match = /^[^\s,]+/.exec(text.slice(start));
  const token = match ? match[0] : text.slice(start);
  return { value: parseBare(token), end: start + token.length };
}

/** Splits stdin into labelled or positional values, keeping multiline literals whole. */
function tokenize(text: string): StdinToken[] {
  const tokens: StdinToken[] = [];
  let index = 0;
  while (index < text.length) {
    index = skipTrivia(text, index);
    if (index >= text.length) break;
    const label = readLabel(text, index);
    if (label) index = skipTrivia(text, label.end);
    if (index >= text.length) {
      tokens.push({ label: label?.name, value: '' });
      break;
    }
    const scanned = readValue(text, index);
    tokens.push({ label: label?.name, value: scanned.value });
    index = scanned.end;
  }
  return tokens;
}

/* --------------------------------- Parsing --------------------------------- */

function missingValue(param: ParamSpec): Error {
  return new Error(
    `stdin is missing a value for "${param.name}" (${param.type}). ` +
      'Provide one value per parameter, separated by whitespace or newlines, ' +
      'or label them like `nums = [2,7,11,15]`.',
  );
}

/**
 * Parses raw stdin into one typed argument per parameter.
 *
 * Labeled values win over positional ones, extra bare words after the last
 * parameter are folded into a trailing string (so unquoted strings with spaces
 * work), and every value is coerced to its declared type.
 */
export function parseStdinArgs(text: string, params: ParamSpec[]): unknown[] {
  const tokens = tokenize(text);
  if (!params.length) return tokens.map((token) => token.value);

  const labeled = new Map<string, unknown>();
  for (const token of tokens) {
    if (token.label) labeled.set(token.label, token.value);
  }
  const positional = tokens.filter((token) => !token.label).map((token) => token.value);

  const raw: unknown[] = [];
  let position = 0;
  for (const param of params) {
    if (labeled.has(param.name)) {
      raw.push(labeled.get(param.name));
      continue;
    }
    if (position >= positional.length) throw missingValue(param);
    raw.push(positional[position++]);
  }

  const last = params[params.length - 1];
  if (position < positional.length && last.type === 'string') {
    const rest = positional.slice(position).map(String).join(' ');
    raw[raw.length - 1] = `${String(raw[raw.length - 1])} ${rest}`.trim();
  }

  return params.map((param, index) => coerceValue(param.type, raw[index]));
}
