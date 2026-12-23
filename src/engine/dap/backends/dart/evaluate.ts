/**
 * A small Dart expression evaluator for the debugger's stopped frame.
 *
 * There is no in-page Dart expression compiler: the shipped compiler compiles
 * whole libraries only. So expressions are parsed here and resolved against
 * the frame's live values: primitives use JavaScript operators (Dart int,
 * double, bool and String are the same JS values), and everything else goes
 * through the DDC runtime's dynamic dispatch (`callInstanceMethod`, the
 * debugger's REPL `dsend`), so `nums.elementAt(2)` is a real Dart call.
 *
 * Supported: literals, names, parentheses, unary `- ! ~`, the usual binary
 * operators, `?:`, property reads, indexing and method calls. Not supported:
 * assignments, string interpolation, closures, `is`/`as`, cascades.
 */
import { isDartPrimitive } from './values';

/** What the evaluator needs from one stopped frame. */
export interface DartFrameServices {
  /** The value of a local or parameter; throws when the name is unknown. */
  lookup(name: string): unknown;
  /** Dart dynamic dispatch: `receiver.name(args)`. */
  callMethod(receiver: unknown, name: string, args: unknown[]): unknown;
  /** Dart indexing: `receiver[index]`. */
  getIndex(receiver: unknown, index: unknown): unknown;
  /** Dart property read: `receiver.name` (fields, getters and `length`). */
  getProperty(receiver: unknown, name: string): unknown;
}

type Token =
  | { kind: 'number'; value: number }
  | { kind: 'string'; value: string }
  | { kind: 'ident'; value: string }
  | { kind: 'punct'; value: string };

const MULTI_CHAR_OPERATORS = ['~/', '||', '&&', '==', '!=', '<=', '>='];
const SINGLE_CHAR_OPERATORS = '+-*/%<>!~?:()[],.';

interface Consumed {
  token: Token;
  length: number;
}

function readNumber(text: string, index: number): Consumed {
  const match = /^[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(index));
  if (!match) throw new Error(`Invalid number at '${text.slice(index)}'`);
  return { token: { kind: 'number', value: Number(match[0]) }, length: match[0].length };
}

function readIdentifier(text: string, index: number): Consumed {
  const match = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(text.slice(index))!;
  return { token: { kind: 'ident', value: match[0] }, length: match[0].length };
}

function readOperator(text: string, index: number): Consumed {
  const multi = MULTI_CHAR_OPERATORS.find((operator) => text.startsWith(operator, index));
  if (multi) return { token: { kind: 'punct', value: multi }, length: multi.length };
  const char = text[index];
  if (SINGLE_CHAR_OPERATORS.includes(char)) {
    return { token: { kind: 'punct', value: char }, length: 1 };
  }
  throw new Error(`Unsupported character '${char}' in the expression`);
}

/** One token and how much of the text it consumed. */
function readToken(text: string, index: number): Consumed {
  const char = text[index];
  if (/[0-9]/.test(char)) return readNumber(text, index);
  if (char === '"' || char === "'") {
    const [value, length] = readString(text.slice(index), char);
    return { token: { kind: 'string', value }, length };
  }
  if (/[A-Za-z_$]/.test(char)) return readIdentifier(text, index);
  return readOperator(text, index);
}

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < text.length) {
    if (/\s/.test(text[index])) {
      index++;
      continue;
    }
    const { token, length } = readToken(text, index);
    tokens.push(token);
    index += length;
  }
  return tokens;
}

const ESCAPES: Record<string, string> = {
  n: '\n',
  r: '\r',
  t: '\t',
  b: '\b',
  f: '\f',
  v: '\v',
  0: '\0',
  '\\': '\\',
  "'": "'",
  '"': '"',
  $: '$',
};

/** Reads one quoted Dart string; returns its value and the consumed length. */
function readString(text: string, quote: string): [string, number] {
  let value = '';
  let index = 1;
  while (index < text.length) {
    const char = text[index];
    if (char === quote) return [value, index + 1];
    if (char === '\\') {
      const escape = text[index + 1];
      value += ESCAPES[escape] ?? escape;
      index += 2;
      continue;
    }
    if (char === '$') {
      throw new Error('String interpolation is not supported in the debugger');
    }
    value += char;
    index++;
  }
  throw new Error('Unterminated string literal');
}

