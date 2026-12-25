/** String algorithms: Boyer-Moore skips, KMP prefix reuse and Huffman coding. */
import type { DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, line, rect, track } from '../steps';

const CW = 46;
const CG = 6;
const STEP = CW + CG;

/** A row of character cells keyed by prefix so text and pattern rows coexist. */
function charRow(prefix: string, chars: string[], x: number, y: number, tinted: number[] = [], tint: DsaObject['highlight'] = 'gold'): DsaObject[] {
  return chars.map((ch, index) =>
    rect(`${prefix}${index}`, x + index * STEP, y, CW, CW, { label: ch, highlight: tinted.includes(index) ? tint : null }),
  );
}

/* ----------------------------- Boyer-Moore ------------------------------- */

const BM_TEXT = ['X', 'Y', 'Z', 'A', 'B', 'C'];
const BM_PAT = ['A', 'B', 'C'];
const BM_SHIFT = 120 + 3 * STEP;
const BM_SCENE = () => [...charRow('t', BM_TEXT, 120, 130), ...charRow('p', BM_PAT, 120, 290)];

const bmSteps: DsaStep[] = (() => {
  const t = track([...charRow('t', BM_TEXT, 120, 130), ...charRow('p', BM_PAT, 120, 290)]);
  t.say('Search ABC in XYZABC: compare from the right end of the pattern first.');
  t.mark('t2', { highlight: 'red' });
  t.mark('p2', { highlight: 'red' });
  t.say('T[2] = Z vs C: mismatch. Z never occurs in the pattern, so the bad-character rule skips m = 3.');
  t.replaceAll([...charRow('t', BM_TEXT, 120, 130), ...charRow('p', BM_PAT, BM_SHIFT, 290)]);
  t.say('Shift by 3 — the whole prefix T[0..2] is skipped without a single comparison.');
  t.replaceAll([
    ...charRow('t', BM_TEXT, 120, 130, [3, 4, 5], 'green'),
    ...charRow('p', BM_PAT, BM_SHIFT, 290, [0, 1, 2], 'green'),
  ]);
  t.say('Right to left: C, B, A all match. Occurrence at index 3.');
  return t.steps;
})();

export const boyerMoore: DsaSpec = {
  id: 'boyer-moore',
  title: 'Boyer-Moore search',
  category: 'Strings',
  blurb: 'Compare patterns right to left and skip whole windows on a bad character.',
  complexity: [
    ['best', 'O(n / m)'],
    ['worst', 'O(n · m)'],
  ],
  operations: [
    { id: 'search', label: 'Search ABC', code: 'align; compare right-to-left; on mismatch shift by the bad-character rule.', demo: () => bmSteps },
    {
      id: 'reset',
      label: 'Reset',
      code: 'alignments and highlights cleared.',
      demo: () => {
        const t = track(BM_SCENE());
        t.replaceAll(BM_SCENE());
        t.say('Reset — text and pattern back at their starting positions.');
        return t.steps;
      },
    },
  ],
  quiz: [
    {
      question: 'A mismatch occurs on text character B, which never occurs in the pattern. How far may Boyer-Moore shift?',
      options: ['By 1', 'Past the whole pattern (m)', 'It cannot shift'],
      answer: 1,
      explanation: 'If the mismatched character is absent from the pattern, no alignment can match it, so the pattern jumps m places.',
    },
  ],
  initial: { objects: [...charRow('t', BM_TEXT, 120, 130), ...charRow('p', BM_PAT, 120, 290)], caption: 'Text XYZABC, pattern ABC aligned at 0.', opId: 0 },
};

/* --------------------------- Knuth-Morris-Pratt -------------------------- */

const KMP_TEXT = ['A', 'B', 'A', 'C', 'A', 'B', 'A', 'B'];
const KMP_PAT = ['A', 'B', 'A', 'B'];

function failRow(values: Array<number | string>, x: number, y: number): DsaObject[] {
  return values.map((value, index) => rect(`f${index}`, x + index * 40, y, 34, 34, { label: String(value) }));
}

