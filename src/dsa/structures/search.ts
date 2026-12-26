/**
 * Searching: a linear scan versus binary halving over a sorted array.
 *
 * Mirrors UBC's Search page: a "search for" text field, a Small/Large list-size
 * radio, and both algorithms run for real — including the not-found branch and
 * the low/mid/high markers UBC draws under the array.
 */
import type { DsaField, DsaFieldValues, DsaHighlight, DsaObject, DsaOptionGroup, DsaOptions, DsaSpec, DsaStep } from '../types';
import { fieldNumbers, optionChoice } from '../types';
import { STAGE_W, rect, textObj, track } from '../steps';

const SMALL = [3, 7, 12, 18, 24, 31, 42];

/** UBC draws random data; a fixed LCG keeps the large list reproducible across runs. */
const LARGE = (() => {
  let seed = 20260101;
  const drawn = new Set<number>();
  while (drawn.size < 18) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    drawn.add(1 + (seed % 199));
  }
  return [...drawn].sort((a, b) => a - b);
})();

const SIZE_GROUP: DsaOptionGroup = {
  id: 'size',
  label: 'List size',
  choices: [
    { id: 'small', label: 'Small (7)' },
    { id: 'large', label: 'Large (18)' },
  ],
};

const TARGET_FIELD: DsaField = { id: 'target', label: 'Search for', placeholder: '24', fallback: '24', numeric: true };

const GAP = 8;
const ROW_Y = 230;

function arrayOf(size: string): number[] {
  return size === 'large' ? LARGE : SMALL;
}

function cellSize(count: number): number {
  return count > 10 ? 34 : 56;
}

/** A labelled pointer under the array: UBC's low/mid/high boxes, or the scan index. */
interface SearchMarker {
  name: string;
  index: number;
  tint: DsaHighlight;
}

/** Marks UBC draws beside the array: the scan cursor, or the binary bounds. */
interface SearchMarks {
  cursor?: number;
  live?: [number, number];
  probe?: number;
  found?: number;
  low?: number;
  mid?: number;
  high?: number;
  result?: string;
}

function searchScene(array: number[], target: number, marks: SearchMarks = {}): DsaObject[] {
  const size = cellSize(array.length);
  const x0 = (STAGE_W - (array.length * (size + GAP) - GAP)) / 2;
  const cx = (index: number) => x0 + index * (size + GAP);
  const cells = array.map((value, index) => {
    const live = marks.live ? index >= marks.live[0] && index <= marks.live[1] : false;
    const highlight: DsaHighlight = marks.found === index
      ? 'green'
      : marks.probe === index
        ? 'gold'
        : marks.cursor === index
          ? 'purple'
          : live
            ? 'accent'
            : null;
    return rect(`c${index}`, cx(index), ROW_Y, size, size, { label: String(value), highlight });
  });
  const out: DsaObject[] = [...cells, textObj('tgt', STAGE_W / 2 - 90, 150, 180, 32, `target = ${target}`)];
  if (marks.result) {
    out.push(textObj('res', STAGE_W / 2 - 160, 380, 320, 30, marks.result, { highlight: marks.found === undefined ? 'red' : 'green' }));
  }
  // Pointers stack in rows so low, mid and high never collide on one cell.
  const pointers: SearchMarker[] = [
    ...(marks.low === undefined ? [] : [{ name: 'low', index: marks.low, tint: 'accent' as DsaHighlight }]),
    ...(marks.mid === undefined ? [] : [{ name: 'mid', index: marks.mid, tint: 'gold' as DsaHighlight }]),
    ...(marks.high === undefined ? [] : [{ name: 'high', index: marks.high, tint: 'red' as DsaHighlight }]),
    ...(marks.cursor === undefined ? [] : [{ name: 'index', index: marks.cursor, tint: 'purple' as DsaHighlight }]),
  ];
  pointers.forEach((point, row) => {
    out.push(textObj(`mk-${point.name}`, cx(point.index) - 12, ROW_Y + size + 8 + row * 26, size + 24, 24, `${point.name} ${point.index}`, { highlight: point.tint }));
  });
  return out;
}

