`nums` contains distinct integers. A deletion removes an element from the front or the back. Return the minimum number of deletions needed to remove both the minimum and the maximum element.

The naive trap is to simulate: delete greedily from the nearer end, then discover that removing the minimum shifts the maximum's index, or that the two elements can be removed together more cheaply from opposite ends. Only the positions of the two extreme values matter, and there are just three sensible strategies.

## The key observation

Let `l` be the smaller and `r` the larger of the two positions (after possibly swapping). Any sequence of deletions leaves a contiguous subarray `[p, n-1-s]` - a removed prefix of length `p` and a removed suffix of length `s` - and costs `p + s`. Both extremes are gone exactly when they lie outside that block. That gives three exhaustive cases: both removed from the front (`p >= r + 1`), both from the back (`s >= n - l`), or one from each side (`p >= l + 1` and `s >= n - r`).

## Approach

The reference finds the indices of the minimum and maximum in one pass, orders them, and evaluates the cheapest cost of each case:

- Front only: `r + 1` deletions (everything up to the farther element).
- Back only: `n - l` deletions.
- Split: `l + 1` from the front plus `n - r` from the back.

```text
mi = mx = 0
for i in 0 .. n-1:
    if nums[i] < nums[mi]: mi = i
    if nums[i] > nums[mx]: mx = i
if mi > mx: swap(mi, mx)
return min(mx + 1, n - mi, mi + 1 + n - mx)
```

Each expression is the smallest cost satisfying its case - for instance, removing both from the front needs a prefix of at least `r + 1`, and `r + 1` with no suffix is optimal since extra deletions only cost more. The three cases cover every way the two elements can be removed, so their minimum is the answer. The first pass is also correct when `n = 1`, where both indices are `0` and the two roles coincide.

## Complexity

- **Time:** $O(n)$ - one scan.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the single element is both min and max; `min(1, 1, 2) = 1`.
- Extremes at opposite ends, e.g. `[9, 5, 5, 1]` with `l = 0, r = 3`: split wins with `1 + 1 = 2`.
- Extremes adjacent in the middle: removing one from each side is usually cheapest.
- Minimum and maximum in either order: the swap normalizes `mi < mx`.
- All distinct by the constraints, so the two found indices always differ unless `n = 1`.
