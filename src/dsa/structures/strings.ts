/**
 * String algorithms: Boyer-Moore skips, KMP prefix reuse and Huffman coding.
 *
 * All three read UBC-style text fields: Boyer-Moore and KMP take a text and a
 * pattern, Huffman derives symbol frequencies from the characters of its text.
 * The algorithms run for real on whatever is typed, not over a baked demo.
 */
import type { DsaField, DsaFieldValues, DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { fieldText } from '../types';
import { circle, line, rect, textObj, track } from '../steps';

const CW = 36;
const CG = 4;
const STEP = CW + CG;
const ROW_X = 60;
/** UBC's default text is 22 characters; 18 keeps the shifted pattern on stage. */
const MAX_TEXT = 18;
const MAX_PATTERN = 8;

const TEXT_FIELD: DsaField = { id: 'text', label: 'Text', placeholder: 'aababcabcdabcde', fallback: 'aababcabcdabcde' };
const PATTERN_FIELD: DsaField = { id: 'pattern', label: 'Pattern', placeholder: 'abcde', fallback: 'abcde' };

function charsOf(fields: DsaFieldValues, field: DsaField, max: number): string[] {
  return fieldText(fields, field).replace(/\s+/g, '').slice(0, max).split('');
}

/** A row of character cells keyed by prefix so text and pattern rows coexist. */
function charRow(prefix: string, chars: string[], x: number, y: number, tinted: number[] = [], tint: DsaHighlight = 'gold'): DsaObject[] {
  return chars.map((ch, index) =>
    rect(`${prefix}${index}`, x + index * STEP, y, CW, CW, { label: ch, highlight: tinted.includes(index) ? tint : null }),
  );
}

/* ----------------------------- Boyer-Moore ------------------------------- */

/**
 * UBC's `last[]`: the rightmost index of each character in the pattern, or -1
 * when the character never occurs. The bad-character shift reads straight off it.
 */
function bmLastTable(pattern: string[]): Record<string, number> {
  const last: Record<string, number> = {};
  for (let index = pattern.length - 1; index >= 0; index -= 1) {
    if (last[pattern[index]] === undefined) last[pattern[index]] = index;
  }
  return last;
}

interface BmFrame {
  shift: number;
  textAt?: number;
  patAt?: number;
  tint?: DsaHighlight;
  note?: string;
  last?: Record<string, number>;
  comparisons?: number;
}

function bmScene(text: string[], pattern: string[], frame: BmFrame): DsaObject[] {
  const tint = frame.tint ?? 'gold';
  const out: DsaObject[] = [
    ...charRow('t', text, ROW_X, 140, frame.textAt === undefined ? [] : [frame.textAt], tint),
    ...charRow('p', pattern, ROW_X + frame.shift * STEP, 300, frame.patAt === undefined ? [] : [frame.patAt], tint),
    textObj('cnt', ROW_X, 96, 500, 26, `comparisons: ${frame.comparisons ?? 0}`),
  ];
  if (frame.last) {
    const entries = Object.entries(frame.last).sort(([a], [b]) => a.localeCompare(b));
    out.push(textObj('last', ROW_X, 392, 860, 26, `last: {${entries.map(([ch, index]) => `${ch}: ${index}`).join(', ')}}`));
  }
  if (frame.note) out.push(textObj('note', ROW_X, 432, 860, 26, frame.note, { highlight: frame.tint }));
  return out;
}

function bmSearchDemo(text: string[], pattern: string[]): DsaStep[] {
  const size = pattern.length;
  const t = track(bmScene(text, pattern, { shift: 0 }));
  if (text.length === 0 || size === 0) {
    t.say('Nothing to search — the text or the pattern is empty.');
    return t.steps;
  }
  const last = bmLastTable(pattern);
  t.replaceAll(bmScene(text, pattern, { shift: 0, last }));
  t.say(`last[] puts each pattern character at its rightmost index: ${Object.entries(last).map(([ch, index]) => `${ch}=${index}`).join(', ')}. Characters outside the pattern are absent, which is what buys the big shifts.`);
  let textIndex = size - 1;
  let patIndex = size - 1;
  let shift = 0;
  let comparisons = 0;
  const show = (tint: DsaHighlight, note: string) => {
    t.replaceAll(bmScene(text, pattern, { shift, textAt: textIndex, patAt: patIndex, tint, last, comparisons, note }));
  };
  while (textIndex < text.length) {
    comparisons += 1;
    const match = text[textIndex] === pattern[patIndex];
    show(match ? 'green' : 'red', match ? `T[${textIndex}] = P[${patIndex}] = '${text[textIndex]}' — match, walk backward.` : `T[${textIndex}] = '${text[textIndex]}' vs P[${patIndex}] = '${pattern[patIndex]}'.`);
    t.say(`Comparison ${comparisons}: T[${textIndex}] against P[${patIndex}].`);
    if (match) {
      if (patIndex === 0) {
        // The right-to-left walk ends with the window's left edge on textIndex.
        show('green', `Whole pattern matched — occurrence at index ${textIndex}.`);
        t.say(`Found "${pattern.join('')}" at index ${textIndex} after ${comparisons} comparisons.`);
        return t.steps;
      }
      textIndex -= 1;
      patIndex -= 1;
      continue;
    }
    const badChar = text[textIndex];
    const lastAt = last[badChar] ?? -1;
    const jump = Math.max(1, patIndex - lastAt);
    const leap = size - patIndex - 1 + jump;
    const from = textIndex;
    textIndex += leap;
    patIndex = size - 1;
    shift = textIndex - patIndex;
    show('gold', `last['${badChar}'] = ${lastAt} → shift by ${jump}.`);
    t.say(`'${badChar}' sits at pattern index ${lastAt}, so the window jumps ${leap} cells (from ${from} to ${textIndex}) without re-reading any of them.`);
  }
  show('red', 'Text exhausted — no occurrence.');
  t.say(`Scanned to the end: "${pattern.join('')}" does not occur in "${text.join('')}". ${comparisons} comparisons.`);
  return t.steps;
}

function bmResetDemo(text: string[], pattern: string[]): DsaStep[] {
  const t = track(bmScene(text, pattern, { shift: 0 }));
  t.replaceAll(bmScene(text, pattern, { shift: 0 }));
  t.say('Reset — text, pattern and highlights back at their starting positions.');
  return t.steps;
}

export const boyerMoore: DsaSpec = {
  id: 'boyer-moore',
  title: 'Boyer-Moore search',
  category: 'Strings',
  blurb: 'Compare patterns right to left and skip whole windows on a bad character.',
  complexity: [
    ['best', 'O(n / m)'],
    ['worst', 'O(n · m)'],
  ],
  fields: [TEXT_FIELD, PATTERN_FIELD],
  operations: [
    {
      id: 'search',
      label: 'Search',
      code: 'shift = max(1, patIndex − last[textChar]); align and repeat.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) =>
        bmSearchDemo(charsOf(fields, TEXT_FIELD, MAX_TEXT), charsOf(fields, PATTERN_FIELD, MAX_PATTERN)),
    },
    {
      id: 'reset',
      label: 'Reset',
      code: 'alignments and highlights cleared.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) =>
        bmResetDemo(charsOf(fields, TEXT_FIELD, MAX_TEXT), charsOf(fields, PATTERN_FIELD, MAX_PATTERN)),
    },
  ],
  quiz: [
    {
      question: 'A mismatch occurs on text character B, which never occurs in the pattern. How far may Boyer-Moore shift?',
      options: ['By 1', 'Past the whole pattern (m)', 'It cannot shift'],
      answer: 1,
      explanation: 'last[B] = −1, so the shift is patIndex − (−1) = m: no alignment can match, so the pattern jumps a whole window.',
    },
  ],
  initial: {
    objects: bmScene(charsOf({}, TEXT_FIELD, MAX_TEXT), charsOf({}, PATTERN_FIELD, MAX_PATTERN), { shift: 0 }),
    caption: 'Text and pattern aligned at 0; type your own in the fields above.',
    opId: 0,
  },
};

/* --------------------------- Knuth-Morris-Pratt -------------------------- */

/** π[i]: the longest proper prefix of pat[0..i] that is also a suffix. */
function kmpFail(pattern: string[]): number[] {
  const pi = new Array<number>(pattern.length).fill(0);
  for (let i = 1; i < pattern.length; i += 1) {
    let k = pi[i - 1];
    while (k > 0 && pattern[i] !== pattern[k]) k = pi[k - 1];
    if (pattern[i] === pattern[k]) k += 1;
    pi[i] = k;
  }
  return pi;
}

function kmpBase(text: string[], pattern: string[]): DsaObject[] {
  return [...charRow('t', text, ROW_X, 110), ...charRow('p', pattern, ROW_X, 250)];
}

function kmpScene(text: string[], pattern: string[], pi: (number | null)[], frame: { textAt?: number; patAt?: number; tint?: DsaHighlight; note?: string } = {}): DsaObject[] {
  const tint = frame.tint ?? 'gold';
  const out: DsaObject[] = [
    ...charRow('t', text, ROW_X, 110, frame.textAt === undefined ? [] : [frame.textAt], tint),
    ...charRow('p', pattern, ROW_X, 250, frame.patAt === undefined ? [] : [frame.patAt], tint),
    ...pi.map((value, index) => rect(`f${index}`, ROW_X + index * STEP, 360, CW, 34, { label: value === null ? '' : String(value) })),
  ];
  if (frame.note) out.push(textObj('note', ROW_X, 424, 860, 26, frame.note, { highlight: frame.tint }));
  return out;
}

function kmpBuildDemo(text: string[], pattern: string[]): DsaStep[] {
  const blanks: (number | null)[] = new Array(pattern.length).fill(null);
  const t = track(kmpScene(text, pattern, blanks));
  if (pattern.length === 0) {
    t.say('Nothing to build — the pattern is empty.');
    return t.steps;
  }
  const pi = kmpFail(pattern);
  t.replaceAll(kmpScene(text, pattern, blanks));
  t.say('π[i] is the longest proper prefix of pat[0..i] that is also a suffix.');
  for (let i = 0; i < pattern.length; i += 1) {
    t.replaceAll(kmpScene(text, pattern, [...pi.slice(0, i), ...blanks.slice(i)]));
    t.mark(`p${i}`, { highlight: 'accent' });
    t.say(`i = ${i}: π[${i}] = ${pi[i]}.`);
  }
  t.replaceAll(kmpScene(text, pattern, pi));
  t.say(`π = ${pi.join(' ')} in O(m). Search reuses this table so the text pointer never retreats.`);
  return t.steps;
}

function kmpSearchDemo(text: string[], pattern: string[]): DsaStep[] {
  const size = pattern.length;
  const pi = kmpFail(pattern);
  const t = track(kmpScene(text, pattern, pi));
  if (text.length === 0 || size === 0) {
    t.say('Nothing to search — the text or the pattern is empty.');
    return t.steps;
  }
  t.replaceAll(kmpScene(text, pattern, pi));
  t.say(`π = ${pi.join(' ')} under the pattern. The text pointer never moves back.`);
  let j = 0;
  let comparisons = 0;
  const foundAt: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    comparisons += 1;
    while (j > 0 && text[i] !== pattern[j]) {
      j = pi[j - 1];
      t.replaceAll(kmpScene(text, pattern, pi, { textAt: i, patAt: j, tint: 'red', note: `Mismatch: π sends j back to ${j}; the text pointer stays at ${i}.` }));
      t.say(`Mismatch at T[${i}]: fall back through π to j = ${j} without re-reading the text.`);
    }
    if (text[i] === pattern[j]) j += 1;
    if (j === size) {
      foundAt.push(i - size + 1);
      t.replaceAll(kmpScene(text, pattern, pi, { textAt: i, patAt: size - 1, tint: 'green', note: `Occurrence at index ${i - size + 1}.` }));
      t.say(`Found "${pattern.join('')}" at index ${i - size + 1} after ${comparisons} text comparisons.`);
      j = pi[j - 1];
      continue;
    }
    t.replaceAll(kmpScene(text, pattern, pi, { textAt: i, patAt: j - 1, tint: 'gold' }));
  }
  if (foundAt.length > 0) {
    t.replaceAll(kmpScene(text, pattern, pi, { tint: 'green', note: `${foundAt.length} occurrence${foundAt.length === 1 ? '' : 's'}: ${foundAt.join(', ')}.` }));
    t.say(`Scan complete: "${pattern.join('')}" occurs at ${foundAt.join(', ')} — ${comparisons} text comparisons, no cell re-read.`);
    return t.steps;
  }
  t.replaceAll(kmpScene(text, pattern, pi, { tint: 'red', note: 'Text exhausted — no occurrence.' }));
  t.say(`Scanned to the end: "${pattern.join('')}" does not occur in "${text.join('')}". ${comparisons} comparisons.`);
  return t.steps;
}

