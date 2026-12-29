/**
 * Builder + layout helpers shared by every DSA step generator.
 *
 * Generators mutate a working object list through the pure helpers below and
 * push snapshots with `snap`; the shared geometry (list rows, bar charts, tree
 * and ring layouts, grids) lives here so the ~45 per-structure generators stay
 * small and the fallow clone gate sees one implementation, not forty.
 */
import type { DsaObject, DsaStep } from './types';

/** Logical drawing surface; renderers scale it to fit the container. */
export const STAGE_W = 960;
export const STAGE_H = 520;

export function rect(id: string, x: number, y: number, w: number, h: number, extra: Partial<DsaObject> = {}): DsaObject {
  return { id, kind: 'rect', x, y, w, h, ...extra };
}

export function circle(id: string, cx: number, cy: number, r: number, extra: Partial<DsaObject> = {}): DsaObject {
  return { id, kind: 'circle', x: cx, y: cy, w: r * 2, h: r * 2, ...extra };
}

export function line(id: string, x1: number, y1: number, x2: number, y2: number, extra: Partial<DsaObject> = {}): DsaObject {
  return { id, kind: 'line', x: x1, y: y1, x2, y2, w: 0, h: 0, ...extra };
}

export function textObj(id: string, x: number, y: number, w: number, h: number, label: string, extra: Partial<DsaObject> = {}): DsaObject {
  return { id, kind: 'text', x, y, w, h, label, ...extra };
}

/** A snapshot: objects are copied so later mutation cannot rewrite history. */
export function snap(objects: DsaObject[], caption: string): DsaStep {
  return { objects: objects.map((object) => ({ ...object })), caption, opId: 0 };
}

/** Replace the object with `id`, or append `object` when it is new. */
export function put(objects: DsaObject[], object: DsaObject): DsaObject[] {
  const index = objects.findIndex((entry) => entry.id === object.id);
  if (index === -1) return [...objects, object];
  const next = [...objects];
  next[index] = object;
  return next;
}

export function drop(objects: DsaObject[], id: string): DsaObject[] {
  return objects.filter((object) => object.id !== id);
}

/** Apply a partial patch to one object (tints, moves, relabels). */
export function tint(objects: DsaObject[], id: string, patch: Partial<DsaObject>): DsaObject[] {
  return objects.map((object) => (object.id === id ? { ...object, ...patch } : object));
}

/* -------------------------------- layouts -------------------------------- */

/** A row (or column) of equally spaced cells; `values` supply the labels. */
export function listRects(
  values: (string | number)[],
  opts: { x: number; y: number; size?: number; gap?: number; vertical?: boolean },
): DsaObject[] {
  const size = opts.size ?? 44;
  const gap = opts.gap ?? 6;
  return values.map((value, index) =>
    opts.vertical
      ? rect(`c${index}`, opts.x, opts.y + index * (size + gap), size, size, { label: String(value) })
      : rect(`c${index}`, opts.x + index * (size + gap), opts.y, size, size, { label: String(value) }),
  );
}

/**
 * Tree node position from depth and in-order rank: in-order index is the
 * left-to-right order, so siblings never overlap for any binary search tree.
 */
export function treeXY(depth: number, inorder: number, opts: { y0?: number; hGap?: number; vGap?: number } = {}) {
  const hGap = opts.hGap ?? 56;
  const vGap = opts.vGap ?? 64;
  return { x: 40 + inorder * hGap, y: (opts.y0 ?? 60) + depth * vGap };
}

/** Custom values from the input field, or the generator's baked demo input. */
export function valuesOr(values: number[], fallback: number[]): number[] {
  return values.length > 0 ? values : fallback;
}

/** Read the current numeric values back from a scene's cell labels, in scene order. */
export function valuesFrom(objects: DsaObject[]): number[] {
  return objects
    .filter((object) => object.kind === 'rect' || object.kind === 'circle')
    .map((object) => Number(object.label))
    .filter((value) => Number.isFinite(value));
}



/** The order an operation starts from: the live scene's cells when present, else typed values. */
export function composeOrder(values: number[], base: DsaObject[], fallback: number[]): number[] {
  const current = valuesFrom(base);
  return current.length > 0 ? current : valuesOr(values, fallback);
}

/** The order a sort starts from: typed values when present, else the live scene, else the fallback. */
export function sortOrder(values: number[], base: DsaObject[], fallback: number[]): number[] {
  return values.length > 0 ? values : composeOrder(values, base, fallback);
}

/**
 * Generator scaffolding: mutate a working object list and emit snapshots.
 * `say` pushes the current list as one step, so a generator reads as a script.
 */
export function track(initial: DsaObject[] = []) {
  let objects = initial;
  const steps: DsaStep[] = [];
  return {
    steps,
    say(caption: string) {
      steps.push(snap(objects, caption));
    },
    add(object: DsaObject) {
      objects = put(objects, object);
    },
    remove(id: string) {
      objects = drop(objects, id);
    },
    mark(id: string, patch: Partial<DsaObject>) {
      objects = tint(objects, id, patch);
    },
    replaceAll(next: DsaObject[]) {
      objects = next;
    },
  };
}

/** A rows × cols grid of cells starting at (x0, y0). */
export function gridRects(
  rows: number,
  cols: number,
  opts: { x0: number; y0: number; cellW?: number; cellH?: number; gap?: number },
): DsaObject[] {
  const cellW = opts.cellW ?? 40;
  const cellH = opts.cellH ?? 40;
  const gap = opts.gap ?? 4;
  const out: DsaObject[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      out.push(
        rect(
          `g${row}-${col}`,
          opts.x0 + col * (cellW + gap),
          opts.y0 + row * (cellH + gap),
          cellW,
          cellH,
          { label: '' },
        ),
      );
    }
  }
  return out;
}
/**
 * Sift `arr[i]` down while `heapOrder(parent, child)` holds, pushing every index
 * it settles at onto `moved`. Pass `(a, b) => a < b` for a min-heap and
 * `(a, b) => a > b` for a max-heap.
 */
export function siftDown(arr: number[], i: number, heapOrder: (a: number, b: number) => boolean, moved: number[] = []): void {
  const n = arr.length;
  let target = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;
  if (left < n && heapOrder(arr[left], arr[target])) target = left;
  if (right < n && heapOrder(arr[right], arr[target])) target = right;
  if (target !== i) {
    [arr[i], arr[target]] = [arr[target], arr[i]];
    moved.push(target);
    siftDown(arr, target, heapOrder, moved);
  }
}
