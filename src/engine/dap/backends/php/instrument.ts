/**
 * Line-preserving PHP instrumentation for the wasm debugger.
 *
 * The vendored php-wasm build has no Xdebug (see `backend.ts`), so the
 * debugger creates its own stop points: after every statement, at block and
 * function entry, and before `return`, it inserts a probe call on the very
 * same source line. The probe runs in the user's scope, so it can hand the
 * current locals and call stack to the JS hook; the hook decides whether the
 * probe becomes a DAP stop.
 *
 * Inserted text never contains a newline, so a line number in the instrumented
 * program is exactly the line number the user sees. The returned `stopLines`
 * are the lines a probe can report, which lets the backend verify breakpoints
 * against real statements instead of accepting every line.
 *
 * Tokens come from the runtime's own tokenizer (`pib_tokenize`), so strings,
 * heredocs, comments and interpolation are recognized by PHP itself rather
 * than by a hand-written scanner.
 */

/** One PHP token as `pib_tokenize` serializes it: raw text or [id, text, line]. */
type PhpToken = string | [number, string, number];

interface InstrumentedProgram {
  /** Source with probes inserted; line numbers match the input exactly. */
  code: string;
  /** Source lines a probe can stop on, ascending. */
  stopLines: number[];
}

/** Global PHP function the probes call; defined by the preamble. */
const PROBE = '__codebro_probe';

type FrameKind = 'class' | 'code' | 'hooks' | 'match' | 'interp' | 'switch';

interface Frame {
  kind: FrameKind;
  /** A switch body only accepts probes after its first case/default. */
  seenCase?: boolean;
}

/** Alternative-syntax terminators: a statement may not precede them. */
const BLOCK_END_KEYWORDS = new Set([
  'else',
  'elseif',
  'endif',
  'endfor',
  'endforeach',
  'endwhile',
  'endswitch',
  'enddeclare',
]);

function textOf(token: PhpToken): string {
  return typeof token === 'string' ? token : token[1];
}

/**
 * Whitespace, comments and doc comments. `#[` starts an attribute, not a
 * comment, so it is not trivia.
 */
function isTrivia(token: PhpToken): boolean {
  const text = textOf(token);
  if (/^\s+$/.test(text)) return true;
  if (text.startsWith('//') || text.startsWith('/*')) return true;
  return text.startsWith('#') && !text.startsWith('#[');
}

/**
 * Parses `pib_tokenize`'s serialized token list. The runtime occasionally
 * leaves trailing bytes after the JSON array, so the longest parseable prefix
 * ending at a closing bracket wins.
 */
export function parsePhpTokens(serialized: string): PhpToken[] | null {
  for (let end = serialized.length; end > 0; end--) {
    const last = serialized[end - 1];
    if (last !== ']' && last !== '}') continue;
    try {
      const parsed = JSON.parse(serialized.slice(0, end)) as unknown;
      if (Array.isArray(parsed)) return parsed as PhpToken[];
    } catch {
      // Not the end of the JSON value yet; keep trimming.
    }
  }
  return null;
}

/** The line each token starts on; single-character tokens inherit the last one. */
function deriveLines(tokens: PhpToken[]): number[] {
  const lines = new Array<number>(tokens.length).fill(1);
  let current = 1;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (typeof token !== 'string' && token[2] > 0) current = token[2];
    lines[i] = current;
  }
  return lines;
}

/** For each token, the line of the next significant token (0 when none). */
function deriveNextLines(tokens: PhpToken[], lines: number[]): number[] {
  const next = new Array<number>(tokens.length).fill(0);
  let upcoming = 0;
  for (let i = tokens.length - 1; i >= 0; i--) {
    next[i] = upcoming;
    if (!isTrivia(tokens[i])) upcoming = lines[i];
  }
  return next;
}

/** For each token, the lowercased text of the next significant token ('' when none). */
function deriveNextTexts(tokens: PhpToken[]): string[] {
  const next = new Array<string>(tokens.length).fill('');
  let upcoming = '';
  for (let i = tokens.length - 1; i >= 0; i--) {
    next[i] = upcoming;
    if (!isTrivia(tokens[i])) upcoming = textOf(tokens[i]).toLowerCase();
  }
  return next;
}

