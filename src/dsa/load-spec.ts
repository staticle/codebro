/** Loads one DSA structure implementation on demand by catalogue id. */
import { dsaSpecMeta } from './catalog-meta';
import type { DsaSpec } from './types';

const LOADERS: Record<string, () => Promise<readonly DsaSpec[]>> = {
  Linear: () => import('./structures/linear').then((module) => module.LINEAR_SPECS),
  Hashing: () => import('./structures/hashing').then((module) => module.HASHING_SPECS),
  Sorting: () => import('./structures/sorting').then((module) => module.SORTING_SPECS),
  DP: () => import('./structures/dp').then((module) => module.DP_SPECS),
  Graphs: () => import('./structures/graphs').then((module) => module.GRAPHS_SPECS),
  Heaps: () => import('./structures/heaps').then((module) => module.HEAP_SPECS),
  Strings: () => import('./structures/strings').then((module) => module.STRING_SPECS),
  Recursion: () => import('./structures/recursion').then((module) => module.RECURSION_SPECS),
  Searching: () => import('./structures/search').then((module) => module.SEARCH_SPECS),
  Trees: () => import('./structures/trees').then((module) => module.TREES_SPECS),
};

/** The structure spec for a catalogued id, or undefined when it has no entry. */
export async function loadDsaSpec(id: string): Promise<DsaSpec | undefined> {
  const meta = dsaSpecMeta(id);
  const load = meta ? LOADERS[meta.category] : undefined;
  if (!load) return undefined;
  return (await load()).find((spec) => spec.id === id);
}
