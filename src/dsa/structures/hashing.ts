/** Hash tables: separate chaining and open addressing with linear probing. */
import type { DsaObject, DsaSpec, DsaStep } from '../types';
import { rect, textObj, track, valuesOr } from '../steps';

const SIZE = 7;
const bucketOf = (value: number) => value % SIZE;

function buckets(): DsaObject[] {
  return Array.from({ length: SIZE }, (_unused, index) =>
    rect(`b${index}`, 90 + index * 110, 90, 60, 50, { label: String(index) }),
  );
}

function chainCell(bucket: number, slot: number, value: number): DsaObject {
  return rect(`c${bucket}-${slot}`, 90 + bucket * 110, 160 + slot * 42, 60, 36, { label: String(value) });
}

/** Read the live chains back from the base scene: `c<bucket>-<slot>` labels. */
function chainsFrom(base: DsaObject[]): Map<number, number[]> {
  const chains = new Map<number, number[]>();
  for (const object of base) {
    const match = /^c(\d+)-(\d+)$/.exec(object.id);
    if (!match) continue;
    const bucket = Number(match[1]);
    chains.set(bucket, [...(chains.get(bucket) ?? []), Number(object.label)]);
  }
  return chains;
}

function openInsertDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const t = track(base.length > 0 ? base : buckets());
  t.say('Seven buckets, numbered 0 to 6.');
  const chains = chainsFrom(base);
  valuesOr(values, [42, 7, 19, 12]).forEach((value) => {
    const bucket = bucketOf(value);
    const slot = (chains.get(bucket) ?? []).length;
    chains.set(bucket, [...(chains.get(bucket) ?? []), value]);
    t.add(chainCell(bucket, slot, value));
    t.say(`Insert ${value}: ${value} % ${SIZE} = ${bucket}, appended to that chain.`);
  });
  return t.steps;
}

function openSearchDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [12])[0];
  const bucket = bucketOf(target);
  const chain = chainsFrom(base).get(bucket) ?? [];
  const t = track(chain.length > 0 ? base : [...buckets(), chainCell(bucket, 0, target)]);
  t.say(`Search ${target}: hash to bucket ${bucket} and walk the chain.`);
  let found = false;
  for (const [slot, value] of chain.entries()) {
    if (found) break;
    if (value !== target) {
      t.mark(`c${bucket}-${slot}`, { highlight: 'gold' });
      t.say(`${value} is not ${target} — keep walking.`);
      t.mark(`c${bucket}-${slot}`, { highlight: null });
    } else {
      t.mark(`c${bucket}-${slot}`, { highlight: 'green' });
      t.say(`Found ${target} in the chain.`);
      found = true;
    }
  }
  if (!found) t.say(`Search ${target}: bucket ${bucket} does not hold it.`);
  return t.steps;
}

export const openHash: DsaSpec = {
  id: 'open-hash',
  acceptsValues: true,
  title: 'Open hashing (chaining)',
  category: 'Hashing',
  blurb: 'Each bucket holds a chain; collisions append to the chain.',
  complexity: [
    ['insert', 'O(1) average'],
    ['search', 'O(1) average'],
    ['delete', 'O(1) average'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'table[hash(v)].push(v);', demo: openInsertDemo },
    { id: 'search', label: 'Search value', code: 'table[hash(target)].includes(target);', demo: openSearchDemo },
    { id: 'delete', label: 'Delete value', code: 'unlink from the chain; the chain closes up;', demo: openDeleteDemo },
  ],
  quiz: [
    {
      question: 'What happens on a collision in separate chaining?',
      options: ['The key is dropped', 'It is appended to the bucket chain', 'The table doubles'],
      answer: 1,
      explanation: 'Chaining stores all colliding keys in a per-bucket list.',
    },
  ],
  initial: { objects: buckets(), caption: 'Empty hash table.', opId: 0 },
};

const TSIZE = 10;
const slotOf = (value: number) => value % TSIZE;

/** One cell of a slot grid: its index plus top-left corner on the stage. */
type SlotCell = { index: number; x: number; y: number };

