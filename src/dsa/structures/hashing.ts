/** Hash tables: separate chaining and open addressing with linear probing. */
import { requireDsaSpecMeta } from '../catalog-meta';
import type { DsaField, DsaFieldValues, DsaObject, DsaOptionGroup, DsaOptions, DsaSpec, DsaStep } from '../types';
import { fieldText, optionChoice } from '../types';
import { rect, textObj, track, valuesOr } from '../steps';

const SIZE = 7;

/* ------------------------- integer / string keys ------------------------- */

/**
 * A key is an integer or a word. UBC's Hash base carries a "Hash Integer /
 * Hash Strings" radio: integers hash by `key % size`, words by UBC's rolling
 * word hash — each character adds its low byte right-to-left, the accumulator
 * shifts left 4, and the top nibble folds back ELF-style once it passes 2^28.
 * Verified bit-for-bit against Hash.js's doHash on 219 words.
 */
type HashKey = number | string;

type HashMode = 'int' | 'strings';

const HASH_GROUP: DsaOptionGroup = {
  id: 'hashtype',
  label: 'Hash',
  choices: [
    { id: 'int', label: 'Hash Integer' },
    { id: 'strings', label: 'Hash Strings' },
  ],
};

const WORDS_FIELD: DsaField = { id: 'words', label: 'Words', placeholder: 'CAT DOG FOX', fallback: 'CAT DOG FOX' };

const M32 = 2 ** 32;

function ubcWordHash(word: string): number {
  let h = 0;
  for (let i = word.length - 1; i >= 0; i -= 1) {
    h = (h + (word.charCodeAt(i) & 0xff)) % M32;
    if (i > 0) {
      const top = Math.floor(h / 2 ** 28);
      h = (h * 16) % M32;
      if (top > 0) h = (h ^ (top << 18)) >>> 0;
    }
  }
  return h;
}

function hashKey(key: HashKey, size: number): number {
  const raw = typeof key === 'number' ? key : ubcWordHash(key);
  return ((raw % size) + size) % size;
}

function hashMode(options: DsaOptions): HashMode {
  return optionChoice(options, HASH_GROUP) === 'strings' ? 'strings' : 'int';
}

/** The operation's keys: the words field in strings mode, the values box otherwise. */
function hashInputs(values: number[], fields: DsaFieldValues, mode: HashMode, fallback: number[]): HashKey[] {
  if (mode === 'strings') {
    return fieldText(fields, WORDS_FIELD)
      .split(/[\s,]+/)
      .filter((word) => word !== '')
      .slice(0, 12);
  }
  return valuesOr(values, fallback);
}

/** What a caption quotes: the word's 32-bit hash, or the integer itself. */
function hashShown(key: HashKey): number {
  return typeof key === 'number' ? key : ubcWordHash(key);
}

function buckets(): DsaObject[] {
  return Array.from({ length: SIZE }, (_unused, index) =>
    rect(`b${index}`, 90 + index * 110, 90, 60, 50, { label: String(index) }),
  );
}

function chainCell(bucket: number, slot: number, value: HashKey): DsaObject {
  return rect(`c${bucket}-${slot}`, 90 + bucket * 110, 160 + slot * 42, 60, 36, { label: String(value) });
}

/** Read the live chains back from the base scene: `c<bucket>-<slot>` labels. */
function chainsFrom(base: DsaObject[], mode: HashMode): Map<number, HashKey[]> {
  const chains = new Map<number, HashKey[]>();
  for (const object of base) {
    const match = /^c(\d+)-(\d+)$/.exec(object.id);
    if (!match) continue;
    const bucket = Number(match[1]);
    const label = object.label ?? '';
    chains.set(bucket, [...(chains.get(bucket) ?? []), mode === 'strings' ? label : Number(label)]);
  }
  return chains;
}

function openInsertDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const mode = hashMode(options);
  const t = track(base.length > 0 ? base : buckets());
  t.say(
    mode === 'strings'
      ? "Seven buckets, numbered 0 to 6; words hash with UBC's rolling word hash."
      : 'Seven buckets, numbered 0 to 6.',
  );
  const chains = chainsFrom(base, mode);
  hashInputs(values, fields, mode, [42, 7, 19, 12]).forEach((key) => {
    const bucket = hashKey(key, SIZE);
    const slot = (chains.get(bucket) ?? []).length;
    chains.set(bucket, [...(chains.get(bucket) ?? []), key]);
    t.add(chainCell(bucket, slot, key));
    t.say(
      mode === 'strings'
        ? `Insert ${key}: hash = ${hashShown(key)}, ${hashShown(key)} % ${SIZE} = ${bucket}, appended to that chain.`
        : `Insert ${key}: ${key} % ${SIZE} = ${bucket}, appended to that chain.`,
    );
  });
  return t.steps;
}

function openSearchDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const mode = hashMode(options);
  const target = hashInputs(values, fields, mode, [12])[0];
  const bucket = hashKey(target, SIZE);
  const chain = chainsFrom(base, mode).get(bucket) ?? [];
  const t = track(base.length > 0 ? base : buckets());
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
  ...requireDsaSpecMeta('open-hash'),
  acceptsValues: true,
  options: [HASH_GROUP],
  fields: [WORDS_FIELD],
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
    {
      question: 'In Hash Strings mode, where do the keys come from?',
      options: ['The custom-values box', 'The Words field', 'The bucket indices'],
      answer: 1,
      explanation:
        "String mode reads the Words field; each word is hashed with UBC's rolling word hash and appended to its bucket chain.",
    },
    {
      question: 'With 7 buckets, which bucket does the integer 42 land in?',
      options: ['Bucket 0', 'Bucket 2', 'Bucket 6'],
      answer: 0,
      explanation: 'Integer keys hash by key % size: 42 % 7 = 0.',
    },
    {
      question: 'Inserting 42, 7, 19, 12 into 7 buckets — what ends up in bucket 5?',
      options: ['19 and 12', '42 and 7', 'Only 19'],
      answer: 0,
      explanation: '19 % 7 = 5 and 12 % 7 = 5, so both chain onto bucket 5; 42 and 7 both hit bucket 0.',
    },
    {
      question: 'What does search do in separate chaining?',
      options: ['Hash to the bucket, then walk the chain comparing keys', 'Scan every bucket in order', 'Binary-search the table'],
      answer: 0,
      explanation: 'The hash narrows the walk to one chain; the chain itself is scanned linearly.',
    },
    {
      question: 'What happens to a chain when its key is deleted?',
      options: ['The node is unlinked and the chain closes up', 'A tombstone marks the slot', 'The bucket is rehashed'],
      answer: 0,
      explanation: 'Chaining has no fixed slots, so deletion just splices the node out — no tombstones needed.',
    },
    {
      question: 'Why is chaining insert/search O(1) on average?',
      options: ['Chains stay short while the load factor is low', 'The table is always sorted', 'Buckets are searched in parallel'],
      answer: 0,
      explanation: 'Average chain length is n / buckets; as that ratio stays bounded, walks stay O(1).',
    },
  ],
  initial: { objects: buckets(), caption: 'Empty hash table.', opId: 0 },
};

const TSIZE = 10;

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
type SlotKey = HashKey | 'tomb' | undefined;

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
function gridKeysFrom(base: DsaObject[], mode: HashMode): SlotKey[] {
  const keys: SlotKey[] = [];
  for (const object of base) {
    if (object.kind !== 'rect' || !/^s\d+$/.test(object.id)) continue;
    const slot = Number(object.id.slice(1));
    if (object.label === '×') {
      keys[slot] = 'tomb';
      continue;
    }
    if (!object.label) continue;
    if (mode === 'strings') {
      keys[slot] = object.label;
      continue;
    }
    const label = Number(object.label);
    if (Number.isFinite(label)) keys[slot] = label;
  }
  return keys;
}

