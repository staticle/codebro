/** Linear structures: array- and linked-list-backed stacks and queues. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, line, rect, textObj, track, valuesFrom, valuesOr } from '../steps';

const CELL = 46;
const GAP = 6;
const DEFAULTS = [42, 7, 19];

function stackScene(values: number[], highlightTop = false, tint: DsaHighlight = 'accent'): DsaObject[] {
  return values.map((value, index) =>
    rect(
      `s${index}`,
      440,
      430 - (index + 1) * (CELL + GAP),
      CELL,
      CELL,
      { label: String(value), highlight: highlightTop && index === values.length - 1 ? tint : null },
    ),
  );
}

const RING_SIZE = 15;

/** UBC's QueueArray ring: fixed slots, head/tail pointers, one slot kept empty. */
function ringScene(slots: Array<number | null>, head: number, tail: number, tintSlot = -1): DsaObject[] {
  const cells = slots.map((value, index) =>
    rect(`c${index}`, 40 + index * 60, 200, 56, 44, {
      label: value === null ? undefined : String(value),
      highlight: index === tintSlot ? 'accent' : null,
    }),
  );
  const indices = slots.map((_value, index) => textObj(`i${index}`, 40 + index * 60, 176, 56, 18, String(index)));
  const pointers = [
    textObj('head', 40, 268, 160, 24, `head = ${head}`),
    textObj('tail', 220, 268, 160, 24, `tail = ${tail}`),
    textObj('ringnote', 400, 268, 520, 24, `ring of ${RING_SIZE} slots; full means (tail + 1) % ${RING_SIZE} == head`),
  ];
  return [...indices, ...cells, ...pointers];
}

interface RingState {
  slots: Array<number | null>;
  head: number;
  tail: number;
}

/** Read the live ring back from a scene: slot cells plus the head/tail pointers. */
function ringFrom(objects: DsaObject[]): RingState {
  const slots: Array<number | null> = [];
  objects.forEach((object) => {
    if (object.kind === 'rect' && /^c\d+$/.test(object.id)) {
      slots[Number(object.id.slice(1))] = object.label === undefined ? null : Number(object.label);
    }
  });
  const pointer = (id: string): number =>
    Number(/= (\d+)$/.exec(objects.find((object) => object.id === id)?.label ?? '')?.[1] ?? 0);
  return { slots, head: pointer('head'), tail: pointer('tail') };
}

/** A linked list as circles joined by arrows, head at the left. */
function listScene(values: number[], tintIndex = -1, tint: DsaHighlight = 'accent'): DsaObject[] {
  const radius = 24;
  const step = radius * 2 + 40;
  const y = 250;
  const objects: DsaObject[] = [];
  values.forEach((value, index) => {
    const x = 140 + index * step;
    if (index > 0) {
      objects.push(line(`e${index}`, x - step + radius, y, x - radius, y));
    }
    objects.push(circle(`n${index}`, x, y, radius, { label: String(value), highlight: index === tintIndex ? tint : null }));
  });
  return objects;
}

/** Apply each input value to the accumulated scene, repainting after every addition. */
function collectValues(
  values: number[],
  base: DsaObject[],
  add: (acc: number[], value: number) => void,
  scene: (acc: number[]) => DsaObject[],
  caption: (value: number) => string,
): DsaStep[] {
  const input = valuesOr(values, DEFAULTS);
  const acc = valuesFrom(base);
  const t = track(base);
  input.forEach((value) => {
    add(acc, value);
    t.replaceAll(scene(acc));
    t.say(caption(value));
  });
  return t.steps;
}

/* --------------------------------- stack ---------------------------------- */

const stackPushDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  collectValues(
    values,
    base,
    (acc, value) => acc.push(value),
    (acc) => stackScene([...acc], true),
    (value) => `Push ${value} — it lands on top.`,
  );

const stackPopDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The stack is empty — nothing to pop.');
    return t.steps;
  }
  const top = acc[acc.length - 1];
  t.mark(`s${acc.length - 1}`, { highlight: 'gold' });
  t.say(`The top element is ${top}.`);
  acc.pop();
  t.replaceAll(stackScene(acc, true));
  t.say(`Pop returns ${top}; the stack holds ${acc.length} element${acc.length === 1 ? '' : 's'}.`);
  return t.steps;
};

const stackPeekDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The stack is empty — nothing to peek.');
    return t.steps;
  }
  t.mark(`s${acc.length - 1}`, { highlight: 'gold' });
  t.say(`Peek reads ${acc[acc.length - 1]} without removing it.`);
  return t.steps;
};

/** Shared Clear demo: wipe any array-backed collection back to its empty scene. */
const clearDemoFor = (scene: (values: number[]) => DsaObject[], caption: string) =>
  (_values: number[], base: DsaObject[]): DsaStep[] => {
    const acc = valuesFrom(base);
    const t = track(base);
    if (acc.length === 0) {
      t.say('Already empty — nothing to clear.');
      return t.steps;
    }
    t.replaceAll(scene([]));
    t.say(caption);
    return t.steps;
  };

/** The Is empty query: read the live count and report it; the scene never changes. */
const isEmptyDemoFor = (unit: string) =>
  (_values: number[], base: DsaObject[]): DsaStep[] => {
    const count = valuesFrom(base).length;
    const t = track(base);
    t.say(
      count === 0
        ? `The ${unit} is empty — isEmpty returns true.`
        : `The ${unit} holds ${count} element${count === 1 ? '' : 's'} — isEmpty returns false.`,
    );
    return t.steps;
  };

/** The Size query: read the live count and report it; the scene never changes. */
const sizeDemoFor = (unit: string) =>
  (_values: number[], base: DsaObject[]): DsaStep[] => {
    const count = valuesFrom(base).length;
    const t = track(base);
    t.say(`size returns ${count} — the ${unit} holds ${count} element${count === 1 ? '' : 's'}.`);
    return t.steps;
  };

/** The full stack method set shared by the array stack and UBC's simple stack. */
const STACK_OPS: DsaSpec['operations'] = [
  { id: 'push', label: 'Push values', code: 'for v of values: stack.push(v);', demo: stackPushDemo },
  { id: 'pop', label: 'Pop', code: 'const top = stack.pop();', demo: stackPopDemo },
  { id: 'peek', label: 'Peek', code: 'const top = stack.peek();', demo: stackPeekDemo },
  { id: 'empty', label: 'Is empty', code: 'return stack.length === 0;', demo: isEmptyDemoFor('stack') },
  { id: 'size', label: 'Size', code: 'return stack.length;', demo: sizeDemoFor('stack') },
  { id: 'clear', label: 'Clear stack', code: 'stack.clear();', demo: clearDemoFor(stackScene, 'Clear empties the stack.') },
];

const STACK_COMPLEXITY: DsaSpec['complexity'] = [
  ['push', 'O(1)'],
  ['pop', 'O(1)'],
  ['peek', 'O(1)'],
  ['is-empty', 'O(1)'],
  ['size', 'O(1)'],
  ['clear', 'O(1)'],
];

export const stackArray: DsaSpec = {
  ...requireDsaSpecMeta('stack-array'),
  acceptsValues: true,
  complexity: STACK_COMPLEXITY,
  operations: STACK_OPS,
  quiz: [
    {
      question: 'Which element does pop() return from [42, 7, 19]?',
      options: ['42', '7', '19'],
      answer: 2,
      explanation: 'A stack is LIFO: the most recently pushed element (19) leaves first.',
    },
  ],
  initial: { objects: stackScene([]), caption: 'Empty stack.', opId: 0 },
};

/** UBC's SimpleStack.html: the same LIFO array, with the full method set. */
const simpleStack: DsaSpec = {
  ...requireDsaSpecMeta('simple-stack'),
  acceptsValues: true,
  complexity: STACK_COMPLEXITY,
  operations: STACK_OPS,
  quiz: [
    {
      question: 'After Push 1, Push 2, Pop, what is on top?',
      options: ['1', '2', 'empty'],
      answer: 0,
      explanation: 'Pop removes the most recent push (2), leaving 1 on top.',
    },
  ],
  initial: { objects: stackScene([]), caption: 'Empty stack.', opId: 0 },
};

/* --------------------------------- queue ---------------------------------- */

const queueEnqueueDemo = (values: number[], base: DsaObject[]): DsaStep[] => {
  const ring = ringFrom(base);
  const { slots } = ring;
  let { head, tail } = ring;
  const t = track(base);
  valuesOr(values, DEFAULTS).forEach((value) => {
    if ((tail + 1) % RING_SIZE === head) {
      t.replaceAll(ringScene(slots, head, tail));
      t.say(`Enqueue ${value} refused: the ring is full — one slot always stays empty.`);
      return;
    }
    const placed = tail;
    slots[placed] = value;
    tail = (tail + 1) % RING_SIZE;
    t.replaceAll(ringScene(slots, head, tail, placed));
    t.say(`Enqueue ${value} at slot ${placed}; tail advances to ${tail} (mod ${RING_SIZE}).`);
  });
  return t.steps;
};

const queueDequeueDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const ring = ringFrom(base);
  const { slots, tail } = ring;
  let { head } = ring;
  const t = track(base);
  if (head === tail) {
    t.say('The queue is empty — head meets tail, nothing to dequeue.');
    return t.steps;
  }
  t.replaceAll(ringScene(slots, head, tail, head));
  t.say(`The front element is ${slots[head]} at slot ${head}.`);
  slots[head] = null;
  head = (head + 1) % RING_SIZE;
  t.replaceAll(ringScene(slots, head, tail));
  t.say(`Dequeue clears slot ${head === 0 ? RING_SIZE - 1 : head - 1}; head advances to ${head} (mod ${RING_SIZE}).`);
  return t.steps;
};

const queuePeekDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const ring = ringFrom(base);
  const { slots, head, tail } = ring;
  const t = track(base);
  if (head === tail) {
    t.say('The queue is empty — nothing to peek.');
    return t.steps;
  }
  t.replaceAll(ringScene(slots, head, tail, head));
  t.say(`Peek reads the front (${slots[head]}) without removing it.`);
  return t.steps;
};

export const queueArray: DsaSpec = {
  ...requireDsaSpecMeta('queue-array'),
  acceptsValues: true,
  complexity: [
    ['enqueue', 'O(1)'],
    ['dequeue', 'O(1)'],
    ['peek', 'O(1)'],
    ['is-empty', 'O(1)'],
    ['size', 'O(1)'],
    ['clear', 'O(1)'],
  ],
  operations: [
    {
      id: 'enqueue',
      label: 'Enqueue values',
      code: 'for v of values: if ((tail + 1) % SIZE != head) { array[tail] = v; tail = (tail + 1) % SIZE; }',
      demo: queueEnqueueDemo,
    },
    {
      id: 'dequeue',
      label: 'Dequeue',
      code: 'front = array[head]; array[head] = null; head = (head + 1) % SIZE;',
      demo: queueDequeueDemo,
    },
    { id: 'peek', label: 'Peek', code: 'return array[head];', demo: queuePeekDemo },
    { id: 'empty', label: 'Is empty', code: 'return head === tail;', demo: isEmptyDemoFor('queue') },
    { id: 'size', label: 'Size', code: 'return (tail - head + SIZE) % SIZE;', demo: sizeDemoFor('queue') },
    {
      id: 'clear',
      label: 'Clear queue',
      code: 'head = tail = 0; slots = null;',
      demo: clearDemoFor(() => ringScene(Array(RING_SIZE).fill(null), 0, 0), 'Clear resets head and tail to 0 and empties every slot.'),
    },
  ],
  quiz: [
    {
      question: 'Which element leaves first from [42, 7, 19]?',
      options: ['19', '42', '7'],
      answer: 1,
      explanation: 'A queue is FIFO: the earliest enqueued element (42) leaves first.',
    },
    {
      question: 'Why does the ring keep one slot empty?',
      options: [
        'So (tail + 1) % SIZE == head can mean full',
        'To save memory',
        'So head never wraps',
      ],
      answer: 0,
      explanation: 'With every slot usable, full and empty both look like head == tail; the spare slot keeps the two apart.',
    },
  ],
  initial: { objects: ringScene(Array(RING_SIZE).fill(null), 0, 0), caption: 'Empty ring: head = tail = 0.', opId: 0 },
};

/* ------------------------------ linked stack ------------------------------ */

const linkedPushDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  collectValues(
    values,
    base,
    (acc, value) => acc.unshift(value),
    (acc) => listScene(acc, 0),
    (value) => `Push ${value} — new head points at the old head.`,
  );

/** Shared head-advance demo: highlight the head, then drop it and name the value removed. */
const linkedAdvanceDemo = (base: DsaObject[], headCaption: string, dropCaption: (value: number, remaining: number) => string): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The list is empty — nothing to advance.');
    return t.steps;
  }
  const value = acc[0];
  t.mark('n0', { highlight: 'gold' });
  t.say(headCaption);
  acc.shift();
  t.replaceAll(listScene(acc));
  t.say(dropCaption(value, acc.length));
  return t.steps;
};