/** A `perRow`-wide grid of cells starting at (x0, y0), spaced by (dx, dy). */
function slotGrid(count: number, perRow: number, x0: number, y0: number, dx: number, dy: number): SlotCell[] {
  return Array.from({ length: count }, (_unused, index) => ({
    index,
    x: x0 + (index % perRow) * dx,
    y: y0 + Math.floor(index / perRow) * dy,
  }));
}

const CELL_W = 64;
const CELL_H = 50;

/** A deleted slot: occupied for probes, available for inserts (UBC's tombstone). */
type SlotKey = number | 'tomb' | undefined;

/** Paint a grid: the key inside each cell, its index as a label underneath. */
function paintGrid(cells: SlotCell[], keys: SlotKey[]): DsaObject[] {
  const out: DsaObject[] = [];
  for (const cell of cells) {
    const held = keys[cell.index];
    const label = held === undefined ? undefined : held === 'tomb' ? '×' : String(held);
    out.push(rect(`s${cell.index}`, cell.x, cell.y, CELL_W, CELL_H, { label }));
    out.push(textObj(`ix${cell.index}`, cell.x, cell.y + CELL_H + 4, CELL_W, 20, String(cell.index)));
  }
  return out;
}

/** Read the grid's keys back from the base scene: `s<index>` cell labels. */
function gridKeysFrom(base: DsaObject[]): SlotKey[] {
  const keys: SlotKey[] = [];
  for (const object of base) {
    if (object.kind !== 'rect' || !/^s\d+$/.test(object.id)) continue;
    const slot = Number(object.id.slice(1));
    if (object.label === '×') {
      keys[slot] = 'tomb';
      continue;
    }
    if (!object.label) continue;
    const label = Number(object.label);
    if (Number.isFinite(label)) keys[slot] = label;
  }
  return keys;
}

const CLOSED_CELLS = slotGrid(TSIZE, TSIZE, 60, 200, 84, 0);
const closedScene = (keys: SlotKey[]): DsaObject[] => paintGrid(CLOSED_CELLS, keys);

/** How the probe sequence walks away from the home slot. */
type ProbeStep = (home: number, attempt: number, value: number) => number;

const LINEAR_STEP: ProbeStep = (home, attempt) => (home + attempt) % TSIZE;
const QUADRATIC_STEP: ProbeStep = (home, attempt) => (home + attempt * attempt) % TSIZE;
/** UBC ClosedHash2's secondary hash: a step in 1..7, coprime with the table size. */
const DOUBLE_STEP: ProbeStep = (home, attempt, value) => (home + attempt * (7 - (value % 7))) % TSIZE;

function closedInsertWith(
  values: number[],
  base: DsaObject[],
  step: ProbeStep,
  strategy: string,
  note: (value: number, home: number, probe: number) => string,
): DsaStep[] {
  const t = track(base.length > 0 ? base : closedScene([]));
  const keys = gridKeysFrom(base);
  t.say(strategy);
  valuesOr(values, [42, 12, 22]).forEach((value) => {
    const home = slotOf(value);
    let attempt = 0;
    let probe = step(home, attempt, value);
    // Tombstones are available for inserts; only occupied slots push the probe on.
    while (typeof keys[probe] === 'number' && attempt < TSIZE) {
      attempt += 1;
      probe = step(home, attempt, value);
    }
    keys[probe] = value;
    t.replaceAll(closedScene(keys));
    t.say(note(value, home, probe));
  });
  return t.steps;
}

const closedInsertDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    LINEAR_STEP,
    'Ten empty slots, probed left to right on collision.',
    (value, home, probe) =>
      `Insert ${value}: home slot ${home}${probe !== home ? ' taken, placed at ' + probe : ' free'}, stored at ${probe}.`,
  );

const quadraticInsertDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    QUADRATIC_STEP,
    'Quadratic probing: the i-th probe sits i*i slots past home.',
    (value, home, probe) => `Insert ${value}: home slot ${home}, quadratic probe landed on ${probe}.`,
  );