type Node =
  | { kind: 'number'; value: number }
  | { kind: 'string'; value: string }
  | { kind: 'literal'; value: unknown }
  | { kind: 'name'; name: string }
  | { kind: 'unary'; op: string; operand: Node }
  | { kind: 'binary'; op: string; left: Node; right: Node }
  | { kind: 'conditional'; condition: Node; whenTrue: Node; whenFalse: Node }
  | { kind: 'property'; receiver: Node; name: string }
  | { kind: 'index'; receiver: Node; index: Node }
  | { kind: 'method'; receiver: Node; name: string; args: Node[] }
  | { kind: 'call'; callee: Node; args: Node[] };

const PRECEDENCE: string[][] = [
  ['||'],
  ['&&'],
  ['==', '!='],
  ['<', '<=', '>', '>='],
  ['+', '-'],
  ['*', '/', '%', '~/'],
];

class Parser {
  private readonly tokens: Token[];
  private index = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Node {
    const node = this.expression();
    if (this.index < this.tokens.length) {
      throw new Error(`Unexpected '${this.tokenText(this.tokens[this.index])}' in the expression`);
    }
    return node;
  }

  private tokenText(token: Token): string {
    return token.kind === 'string' ? `"${token.value}"` : String(token.value);
  }

  private peek(): Token | undefined {
    return this.tokens[this.index];
  }

  private matchPunct(value: string): boolean {
    const token = this.peek();
    if (token?.kind !== 'punct' || token.value !== value) return false;
    this.index++;
    return true;
  }

  private expectPunct(value: string): void {
    if (!this.matchPunct(value)) throw new Error(`Expected '${value}' in the expression`);
  }

  private expression(): Node {
    const condition = this.binary(0);
    if (!this.matchPunct('?')) return condition;
    const whenTrue = this.expression();
    this.expectPunct(':');
    const whenFalse = this.expression();
    return { kind: 'conditional', condition, whenTrue, whenFalse };
  }

  private binary(level: number): Node {
    if (level >= PRECEDENCE.length) return this.unary();
    const operators = PRECEDENCE[level];
    let left = this.binary(level + 1);
    for (;;) {
      const token = this.peek();
      if (token?.kind !== 'punct' || !operators.includes(token.value)) return left;
      this.index++;
      left = { kind: 'binary', op: token.value, left, right: this.binary(level + 1) };
    }
  }

  private unary(): Node {
    const token = this.peek();
    if (token?.kind === 'punct' && ['-', '!', '~'].includes(token.value)) {
      this.index++;
      return { kind: 'unary', op: token.value, operand: this.unary() };
    }
    return this.postfix();
  }

  private postfix(): Node {
    let node = this.primary();
    for (;;) {
      if (this.matchPunct('.')) {
        const name = this.identifier();
        if (this.matchPunct('(')) node = { kind: 'method', receiver: node, name, args: this.arguments() };
        else node = { kind: 'property', receiver: node, name };
        continue;
      }
      if (this.matchPunct('[')) {
        const index = this.expression();
        this.expectPunct(']');
        node = { kind: 'index', receiver: node, index };
        continue;
      }
      if (this.matchPunct('(')) {
        node = { kind: 'call', callee: node, args: this.arguments() };
        continue;
      }
      return node;
    }
  }

  private arguments(): Node[] {
    const args: Node[] = [];
    if (this.matchPunct(')')) return args;
    do {
      args.push(this.expression());
    } while (this.matchPunct(','));
    this.expectPunct(')');
    return args;
  }

  private identifier(): string {
    const token = this.peek();
    if (token?.kind !== 'ident') throw new Error('Expected a name after the dot');
    this.index++;
    return token.value;
  }

  private primary(): Node {
    const token = this.peek();
    if (!token) throw new Error('The expression is incomplete');
    this.index++;
    if (token.kind === 'number') return { kind: 'number', value: token.value };
    if (token.kind === 'string') return { kind: 'string', value: token.value };
    if (token.kind === 'ident') {
      if (token.value === 'true') return { kind: 'literal', value: true };
      if (token.value === 'false') return { kind: 'literal', value: false };
      if (token.value === 'null') return { kind: 'literal', value: null };
      return { kind: 'name', name: token.value };
    }
    if (token.value === '(') {
      const node = this.expression();
      this.expectPunct(')');
      return node;
    }
    throw new Error(`Unexpected '${token.value}' in the expression`);
  }
}

