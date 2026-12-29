/** Recursion visualisations: call trees, unwinding and backtracking. */
import type { DsaField, DsaFieldValues, DsaObject, DsaOptions, DsaSpec, DsaStep } from '../types';
import { fieldText, fieldNumbers } from '../types';
import { circle, gridRects, line, STAGE_H, track } from '../steps';

/** A call chain drawn top-down: frames stacked vertically, joined by edges. */
function callChain(labels: string[], tinted: number[] = [], tint: DsaObject['highlight'] = 'gold'): DsaObject[] {
  const out: DsaObject[] = [];
  // Fit the chain to the stage: spacing and frame size shrink as the chain
  // grows, so even a 9-deep word trace stays on the canvas.
  const spacing = labels.length > 1 ? Math.min(96, Math.floor((STAGE_H - 100) / (labels.length - 1))) : 96;
  const radius = Math.min(40, Math.max(16, Math.floor(spacing / 2) - 4));
  labels.forEach((label, index) => {
    const y = 56 + index * spacing;
    if (index > 0) out.push(line(`ce${index}`, 480, y - spacing + radius, 480, y - radius));
    out.push(circle(`cf${index}`, 480, y, radius, { label, highlight: tinted.includes(index) ? tint : null }));
  });
  return out;
}

/* ----------------------------- factorial --------------------------------- */

const FACT_FIELD: DsaField = {
  id: 'n',
  label: 'n',
  placeholder: '4',
  fallback: '4',
  numeric: true,
};

/**
 * The whole descent and unwind for `n`, generated rather than frozen: the chain
 * is fact(n) down to the base case, then the values multiply back up. Clamped
 * to 8 so the frames still fit the stage — 9! overflows a double anyway.
 */
function factTrace(raw: string): DsaStep[] {
  const n = Math.min(Math.max(Math.trunc(Number(raw) || 4), 1), 8);
  const descent = Array.from({ length: n }, (_, i) => `fact(${n - i})`);
  const t = track(callChain(descent));
  t.say(`fact(${n}) cannot return until fact(${n - 1}) does: the call tree is a chain, each frame waiting on the next.`);
  t.replaceAll(callChain([...descent.slice(0, -1), `fact(1) = 1`], [n - 1]));
  t.say('Base case: fact(1) = 1 — the recursion stops here.');
  // Unwind: frame i holds fact(n - i), so the values count back down to 1.
  const values = descent.map((_, i) => String(factorial(n - i)));
  t.replaceAll(callChain(values, descent.map((_, i) => i), 'green'));
  t.say(`Values unwind upward: ${values.slice().reverse().join(' · ')} = ${factorial(n)}.`);
  return t.steps;
}

function factorial(n: number): number {
  let out = 1;
  for (let i = 2; i <= n; i += 1) out *= i;
  return out;
}

export const recFact: DsaSpec = {
  id: 'rec-fact',
  title: 'Recursive factorial',
  category: 'Recursion',
  blurb: 'Each call waits on the next; the base case stops the descent and values unwind.',
  complexity: [
    ['time', 'O(n)'],
    ['stack depth', 'O(n)'],
  ],
  fields: [FACT_FIELD],
  operations: [
    {
      id: 'trace',
      label: 'Trace fact(n)',
      code: 'fact(n) = n <= 1 ? 1 : n * fact(n - 1);',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, f: DsaFieldValues) => factTrace(fieldText(f, FACT_FIELD)),
    },
  ],
  quiz: [
    {
      question: 'How many frames are live at the deepest point of fact(4)?',
      options: ['1', '4', '24'],
      answer: 1,
      explanation: 'fact(4), fact(3), fact(2) and fact(1) are all on the call stack before the base case fires.',
    },
  ],
  initial: { objects: callChain(['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)']), caption: 'Call chain for fact(4).', opId: 0 },
};

/* ------------------------------ reverse ---------------------------------- */

const WORD_FIELD: DsaField = {
  id: 'word',
  label: 'Word',
  placeholder: 'abcd',
  fallback: 'abcd',
};

/**
 * The tail-slicing descent for an arbitrary word: frame i holds `rev(word[i:])`,
 * and unwinding prepends one character per frame.
 */
function revTrace(raw: string): DsaStep[] {
  const word = fieldText({ word: raw }, WORD_FIELD).slice(0, 8);
  const tails = Array.from({ length: word.length + 1 }, (_, i) => word.slice(i));
  const labels = tails.map((tail) => `rev("${tail}")`);
  const t = track(callChain(labels));
  t.say(`rev(s) = rev(s[1:]) + s[0]: every frame must wait for the tail before it can prepend.`);
  t.replaceAll(callChain([...labels.slice(0, -1), 'rev("") = ""'], [labels.length - 1]));
  t.say('Base case: the empty string reverses to itself.');
  const values = tails.map((tail) => tail.split('').reverse().join(''));
  t.replaceAll(callChain(values, values.map((_, i) => i), 'green'));
  t.say(`Unwinding prepends one character per frame: ${values.slice(0, -1).join(', ')} → "${word.split('').reverse().join('')}".`);
  return t.steps;
}

