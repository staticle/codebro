/**
 * The DSA catalogue: every structure spec, grouped for the browser.
 *
 * Two families share the catalogue, mirroring the UBC visualiser's own split:
 * - Composed structures (linear, hashing, the binary heap and the mutable
 *   trees) hold state: every operation composes onto the timeline's ending
 *   scene, UBC-style, so clicks chain (push then pop pops the pushed value).
 * - Showcase structures (graphs, DP, strings, recursion, search and the
 *   leftist/skew/fibonacci/binomial heaps) replay fixed algorithm demos,
 *   exactly as UBC does for those pages — there is no instance to compose.
 */
import type { DsaSpec } from './types';
import { DP_SPECS } from './structures/dp';
import { GRAPHS_SPECS } from './structures/graphs';
import { HASHING_SPECS } from './structures/hashing';
import { HEAP_SPECS } from './structures/heaps';
import { LINEAR_SPECS } from './structures/linear';
import { RECURSION_SPECS } from './structures/recursion';
import { SEARCH_SPECS } from './structures/search';
import { SORTING_SPECS } from './structures/sorting';
import { STRING_SPECS } from './structures/strings';
import { TREES_SPECS } from './structures/trees';

export const DSA_SPECS: DsaSpec[] = [
  ...LINEAR_SPECS,
  ...HASHING_SPECS,
  ...SORTING_SPECS,
  ...DP_SPECS,
  ...GRAPHS_SPECS,
  ...HEAP_SPECS,
  ...STRING_SPECS,
  ...RECURSION_SPECS,
  ...SEARCH_SPECS,
  ...TREES_SPECS,
];

export const DSA_CATEGORIES: string[] = [...new Set(DSA_SPECS.map((spec) => spec.category))];

export function dsaSpecById(id: string): DsaSpec | undefined {
  return DSA_SPECS.find((spec) => spec.id === id);
}