const linkedPopDemo = (_values: number[], base: DsaObject[]): DsaStep[] =>
  linkedAdvanceDemo(base, 'The head node is the top.', (value, remaining) =>
    `Pop returns ${value}; ${remaining} node${remaining === 1 ? '' : 's'} remain.`);

const linkedPeekDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The list is empty — nothing to peek.');
    return t.steps;
  }
  t.mark('n0', { highlight: 'gold' });
  t.say(`Peek reads the head (${acc[0]}) without removing it.`);
  return t.steps;
};

export const stackLinked: DsaSpec = {
  ...requireDsaSpecMeta('stack-linked'),
  acceptsValues: true,
  complexity: [
    ['push', 'O(1)'],
    ['pop', 'O(1)'],
    ['peek', 'O(1)'],
    ['is-empty', 'O(1)'],
    ['size', 'O(1) with a count field'],
    ['clear', 'O(1)'],
  ],
  operations: [
    { id: 'push', label: 'Push values', code: 'for v of values: head = new Node(v, head);', demo: linkedPushDemo },
    { id: 'pop', label: 'Pop', code: 'head = head.next;', demo: linkedPopDemo },
    { id: 'peek', label: 'Peek', code: 'return head.value;', demo: linkedPeekDemo },
    { id: 'empty', label: 'Is empty', code: 'return head === null;', demo: isEmptyDemoFor('stack') },
    { id: 'size', label: 'Size', code: 'return size;', demo: sizeDemoFor('stack') },
    { id: 'clear', label: 'Clear stack', code: 'head = null;', demo: clearDemoFor(listScene, 'Clear drops every node; the head pointer is nulled.') },
  ],
  quiz: [
    {
      question: 'Where does a linked-list stack push?',
      options: ['At the tail', 'At the head', 'In the middle'],
      answer: 1,
      explanation: 'Pushing at the head keeps push and pop O(1); pushing at the tail would be O(n).',
    },
  ],
  initial: { objects: listScene([]), caption: 'Empty linked stack.', opId: 0 },
};

/* ------------------------------ linked queue ------------------------------ */

const linkedQueueEnqueueDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  collectValues(
    values,
    base,
    (acc, value) => acc.push(value),
    (acc) => listScene([...acc], acc.length - 1),
    (value) => `Enqueue ${value} — appended at the tail.`,
  );

const linkedQueueDequeueDemo = (_values: number[], base: DsaObject[]): DsaStep[] =>
  linkedAdvanceDemo(base, 'The head node is the front.', (value, remaining) =>
    `Dequeue returns ${value}; ${remaining} node${remaining === 1 ? '' : 's'} remain.`);

export const queueLinked: DsaSpec = {
  ...requireDsaSpecMeta('queue-linked'),
  acceptsValues: true,
  complexity: [
    ['enqueue', 'O(1)'],
    ['dequeue', 'O(1)'],
    ['peek', 'O(1)'],
    ['is-empty', 'O(1)'],
    ['size', 'O(1) with a count field'],
    ['clear', 'O(1)'],
  ],
  operations: [
    { id: 'enqueue', label: 'Enqueue values', code: 'for v of values: tail.next = new Node(v); tail = tail.next;', demo: linkedQueueEnqueueDemo },
    { id: 'dequeue', label: 'Dequeue', code: 'head = head.next;', demo: linkedQueueDequeueDemo },
    { id: 'peek', label: 'Peek', code: 'return head.value;', demo: linkedPeekDemo },
    { id: 'empty', label: 'Is empty', code: 'return head === null;', demo: isEmptyDemoFor('queue') },
    { id: 'size', label: 'Size', code: 'return size;', demo: sizeDemoFor('queue') },
    { id: 'clear', label: 'Clear queue', code: 'head = tail = null;', demo: clearDemoFor(listScene, 'Clear drops every node; head and tail are nulled.') },
  ],
  quiz: [
    {
      question: 'Why keep a tail pointer in a linked queue?',
      options: ['To make peek O(1)', 'To make enqueue O(1)', 'To make dequeue O(1)'],
      answer: 1,
      explanation: 'Without a tail pointer, appending would walk the list to the end: O(n).',
    },
  ],
  initial: { objects: listScene([]), caption: 'Empty linked queue.', opId: 0 },
};

export const LINEAR_SPECS: DsaSpec[] = [stackArray, simpleStack, queueArray, stackLinked, queueLinked];