/** Index of the first significant token at or after `from`, or -1. */
function nextSignificant(tokens: PhpToken[], from: number): number {
  for (let i = from; i < tokens.length; i++) {
    if (!isTrivia(tokens[i])) return i;
  }
  return -1;
}

/** Index of the `;` or `{` that ends the statement starting at `start`. */
function statementEnd(tokens: PhpToken[], start: number): number | null {
  let paren = 0;
  for (let i = start; i < tokens.length; i++) {
    const text = textOf(tokens[i]);
    if (text === '(') paren++;
    else if (text === ')') paren--;
    else if (paren === 0 && (text === ';' || text === '{')) return i;
  }
  return null;
}

/**
 * Index of the token the preamble is inserted after. Normally the open tag,
 * but `declare(strict_types=1)` must stay the first statement and a namespace
 * declaration must precede any other code, so the preamble moves behind them.
 */
function preambleInsertion(tokens: PhpToken[]): number {
  let position = 0;
  while (position < tokens.length && isTrivia(tokens[position])) position++;
  if (position < tokens.length && textOf(tokens[position]).startsWith('<?')) position++;

  for (;;) {
    const start = nextSignificant(tokens, position);
    if (start < 0) return position - 1;
    const keyword = textOf(tokens[start]).toLowerCase();
    if (keyword !== 'declare' && keyword !== 'namespace') return position - 1;
    const end = statementEnd(tokens, start);
    if (end === null) return position - 1;
    position = end + 1;
  }
}

function isMemberAccess(previous: string): boolean {
  return previous === '::' || previous === '->' || previous === '?->';
}

/**
 * Walks the token stream once, tracking what kind of PHP construct each brace
 * belongs to. The state is the whole point of the class: probes may only be
 * inserted where a statement is legal, and PHP's grammar has several brace
 * contexts (class bodies, property-hook lists, match arms, string
 * interpolation, switch bodies) where one is not.
 */
class PhpInstrumenter {
  private readonly tokens: PhpToken[];
  private readonly preamble: string;
  private readonly lines: number[];
  private readonly nextLines: number[];
  private readonly nextTexts: string[];
  private readonly insertAfter: number;

  private readonly out: string[] = [];
  private readonly stopLines = new Set<number>();
  private readonly stack: Frame[] = [];
  private readonly parenHeads: string[] = [];
  private paren = 0;
  private pendingClass = false;
  private pendingMatch = false;
  private pendingSwitch = false;
  /** A `function` keyword seen directly in a class body marks its `{` as a method body. */
  private classMemberFunction = false;
  private previous = '';

  constructor(tokens: PhpToken[], preamble: string) {
    this.tokens = tokens;
    this.preamble = preamble;
    this.lines = deriveLines(tokens);
    this.nextLines = deriveNextLines(tokens, this.lines);
    this.nextTexts = deriveNextTexts(tokens);
    this.insertAfter = preambleInsertion(tokens);
  }

  run(): InstrumentedProgram {
    for (let index = 0; index < this.tokens.length; index++) this.visit(index);
    return {
      code: this.out.join(''),
      stopLines: [...this.stopLines].sort((a, b) => a - b),
    };
  }

  private visit(index: number): void {
    const token = this.tokens[index];
    const text = textOf(token);
    if (isTrivia(token)) {
      this.out.push(text);
      return;
    }
    if (this.isReturnStatement(text)) {
      this.probe(this.lines[index]);
      this.out.push(' ');
    }
    this.out.push(text);

    if (text.startsWith('<?')) {
      this.openTag(index);
      return;
    }

    const probeAfterBrace = this.updateState(token, text, index);
    this.insertProbes(index, probeAfterBrace);
    this.previous = text;
  }

  private openTag(index: number): void {
    if (index === this.insertAfter) {
      this.out.push(this.preamble);
      this.probe(this.nextLines[index] || this.lines[index]);
    }
    this.previous = textOf(this.tokens[index]);
  }

  private isReturnStatement(text: string): boolean {
    return text.toLowerCase() === 'return' && this.paren === 0 && this.atCode();
  }

  private top(): Frame | undefined {
    return this.stack[this.stack.length - 1];
  }