function kmpResetDemo(text: string[], pattern: string[]): DsaStep[] {
  const t = track(kmpBase(text, pattern));
  t.replaceAll(kmpBase(text, pattern));
  t.say('Reset — text, pattern and the π row back at their starting positions.');
  return t.steps;
}

export const kmp: DsaSpec = {
  id: 'knuth-morris-pratt',
  title: 'Knuth-Morris-Pratt search',
  category: 'Strings',
  blurb: 'Failure function reuses the matched prefix on a mismatch; the text pointer never moves back.',
  complexity: [
    ['build π', 'O(m)'],
    ['search', 'O(n + m)'],
  ],
  fields: [TEXT_FIELD, PATTERN_FIELD],
  operations: [
    {
      id: 'build',
      label: 'Build π',
      code: 'for i: k = π[i-1]; while (k && pat[i] ≠ pat[k]) k = π[k-1]; π[i] = k + (pat[i] == pat[k]);',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) =>
        kmpBuildDemo(charsOf(fields, TEXT_FIELD, MAX_TEXT), charsOf(fields, PATTERN_FIELD, MAX_PATTERN)),
    },
    {
      id: 'search',
      label: 'Search',
      code: 'j = π[j-1] on mismatch; i never decreases.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) =>
        kmpSearchDemo(charsOf(fields, TEXT_FIELD, MAX_TEXT), charsOf(fields, PATTERN_FIELD, MAX_PATTERN)),
    },
    {
      id: 'reset',
      label: 'Reset',
      code: 'π row and highlights cleared.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) =>
        kmpResetDemo(charsOf(fields, TEXT_FIELD, MAX_TEXT), charsOf(fields, PATTERN_FIELD, MAX_PATTERN)),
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
  initial: {
    objects: kmpBase(charsOf({}, TEXT_FIELD, MAX_TEXT), charsOf({}, PATTERN_FIELD, MAX_PATTERN)),
    caption: 'Text and pattern aligned at 0; type your own in the fields above.',
    opId: 0,
  },
};

/* -------------------------------- Huffman -------------------------------- */

interface HuffNode {
  symbol?: string;
  freq: number;
  left?: HuffNode;
  right?: HuffNode;
}

function huffFrequencies(text: string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function freqCells(entries: Array<[string, number]>): DsaObject[] {
  const width = Math.min(130, Math.floor(860 / Math.max(1, entries.length)));
  return entries.map(([sym, freq], index) => rect(`q${index}`, 60 + index * width, 130, width - 12, 46, { label: `${sym} = ${freq}` }));
}

/** Repeatedly pop the two lightest trees and push their merge, narrating each round. */
function huffBuild(entries: Array<[string, number]>): { root: HuffNode; merges: string[] } {
  let pool: HuffNode[] = entries.map(([symbol, freq]) => ({ symbol, freq }));
  const merges: string[] = [];
  while (pool.length > 1) {
    pool.sort((a, b) => a.freq - b.freq || (a.symbol ?? '').localeCompare(b.symbol ?? ''));
    const left = pool.shift() as HuffNode;
    const right = pool.shift() as HuffNode;
    const merged: HuffNode = { freq: left.freq + right.freq, left, right };
    pool.push(merged);
    merges.push(`${left.symbol ?? `(${left.freq})`} + ${right.symbol ?? `(${right.freq})`} → ${merged.freq}`);
  }
  return { root: pool[0], merges };
}

/** Left edge = 0, right edge = 1; a lone symbol gets "0" so it still has a code. */
function huffCodes(node: HuffNode, prefix = '', out: Array<[string, string]> = []): Array<[string, string]> {
  if (node.symbol !== undefined) {
    out.push([node.symbol, prefix === '' ? '0' : prefix]);
    return out;
  }
  huffCodes(node.left as HuffNode, `${prefix}0`, out);
  huffCodes(node.right as HuffNode, `${prefix}1`, out);
  return out.sort(([a], [b]) => a.localeCompare(b));
}

/** In-order rank sets x so siblings never overlap; depth sets y, scaled to fit. */
function huffScene(root: HuffNode): DsaObject[] {
  const nodes: Array<{ id: string; label: string; depth: number; rank: number; leaf: boolean }> = [];
  const links: Array<[string, string]> = [];
  let seen = 0;
  let deepest = 0;
  const walk = (node: HuffNode, id: string, depth: number) => {
    deepest = Math.max(deepest, depth);
    if (node.left) {
      walk(node.left, `${id}l`, depth + 1);
      walk(node.right as HuffNode, `${id}r`, depth + 1);
      links.push([id, `${id}l`], [id, `${id}r`]);
      nodes.push({ id, label: String(node.freq), depth, rank: seen++, leaf: false });
    } else {
      nodes.push({ id, label: node.symbol ?? '?', depth, rank: seen++, leaf: true });
    }
  };
  walk(root, 'root', 0);
  const leaves = nodes.filter((entry) => entry.leaf).length;
  const step = leaves > 1 ? 820 / (leaves - 1) : 0;
  const vGap = Math.min(72, 400 / Math.max(1, deepest));
  const byId = new Map(nodes.map((entry) => [entry.id, entry]));
  const px = (entry: (typeof nodes)[number]) => 70 + entry.rank * step;
  const py = (entry: (typeof nodes)[number]) => 70 + entry.depth * vGap;
  return [
    ...links.map(([a, b], index) => line(`hl${index}`, px(byId.get(a)!), py(byId.get(a)!), px(byId.get(b)!), py(byId.get(b)!))),
    ...nodes.map((entry) => circle(entry.id, px(entry), py(entry), 22, { label: entry.label })),
  ];
}

function codeTable(rows: Array<[string, string]>): DsaObject[] {
  const out: DsaObject[] = [];
  rows.forEach(([sym, code], index) => {
    out.push(rect(`cs${index}`, 380, 110 + index * 62, 70, 46, { label: sym }));
    out.push(rect(`cc${index}`, 470, 110 + index * 62, 130, 46, { label: code }));
  });
  return out;
}

const HUFF_FIELD: DsaField = { id: 'text', label: 'Text', placeholder: 'aaaabbbccd', fallback: 'aaaabbbccd' };

function huffBuildDemo(text: string): DsaStep[] {
  const entries = huffFrequencies(text);
  const t = track(freqCells(entries));
  if (entries.length === 0) {
    t.say('Nothing to build — the text is empty, so there are no symbols.');
    return t.steps;
  }
  t.say(`Frequencies from "${text}": ${entries.map(([sym, freq]) => `${sym}=${freq}`).join(', ')}. Huffman repeatedly merges the two lightest trees.`);
  const { root, merges } = huffBuild(entries);
  const log: DsaObject[] = [];
  merges.forEach((merge, index) => {
    log.push(textObj(`mg${index}`, 120, 220 + index * 30, 700, 26, `merge ${index + 1}: ${merge}`));
  });
  t.replaceAll([...freqCells(entries), ...log]);
  t.say(`${merges.length} merge${merges.length === 1 ? '' : 's'}: ${merges.join('; ')}.`);
  t.replaceAll(huffScene(root));
  t.say('The tree: internal nodes hold subtree totals, leaves hold symbols.');
  const codes = huffCodes(root);
  t.replaceAll(codeTable(codes));
  t.say(`Left edge = 0, right edge = 1: ${codes.map(([sym, code]) => `${sym}=${code}`).join(', ')} — frequent symbols get short codes.`);
  return t.steps;
}

function huffResetDemo(text: string): DsaStep[] {
  const entries = huffFrequencies(text);
  const t = track(freqCells(entries));
  t.replaceAll(freqCells(entries));
  t.say('Reset — symbol frequencies back at their starting counts.');
  return t.steps;
}

export const huffman: DsaSpec = {
  id: 'huffman',
  title: 'Huffman coding',
  category: 'Strings',
  blurb: 'Merge the two lightest trees until one remains; frequent symbols end up with short codes.',
  complexity: [
    ['build', 'O(n log n)'],
    ['encode', 'O(total length)'],
  ],
  fields: [HUFF_FIELD],
  operations: [
    {
      id: 'build',
      label: 'Build tree + codes',
      code: 'repeat: pop two lightest trees, push a merged node.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) => huffBuildDemo(fieldText(fields, HUFF_FIELD).replace(/\s+/g, '').slice(0, 40)),
    },
    {
      id: 'reset',
      label: 'Reset',
      code: 'tree and code table cleared.',
      demo: (_v: number[], _b: DsaObject[], _o: never, fields: DsaFieldValues) => huffResetDemo(fieldText(fields, HUFF_FIELD).replace(/\s+/g, '').slice(0, 40)),
    },
  ],
  quiz: [
    {
      question: 'Which symbol gets the shortest codeword?',
      options: ['The least frequent one', 'The most frequent one', 'All symbols tie'],
      answer: 1,
      explanation: 'Frequent symbols are merged last, so they sit shallowest in the tree and get the shortest codes.',
    },
  ],
  initial: {
    objects: freqCells(huffFrequencies(fieldText({}, HUFF_FIELD))),
    caption: 'Symbol frequencies from the text; type your own to re-calculate.',
    opId: 0,
  },
};

export const STRING_SPECS: DsaSpec[] = [boyerMoore, kmp, huffman];