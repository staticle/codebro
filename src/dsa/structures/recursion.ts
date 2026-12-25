/** Recursion visualisations: call trees, unwinding and backtracking. */
import type { DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, gridRects, line, track } from '../steps';

/** A call chain drawn top-down: frames stacked vertically, joined by edges. */
function callChain(labels: string[], tinted: number[] = [], tint: DsaObject['highlight'] = 'gold'): DsaObject[] {
  const out: DsaObject[] = [];
  labels.forEach((label, index) => {
    const y = 60 + index * 96;
    if (index > 0) out.push(line(`ce${index}`, 480, y - 56, 480, y - 40));
    out.push(circle(`cf${index}`, 480, y, 40, { label, highlight: tinted.includes(index) ? tint : null }));
  });
  return out;
}

/* ----------------------------- factorial --------------------------------- */

const factSteps: DsaStep[] = (() => {
  const t = track(callChain(['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)']));
  t.say('fact(4) cannot return until fact(3) does: the call tree is a chain, each frame waiting on the next.');
  t.replaceAll(callChain(['fact(4)', 'fact(3)', 'fact(2)', 'fact(1) = 1'], [3]));
  t.say('Base case: fact(1) = 1 — the recursion stops here.');
  t.replaceAll(callChain(['24', '6', '2', '1'], [0, 1, 2], 'green'));
  t.say('Values unwind upward: 1·2 = 2, 2·3 = 6, 3·4 = 24.');
  return t.steps;
})();

export const recFact: DsaSpec = {
  id: 'rec-fact',
  title: 'Recursive factorial',
  category: 'Recursion',
  blurb: 'Each call waits on the next; the base case stops the descent and values unwind.',
  complexity: [
    ['time', 'O(n)'],
    ['stack depth', 'O(n)'],
  ],
  operations: [
    { id: 'trace', label: 'Trace fact(4)', code: 'fact(n) = n <= 1 ? 1 : n * fact(n - 1);', demo: () => factSteps },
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

const revSteps: DsaStep[] = (() => {
  const t = track(callChain(['rev("abcd")', 'rev("bcd")', 'rev("cd")', 'rev("d")', 'rev("")']));
  t.say('rev(s) = rev(s[1:]) + s[0]: every frame must wait for the tail before it can prepend.');
  t.replaceAll(callChain(['rev("abcd")', 'rev("bcd")', 'rev("cd")', 'rev("d")', 'rev("") = ""'], [4]));
  t.say('Base case: the empty string reverses to itself.');
  t.replaceAll(callChain(['dcba', 'dcb', 'dc', 'd', '""'], [0, 1, 2, 3], 'green'));
  t.say('Unwinding prepends one character per frame: d, dc, dcb, dcba.');
  return t.steps;
})();

export const recReverse: DsaSpec = {
  id: 'rec-reverse',
  title: 'Recursive reverse',
  category: 'Recursion',
  blurb: 'Reverse the tail first, then prepend the head — the result assembles on the way back up.',
  complexity: [
    ['time', 'O(n)'],
    ['stack depth', 'O(n)'],
  ],
  operations: [
    { id: 'trace', label: 'Trace rev("abcd")', code: 'rev(s) = s == "" ? "" : rev(s[1:]) + s[0];', demo: () => revSteps },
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

function board(): DsaObject[] {
  return gridRects(4, 4, { x0: 350, y0: 70, cellW: 60, cellH: 60, gap: 6 });
}

const queensSteps: DsaStep[] = (() => {
  const t = track(board());
  t.say('Place one queen per row; each candidate must dodge the columns and diagonals above.');
  t.mark('g0-1', { label: 'Q', highlight: 'green' });
  t.say('Row 0: queen at column 1.');
  t.mark('g1-3', { label: 'Q', highlight: 'green' });
  t.say('Row 1: column 3 is safe.');
  t.mark('g2-2', { label: 'Q', highlight: 'red' });
  t.say('Row 2, column 2 clashes diagonally with (1,3) — backtrack.');
  t.mark('g2-2', { label: '', highlight: null });
  t.mark('g2-0', { label: 'Q', highlight: 'green' });
  t.say('Column 0 instead: safe.');
  t.mark('g3-2', { label: 'Q', highlight: 'green' });
  t.say('Row 3: column 2 — four queens, no attacks: [1, 3, 0, 2] solves 4-queens.');
  return t.steps;
})();

export const recQueens: DsaSpec = {
  id: 'rec-queens',
  title: 'N-queens backtracking',
  category: 'Recursion',
  blurb: 'Place a queen per row, prune clashes immediately and undo on a dead end.',
  complexity: [
    ['time', 'O(n!) worst case'],
    ['space', 'O(n)'],
  ],
  operations: [
    { id: 'solve', label: 'Solve 4×4', code: 'for col: if (safe(r, col)) { place; solve(r+1) || remove; }', demo: () => queensSteps },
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