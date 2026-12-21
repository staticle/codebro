Find the longest subarray summing to exactly `k`. The values can be negative, and that single fact kills the obvious sliding window: shrinking the window when the sum is too large is only valid for non-negative numbers. The naive alternative is checking all `O(n^2)` subarrays, too slow for $2 \cdot 10^5$ elements. The right transformation is prefix sums.

## Approach

Let `s[i]` be the sum of the first `i` elements (`s[0] = 0`). The subarray from `i` to `j-1` has sum `s[j] - s[i]`, so we need the earliest `i < j` with `s[i] = s[j] - k`. Walk the array once, maintaining the running prefix `s` and a hash map from a prefix value to the earliest index where it occurred, initialized with `{0: -1}` so the empty prefix exists before the first element.

At index `j` (0-based, prefix after `j+1` elements): if `s - k` is in the map, a subarray ending here has sum `k` and length `j - map[s - k]`, so update the answer. Then record `s` only if it is absent - later occurrences are never better for length.

```text
d = {0: -1}
ans = 0
s = 0
for j, x in enumerate(nums):
    s += x
    if s - k in d:
        ans = max(ans, j - d[s - k])
    if s not in d:
        d[s] = j
return ans
```

For a fixed right end `j`, the subarrays ending at `j` with sum `k` are exactly those starting right after an index `i` with `s[i] = s[j] - k`. The earliest such `i` gives the longest one, and the map stores exactly the earliest occurrence of every prefix value, so the candidate at each `j` is the best one ending at `j`. Every subarray has a unique right end, so the maximum over `j` is the global maximum.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` expected hash operations.
- **Space:** `O(n)` - at most `n + 1` prefix values in the map.

## Edge cases

- The whole array sums to `k`: the sentinel `d[0] = -1` gives length `j + 1`.
- `k = 0`: zero-sum subarrays are found, and keeping the first occurrence of each prefix measures the longest zero-sum range.
- No matching subarray: `ans` stays `0`.
- Repeated prefix sums: keeping the earliest is essential; overwriting with the latest would shorten every candidate.
- Negative numbers mixed with positives: precisely why a sliding window is wrong, and why the map approach is needed.