export const recReverse: DsaSpec = {
  id: 'rec-reverse',
  title: 'Recursive reverse',
  category: 'Recursion',
  blurb: 'Reverse the tail first, then prepend the head — the result assembles on the way back up.',
  complexity: [
    ['time', 'O(n)'],
    ['stack depth', 'O(n)'],
  ],
  fields: [WORD_FIELD],
  operations: [
    {
      id: 'trace',
      label: 'Trace rev(word)',
      code: 'rev(s) = s == "" ? "" : rev(s[1:]) + s[0];',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, f: DsaFieldValues) => revTrace(f.word ?? ''),
    },
  ],
  quiz: [
    {
      question: 'What does rev("abcd") return?',
      options: ['abcd', 'dcba', 'adcba'],
      answer: 1,
      explanation: 'Each unwinding frame prepends its head character to the reversed tail, yielding dcba.',
    },
  ],
  initial: { objects: callChain(['rev("abcd")', 'rev("bcd")', 'rev("cd")', 'rev("d")', 'rev("")']), caption: 'Call chain for rev("abcd").', opId: 0 },
};

/* ------------------------------- queens ---------------------------------- */

const SIZE_FIELD: DsaField = {
  id: 'size',
  label: 'Board size',
  placeholder: '4',
  fallback: '4',
  numeric: true,
};

function board(size = 4): DsaObject[] {
  // Scale the cells so an 8×8 board still fits the stage height.
  const gap = 6;
  const cell = Math.min(60, Math.floor((STAGE_H - 90 - gap * (size - 1)) / size));
  return gridRects(size, size, { x0: 350, y0: 70, cellW: cell, cellH: cell, gap });
}

/**
 * Run real backtracking for `size` and narrate every placement and undo. The
 * board is capped at 8 — beyond that the cell grid stops fitting the stage.
 */
function queensTrace(size: number): DsaStep[] {
  const n = Math.min(Math.max(Math.trunc(size) || 4, 1), 8);
  const t = track(board(n));
  t.say(`Place one queen per row; each candidate must dodge the columns and diagonals above. Solving ${n}×${n}.`);
  const cols: number[] = [];
  const clashes = (row: number, col: number) =>
    cols.some((other, r) => other === col || Math.abs(other - col) === Math.abs(r - row));
  let solved = false;
  const place = (row: number): boolean => {
    if (row === n) return true;
    for (let col = 0; col < n; col += 1) {
      const id = `g${row}-${col}`;
      if (clashes(row, col)) {
        t.mark(id, { label: '×', highlight: 'red' });
        t.say(`Row ${row}, column ${col} clashes — prune without recursing.`);
        t.mark(id, { label: '', highlight: null });
        continue;
      }
      cols.push(col);
      t.mark(id, { label: 'Q', highlight: 'green' });
      t.say(`Row ${row}: queen at column ${col}.`);
      if (place(row + 1)) return true;
      cols.pop();
      t.mark(id, { label: '', highlight: null });
      t.say(`Row ${row + 1} has no safe column — undo the queen at (${row}, ${col}) and try the next.`);
    }
    return false;
  };
  solved = place(0);
  t.say(
    solved
      ? `Solved: [${cols.join(', ')}] places ${n} queens with no attacks.`
      : `No solution for ${n}×${n} — n = 2 and n = 3 are the exceptions.`,
  );
  return t.steps;
}

export const recQueens: DsaSpec = {
  id: 'rec-queens',
  title: 'N-queens backtracking',
  category: 'Recursion',
  blurb: 'Place a queen per row, prune clashes immediately and undo on a dead end.',
  complexity: [
    ['time', 'O(n!) worst case'],
    ['space', 'O(n)'],
  ],
  fields: [SIZE_FIELD],
  operations: [
    {
      id: 'solve',
      label: 'Solve n×n',
      code: 'for col: if (safe(r, col)) { place; solve(r+1) || remove; }',
      demo: (_v: number[], _b: DsaObject[], _o: DsaOptions, f: DsaFieldValues) =>
        queensTrace(fieldNumbers(f, SIZE_FIELD)[0] ?? 4),
    },
  ],
  quiz: [
    {
      question: 'What happens when a placement clashes?',
      options: ['The whole search restarts', 'The placement is undone and the next column is tried', 'The queen is removed from row 0'],
      answer: 1,
      explanation: 'Backtracking undoes only the conflicting placement and advances the current row to its next candidate.',
    },
  ],
  initial: { objects: board(), caption: 'Empty 4×4 board.', opId: 0 },
};

export const RECURSION_SPECS: DsaSpec[] = [recFact, recReverse, recQueens];