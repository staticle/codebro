/**
 * Kotlin source marker insertion.
 *
 * The shipped Kotlin/JS compiler emits no source map and its host exposes no
 * compiler-argument channel, so the debugger derives its line table from
 * marker calls inserted into the Kotlin source before compilation:
 * `__codebroProbe(id)` statements survive compilation in order, and the JS
 * lines that follow them are where the instrumented Kotlin statements start.
 *
 * Markers only go to safe statement boundaries: before lines of a
 * block-bodied `fun` that start a statement at the body's own nesting level.
 * Lines that continue an expression, close a block, belong to a nested block
 * or `when` entry, or follow a control header are skipped, so an insertion
 * never splits a Kotlin statement. Insertion never adds or removes a line, so
 * Kotlin line numbers stay valid afterwards.
 */
export interface KotlinMarker {
  /** 1-based, in insertion order. */
  id: number;
  /** 1-based Kotlin line the marker sits on. */
  line: number;
}

interface KotlinInstrumentation {
  code: string;
  markers: KotlinMarker[];
}

interface Candidate {
  position: number;
  line: number;
}

/* ---------------------------- Kotlin source scan ---------------------------- */

/**
 * End offset of a quoted literal starting at `start`, or the end of the source
 * when it is unterminated. A newline ends a malformed char literal.
 */
function quotedEnd(source: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < source.length) {
    if (source[i] === '\\') {
      i += 2;
      continue;
    }
    if (source[i] === quote) return i + 1;
    if (source[i] === '\n' && quote === "'") return i;
    i++;
  }
  return source.length;
}

function commentEnd(source: string, start: number): number {
  if (source[start + 1] === '/') {
    const newline = source.indexOf('\n', start);
    return newline < 0 ? source.length : newline;
  }
  if (source[start + 1] !== '*') return start;
  const close = source.indexOf('*/', start + 2);
  return close < 0 ? source.length : close + 2;
}

function doubleQuotedEnd(source: string, start: number): number {
  if (!source.startsWith('"""', start)) return quotedEnd(source, start, '"');
  const close = source.indexOf('"""', start + 3);
  return close < 0 ? source.length : close + 3;
}

const LITERAL_ENDERS: Record<string, (source: string, start: number) => number> = {
  '/': commentEnd,
  '"': doubleQuotedEnd,
  "'": (source, start) => quotedEnd(source, start, "'"),
};

/**
 * Comments and literals replaced by spaces, keeping every other offset stable
 * (the same masking the Kotlin harness uses before its structural scans).
 */
function maskKotlin(source: string): string {
  const out = source.split('');
  let i = 0;
  while (i < source.length) {
    const end = LITERAL_ENDERS[source[i]]?.(source, i) ?? i;
    if (end === i) {
      i++;
      continue;
    }
    for (let j = i; j < end; j++) if (out[j] !== '\n') out[j] = ' ';
    i = end;
  }
  return out.join('');
}

const CLOSERS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

/** Offset of the delimiter matching the opener at `open`, or -1. */
function matchingDelimiter(masked: string, open: number): number {
  const opener = masked[open];
  const closer = CLOSERS[opener];
  if (!closer) return -1;
  let depth = 0;
  for (let i = open; i < masked.length; i++) {
    if (masked[i] === opener) depth++;
    else if (masked[i] === closer && --depth === 0) return i;
  }
  return -1;
}

/** Index just past whitespace from `index`. */
function skipSpace(text: string, index: number): number {
  while (index < text.length && /\s/.test(text[index])) index++;
  return index;
}

/** Offset of the parameter list `(` of the `fun` at `index`, or -1. */
function parameterOpen(masked: string, index: number): number {
  let angle = 0;
  for (let i = index; i < masked.length; i++) {
    const char = masked[i];
    if (char === '<') angle++;
    else if (char === '>') angle = Math.max(0, angle - 1);
    else if (char === '(' && angle === 0) return i;
  }
  return -1;
}

/** Net bracket depth change of one masked character. */
function bracketDelta(char: string): number {
  if (char === '(' || char === '[' || char === '{') return 1;
  if (char === ')' || char === ']' || char === '}') return -1;
  return 0;
}

/**
 * Offset of the body `{` after a function's parameter list, or -1 for an
 * expression body (`= …`) and for declarations without one (abstract funs).
 */
function bodyOpen(masked: string, close: number): number {
  let depth = 0;
  for (let i = close + 1; i < masked.length; i++) {
    const char = masked[i];
    if (depth === 0 && char === '{') return i;
    if (depth === 0 && (char === '=' || char === '}')) return -1;
    depth += bracketDelta(char);
  }
  return -1;
}

