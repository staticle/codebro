/**
 * The deterministic randomness the case generator and its shape repairs share.
 *
 * A run is seeded from the problem id, so regenerating without changing the
 * generator reproduces the same cases and a diff shows only what changed.
 */

export type Random = () => number;

/** Deterministic PRNG (mulberry32), seeded per problem. */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Inclusive integer in [min, max]. */
export function randomInt(random: Random, min: number, max: number): number {
  const low = Math.ceil(Math.min(min, max));
  const high = Math.floor(Math.max(min, max));
  return low + Math.floor(random() * (high - low + 1));
}

/** One element of a non-empty array. */
export function pick<T>(random: Random, values: T[]): T {
  return values[Math.floor(random() * values.length)];
}

/** Fisher-Yates shuffle in place, returning the array. */
export function shuffle<T>(random: Random, values: T[]): T[] {
  for (let index = values.length - 1; index > 0; index--) {
    const swap = randomInt(random, 0, index);
    [values[index], values[swap]] = [values[swap], values[index]];
  }
  return values;
}
