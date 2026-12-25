/** Linear structures: array- and linked-list-backed stacks and queues. */
import type { DsaHighlight, DsaObject, DsaSpec, DsaStep } from '../types';
import { circle, line, listRects, rect, track, valuesFrom, valuesOr } from '../steps';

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

function queueScene(values: number[], tintIndex = -1, tint: DsaHighlight = 'accent'): DsaObject[] {
  return listRects(values, { x: 180, y: 240, size: CELL, gap: GAP }).map((object, index) => ({
    ...object,
    highlight: index === tintIndex ? tint : null,
  }));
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
  t.mark(`s${acc.length - 1}`, { highlight: 'gold' });
  t.say(`The top element is ${acc[acc.length - 1]}.`);
  acc.pop();
  t.replaceAll(stackScene(acc, true));
  t.say('Pop removes the top element.');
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

/** The Push/Pop pair shared by the array stack and UBC's simple stack. */
const STACK_PUSH_POP: DsaSpec['operations'] = [
  { id: 'push', label: 'Push values', code: 'for v of values: stack.push(v);', demo: stackPushDemo },
  { id: 'pop', label: 'Pop', code: 'const top = stack.pop();', demo: stackPopDemo },
];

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

export const stackArray: DsaSpec = {
  id: 'stack-array',
  acceptsValues: true,
  title: 'Stack (array)',
  category: 'Linear',
  blurb: 'LIFO last-in-first-out stack backed by a contiguous array.',
  complexity: [
    ['push', 'O(1)'],
    ['pop', 'O(1)'],
    ['peek', 'O(1)'],
  ],
  operations: [
    ...STACK_PUSH_POP,
    { id: 'peek', label: 'Peek', code: 'const top = stack.peek();', demo: stackPeekDemo },
    { id: 'clear', label: 'Clear stack', code: 'stack.clear();', demo: clearDemoFor(stackScene, 'Clear empties the stack.') },
  ],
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

/** UBC's SimpleStack.html: the push/pop subset of the array stack. */
const simpleStack: DsaSpec = {
  id: 'simple-stack',
  acceptsValues: true,
  title: 'Simple stack',
  category: 'Linear',
  blurb: "The UBC visualiser's minimal stack: push and pop only, no peek.",
  complexity: [
    ['push', 'O(1)'],
    ['pop', 'O(1)'],
  ],
  operations: STACK_PUSH_POP,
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

const queueEnqueueDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  collectValues(
    values,
    base,
    (acc, value) => acc.push(value),
    (acc) => queueScene([...acc], acc.length - 1),
    (value) => `Enqueue ${value} — it joins the tail.`,
  );

const queueDequeueDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The queue is empty — nothing to dequeue.');
    return t.steps;
  }
  t.mark('c0', { highlight: 'gold' });
  t.say(`The front element is ${acc[0]}.`);
  acc.shift();
  t.replaceAll(queueScene(acc));
  t.say('Dequeue removes the front element.');
  return t.steps;
};

const queuePeekDemo = (_values: number[], base: DsaObject[]): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The queue is empty — nothing to peek.');
    return t.steps;
  }
  t.mark('c0', { highlight: 'gold' });
  t.say(`Peek reads the front (${acc[0]}) without removing it.`);
  return t.steps;
};

export const queueArray: DsaSpec = {
  id: 'queue-array',
  acceptsValues: true,
  title: 'Queue (array)',
  category: 'Linear',
  blurb: 'FIFO first-in-first-out queue backed by a contiguous array.',
  complexity: [
    ['enqueue', 'O(1) amortised'],
    ['dequeue', 'O(1)'],
    ['peek', 'O(1)'],
  ],
  operations: [
    { id: 'enqueue', label: 'Enqueue values', code: 'for v of values: queue.enqueue(v);', demo: queueEnqueueDemo },
    { id: 'dequeue', label: 'Dequeue', code: 'const front = queue.dequeue();', demo: queueDequeueDemo },
    { id: 'peek', label: 'Peek', code: 'const front = queue.peek();', demo: queuePeekDemo },
    { id: 'clear', label: 'Clear queue', code: 'queue.clear();', demo: clearDemoFor(queueScene, 'Clear empties the queue.') },
  ],
  quiz: [
    {
      question: 'Which element leaves first from [42, 7, 19]?',
      options: ['19', '42', '7'],
      answer: 1,
      explanation: 'A queue is FIFO: the earliest enqueued element (42) leaves first.',
    },
  ],
  initial: { objects: queueScene([]), caption: 'Empty queue.', opId: 0 },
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

/** Shared head-advance demo: highlight the head, then drop it. */
const linkedAdvanceDemo = (base: DsaObject[], headCaption: string, dropCaption: string): DsaStep[] => {
  const acc = valuesFrom(base);
  const t = track(base);
  if (acc.length === 0) {
    t.say('The list is empty — nothing to advance.');
    return t.steps;
  }
  t.mark('n0', { highlight: 'gold' });
  t.say(headCaption);
  acc.shift();
  t.replaceAll(listScene(acc));
  t.say(dropCaption);
  return t.steps;
};

const linkedPopDemo = (_values: number[], base: DsaObject[]): DsaStep[] =>
  linkedAdvanceDemo(base, 'The head node is the top.', 'Pop drops the head node.');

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
  id: 'stack-linked',
  acceptsValues: true,
  title: 'Stack (linked list)',
  category: 'Linear',
  blurb: 'LIFO stack backed by a singly linked list; push and pop at the head.',
  complexity: [
    ['push', 'O(1)'],
    ['pop', 'O(1)'],
    ['peek', 'O(1)'],
    ['clear', 'O(1)'],
  ],
  operations: [
    { id: 'push', label: 'Push values', code: 'for v of values: head = new Node(v, head);', demo: linkedPushDemo },
    { id: 'pop', label: 'Pop', code: 'head = head.next;', demo: linkedPopDemo },
    { id: 'peek', label: 'Peek', code: 'return head.value;', demo: linkedPeekDemo },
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
  linkedAdvanceDemo(base, 'The head node is the front.', 'Dequeue advances the head past the front node.');

export const queueLinked: DsaSpec = {
  id: 'queue-linked',
  acceptsValues: true,
  title: 'Queue (linked list)',
  category: 'Linear',
  blurb: 'FIFO queue backed by a linked list with head and tail pointers.',
  complexity: [
    ['enqueue', 'O(1)'],
    ['dequeue', 'O(1)'],
    ['peek', 'O(1)'],
    ['clear', 'O(1)'],
  ],
  operations: [
    { id: 'enqueue', label: 'Enqueue values', code: 'for v of values: tail.next = new Node(v); tail = tail.next;', demo: linkedQueueEnqueueDemo },
    { id: 'dequeue', label: 'Dequeue', code: 'head = head.next;', demo: linkedQueueDequeueDemo },
    { id: 'peek', label: 'Peek', code: 'return head.value;', demo: linkedPeekDemo },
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