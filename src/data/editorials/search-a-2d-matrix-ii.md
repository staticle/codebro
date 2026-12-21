The matrix is sorted along both axes: every row increases left to right, and every column increases top to bottom. We need to decide whether `target` occurs anywhere in an `m x n` grid with `m, n <= 300`. The naive trap is to flatten the matrix and binary search it as one sorted array - that is wrong, because the rows do not concatenate into sorted order: the first entry of a row can be smaller than the last entry of the row above it. Scanning every cell does give the right answer, but it ignores the ordering the problem hands us.

## Approach

For a fixed row, the row is sorted, so a lower-bound search is enough. Find the first index `j` with `row[j] >= target`. Every entry before `j` is strictly smaller than `target`, so if `target` appears in this row at all, it must appear exactly at `j`. A single comparison `row[j] == target` therefore decides membership for the whole row. Run that search on each row and return `true` on the first hit.

```text
for row in matrix:
    lo = 0
    hi = length(row)
    while lo < hi:
        mid = (lo + hi) / 2
        if row[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo < length(row) and row[lo] == target:
        return true
return false
```

The lower bound is sound because the row is sorted: if `target` were at some index `k`, then every index below `k` would hold a value below `target`, so the first value not below `target` is exactly `k`. Checking only that position loses nothing. Iterating over all rows then decides the full matrix, since every cell belongs to exactly one row.

Using both orderings at once also permits a staircase walk from the top-right corner, discarding one row or column per step in `O(m + n)`. The reference keeps the simpler per-row binary search.

## Complexity

- **Time:** `O(m log n)` - `m` independent binary searches over rows of length `n`.
- **Space:** `O(1)` - only the two bounds and the current index; the lower-bound routine allocates nothing.

## Edge cases

- A `1 x 1` matrix: one lower bound decides whether the single cell equals `target`.
- `target` smaller than every entry: `j = 0`, and the equality check fails.
- `target` larger than every entry in a row: `j = n`, so the bounds check prevents an out-of-range read.
- Duplicate values: the lower bound lands on the first copy, so equality still detects the target.
- Negative entries: order is unaffected; binary search works on any comparable integers.
