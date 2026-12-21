We need two equal values at indices at most `k` apart. Comparing every pair is `O(n * k)`, and with `10^5` elements that is too slow. The observation that collapses the problem: for a given value, only its most recent occurrence matters. If any earlier occurrence is within `k` of the current index, the latest one is at least as close, so remembering one index per value is enough.

## Approach

Keep a hash map from value to the last index where it was seen. Scan left to right: if the value is already in the map and `i - last[value] <= k`, return `true`. Otherwise store `i` as the new last occurrence and continue. If the scan ends, no pair qualifies.

```text
last = {}
for i, x in enumerate(nums):
    if x in last and i - last[x] <= k:
        return true
    last[x] = i
return false
```

The invariant after processing index `i` is that `last[x]` is the largest index `<= i` holding `x`. Suppose a valid pair `(j, i)` with `j < i` and `i - j <= k` exists. When the scan reaches `i`, `last[nums[i]] >= j`, so `i - last[nums[i]] <= i - j <= k` and the pair is detected. Conversely, a detection means the two indices hold equal values and are within `k`. So the answer is exact in both directions.

## Complexity

- **Time:** `O(n)` expected - one hash lookup and insert per element.
- **Space:** `O(min(n, d))` where `d` is the number of distinct values.

## Edge cases

- `k = 0`: distinct indices are at least 1 apart, so the answer is always `false`.
- A single element: no pair, `false`.
- `k >= n - 1`: the index condition is always satisfied, so this reduces to "contains duplicate".
- Negative values and large values: hashing handles them directly.
- Three or more occurrences: keeping only the latest is safe, since it is the closest neighbour for the future.