/** Animate the prefix-function build: one step per pattern position. */
const kmpBuildSteps: DsaStep[] = (() => {
  const base = () => [...charRow('t', KMP_TEXT, 120, 110), ...charRow('p', KMP_PAT, 120, 250)];
  const t = track(base());
  t.say('Build π for ABAB: π[i] is the longest proper prefix of pat[0..i] that is also a suffix.');
  t.replaceAll([...base(), ...failRow(['·', '·', '·', '·'], 120, 360)]);
  t.say('π[0] = 0 — a single character has no proper prefix-suffix.');
  t.replaceAll([...base(), ...failRow([0, '·', '·', '·'], 120, 360)]);
  t.mark('p1', { highlight: 'accent' });
  t.mark('p0', { highlight: 'gold' });
  t.say('i = 1, k = π[0] = 0: B ≠ A and k cannot fall back further — π[1] = 0.');
  t.replaceAll([...base(), ...failRow([0, 0, '·', '·'], 120, 360)]);
  t.mark('p2', { highlight: 'accent' });
  t.mark('p0', { highlight: 'gold' });
  t.say('i = 2, k = 0: A = A — the prefix extends, k grows to 1 and π[2] = 1.');
  t.replaceAll([...base(), ...failRow([0, 0, 1, '·'], 120, 360)]);
  t.mark('p3', { highlight: 'accent' });
  t.mark('p1', { highlight: 'gold' });
  t.say('i = 3, k = π[2] = 1: B = B — k grows to 2 and π[3] = 2.');
  t.replaceAll([...base(), ...failRow([0, 0, 1, 2], 120, 360)]);
  t.say('π = 0 0 1 2 in O(m). Search reuses this table so the text pointer never retreats.');
  return t.steps;
})();

const kmpSteps: DsaStep[] = (() => {
  const t = track([...charRow('t', KMP_TEXT, 120, 110), ...charRow('p', KMP_PAT, 120, 250)]);
  t.say('KMP scans the text once; the pattern carries a failure function π.');
  t.replaceAll([...charRow('t', KMP_TEXT, 120, 110), ...charRow('p', KMP_PAT, 120, 250), ...failRow([0, 0, 1, 2], 120, 360)]);
  t.say('π under each position: longest proper prefix that is also a suffix — for ABAB the row is 0 0 1 2.');
  t.mark('t0', { highlight: 'green' });
  t.mark('t1', { highlight: 'green' });
  t.mark('t2', { highlight: 'green' });
  t.mark('t3', { highlight: 'red' });
  t.say('Align at 0: "ABA" matches, then C ≠ B. π under "ABA" is 1, so j falls back to 1 and the text pointer never retreats.');
  t.replaceAll([...charRow('t', KMP_TEXT, 120, 110, [4, 5, 6, 7], 'green'), ...charRow('p', KMP_PAT, 120 + 4 * STEP, 250)]);
  t.say('After two cheap fallbacks the scan resumes at index 4: ABAB matches. Total work O(n + m).');
  return t.steps;
})();

export const kmp: DsaSpec = {
  id: 'knuth-morris-pratt',
  title: 'Knuth-Morris-Pratt search',
  category: 'Strings',
  blurb: 'Failure function reuses the matched prefix on a mismatch; the text pointer never moves back.',
  complexity: [
    ['build π', 'O(m)'],
    ['search', 'O(n + m)'],
  ],
  operations: [
    {
      id: 'build',
      label: 'Build π',
      code: 'for i: k = π[i-1]; while (k && pat[i] ≠ pat[k]) k = π[k-1]; π[i] = k + (pat[i] == pat[k]);',
      demo: () => kmpBuildSteps,
    },
    { id: 'search', label: 'Search ABAB', code: 'j = π[j-1] on mismatch; i never decreases.', demo: () => kmpSteps },
    {
      id: 'reset',
      label: 'Reset',
      code: 'π row and highlights cleared.',
      demo: () => {
        const scene = () => [...charRow('t', KMP_TEXT, 120, 110), ...charRow('p', KMP_PAT, 120, 250)];
        const t = track(scene());
        t.replaceAll(scene());
        t.say('Reset — text, pattern and the π row back at their starting positions.');
        return t.steps;
      },
    },
  ],
  quiz: [
    {
      question: 'What does the failure function let KMP avoid?',
      options: ['Moving the text pointer back and rescanning characters', 'Building the pattern table', 'Comparing characters right to left'],
      answer: 0,
      explanation: 'On a mismatch the pattern pointer falls back through π while the text pointer stays put, so each text cell is read O(1) times.',
    },
  ],
  initial: { objects: [...charRow('t', KMP_TEXT, 120, 110), ...charRow('p', KMP_PAT, 120, 250)], caption: 'Text ABACABAB, pattern ABAB aligned at 0.', opId: 0 },
};

