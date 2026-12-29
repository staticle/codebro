/** Sorting visualisations over a shared bar scene. */
import type { DsaObject, DsaSpec, DsaStep } from '../types';
import { STAGE_W, circle, line, rect, siftDown, sortOrder, track, treeXY } from '../steps';

const X0 = 90;
const STEP = 62;
const BASE = 450;
const MAXH = 300;
const W = 46;

/**
 * Bars keyed per value occurrence so a swap animates the two bars crossing;
 * the occurrence index keeps repeated values (counting sort) uniquely keyed.
 */
function bars(order: number[], tint: number[] = []): DsaObject[] {
  const min = Math.min(0, ...order);
  const peak = Math.max(1, ...order);
  const span = Math.max(1, peak - min);
  const step = Math.min(STEP, (STAGE_W - 2 * X0) / Math.max(1, order.length));
  const width = Math.min(W, step - 6);
  const seen = new Map<number, number>();
  return order.map((value, pos) => {
    const occurrence = seen.get(value) ?? 0;
    seen.set(value, occurrence + 1);
    const height = Math.max(8, Math.round(((value - min) / span) * MAXH));
    return rect(`v${value}-${occurrence}`, X0 + pos * step, BASE - height, width, height, {
      label: String(value),
      highlight: tint.includes(value) ? 'gold' : null,
    });
  });
}

const INPUT = [5, 2, 4, 1, 3];

/** Sort skeleton: unsorted frame, the algorithm body over `order`, sorted frame. */
function sortDemo(input: number[], base: DsaObject[], body: (t: ReturnType<typeof track>, order: number[]) => void): DsaStep[] {
  const order = [...sortOrder(input, base, INPUT)];
  const t = track(bars(order));
  t.say(`Unsorted: ${order.join(' ')}`);
  body(t, order);
  t.replaceAll(bars(order));
  t.say(`Sorted: ${order.join(' ')}`);
  return t.steps;
}

function bubbleSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => {
    for (let end = order.length - 1; end > 0; end -= 1) {
      for (let index = 0; index < end; index += 1) {
        const a = order[index];
        const b = order[index + 1];
        t.replaceAll(bars(order, [a, b]));
        t.say(`Compare ${a} and ${b}.`);
        if (a > b) {
          order[index] = b;
          order[index + 1] = a;
          t.replaceAll(bars(order, [a, b]));
          t.say(`Swap: ${a} > ${b}.`);
        }
      }
      t.replaceAll(bars(order, [order[end]]));
      t.say(`${order[end]} is in final place.`);
    }
  });
}

/** One insertion-sort pass with stride `gap`, narrated onto `t`. */
function insertionPass(t: ReturnType<typeof track>, order: number[], gap: number) {
  for (let index = gap; index < order.length; index += 1) {
    const key = order[index];
    let cursor = index - gap;
    while (cursor >= 0 && order[cursor] > key) {
      order[cursor + gap] = order[cursor];
      t.replaceAll(bars(order, [key]));
      t.say(`Shift ${order[cursor + gap]} right for ${key}.`);
      cursor -= gap;
    }
    order[cursor + gap] = key;
    t.replaceAll(bars(order, [key]));
    t.say(`Place ${key} at index ${cursor + gap}.`);
  }
}

function insertionSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => insertionPass(t, order, 1));
}

function selectionSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => {
    for (let start = 0; start < order.length - 1; start += 1) {
      let min = start;
      for (let scan = start + 1; scan < order.length; scan += 1) if (order[scan] < order[min]) min = scan;
      t.replaceAll(bars(order, [order[min]]));
      t.say(`Scan from index ${start}: ${order[min]} is the smallest ahead.`);
      if (min !== start) {
        [order[start], order[min]] = [order[min], order[start]];
        t.replaceAll(bars(order, [order[start]]));
        t.say(`Swap in ${order[start]} at index ${start}.`);
      }
    }
  });
}

function quickSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => {
    const partition = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const pivot = order[hi];
      t.replaceAll(bars(order, [pivot]));
      t.say(`Pivot ${pivot}: partition indices ${lo}..${hi}.`);
      let store = lo;
      for (let scan = lo; scan < hi; scan += 1) {
        t.replaceAll(bars(order, [pivot, order[scan]]));
        if (order[scan] < pivot) {
          const scanned = order[scan];
          if (store !== scan) {
            [order[store], order[scan]] = [order[scan], order[store]];
            t.replaceAll(bars(order, [pivot, scanned]));
            t.say(`${scanned} < ${pivot} — move it into the left run.`);
          }
          store += 1;
        }
      }
      [order[store], order[hi]] = [order[hi], order[store]];
      t.replaceAll(bars(order, [pivot]));
      t.say(`Pivot ${pivot} lands at index ${store}.`);
      partition(lo, store - 1);
      partition(store + 1, hi);
    };
    partition(0, order.length - 1);
  });
}

function mergeSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => {
    const merge = (lo: number, mid: number, hi: number) => {
      const left = order.slice(lo, mid + 1);
      const right = order.slice(mid + 1, hi + 1);
      t.replaceAll(bars(order, [...left, ...right]));
      t.say(`Merge the runs [${left.join(' ')}] and [${right.join(' ')}].`);
      let i = 0;
      let j = 0;
      let cursor = lo;
      while (i < left.length && j < right.length) {
        order[cursor] = left[i] <= right[j] ? left[i++] : right[j++];
        t.replaceAll(bars(order, [order[cursor]]));
        t.say(`Take ${order[cursor]} into index ${cursor}.`);
        cursor += 1;
      }
      while (i < left.length) {
        order[cursor] = left[i++];
        t.replaceAll(bars(order, [order[cursor]]));
        t.say(`Drain the left run: ${order[cursor]}.`);
        cursor += 1;
      }
      while (j < right.length) {
        order[cursor] = right[j++];
        t.replaceAll(bars(order, [order[cursor]]));
        t.say(`Drain the right run: ${order[cursor]}.`);
        cursor += 1;
      }
    };
    const sort = (lo: number, hi: number) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      sort(lo, mid);
      sort(mid + 1, hi);
      merge(lo, mid, hi);
    };
    sort(0, order.length - 1);
  });
}

function shellSteps(input: number[], base: DsaObject[]): DsaStep[] {
  return sortDemo(input, base, (t, order) => {
    for (let gap = order.length >> 1; gap > 0; gap >>= 1) {
      t.replaceAll(bars(order));
      t.say(`Gap ${gap}: insertion sort with stride ${gap}.`);
      insertionPass(t, order, gap);
    }
  });
}

export const comparisonSort: DsaSpec = {
  id: 'comparison-sort',
  acceptsValues: true,
  title: 'Comparison sorts',
  category: 'Sorting',
  blurb: 'Six classic sorts over the same bars — bubble, insertion, selection, quick, merge and shell.',
  complexity: [
    ['bubble / insertion / selection', 'O(n²)'],
    ['quick / merge (average)', 'O(n log n)'],
    ['shell', 'gap-dependent'],
  ],
  operations: [
    { id: 'run', label: 'Run bubble sort', code: 'for i: for j: if a[j] > a[j+1] swap;', demo: (vs, base) => bubbleSteps(vs, base) },
    { id: 'insertion', label: 'Run insertion sort', code: 'for i: key = a[i]; shift greater keys right; a[j] = key;', demo: (vs, base) => insertionSteps(vs, base) },
    { id: 'selection', label: 'Run selection sort', code: 'for i: min = argmin(a[i..]); swap a[i] with a[min];', demo: (vs, base) => selectionSteps(vs, base) },
    { id: 'quick', label: 'Run quick sort', code: 'pivot = a[hi]; partition around it; recurse on both halves;', demo: (vs, base) => quickSteps(vs, base) },
    { id: 'merge', label: 'Run merge sort', code: 'split; sort halves; merge the two sorted runs;', demo: (vs, base) => mergeSteps(vs, base) },
    { id: 'shell', label: 'Run shell sort', code: 'for gap: insertion sort with stride gap; gap /= 2;', demo: (vs, base) => shellSteps(vs, base) },
  ],
  quiz: [
    {
      question: 'Worst-case time of bubble sort on n elements?',
      options: ['O(n log n)', 'O(n²)', 'O(n)'],
      answer: 1,
      explanation: 'Every pass scans and may swap across the whole array.',
    },
    {
      question: 'Merge sort produces its output by…',
      options: ['Swapping adjacent out-of-order pairs', 'Repeatedly merging two sorted runs', 'Sifting a heap root down'],
      answer: 1,
      explanation: 'The recursion sorts halves, then each merge walk interleaves two sorted runs.',
    },
  ],
  initial: { objects: bars(INPUT), caption: 'Unsorted input.', opId: 0 },
};