const doubleHashInsertDemo = (values: number[], base: DsaObject[]): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    DOUBLE_STEP,
    'Double hashing: each probe jumps 7 − (value % 7) slots.',
    (value, home, probe) => `Insert ${value}: home slot ${home}, double hashing landed on ${probe}.`,
  );

function closedSearchDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [12])[0];
  let keys = gridKeysFrom(base);
  if (!keys.some((key) => key === target)) {
    // Demo a successful probe from the empty table: target at home, a
    // colliding key just past it.
    const home = slotOf(target);
    const filler = target + TSIZE;
    keys = new Array(TSIZE).fill(undefined);
    keys[home] = filler;
    keys[(home + 1) % TSIZE] = target;
  }
  const t = track(closedScene(keys));
  t.say(`Search ${target}: probe its home slot ${slotOf(target)} first.`);
  const probe = probeTo(t, keys, target);
  if (keys[probe] !== target) {
    t.say(`Slot ${probe} is empty — ${target} is not in the table.`);
    return t.steps;
  }
  t.mark(`s${probe}`, { highlight: 'green' });
  t.say(`Slot ${probe} holds ${target} — found.`);
  return t.steps;
}

function probeMessage(probe: number, held: SlotKey): string {
  return held === 'tomb' ? `Slot ${probe} is a tombstone — probe past it.` : `Slot ${probe} holds ${held} — probe the next slot.`;
}

/**
 * Probe from the home slot; only a truly empty slot ends the walk.
 *
 * A table's search must use the probe sequence it was inserted with, and the
 * scene does not record which that was — operations chain, so a quadratic or
 * double-hashed table can reach a search. Walk each sequence until one
 * resolves; a hit is only reported where the slot actually holds the target.
 */
function probeTo(t: ReturnType<typeof track>, keys: SlotKey[], target: number): number {
  for (const step of [LINEAR_STEP, QUADRATIC_STEP, DOUBLE_STEP]) {
    const home = slotOf(target);
    let attempt = 0;
    let probe = step(home, attempt, target);
    while (keys[probe] !== target && keys[probe] !== undefined && attempt < TSIZE) {
      t.mark(`s${probe}`, { highlight: 'gold' });
      t.say(probeMessage(probe, keys[probe]));
      t.mark(`s${probe}`, { highlight: null });
      attempt += 1;
      probe = step(home, attempt, target);
    }
    if (keys[probe] === target) return probe;
  }
  return slotOf(target);
}

function closedDeleteDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [12])[0];
  const keys = gridKeysFrom(base);
  const t = track(closedScene(keys));
  t.say(`Delete ${target}: probe its home slot ${slotOf(target)} like a search.`);
  const probe = probeTo(t, keys, target);
  if (keys[probe] !== target) {
    t.say(`Slot ${probe} is empty — ${target} was never inserted; nothing to delete.`);
    return t.steps;
  }
  const next = [...keys];
  next[probe] = 'tomb';
  t.replaceAll(closedScene(next));
  t.say(`Slot ${probe} held ${target} — mark it deleted so later probes walk past it.`);
  return t.steps;
}

function openDeleteDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [19])[0];
  const bucket = bucketOf(target);
  const chain = chainsFrom(base).get(bucket) ?? [];
  const index = chain.indexOf(target);
  const t = track(chain.length > 0 ? base : buckets());
  if (index === -1) {
    t.say(`Delete ${target}: bucket ${bucket} does not hold it.`);
    return t.steps;
  }
  t.say(`Delete ${target}: hash to bucket ${bucket} and walk the chain.`);
  for (let slot = 0; slot < index; slot += 1) {
    t.mark(`c${bucket}-${slot}`, { highlight: 'gold' });
    t.say(`${chain[slot]} is not ${target} — keep walking.`);
    t.mark(`c${bucket}-${slot}`, { highlight: null });
  }
  t.mark(`c${bucket}-${index}`, { highlight: 'green' });
  t.say(`${target} found at slot ${index} — unlink it and close the chain up.`);
  const chains = chainsFrom(base);
  const rest = chain.filter((value) => value !== target);
  chains.set(bucket, rest);
  const next = buckets();
  for (const [key, held] of chains) held.forEach((value, slot) => next.push(chainCell(key, slot, value)));
  t.replaceAll(next);
  t.say(`Delete ${target}: bucket ${bucket} now holds ${rest.length} value${rest.length === 1 ? '' : 's'}.`);
  return t.steps;
}