function linearSteps(array: number[], target: number): DsaStep[] {
  const t = track(searchScene(array, target));
  t.say(`Linear scan for ${target}: read cells left to right until one reaches it.`);
  for (let index = 0; index < array.length; index += 1) {
    t.replaceAll(searchScene(array, target, { cursor: index }));
    if (array[index] === target) {
      t.replaceAll(searchScene(array, target, { cursor: index, found: index, result: `found at index ${index} after ${index + 1} comparisons` }));
      t.say(`Cell ${index}: ${array[index]} — found after ${index + 1} comparisons.`);
      return t.steps;
    }
    if (array[index] > target) {
      t.replaceAll(searchScene(array, target, { cursor: index, result: `not found: ${array[index]} overshot ${target}` }));
      t.say(`Cell ${index}: ${array[index]} > ${target}. The list is sorted, so ${target} is absent — ${index + 1} comparisons.`);
      return t.steps;
    }
    t.say(`Cell ${index}: ${array[index]} < ${target} — keep scanning.`);
  }
  t.replaceAll(searchScene(array, target, { result: `not found: ran off the end after ${array.length}` }));
  t.say(`Ran off the end: ${target} is not in the list. ${array.length} comparisons.`);
  return t.steps;
}

function binarySteps(array: number[], target: number): DsaStep[] {
  const t = track(searchScene(array, target, { live: [0, array.length - 1] }));
  t.say(`Binary search for ${target}: the whole list is the live range.`);
  let low = 0;
  let high = array.length - 1;
  let comparisons = 0;
  while (low <= high) {
    const mid = (low + high) >> 1;
    comparisons += 1;
    t.replaceAll(searchScene(array, target, { live: [low, high], low, mid, high, probe: mid }));
    t.say(`low ${low}, high ${high}: probe mid ${mid} = ${array[mid]}.`);
    if (array[mid] === target) {
      t.replaceAll(searchScene(array, target, { live: [low, high], low, mid, high, found: mid, result: `found at index ${mid} in ${comparisons} comparisons` }));
      t.say(`a[${mid}] = ${target} — found in ${comparisons} comparisons.`);
      return t.steps;
    }
    const wentLeft = array[mid] < target;
    if (wentLeft) low = mid + 1;
    else high = mid - 1;
    t.replaceAll(searchScene(array, target, { low, high, result: low > high ? `not found: the range is empty after ${comparisons}` : undefined }));
    t.say(`${array[mid]} ${wentLeft ? '<' : '>'} ${target}: discard the ${wentLeft ? 'left' : 'right'} half, ${wentLeft ? `low = ${low}` : `high = ${high}`}.`);
  }
  t.replaceAll(searchScene(array, target, { low, high, result: `not found in ${comparisons} comparisons` }));
  t.say(`low ${low} > high ${high}: the range is empty, ${target} is absent. ${comparisons} comparisons.`);
  return t.steps;
}

function targetOf(fields: DsaFieldValues): number {
  return fieldNumbers(fields, TARGET_FIELD)[0] ?? 24;
}

export const linearBinarySearch: DsaSpec = {
  id: 'search',
  title: 'Linear vs binary search',
  category: 'Searching',
  blurb: 'Scan every cell, or halve the range each time — the sorted order buys the halving.',
  complexity: [
    ['linear', 'O(n)'],
    ['binary', 'O(log n)'],
  ],
  fields: [TARGET_FIELD],
  options: [SIZE_GROUP],
  operations: [
    {
      id: 'linear',
      label: 'Linear',
      code: 'for i: if (a[i] === target) return i;',
      demo: (_values: number[], _base: DsaObject[], options: DsaOptions, fields: DsaFieldValues) =>
        linearSteps(arrayOf(optionChoice(options, SIZE_GROUP)), targetOf(fields)),
    },
    {
      id: 'binary',
      label: 'Binary',
      code: 'while (lo <= hi): mid = (lo + hi) >> 1; compare and halve.',
      demo: (_values: number[], _base: DsaObject[], options: DsaOptions, fields: DsaFieldValues) =>
        binarySteps(arrayOf(optionChoice(options, SIZE_GROUP)), targetOf(fields)),
    },
  ],
  quiz: [
    {
      question: 'What does binary search require that linear search does not?',
      options: ['A sorted array', 'Random access', 'A hash table'],
      answer: 0,
      explanation: 'Halving the range is only sound when the order tells you which side of the middle the target can be on.',
    },
    {
      question: 'How many comparisons does binary search need for 24 in the default 7-cell array?',
      options: ['2', '3', '7'],
      answer: 1,
      explanation: 'mid 3 (18), then mid 5 (31), then mid 4 (24): three halvings of a 7-cell range.',
    },
  ],
  initial: { objects: searchScene(SMALL, 24), caption: 'Sorted array; type a target and pick a list size.', opId: 0 },
};

export const SEARCH_SPECS: DsaSpec[] = [linearBinarySearch];