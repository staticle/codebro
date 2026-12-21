For a string of lowercase English letters, return the maximum `freq(a1) - freq(a2)` where `a1` has odd frequency and `a2` has non-zero even frequency. The length is at most 100, so even a quadratic scan would be harmless - the real trap is conceptual: the best pair is not found by looking at the most frequent characters, and an even frequency of zero must not count as a candidate for `a2`, or the difference is inflated by a letter that never appears.

## Approach

Count each letter once, then keep two summaries over the non-zero counts: the largest odd count and the smallest even count. The answer is their difference.

- Build `cnt[26]` with a single pass over `s`.
- Set `bestOdd = 0` and `bestEven = infinity`.
- For every count `v > 0`: if `v` is odd, `bestOdd = max(bestOdd, v)`; otherwise `bestEven = min(bestEven, v)`.
- Return `bestOdd - bestEven`. The constraints guarantee both parities occur, so neither sentinel survives.

```text
cnt = [0] * 26
for c in s:
    cnt[c - 'a'] += 1
bestOdd = 0
bestEven = infinity
for v in cnt:
    if v == 0:
        continue
    if v is odd:
        bestOdd = max(bestOdd, v)
    else:
        bestEven = min(bestEven, v)
return bestOdd - bestEven
```

For any valid pair `(a1, a2)`, `freq(a1)` is an odd count, so it is at most `bestOdd`, and `freq(a2)` is a non-zero even count, so it is at least `bestEven`; hence `freq(a1) - freq(a2) <= bestOdd - bestEven`. The letters attaining `bestOdd` and `bestEven` realize this bound: their parities differ, so they are distinct characters, and both counts are non-zero. Therefore the maximum equals `bestOdd - bestEven`.

## Complexity

- **Time:** `O(n + 26)` - one pass to count, one pass over the alphabet.
- **Space:** `O(1)` - a fixed 26-entry table.

## Edge cases

- A letter appearing once contributes odd count `1`.
- The smallest possible even frequency is `2`; zero-count letters are skipped.
- The answer can be negative, e.g. `"abb"` gives `1 - 2 = -1`.
- Multiple letters with the same count: any of them can serve; only the value matters.
- Both parities are guaranteed present, so `bestEven` is never the sentinel.
