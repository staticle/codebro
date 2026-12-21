Given two binary arrays of length `n`, find the widest pair `(i, j)` with `i <= j` such that the sums of `nums1[i..j]` and `nums2[i..j]` are equal, and return its width `j - i + 1` (0 if none). `n` can be `10^5`, so quadratic scanning is out.

The naive traps: comparing every pair of indices (`O(n^2)`), or matching only equal elements - range sums can agree even when the slices differ (`[1,1,0]` vs `[0,1,1]` all sum to 2).

## The key observation

Compare the arrays position by position with the difference prefix `s[k] = sum(nums1[0..k]) - sum(nums2[0..k])`, where `s[-1] = 0`. The slices `[i..j]` have equal sums exactly when `s[j] = s[i-1]`, since the difference of the two range sums is `s[j] - s[i-1]`. The problem becomes: find two occurrences of the same prefix value as far apart as possible.

## Approach

Scan once, keeping a hash map from prefix value to its **first** index. For each `i`, update `s += nums1[i] - nums2[i]`; if `s` was seen at index `p`, the slice `(p+1 .. i)` has equal sums and width `i - p`, so update the answer; otherwise record `s -> i`. Seed the map with `0 -> -1` so a prefix returning to 0 measures from the start.

```text
first = {0: -1}
ans = 0
s = 0
for i in 0..n-1:
    s += nums1[i] - nums2[i]
    if s in first:
        ans = max(ans, i - first[s])
    else:
        first[s] = i
return ans
```

Invariant: `first[v]` holds the smallest index where prefix value `v` occurred, or is absent. Any pair with equal prefix values is widest when the earlier one is the first occurrence, which is exactly what the map stores; so at each `i` we test the best pair ending at `i`, and the maximum over all `i` is optimal. Every candidate is a real equal-sum slice, so the answer is never overestimated.

## Complexity

- **Time:** `O(n)` - one pass with constant-time hash operations.
- **Space:** `O(n)` for the map in the worst case.

## Edge cases

- No repeated prefix value (`[0]` vs `[1]`): returns 0.
- A single index with equal elements: width 1.
- Identical arrays: every prefix is 0, the answer is `n`.
- Prefix values can be negative; the hash map handles them fine.
- The seed `-1` makes a matching prefix at `i` count the elements `0..i`.