export const closedHash: DsaSpec = {
  id: 'closed-hash',
  acceptsValues: true,
  title: 'Closed hashing (probing)',
  category: 'Hashing',
  blurb: 'One key per slot; collisions probe forward until a free slot.',
  complexity: [
    ['insert', 'O(1) average'],
    ['search', 'O(1) average'],
    ['delete', 'O(1) average'],
    ['insert-quad', 'O(1) average'],
    ['insert-double', 'O(1) average'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'while (table[probe]) probe = (probe + 1) % n;', demo: closedInsertDemo },
    { id: 'search', label: 'Search value', code: 'probe until table[probe] === target;', demo: closedSearchDemo },
    { id: 'delete', label: 'Delete value', code: 'mark the slot deleted; probes walk past it;', demo: closedDeleteDemo },
    {
      id: 'insert-quad',
      label: 'Insert (quadratic probing)',
      code: 'probe = (home + i * i) % n;',
      demo: quadraticInsertDemo,
    },
    {
      id: 'insert-double',
      label: 'Insert (double hashing)',
      code: 'probe = (home + i * (7 - v % 7)) % n;',
      demo: doubleHashInsertDemo,
    },
  ],
  quiz: [
    {
      question: 'What makes open addressing degrade as the table fills?',
      options: ['Chains grow long', 'Probe sequences lengthen', 'Hashes collide more'],
      answer: 1,
      explanation: 'Load factor rises, so probes run longer before finding a free slot.',
    },
  ],
  initial: { objects: closedScene([]), caption: 'Empty probe table.', opId: 0 },
};

/* ------------------------- closed hashing, bucketed ------------------------ */

/** UBC's ClosedHashBucket: 11 buckets of 3 slots, plus a 7-slot overflow area. */
const CB_BUCKETS = 11;
const CB_BUCKET_SIZE = 3;
const CB_SLOTS = 40;
const CB_OVERFLOW = CB_BUCKETS * CB_BUCKET_SIZE;
const CB_CELLS = slotGrid(CB_SLOTS, 10, 60, 60, 84, 92);
const cbScene = (keys: SlotKey[]): DsaObject[] => paintGrid(CB_CELLS, keys);
const cbSlotOf = (value: number) => value % CB_BUCKETS;

/** UBC's scan order: the home bucket's slots first, then the overflow area. */
function cbScanOrder(bucket: number): number[] {
  const start = bucket * CB_BUCKET_SIZE;
  const inBucket = Array.from({ length: CB_BUCKET_SIZE }, (_unused, k) => start + k);
  const overflow = Array.from({ length: CB_SLOTS - CB_OVERFLOW }, (_unused, k) => CB_OVERFLOW + k);
  return [...inBucket, ...overflow];
}

function cbInsertDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const t = track(base.length > 0 ? base : cbScene([]));
  const keys = gridKeysFrom(base);
  t.say(`40 slots: ${CB_BUCKETS} buckets of ${CB_BUCKET_SIZE}, then the overflow area. Bucket b owns slots 3b to 3b+2.`);
  valuesOr(values, [42, 12, 22, 53]).forEach((value) => {
    const bucket = cbSlotOf(value);
    t.say(`Insert ${value}: hash to bucket ${bucket} (${value} % ${CB_BUCKETS}) and scan its slots.`);
    let placed = -1;
    for (const slot of cbScanOrder(bucket)) {
      const held = keys[slot];
      if (held === undefined || held === 'tomb') {
        placed = slot;
        break;
      }
      t.mark(`s${slot}`, { highlight: 'gold' });
      t.say(`Slot ${slot} holds ${held} — keep scanning.`);
      t.mark(`s${slot}`, { highlight: null });
    }
    if (placed === -1) {
      t.say(`Insert ${value}: every slot in the table is taken — the key is dropped.`);
      return;
    }
    keys[placed] = value;
    t.replaceAll(cbScene(keys));
    const where = placed >= CB_OVERFLOW ? 'the overflow area' : `bucket ${bucket}`;
    t.say(`Slot ${placed} was free — ${value} is stored in ${where}.`);
  });
  return t.steps;
}

function cbSearchDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [12])[0];
  let keys = gridKeysFrom(base);
  if (!keys.some((key) => key === target)) {
    // Seed a successful walk: a filler in the bucket, the target just past it.
    keys = new Array(CB_SLOTS).fill(undefined);
    const start = cbSlotOf(target) * CB_BUCKET_SIZE;
    keys[start] = target + CB_BUCKETS;
    keys[start + 1] = target;
  }
  const t = track(cbScene(keys));
  const bucket = cbSlotOf(target);
  t.say(`Find ${target}: scan bucket ${bucket}'s slots, then the overflow area if needed.`);
  let found = -1;
  for (const slot of cbScanOrder(bucket)) {
    const held = keys[slot];
    if (held === target) {
      found = slot;
      break;
    }
    if (held === undefined) break; // UBC stops at the first truly empty slot.
    t.mark(`s${slot}`, { highlight: 'gold' });
    t.say(held === 'tomb' ? `Slot ${slot} is a tombstone — probe past it.` : `Slot ${slot} holds ${held} — not ${target}.`);
    t.mark(`s${slot}`, { highlight: null });
  }
  if (found === -1) {
    t.say(`${target} is not in the table — the scan hit an empty slot.`);
    return t.steps;
  }
  t.mark(`s${found}`, { highlight: 'green' });
  t.say(`Slot ${found} holds ${target} — found.`);
  return t.steps;
}

/** Scan a bucket like UBC's getElemIndex: the target's slot, or -1 at the first empty one. */
function cbScan(keys: SlotKey[], target: number): number {
  for (const slot of cbScanOrder(cbSlotOf(target))) {
    const held = keys[slot];
    if (held === target) return slot;
    if (held === undefined) return -1;
  }
  return -1;
}

function cbDeleteDemo(values: number[], base: DsaObject[]): DsaStep[] {
  const target = valuesOr(values, [12])[0];
  const keys = gridKeysFrom(base);
  const t = track(cbScene(keys));
  t.say(`Delete ${target}: scan bucket ${cbSlotOf(target)} like a search.`);
  const found = cbScan(keys, target);
  if (found === -1) {
    t.say(`${target} was never inserted — nothing to delete.`);
    return t.steps;
  }
  const next = [...keys];
  next[found] = 'tomb';
  t.replaceAll(cbScene(next));
  t.say(`Slot ${found} held ${target} — mark it deleted so later scans walk past it.`);
  return t.steps;
}

export const closedHashBucket: DsaSpec = {
  id: 'closed-hash-bucket',
  acceptsValues: true,
  title: 'Closed hashing (buckets)',
  category: 'Hashing',
  blurb: "UBC's bucket-scan open addressing: 11 buckets of 3 slots plus overflow.",
  complexity: [
    ['insert', 'O(1) average'],
    ['search', 'O(1) average'],
    ['delete', 'O(1) average'],
  ],
  operations: [
    { id: 'insert', label: 'Insert values', code: 'scan bucket slots, then overflow, for a free one;', demo: cbInsertDemo },
    { id: 'search', label: 'Find value', code: 'scan until the value or an empty slot;', demo: cbSearchDemo },
    { id: 'delete', label: 'Delete value', code: 'mark the slot deleted; scans walk past it;', demo: cbDeleteDemo },
  ],
  quiz: [
    {
      question: 'Where does a key go when its bucket\'s 3 slots are all full?',
      options: ['It is dropped', 'It goes to the overflow area', 'The bucket grows'],
      answer: 1,
      explanation: 'UBC scans the overflow slots (33–39) after the home bucket is full.',
    },
  ],
  initial: { objects: cbScene([]), caption: 'Empty bucketed table.', opId: 0 },
};

export const HASHING_SPECS = [openHash, closedHash, closedHashBucket];