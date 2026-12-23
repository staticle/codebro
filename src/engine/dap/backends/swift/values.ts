/**
 * Value reading and a tiny expression evaluator for the Swift debugger.
 *
 * Swift's DWARF has no base types or member layout (that lives in the runtime's
 * metadata), so a variable is a raw address and an optional byte size. Scalars
 * are read from linear memory and printed as signed integers; `evaluate` is a
 * small arithmetic language over the visible locals, not a Swift evaluator.
 */

/** Reads a scalar at `address` and formats it as an integer. */
export function formatScalar(view: DataView, address: number, size: number): string {
  if (address < 0 || address + size > view.byteLength) return '<out of bounds>';
  switch (size) {
    case 1:
      return String(view.getInt8(address));
    case 2:
      return String(view.getInt16(address, true));
    case 8:
      return view.getBigInt64(address, true).toString();
    case 4:
    default:
      return String(view.getInt32(address, true));
  }
}

/** Reads a scalar as a number (for evaluation); 64-bit values are clamped. */
export function readScalar(view: DataView, address: number, size: number): number {
  if (address < 0 || address + size > view.byteLength) return 0;
  switch (size) {
    case 1:
      return view.getInt8(address);
    case 2:
      return view.getInt16(address, true);
    case 8:
      return Number(view.getBigInt64(address, true));
    case 4:
    default:
      return view.getInt32(address, true);
  }
}

/* ------------------------------ expressions ------------------------------ */

type Token = { kind: 'number'; value: number } | { kind: 'name'; value: string } | { kind: 'op'; value: string };

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let pos = 0;
  while (pos < expression.length) {
    const char = expression[pos];
    if (/\s/.test(char)) {
      pos += 1;
      continue;
    }
    if (/[0-9]/.test(char)) {
      const match = /^(0x[0-9a-fA-F]+|[0-9]+(?:\.[0-9]+)?)/.exec(expression.slice(pos));
      if (!match) throw new Error(`Invalid number at ${pos}`);
      tokens.push({ kind: 'number', value: Number(match[0]) });
      pos += match[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(char)) {
      const match = /^[A-Za-z_][A-Za-z0-9_]*/.exec(expression.slice(pos));
      if (!match) throw new Error(`Invalid identifier at ${pos}`);
      tokens.push({ kind: 'name', value: match[0] });
      pos += match[0].length;
      continue;
    }
    if ('+-*/%()'.includes(char)) {
      tokens.push({ kind: 'op', value: char });
      pos += 1;
      continue;
    }
    throw new Error(`Unexpected '${char}' in expression`);
  }
  return tokens;
}

/**
 * Evaluates an arithmetic expression over named values. Throws when the
 * expression is not valid or names something out of scope.
 */
export function evaluateExpression(
  expression: string,
  lookup: (name: string) => number | undefined,
): number {
  const tokens = tokenize(expression);
  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const take = (): Token => {
    const token = tokens[pos];
    if (!token) throw new Error('Unexpected end of expression');
    pos += 1;
    return token;
  };
  const isOp = (value: string): boolean => {
    const token = peek();
    return token?.kind === 'op' && token.value === value;
  };

  const primary = (): number => {
    const token = take();
    if (token.kind === 'number') return token.value;
    if (token.kind === 'name') {
      const value = lookup(token.value);
      if (value === undefined) throw new Error(`Cannot find '${token.value}' in scope`);
      return value;
    }
    if (token.value === '(') {
      const value = additive();
      if (!isOp(')')) throw new Error('Missing closing parenthesis');
      take();
      return value;
    }
    if (token.value === '-') return -primary();
    if (token.value === '+') return primary();
    throw new Error(`Unexpected '${token.value}' in expression`);
  };

  const multiplicative = (): number => {
    let value = primary();
    while (isOp('*') || isOp('/') || isOp('%')) {
      const op = take() as { kind: 'op'; value: string };
      const right = primary();
      if (op.value === '*') value *= right;
      else if (op.value === '/') {
        if (right === 0) throw new Error('Division by zero');
        value = Math.trunc(value / right);
      } else {
        if (right === 0) throw new Error('Division by zero');
        value = Math.trunc(value % right);
      }
    }
    return value;
  };

  const additive = (): number => {
    let value = multiplicative();
    while (isOp('+') || isOp('-')) {
      const op = take() as { kind: 'op'; value: string };
      const right = multiplicative();
      value = op.value === '+' ? value + right : value - right;
    }
    return value;
  };

  const result = additive();
  if (pos !== tokens.length) throw new Error('Unexpected trailing input in expression');
  return result;
}
