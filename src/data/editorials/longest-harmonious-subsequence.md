Find the longest subsequence whose maximum minus minimum is exactly `1`. A subsequence keeps relative order but may drop anything, so the only things that matter are which values appear and how many copies of each. The naive trap is sorting and running a sliding window for `max - min <= 1`: that would also accept runs of equal values (`[1,1,1,1]` would wrongly give `4`), and it costs `O(n log n)` when no ordering work is needed at all.

## The key observation

If a harmonious subsequence has minimum `x`, its maximum is exactly `x + 1`. It can use every occurrence of both values - order is irrelevant because occurrences can always be taken in array order. So the answer is the maximum of `cnt[x] + cnt[x + 1]` over values `x` whose successor is present, or `0` when no two consecutive values exist.

## Approach

- Count occurrences with a hash map (`Counter` in the Python reference).
- For each distinct value `x` with `x + 1` also counted, the candidate length is `cnt[x] + cnt[x + 1]`.
- Keep the maximum, defaulting to `0` if no candidate exists.

```text
cnt = frequency map of nums
best = 0
for x, c in cnt:
    if x + 1 in cnt:
        best = max(best, c + cnt[x + 1])
return best
```

Every candidate is achievable: take all copies of `x` and of `x+1` and keep them in their original order, and the resulting subsequence has min `x`, max `x+1`. Conversely, any harmonious subsequence has some minimum `x`, contains only `x` and `x+1`, and therefore has length at most `cnt[x] + cnt[x+1]` - and `x+1` must be present. So the maximum over candidates is exactly the longest length. A value without a successor cannot be the minimum of a harmonious subsequence, which is why only pairs are considered.

## Complexity

- **Time:** `O(n)` expected - one pass to count, one pass over the distinct values.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- A single element: no pair exists, returns `0`.
- All values equal (`[1,1,1,1]`): returns `0`, since the difference is `0`, not `1`.
- `[1,2,3,4]`: every pair exists, best is `2`.
- Large gaps between values are irrelevant; only exact successors count.
- Negative values work unchanged because the map is keyed by value.
- Duplicates of both values should all be counted (`[1,2,2,3,3,3]` gives `5` from `2` and `3`).