/** A line ending in one of these is continued by the next one. */
const OPERATOR_END = /(?:[+\-*/%=<>!&|?:.,([{]|->|&&|\|\||\?:|\.\.)$/;

/** Lines whose next line is their controlled body or declaration target. */
const CONTROL_HEADER = /^(?:if|while|for|when)\b/;

/** Lines that continue the previous one instead of starting a statement. */
function leadsContinuation(trimmed: string): boolean {
  return (
    /^[})\]{[([]/.test(trimmed) ||
    /^(?:else|catch|finally|while)\b/.test(trimmed) ||
    /^(?:->|\.|\?\.|\?:)/.test(trimmed)
  );
}

/** Whether a line after `previous` still belongs to the previous statement. */
function continuesAfter(previous: string): boolean {
  const before = previous.trim();
  if (!before) return true;
  if (OPERATOR_END.test(before)) return true;
  if (before.startsWith('@')) return true;
  if (CONTROL_HEADER.test(before) && before.endsWith(')')) return true;
  return /\belse$/.test(before);
}

/** Whether the masked line `[start, end)` can take a marker in front of it. */
function startsStatement(
  masked: string,
  start: number,
  end: number,
  previous: string | null,
): boolean {
  const trimmed = masked.slice(start, end).trim();
  if (!trimmed || leadsContinuation(trimmed)) return false;
  return previous === null || !continuesAfter(previous);
}

/** The `{ … }` body of the function whose `fun` keyword ends at `from`, if any. */
function functionBody(masked: string, from: number): { open: number; end: number } | null {
  const after = skipSpace(masked, from);
  // `fun interface` declares a type, not a body of statements.
  if (masked.startsWith('interface', after)) return null;
  const open = parameterOpen(masked, after);
  if (open < 0) return null;
  const close = matchingDelimiter(masked, open);
  if (close < 0) return null;
  const body = bodyOpen(masked, close);
  if (body < 0) return null;
  const end = matchingDelimiter(masked, body);
  return end < 0 ? null : { open: body, end };
}

/** Adds a marker candidate before every statement line of one function body. */
function scanBody(
  masked: string,
  body: number,
  end: number,
  add: (position: number) => void,
): void {
  let depth = 0;
  let lineStart = body + 1;
  let previous: string | null = null;
  for (let i = body + 1; i <= end; i++) {
    const char = masked[i];
    if (i !== end && char !== '\n') {
      depth += bracketDelta(char);
      continue;
    }
    if (depth === 0 && startsStatement(masked, lineStart, i, previous)) {
      const first = skipSpace(masked, lineStart);
      if (first < i) add(first);
    }
    const text = masked.slice(lineStart, i);
    if (text.trim()) previous = text;
    lineStart = i + 1;
  }
}

/** Every marker position the source allows, in source order. */
function collectCandidates(source: string, masked: string): Candidate[] {
  const candidates: Candidate[] = [];
  const lineOf = (position: number): number => {
    let line = 1;
    for (let i = 0; i < position; i++) if (source[i] === '\n') line++;
    return line;
  };
  const add = (position: number): void => {
    candidates.push({ position, line: lineOf(position) });
  };

  const pattern = /\bfun\b/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(masked))) {
    const body = functionBody(masked, match.index + 3);
    if (body) scanBody(masked, body.open, body.end, add);
  }
  return candidates;
}

/**
 * Inserts probe markers into Kotlin source. `skip` lists Kotlin lines whose
 * markers are left out (the compile retry drops markers the compiler rejects).
 */
export function instrumentKotlinSource(
  source: string,
  skip: ReadonlySet<number> = new Set(),
): KotlinInstrumentation {
  const masked = maskKotlin(source);
  const candidates = collectCandidates(source, masked).filter(
    (candidate) => !skip.has(candidate.line),
  );
  const markers: KotlinMarker[] = [];
  const edits: { position: number; text: string }[] = [];
  for (const candidate of candidates) {
    const id = markers.length + 1;
    markers.push({ id, line: candidate.line });
    edits.push({ position: candidate.position, text: `__codebroProbe(${id}); ` });
  }
  // Candidates are collected per function body, so a nested function's markers
  // can come after its parent's later statements; splice in source order.
  edits.sort((left, right) => left.position - right.position);
  const parts: string[] = [];
  let cursor = 0;
  for (const edit of edits) {
    parts.push(source.slice(cursor, edit.position), edit.text);
    cursor = edit.position;
  }
  parts.push(source.slice(cursor));
  return { code: parts.join(''), markers };
}
