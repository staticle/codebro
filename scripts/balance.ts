/**
 * Greedy longest-processing-time split of weighted work across buckets.
 *
 * Shards of the Docker shim get similar total cost when the heaviest programs
 * are placed first, each into the currently lightest bucket.
 */
export function balanceWork<T>(items: T[], buckets: number, weightOf: (item: T) => number): T[][] {
  const bins = Array.from({ length: buckets }, () => ({ weight: 0, items: [] as T[] }));
  const weighted = items
    .map((item) => ({ item, weight: weightOf(item) }))
    .sort((left, right) => right.weight - left.weight);
  for (const entry of weighted) {
    const bin = bins.reduce((smallest, candidate) =>
      candidate.weight < smallest.weight ? candidate : smallest,
    );
    bin.items.push(entry.item);
    bin.weight += entry.weight;
  }
  return bins.map((bin) => bin.items);
}