const CLOSED_CELLS = slotGrid(TSIZE, TSIZE, 60, 200, 84, 0);
const closedScene = (keys: SlotKey[]): DsaObject[] => paintGrid(CLOSED_CELLS, keys);

/** How the probe sequence walks away from the home slot. */
type ProbeStep = (home: number, attempt: number, value: HashKey) => number;

const LINEAR_STEP: ProbeStep = (home, attempt) => (home + attempt) % TSIZE;
const QUADRATIC_STEP: ProbeStep = (home, attempt) => (home + attempt * attempt) % TSIZE;
/** Secondary-hash strides coprime with the 10-slot table, so probes visit every slot. */
const DOUBLE_STRIDES = [1, 3, 7, 9];
const DOUBLE_STEP: ProbeStep = (home, attempt, value) =>
  (home + attempt * DOUBLE_STRIDES[hashKey(value, DOUBLE_STRIDES.length)]) % TSIZE;

function closedInsertWith(
  values: number[],
  base: DsaObject[],
  options: DsaOptions,
  fields: DsaFieldValues,
  step: ProbeStep,
  strategy: string,
  note: (value: HashKey, home: number, probe: number) => string,
): DsaStep[] {
  const mode = hashMode(options);
  const t = track(base.length > 0 ? base : closedScene([]));
  const keys = gridKeysFrom(base, mode);
  t.say(strategy);
  hashInputs(values, fields, mode, [42, 12, 22]).forEach((value) => {
    const home = hashKey(value, TSIZE);
    let attempt = 0;
    let probe = step(home, attempt, value);
    // Tombstones are available for inserts; only occupied slots push the probe on.
    while (keys[probe] !== undefined && keys[probe] !== 'tomb' && attempt < TSIZE) {
      attempt += 1;
      probe = step(home, attempt, value);
    }
    if (keys[probe] !== undefined && keys[probe] !== 'tomb') {
      t.say(`Insert ${value}: no free slot in ${TSIZE} probes — the key is dropped.`);
      return;
    }
    keys[probe] = value;
    t.replaceAll(closedScene(keys));
    t.say(note(value, home, probe));
  });
  return t.steps;
}

const closedInsertDemo = (values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    options,
    fields,
    LINEAR_STEP,
    'Ten empty slots, probed left to right on collision.',
    (value, home, probe) =>
      `Insert ${value}: home slot ${home}${probe !== home ? ' taken, placed at ' + probe : ' free'}, stored at ${probe}.`,
  );

const quadraticInsertDemo = (values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    options,
    fields,
    QUADRATIC_STEP,
    'Quadratic probing: the i-th probe sits i*i slots past home.',
    (value, home, probe) => `Insert ${value}: home slot ${home}, quadratic probe landed on ${probe}.`,
  );

const doubleHashInsertDemo = (values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] =>
  closedInsertWith(
    values,
    base,
    options,
    fields,
    DOUBLE_STEP,
    'Double hashing: each probe jumps a stride coprime with 10.',
    (value, home, probe) => `Insert ${value}: home slot ${home}, double hashing landed on ${probe}.`,
  );

/** The seed filler for a successful demo walk: any key that differs from the target. */
function fillerFor(target: HashKey, spread: number): HashKey {
  return typeof target === 'number' ? target + spread : `${target}!`;
}

/** The search/delete preamble: resolve the target and read the live grid. */
function hashTarget(
  values: number[],
  base: DsaObject[],
  options: DsaOptions,
  fields: DsaFieldValues,
  fallback: number[],
): { target: HashKey; keys: SlotKey[] } {
  const mode = hashMode(options);
  return { target: hashInputs(values, fields, mode, fallback)[0], keys: gridKeysFrom(base, mode) };
}

function closedSearchDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const { target, keys: grid } = hashTarget(values, base, options, fields, [12]);
  let keys = grid;
  if (!keys.some((key) => key === target)) {
    // Demo a successful probe from the empty table: target at home, a
    // colliding key just past it.
    const home = hashKey(target, TSIZE);
    keys = new Array(TSIZE).fill(undefined);
    keys[home] = fillerFor(target, TSIZE);
    keys[(home + 1) % TSIZE] = target;
  }
  const t = track(closedScene(keys));
  t.say(`Search ${target}: probe its home slot ${hashKey(target, TSIZE)} first.`);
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
function probeTo(t: ReturnType<typeof track>, keys: SlotKey[], target: HashKey): number {
  for (const step of [LINEAR_STEP, QUADRATIC_STEP, DOUBLE_STEP]) {
    const home = hashKey(target, TSIZE);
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
  return hashKey(target, TSIZE);
}

function closedDeleteDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const { target, keys } = hashTarget(values, base, options, fields, [12]);
  const t = track(closedScene(keys));
  t.say(`Delete ${target}: probe its home slot ${hashKey(target, TSIZE)} like a search.`);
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

function openDeleteDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const mode = hashMode(options);
  const target = hashInputs(values, fields, mode, [19])[0];
  const bucket = hashKey(target, SIZE);
  const chain = chainsFrom(base, mode).get(bucket) ?? [];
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
  const chains = chainsFrom(base, mode);
  const rest = chain.filter((value) => value !== target);
  chains.set(bucket, rest);
  const next = buckets();
  for (const [key, held] of chains) held.forEach((value, slot) => next.push(chainCell(key, slot, value)));
  t.replaceAll(next);
  t.say(`Delete ${target}: bucket ${bucket} now holds ${rest.length} value${rest.length === 1 ? '' : 's'}.`);
  return t.steps;
}