/* -------------------------------- Huffman -------------------------------- */

function freqCells(entries: Array<[string, number]>): DsaObject[] {
  return entries.map(([sym, freq], index) => rect(`q${index}`, 210 + index * 130, 130, 100, 46, { label: `${sym} = ${freq}` }));
}

/** Tree scene: cells are [id, label, x, y]; links are index pairs into that list. */
function huffScene(cells: Array<[string, string, number, number]>, links: Array<[number, number]>): DsaObject[] {
  const edges = links.map(([a, b], index) => line(`he${index}`, cells[a][2], cells[a][3], cells[b][2], cells[b][3]));
  const nodes = cells.map(([id, label, x, y]) => circle(id, x, y, 24, { label }));
  return [...edges, ...nodes];
}

const HUFF_CELLS: Array<[string, string, number, number]> = [
  ['root', '10', 480, 90],
  ['la', 'a', 300, 210],
  ['l6', '6', 660, 210],
  ['lb', 'b', 560, 330],
  ['l3', '3', 760, 330],
  ['lc', 'c', 700, 440],
  ['ld', 'd', 830, 440],
];
const HUFF_LINKS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [2, 3],
  [2, 4],
  [4, 5],
  [4, 6],
];

function codeTable(rows: Array<[string, string]>): DsaObject[] {
  const out: DsaObject[] = [];
  rows.forEach(([sym, code], index) => {
    out.push(rect(`cs${index}`, 380, 110 + index * 62, 70, 46, { label: sym }));
    out.push(rect(`cc${index}`, 470, 110 + index * 62, 130, 46, { label: code }));
  });
  return out;
}

const huffSteps: DsaStep[] = (() => {
  const t = track(freqCells([['a', 4], ['b', 3], ['c', 2], ['d', 1]]));
  t.say('Frequencies a=4, b=3, c=2, d=1: Huffman repeatedly merges the two lightest trees.');
  t.mark('q2', { highlight: 'gold' });
  t.mark('q3', { highlight: 'gold' });
  t.say('c+d → 3. Then the two lightest again: b and that 3 → 6. Finally a and 6 → root 10.');
  t.replaceAll(huffScene(HUFF_CELLS, HUFF_LINKS));
  t.say('The tree: internal nodes hold subtree totals, leaves hold symbols.');
  t.replaceAll(codeTable([['a', '0'], ['b', '10'], ['c', '110'], ['d', '111']]));
  t.say('Left edge = 0, right edge = 1: a=0, b=10, c=110, d=111 — frequent symbols get short codes.');
  return t.steps;
})();

export const huffman: DsaSpec = {
  id: 'huffman',
  title: 'Huffman coding',
  category: 'Strings',
  blurb: 'Merge the two lightest trees until one remains; frequent symbols end up with short codes.',
  complexity: [
    ['build', 'O(n log n)'],
    ['encode', 'O(total length)'],
  ],
  operations: [
    { id: 'build', label: 'Build tree + codes', code: 'repeat: pop two lightest trees, push a merged node.', demo: () => huffSteps },
  ],
  quiz: [
    {
      question: 'Which symbol gets the shortest codeword?',
      options: ['The least frequent one', 'The most frequent one', 'All symbols tie'],
      answer: 1,
      explanation: 'Frequent symbols are merged last, so they sit shallowest in the tree and get the shortest codes.',
    },
  ],
  initial: { objects: freqCells([['a', 4], ['b', 3], ['c', 2], ['d', 1]]), caption: 'Symbol frequencies.', opId: 0 },
};

export const STRING_SPECS: DsaSpec[] = [boyerMoore, kmp, huffman];