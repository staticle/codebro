Given an `m x n` matrix with an odd number of entries where every row is sorted non-decreasing, return the median, in strictly better than `O(m*n)` time. Reading everything into one array and sorting - the obvious approach - is exactly what the constraint rules out. The usable structure is the row ordering: each row supports binary search.

## The key observation

The median is the `t`-th smallest entry, with `t = (m*n + 1) / 2` (for an odd count, the middle one). Instead of locating it directly, answer a decision question: how many entries are `<= x`? Because each row is sorted, that count is the sum of `bisect_right(row, x)` over the rows, costing `O(m log n)`, and it is monotone non-decreasing in `x`. The smallest `x` whose count reaches `t` is exactly the `t`-th smallest entry, so the value itself can be binary searched.

## Approach

- Binary search the answer over the value range `[0, 10^6 + 1]`; values are at least 1, and the sentinel keeps the predicate true at `right`.
- `count(x)` sums, per row, a manual upper-bound search: find the first index whose element is greater than `x`; that index equals the number of elements `<= x`.
- If `count(mid) >= t`, the answer is at most `mid` (`right = mid`); otherwise it is larger (`left = mid + 1`).
- Return `left` when the range collapses.

```text
t = (m * n + 1) / 2
count(x):
    total = 0
    for row in grid:
        total += bisect_right(row, x)
    return total

left, right = 0, 10^6 + 1
while left < right:
    mid = (left + right) / 2
    if count(mid) >= t: right = mid
    else: left = mid + 1
return left
```

Let `v` be the `t`-th smallest entry. By definition `count(v) >= t`, while for any `x < v` fewer than `t` entries are `<= x`, so `count(x) < t`. The predicate is thus false exactly below `v` and true from `v` onward, and the binary search invariant - the answer always lies in `[left, right]` - is preserved by both branches. When `left == right`, that value must be `v`. Each row's upper bound is exact because the row is sorted, so `count` never over- or under-estimates.

## Complexity

- **Time:** `O(m log n log C)` with `C = 10^6` - about 20 value iterations, each scanning m rows with a binary search.
- **Space:** `O(1)` beyond the input.

## Edge cases

- One row: the search still finds the middle entry, though indexing it directly would be simpler.
- All entries equal: `count(x)` jumps from 0 to `m*n` at that value and the search converges to it.
- Duplicates within or across rows: `bisect_right` counts all of them.
- Values at the top of the range: `right = 10^6 + 1` guarantees the predicate holds before the search starts.
- Even total count (as in some test data): `t = (m*n+1)/2` selects the lower middle entry, matching the reference formula.