  private atCode(): boolean {
    const frame = this.top();
    return !frame || frame.kind === 'code' || (frame.kind === 'switch' && frame.seenCase === true);
  }

  private probe(line: number): void {
    if (line <= 0) return;
    this.stopLines.add(line);
    this.out.push(
      `if (${PROBE}(${line})) { ${PROBE}(${line}, get_defined_vars(), debug_backtrace()); }`,
    );
  }

  /** Applies one token to the tracking state; returns whether its brace opened a code block. */
  private updateState(token: PhpToken, text: string, index: number): boolean {
    if (text === '(' || text === ')') {
      this.trackParens(text);
      return false;
    }
    if (typeof token !== 'string' && (text === '{' || text === '${')) {
      // Interpolation inside a string: `"{$x}"` and `"${x}"` use their own tokens.
      this.stack.push({ kind: 'interp' });
      return false;
    }
    if (text === '{') return this.openBrace();
    if (text === '}') {
      this.stack.pop();
      return false;
    }
    if (text === ';') {
      this.closeStatement(index);
      return false;
    }
    if (text === ':') {
      this.clearPending();
      return false;
    }
    this.trackKeyword(text.toLowerCase());
    return false;
  }

  private trackParens(text: string): void {
    if (text === '(') {
      this.paren++;
      this.parenHeads.push(this.previous);
      return;
    }
    this.paren = Math.max(0, this.paren - 1);
    const head = this.parenHeads.pop() ?? '';
    if (head === 'match') this.pendingMatch = true;
    else if (head === 'switch') this.pendingSwitch = true;
  }

  private openBrace(): boolean {
    if (this.pendingMatch) {
      this.stack.push({ kind: 'match' });
      this.pendingMatch = false;
    } else if (this.pendingSwitch) {
      this.stack.push({ kind: 'switch', seenCase: false });
      this.pendingSwitch = false;
    } else if (this.pendingClass) {
      this.stack.push({ kind: 'class' });
      this.pendingClass = false;
    } else if (this.top()?.kind === 'class') {
      // A method body or a property-hook list inside a class declaration.
      this.stack.push({ kind: this.classMemberFunction ? 'code' : 'hooks' });
    } else {
      this.stack.push({ kind: 'code' });
    }
    this.classMemberFunction = false;
    return this.top()?.kind === 'code';
  }

  private closeStatement(index: number): void {
    this.pendingClass = false;
    const frame = this.top();
    if (frame?.kind === 'class') this.classMemberFunction = false;
    if (
      this.paren === 0 &&
      index !== this.insertAfter &&
      !BLOCK_END_KEYWORDS.has(this.nextTexts[index]) &&
      (!frame || frame.kind === 'code' || (frame.kind === 'switch' && frame.seenCase))
    ) {
      this.probe(this.nextLines[index] || this.lines[index]);
    }
    this.clearPending();
  }

  private trackKeyword(lower: string): void {
    if ((lower === 'case' || lower === 'default') && this.top()?.kind === 'switch') {
      const frame = this.top();
      if (frame) frame.seenCase = true;
      return;
    }
    if (lower === 'function' && this.top()?.kind === 'class') {
      this.classMemberFunction = true;
      return;
    }
    if (
      (lower === 'class' || lower === 'interface' || lower === 'trait' || lower === 'enum') &&
      !isMemberAccess(this.previous)
    ) {
      this.pendingClass = true;
    }
  }

  private clearPending(): void {
    // `switch (...) :` uses the alternative syntax, so a later `{` is not the
    // switch body; the same protects a stray `match` from mispairing.
    this.pendingMatch = false;
    this.pendingSwitch = false;
  }

  private insertProbes(index: number, probeAfterBrace: boolean): void {
    if (index === this.insertAfter) {
      this.out.push(this.preamble);
      this.probe(this.nextLines[index] || this.lines[index]);
      return;
    }
    if (probeAfterBrace) this.probe(this.nextLines[index] || this.lines[index]);
  }
}

/** Instruments a token stream; `preamble` must not contain a newline. */
export function instrumentPhp(tokens: PhpToken[], preamble: string): InstrumentedProgram {
  return new PhpInstrumenter(tokens, preamble).run();
}