/** Circle+line layout for a complete binary tree stored in an array. */
function heapLayout(values: number[]): DsaObject[] {
  const layout: DsaObject[] = [];
  const centres: Array<{ x: number; y: number }> = [];
  const hGap = Math.min(60, (STAGE_W - 160) / Math.max(1, values.length));
  values.forEach((value, index) => {
    const depth = Math.floor(Math.log2(index + 1));
    const { x, y } = treeXY(depth, index, { y0: 60, hGap, vGap: 70 });
    // A circle's x/y is its centre; edges run centre to centre.
    const centre = { x: x + 120, y };
    layout.push(circle(`h${index}`, centre.x, centre.y, 22, { label: String(value) }));
    centres.push(centre);
    if (index > 0) {
      const parent = centres[Math.floor((index - 1) / 2)];
      layout.push(line(`e${index}`, parent.x, parent.y, centre.x, centre.y));
    }
  });
  return layout;
}

function heapSteps(input: number[], base: DsaObject[]): DsaStep[] {
  const values = sortOrder(input, base, INPUT);
  const t = track([]);
  t.say('Build a max-heap in place.');
  const work = [...values];
  // Heapify bottom-up: sift down every internal node, last to first.
  for (let start = (work.length >> 1) - 1; start >= 0; start -= 1) {
    siftDown(work, start, (a, b) => a > b);
    t.replaceAll(heapLayout(work));
    t.say(`Sift down index ${start}: ${work.join(' ')}.`);
  }
  t.say(`Max-heap: ${work.join(' ')} — every parent is at least its children.`);
  const output = new Array<number>(work.length);
  for (let size = work.length; size > 0; size -= 1) {
    output[size - 1] = work[0];
    work[0] = work[size - 1];
    work.length = size - 1;
    siftDown(work, 0, (a, b) => a > b);
    const layout = heapLayout(work);
    const tails = bars(output.slice(size)).map((object) => ({ ...object, y: 392, h: Math.min(object.h, 56) }));
    t.replaceAll([...layout, ...tails]);
    t.say(`Extract max ${output[size - 1]}: move the last leaf to the root and sift down.`);
  }
  t.say(`Sorted: ${output.join(' ')}`);
  return t.steps;
}

export const heapSort: DsaSpec = {
  id: 'heap-sort',
  acceptsValues: true,
  title: 'Heap sort',
  category: 'Sorting',
  blurb: 'Build a max-heap, then repeatedly extract the maximum to the output.',
  complexity: [
    ['best', 'O(n log n)'],
    ['average', 'O(n log n)'],
    ['worst', 'O(n log n)'],
  ],
  operations: [{ id: 'run', label: 'Run heap sort', code: 'buildHeap(); for n: extractMax();', demo: (vs, base) => heapSteps(vs, base) }],
  quiz: [
    {
      question: 'Heap sort time complexity?',
      options: ['O(n²)', 'O(n log n)', 'O(log n)'],
      answer: 1,
      explanation: 'Building the heap is O(n) and each of n extracts is O(log n).',
    },
  ],
  initial: { objects: bars(INPUT), caption: 'Unsorted input.', opId: 0 },
};

const COUNT_INPUT = [3, 1, 3, 2, 1];

