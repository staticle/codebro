/** Searching: a linear scan versus binary halving over a sorted array. */
import type { DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { listRects, textObj, track } from '../steps';

const ARR = [3, 7, 12, 18, 24, 31, 42];

/** One row of cells; accent = live range, gold = current probe, green = found. */
function searchScene(accent: number[], gold: number[] = [], green: number[] = []): DsaObject[] {
  const cells = listRects(ARR, { x: 260, y: 230, size: 56, gap: 8 }).map((object, index) => {
    const highlight: DsaHighlight = green.includes(index)
      ? 'green'
      : gold.includes(index)
        ? 'gold'
        : accent.includes(index)
          ? 'accent'
          : null;
    return { ...object, highlight };
  });
  return [...cells, textObj('tgt', 395, 140, 170, 40, 'target = 24')];
}

const linearSteps: DsaStep[] = (() => {
  const t = track(searchScene([]));
  t.say('Linear scan: read cells left to right until the target appears.');
  [0, 1, 2, 3].forEach((index) => {
    t.replaceAll(searchScene([index]));
    t.say(`Cell ${index}: ${ARR[index]} ≠ 24.`);
  });
  t.replaceAll(searchScene([], [], [4]));
  t.say('Cell 4: 24 — found after 5 comparisons.');
  return t.steps;
})();

const binarySteps: DsaStep[] = (() => {
  const t = track(searchScene([0, 1, 2, 3, 4, 5, 6]));
  t.say('Binary search: the array is sorted, so compare with the middle of the live range.');
  t.replaceAll(searchScene([4, 5, 6], [3]));
  t.say('mid = 3: a[3] = 18 < 24 — the whole left half is discarded.');
  t.replaceAll(searchScene([4], [5]));
  t.say('mid = 5: a[5] = 31 > 24 — the right half goes too. One cell left.');
  t.replaceAll(searchScene([], [], [4]));
  t.say('a[4] = 24: found in 3 comparisons — O(log n).');
  return t.steps;
})();

export const linearBinarySearch: DsaSpec = {
  id: 'search',
  title: 'Linear vs binary search',
  category: 'Searching',
  blurb: 'Scan every cell, or halve the range each time — the sorted order buys the halving.',
  complexity: [
    ['linear', 'O(n)'],
    ['binary', 'O(log n)'],
  ],
  operations: [
    { id: 'linear', label: 'Linear', code: 'for i: if (a[i] === target) return i;', demo: () => linearSteps },
    { id: 'binary', label: 'Binary', code: 'while (lo <= hi): mid = (lo + hi) >> 1; compare and halve.', demo: () => binarySteps },
  ],
  quiz: [
    {
      question: 'What does binary search require that linear search does not?',
      options: ['A sorted array', 'Random access', 'A hash table'],
      answer: 0,
      explanation: 'Halving the range is only sound when the order tells you which side of the middle the target can be on.',
    },
    {
      question: 'How many comparisons does binary search need for 24 in this 7-cell array?',
      options: ['2', '3', '7'],
      answer: 1,
      explanation: 'mid 3 (18), then mid 5 (31), then mid 4 (24): three halvings of a 7-cell range.',
    },
  ],
  initial: { objects: searchScene([]), caption: 'Sorted array; target 24.', opId: 0 },
};

export const SEARCH_SPECS: DsaSpec[] = [linearBinarySearch];