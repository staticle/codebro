Given two arrays of equal length, the absolute sum difference is the sum of `|nums1[i] - nums2[i]|`. At most one element of `nums1` may be replaced by any element of `nums1`, and the minimum achievable sum is returned modulo `10^9 + 7`. With `n` up to `10^5`, trying every replacement value for every index is `O(n^2)`; and mixing the modulo into comparisons can mislead if the residue is treated as the true sum.

## The key observation

Replacing index `i` by `v` changes the total by `d1 - |v - nums2[i]|`, where `d1 = |nums1[i] - nums2[i]|`. Only that reduction matters, and it is independent for each index. For a fixed `i` the best `v` is the element of `nums1` closest to `nums2[i]`. So sort a copy of `nums1` and, for each `i`, binary-search the first value at least `nums2[i]`; the optimum is either that value or its predecessor.

## Approach

- Sort a copy of `nums1`.
- Sum the original distances modulo `M`.
- For each index, lower-bound `nums2[i]` in the sorted copy and take the closer of the two neighbours.
- Track the largest reduction `d1 - d2`.
- Return `(total - best) mod M`, adding `M` once to normalize.

```text
sorted = sort(nums1)
total = sum(|nums1[i] - nums2[i]|) mod M
best = 0
for i in 0 .. n-1:
    d1 = |nums1[i] - nums2[i]|
    j = lower_bound(sorted, nums2[i])
    d2 = infinity
    if j < n: d2 = min(d2, |sorted[j] - nums2[i]|)
    if j > 0: d2 = min(d2, |sorted[j - 1] - nums2[i]|)
    best = max(best, d1 - d2)
return (total - best + M) mod M
```

For each `i`, the closest element of the sorted array to `nums2[i]` is either the lower-bound element or its predecessor, so `d2` is the smallest possible new distance. It never exceeds `d1`, because `nums1[i]` itself is among the candidates, so `best` is at least 0 - doing nothing is allowed. Choosing the replacement at `i` reduces the true total by exactly `d1 - d2`, independently of other indices, so the best single reduction is the maximum of these values. The true answer is congruent to `total - best` modulo `M`, and since `0 <= best <= true total`, one addition of `M` normalizes the possibly negative residue.

## Complexity

- **Time:** `O(n log n)` - one sort and `n` binary searches.
- **Space:** `O(n)` - the sorted copy.

## Edge cases

- `n = 1`: `d2 = d1`, `best = 0`, the answer is the single distance.
- Arrays already equal: total 0 and answer 0.
- Duplicate values in `nums1`: candidates still include the exact value.
- `nums2[i]` below all values or above all: only one neighbour exists, guarded by the index checks.
- Replacing with the same element is allowed ("at most one"), which keeps `best >= 0`.
- If the total is a multiple of `M`, the modulo still returns 0 after normalizing.
