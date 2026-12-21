Each row of the binary matrix has all its `1`s (soldiers) before its `0`s (civilians), and a row is weaker when it has fewer soldiers, or the same number and a smaller index. Return the `k` weakest row indices, weakest first. The naive traps: sorting by soldier count with an unstable sort, which scrambles ties, counting zeros instead of ones, and scanning each row fully when the sorted-row structure allows a binary search.

## Approach

The reference counts the soldiers in every row. Because each row is sorted, the count is exactly where the zeros begin. The Python solution computes it as `n - bisect_right(row[::-1], 0)`: reversing puts the zeros first, `bisect_right` counts them, and subtracting from `n` leaves the ones. Then it creates `idx = [0, 1, ..., m-1]`, sorts `idx` by the counts, and returns the first `k` entries. Python's sort is stable, so rows with equal counts stay in increasing index order - exactly the required tie-break.

```text
counts[i] = number of 1s in row i
idx = [0, 1, ..., m-1]
stable sort idx by counts[i]
return idx[0..k-1]
```

The row's ones form a prefix, so counting them - whether by the reversed bisect, a scan, or a binary search for the first zero - is exact. The weakest-first order is the lexicographic order on the pair `(count, index)`, and sorting the index list by count with a stable sort, starting from increasing indices, produces precisely that order. Taking the first `k` elements therefore yields the `k` weakest rows in the required order, with no row repeated and none missed.

## Complexity

- **Time:** `O(mn + m log m)` as written - the reversed copy costs `O(n)` per row, and the sort `O(m log m)`. Since the rows are sorted, a binary search for the first zero would reduce the counting to `O(m log n)`.
- **Space:** `O(m)` for the counts, the index list and the result.

## Edge cases

- `k = m`: returns every index, weakest first.
- Tied counts: the smaller index comes first, as in `[0, 2, 3]` for three rows with one soldier.
- All rows identical: returns `[0, 1, ..., k-1]`.
- Rows of all ones count `n`; rows of all zeros count 0 and come first.
- `k = 1`: returns the single weakest row.