function countingSteps(input: number[], base: DsaObject[]): DsaStep[] {
  const values = sortOrder(input, base, COUNT_INPUT);
  const distinct = [...new Set(values)].sort((a, b) => a - b);
  const counts = new Map<number, number>();
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
  const step = Math.min(STEP, (STAGE_W - 2 * X0) / Math.max(1, distinct.length));
  const width = Math.min(W, step - 6);
  const countBars = () =>
    distinct.map((value, index) => {
      const count = counts.get(value) ?? 0;
      return rect(`k${value}`, X0 + index * step, BASE - 40 - count * 60, width, Math.max(6, count * 60), { label: String(count) });
    });
  const t = track([]);
  t.say(`Count occurrences of each distinct value in ${values.join(' ')}.`);
  t.replaceAll(countBars());
  t.say('Counting array: how many of each value.');
  const output = distinct.flatMap((value) => Array.from({ length: counts.get(value) ?? 0 }, () => value));
  t.replaceAll([...countBars(), ...bars(output).map((object) => ({ ...object, y: 90, h: Math.min(object.h, 60) }))]);
  t.say(`Collect in value order: ${output.join(' ')}`);
  return t.steps;
}

export const countingSort: DsaSpec = {
  id: 'counting-sort',
  acceptsValues: true,
  title: 'Counting sort',
  category: 'Sorting',
  blurb: 'Count each value, then emit the values in ascending order.',
  complexity: [
    ['time', 'O(n + k)'],
    ['space', 'O(k)'],
  ],
  operations: [
    {
      id: 'run',
      label: 'Run counting sort',
      code: 'count[v]++; for v in 0..max: emit v count[v] times;',
      demo: (vs, base) => countingSteps(vs, base),
    },
  ],
  quiz: [
    {
      question: 'Counting sort is efficient when?',
      options: ['Values are widely spaced integers', 'Values are small-range integers', 'The array is already sorted'],
      answer: 1,
      explanation: 'The counting array is O(k), so k must be comparable to n.',
    },
  ],
  initial: { objects: bars([3, 1, 3, 2, 1]), caption: 'Unsorted input.', opId: 0 },
};

/** Vertical bucket columns with a header row; cells stack downward. */
function bucketColumns(count: number, x0: number, step: number, w: number, y0: number, h: number) {
  return Array.from({ length: count }, (_unused, index) =>
    rect(`bk${index}`, x0 + index * step, y0, w, h, { label: String(index) }),
  );
}

function bucketCells(items: number[], bucket: number, x0: number, step: number, w: number, y0: number, h: number) {
  return items.map((value, slot) =>
    rect(`i${bucket}-${slot}`, x0 + bucket * step, y0 + (slot + 1) * (h + 6), w, h, { label: String(value) }),
  );
}

const BUCKET_INPUT = [42, 7, 19, 12, 29, 5];

function bucketSteps(input: number[], base: DsaObject[]): DsaStep[] {
  const values = sortOrder(input, base, BUCKET_INPUT);
  const buckets = 5;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo + 1;
  const step = Math.min(160, (STAGE_W - 180) / buckets);
  const width = Math.min(90, step - 12);
  const columns = () => bucketColumns(buckets, 90, step, width, 80, 40);
  const cells = (group: number[], index: number) => bucketCells(group, index, 90, step, width, 80, 40);
  const t = track(columns());
  t.say(`Five buckets spanning ${lo}..${hi} — bucket index = floor((v − ${lo}) × 5 / ${span}).`);
  const groups: number[][] = Array.from({ length: buckets }, () => []);
  values.forEach((value) => {
    const index = Math.min(buckets - 1, Math.floor(((value - lo) * buckets) / span));
    groups[index].push(value);
  });
  groups.forEach((group, index) => {
    t.replaceAll([...columns(), ...cells(group, index)]);
    t.say(`Bucket ${index} receives ${group.join(', ') || 'nothing'}.`);
  });
  const sorted = groups.flat().sort((a, b) => a - b);
  t.replaceAll(bars(sorted));
  t.say(`Sort each bucket, concatenate: ${sorted.join(' ')}`);
  return t.steps;
}