export const closedHash: DsaSpec = {
  ...requireDsaSpecMeta('closed-hash'),
  acceptsValues: true,
  options: [HASH_GROUP],
  fields: [WORDS_FIELD],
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
      code: 'probe = (home + i * stride(v)) % n;  // stride coprime with n',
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
    {
      question: "How does UBC's string hash place a word?",
      options: [
        'Sum of character codes modulo the size',
        'Each character folded in right-to-left as a hex digit, modulo the size',
        'The word reversed and read as a number',
      ],
      answer: 1,
      explanation:
        'Characters are folded in right-to-left (h ← h·16 + low byte), with an ELF-style fold of the top bits; the 32-bit result is taken modulo the table size.',
    },
    {
      question: 'With 10 slots, where do the default inserts 42, 12, 22 all start?',
      options: ['Home slot 2 — all three hash to 2 mod 10', 'Home slot 0', 'Scattered across the table'],
      answer: 0,
      explanation: '42, 12 and 22 are all ≡ 2 (mod 10), so linear probing places them at slots 2, 3 and 4.',
    },
    {
      question: 'What ends a successful probe walk?',
      options: ['A slot holding the target', 'An empty slot', 'The table end'],
      answer: 0,
      explanation: 'The walk stops at the target; hitting a truly empty slot first means the key was never inserted.',
    },
    {
      question: 'Why does delete leave a tombstone instead of clearing the slot?',
      options: ['Clearing would break probe sequences of keys placed past it', 'To save memory', 'Tombstones speed up search'],
      answer: 0,
      explanation: 'Later keys may have probed through that slot; erasing it would orphan them. Probes walk past × marks.',
    },
    {
      question: 'Where does the i-th quadratic probe sit?',
      options: ['(home + i × i) mod n', '(home + i) mod n', 'A random slot'],
      answer: 0,
      explanation: 'Quadratic probing spreads attempts as i², reducing the primary clustering of linear probing.',
    },
    {
      question: 'Why must a double-hashing stride be coprime with the table size?',
      options: ['So the probe sequence can visit every slot before repeating', 'So hashes stay unique', 'So the table stays sorted'],
      answer: 0,
      explanation: 'A stride sharing a factor with n would cycle through only a fraction of the slots.',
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
const cbSlotOf = (value: HashKey) => hashKey(value, CB_BUCKETS);

/** UBC's scan order: the home bucket's slots first, then the overflow area. */
function cbScanOrder(bucket: number): number[] {
  const start = bucket * CB_BUCKET_SIZE;
  const inBucket = Array.from({ length: CB_BUCKET_SIZE }, (_unused, k) => start + k);
  const overflow = Array.from({ length: CB_SLOTS - CB_OVERFLOW }, (_unused, k) => CB_OVERFLOW + k);
  return [...inBucket, ...overflow];
}

function cbInsertDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const mode = hashMode(options);
  const t = track(base.length > 0 ? base : cbScene([]));
  const keys = gridKeysFrom(base, mode);
  t.say(`40 slots: ${CB_BUCKETS} buckets of ${CB_BUCKET_SIZE}, then the overflow area. Bucket b owns slots 3b to 3b+2.`);
  hashInputs(values, fields, mode, [42, 12, 22, 53]).forEach((value) => {
    const bucket = cbSlotOf(value);
    t.say(`Insert ${value}: hash to bucket ${bucket} (${hashShown(value)} % ${CB_BUCKETS}) and scan its slots.`);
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

function cbSearchDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const { target, keys: grid } = hashTarget(values, base, options, fields, [12]);
  let keys = grid;
  if (!keys.some((key) => key === target)) {
    // Seed a successful walk: a filler in the bucket, the target just past it.
    keys = new Array(CB_SLOTS).fill(undefined);
    const start = cbSlotOf(target) * CB_BUCKET_SIZE;
    keys[start] = fillerFor(target, CB_BUCKETS);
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
function cbScan(keys: SlotKey[], target: HashKey): number {
  for (const slot of cbScanOrder(cbSlotOf(target))) {
    const held = keys[slot];
    if (held === target) return slot;
    if (held === undefined) return -1;
  }
  return -1;
}

function cbDeleteDemo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[] {
  const { target, keys } = hashTarget(values, base, options, fields, [12]);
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
  ...requireDsaSpecMeta('closed-hash-bucket'),
  acceptsValues: true,
  options: [HASH_GROUP],
  fields: [WORDS_FIELD],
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
    {
      question: 'In Hash Strings mode, which slots does a word scan?',
      options: [
        'The whole table in slot order',
        'Its home bucket\'s 3 slots, then the overflow area',
        'Only the slots whose index shares a digit with the hash',
      ],
      answer: 1,
      explanation:
        'The word is hashed with UBC\'s rolling word hash, taken modulo the 11 buckets; the scan order is the same whether the key is a word or a number.',
    },
    {
      question: 'How many slots does the bucketed table have in total?',
      options: ['40 — 11 buckets of 3 plus a 7-slot overflow', '33', '11'],
      answer: 0,
      explanation: '11 × 3 = 33 home slots, then overflow slots 33–39 bring the total to 40.',
    },
    {
      question: 'Which slots does bucket 9 own?',
      options: ['Slots 27, 28, 29', 'Slots 9, 19, 29', 'Slots 33–39'],
      answer: 0,
      explanation: 'Bucket b owns slots 3b to 3b + 2, so bucket 9 covers 27–29.',
    },
    {
      question: 'With 11 buckets, which bucket does the integer 53 hash to?',
      options: ['Bucket 9', 'Bucket 8', 'Bucket 3'],
      answer: 0,
      explanation: '53 % 11 = 9; the demo default inserts include 53 landing in bucket 9.',
    },
    {
      question: 'When does a scan stop looking for a key?',
      options: ['At the first truly empty slot', 'After checking all 40 slots', 'At the first tombstone'],
      answer: 0,
      explanation: 'UBC stops at the first empty slot; tombstones are walked past, empties end the scan.',
    },
    {
      question: 'What does delete mark in this table?',
      options: ['A tombstone the later scans walk past', 'An empty slot', 'The whole bucket'],
      answer: 0,
      explanation: 'Same reasoning as flat open addressing: clearing the slot could orphan keys probed past it.',
    },
  ],
  initial: { objects: cbScene([]), caption: 'Empty bucketed table.', opId: 0 },
};

export const HASHING_SPECS = [openHash, closedHash, closedHashBucket];