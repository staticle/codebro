Return the `k` strings that occur most often in `words`, ordering by frequency descending and breaking ties lexicographically ascending. The constraint that matters is that this output order is completely determined, so the comparison must encode both keys at once. The naive trap is sorting words by count alone: equal-frequency words then come out in an arbitrary order. Deduplicating with a set while forgetting the counts is the other common slip.

## Approach

The reference solution is short and direct.

1. Build a frequency map with `Counter(words)`.
2. Take the distinct words as the sort keys.
3. Sort them by the tuple `(-count[word], word)`: the negated count sorts high frequencies first, and the word itself breaks ties alphabetically.
4. Return the first `k` entries.

```text
count = frequency map of words
keys = distinct words
sort keys by (count[key] descending, key ascending)
return first k keys
```

The comparator is a strict total order, and it matches the required output order exactly: any word with a larger count precedes one with a smaller count, and equal counts are resolved by lexicographic order. Therefore the sorted prefix of length `k` is precisely the requested list, with no post-processing needed.

For the follow-up, `O(n log k)` is reachable by keeping a heap of size `k` whose ordering is the reverse of the output order (smallest count first, and for ties the lexicographically largest word first), so the worst candidate sits on top and is evicted. Bucketing words by frequency and sorting each bucket also works, since `k` cuts off after a few buckets.

## Complexity

- **Time:** $O(u \log u)$ where $u$ is the number of distinct words; counting is $O(n)$ and the sort dominates. The heap variant is $O(n \log k)$.
- **Space:** $O(u)$ for the frequency map and the sorted keys.

## Edge cases

- `k` equal to the number of distinct words returns all of them.
- All frequencies equal: the result is purely alphabetical.
- One word repeated many times: it comes first, and the remaining slots follow the same rules.
- `k = 1`: only the single best word is returned.
- Words are lowercase per the constraints, so plain string comparison is the right tie-break.