export const bucketSort: DsaSpec = {
  id: 'bucket-sort',
  acceptsValues: true,
  title: 'Bucket sort',
  category: 'Sorting',
  blurb: 'Scatter values into buckets, sort each bucket, then concatenate.',
  complexity: [
    ['average', 'O(n)'],
    ['worst', 'O(n²)'],
  ],
  operations: [{ id: 'run', label: 'Run bucket sort', code: 'scatter; sort each bucket; gather;', demo: (vs, base) => bucketSteps(vs, base) }],
  quiz: [
    {
      question: 'Bucket sort is fastest when?',
      options: ['Values are uniform across buckets', 'All values land in one bucket', 'The array is reversed'],
      answer: 0,
      explanation: 'Uniform spread keeps each bucket small; one bucket degenerates to sorting everything together.',
    },
  ],
  initial: { objects: bucketColumns(5, 90, 160, 90, 80, 40), caption: 'Empty buckets.', opId: 0 },
};

const RADIX_INPUT = [170, 45, 75, 90, 802, 24, 2, 66];

function radixSteps(input: number[], base: DsaObject[]): DsaStep[] {
  const values = [...sortOrder(input, base, RADIX_INPUT)];
  const t = track(bucketColumns(10, 60, 88, 64, 80, 40));
  t.say('LSD radix sort: distribute by each digit of the magnitude, least significant first.');
  const pass = (digit: number) => {
    const groups: number[][] = Array.from({ length: 10 }, () => []);
    values.forEach((value) => groups[Math.floor(Math.abs(value) / digit) % 10].push(value));
    groups.forEach((group, index) => {
      if (group.length === 0) return;
      t.replaceAll([...bucketColumns(10, 60, 88, 64, 80, 40), ...bucketCells(group, index, 60, 88, 64, 80, 40)]);
      t.say(`Digit ${index}: ${group.join(', ')}.`);
    });
    values.splice(0, values.length, ...groups.flat());
    t.replaceAll(bars(values).map((object) => ({ ...object, y: 380, h: Math.min(object.h, 60) })));
    t.say(`Collect in bucket order: ${values.join(' ')}`);
  };
  // One pass per decimal digit of the largest magnitude; negative keys are
  // ordered by magnitude and then reversed so the final order is signed.
  const place = (digit: number) =>
    digit === 1 ? 'ones' : digit === 10 ? 'tens' : digit === 100 ? 'hundreds' : digit === 1000 ? 'thousands' : `place ${digit}`;
  const maxAbs = values.length > 0 ? Math.max(...values.map(Math.abs)) : 0;
  let digit = 1;
  while (digit === 1 || Math.floor(maxAbs / digit) > 0) {
    t.say(`Distribute by the ${place(digit)} digit.`);
    pass(digit);
    digit *= 10;
  }
  const sorted = [...values.filter((value) => value < 0).reverse(), ...values.filter((value) => value >= 0)];
  t.say(`Sorted: ${sorted.join(' ')}`);
  return t.steps;
}

export const radixSort: DsaSpec = {
  id: 'radix-sort',
  acceptsValues: true,
  title: 'Radix sort (LSD)',
  category: 'Sorting',
  blurb: 'Distribute by each digit least-significant first, collecting between passes.',
  complexity: [
    ['time', 'O(d·(n + b))'],
    ['space', 'O(n + b)'],
  ],
  operations: [{ id: 'run', label: 'Run radix sort', code: 'for each digit: distribute into b buckets; collect;', demo: (vs, base) => radixSteps(vs, base) }],
  quiz: [
    {
      question: 'Why does LSD radix sort process digits least-significant first?',
      options: ['So the most significant digit is last and stable order carries', 'So buckets are smaller', 'So it needs no collecting'],
      answer: 0,
      explanation: 'Each stable pass refines the order; the final pass on the most significant digit yields the full order.',
    },
  ],
  initial: { objects: bucketColumns(10, 60, 88, 64, 80, 40), caption: 'Ten empty digit buckets.', opId: 0 },
};

export const SORTING_SPECS: DsaSpec[] = [comparisonSort, heapSort, countingSort, bucketSort, radixSort];