/** Dart's `%` is the Euclidean modulo, not JavaScript's remainder. */
function dartModulo(left: number, right: number): number {
  return ((left % right) + right) % right;
}

type PrimitiveOperator = (left: unknown, right: unknown) => unknown;

/** Dart's operators on the JS values Dart primitives are represented by. */
const PRIMITIVE_OPERATORS: Record<string, PrimitiveOperator> = {
  '+': (left, right) => (left as string) + (right as string),
  '-': (left, right) => (left as number) - (right as number),
  '*': (left, right) => (left as number) * (right as number),
  '/': (left, right) => (left as number) / (right as number),
  '%': (left, right) => dartModulo(left as number, right as number),
  '~/': (left, right) => Math.trunc((left as number) / (right as number)),
  '==': (left, right) => left === right,
  '!=': (left, right) => left !== right,
  '<': (left, right) => (left as number) < (right as number),
  '<=': (left, right) => (left as number) <= (right as number),
  '>': (left, right) => (left as number) > (right as number),
  '>=': (left, right) => (left as number) >= (right as number),
};

function applyPrimitiveOperator(op: string, left: unknown, right: unknown): unknown {
  const apply = PRIMITIVE_OPERATORS[op];
  if (!apply) throw new Error(`Unsupported operator '${op}'`);
  return apply(left, right);
}

function evaluateUnary(node: Extract<Node, { kind: 'unary' }>, frame: DartFrameServices): unknown {
  const value = evaluateNode(node.operand, frame);
  if (node.op === '!') return !value;
  if (node.op === '~') return ~(value as number);
  if (isDartPrimitive(value)) return -(value as number);
  return frame.callMethod(value, 'unary-', []);
}

function evaluateBinary(node: Extract<Node, { kind: 'binary' }>, frame: DartFrameServices): unknown {
  // Dart's && and || short-circuit and yield the operand, like JavaScript.
  const left = evaluateNode(node.left, frame);
  if (node.op === '&&') return Boolean(left) ? evaluateNode(node.right, frame) : left;
  if (node.op === '||') return Boolean(left) ? left : evaluateNode(node.right, frame);
  const right = evaluateNode(node.right, frame);
  if (isDartPrimitive(left) && isDartPrimitive(right)) {
    return applyPrimitiveOperator(node.op, left, right);
  }
  return frame.callMethod(left, node.op, [right]);
}

/** Properties, indexing, method calls and closure calls, all on a value. */
function evaluateAccess(
  node: Extract<Node, { kind: 'property' | 'index' | 'method' | 'call' }>,
  frame: DartFrameServices,
): unknown {
  const argsOf = (args: Node[]): unknown[] => args.map((arg) => evaluateNode(arg, frame));
  switch (node.kind) {
    case 'property':
      return frame.getProperty(evaluateNode(node.receiver, frame), node.name);
    case 'index':
      return frame.getIndex(evaluateNode(node.receiver, frame), evaluateNode(node.index, frame));
    case 'method':
      return frame.callMethod(evaluateNode(node.receiver, frame), node.name, argsOf(node.args));
    case 'call':
      return frame.callMethod(evaluateNode(node.callee, frame), 'call', argsOf(node.args));
  }
}

function evaluateNode(node: Node, frame: DartFrameServices): unknown {
  if (node.kind === 'number' || node.kind === 'string' || node.kind === 'literal') {
    return node.value;
  }
  if (node.kind === 'name') return frame.lookup(node.name);
  if (node.kind === 'unary') return evaluateUnary(node, frame);
  if (node.kind === 'binary') return evaluateBinary(node, frame);
  if (node.kind === 'conditional') {
    return Boolean(evaluateNode(node.condition, frame))
      ? evaluateNode(node.whenTrue, frame)
      : evaluateNode(node.whenFalse, frame);
  }
  return evaluateAccess(node, frame);
}

/** Parses and evaluates one Dart expression against a stopped frame. */
export function evaluateDartExpression(expression: string, frame: DartFrameServices): unknown {
  return evaluateNode(new Parser(tokenize(expression)).parse(), frame);
}
