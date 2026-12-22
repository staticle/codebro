Given an `n x m` integer matrix whose rows increase left to right and whose columns increase top to bottom, report whether it contains a target. The naive trap is to treat it as one fully sorted array and binary-search a flattened copy: that is wrong, because the last element of a row can be larger than the first element of the next. Scanning all cells is `O(nm)`, up to `10^6` here, and throws away the ordering information.

## The key observation

The top-right corner `matrix[0][m-1]` is the largest value in its row and the smallest value in its column. Comparing the target with it therefore rules out exactly one full line: if it is larger than the target, then everything below it in that column is at least as large, so the target cannot be in the column; if it is smaller, everything to its left in the row is at most as large, so the target cannot be in the row.

## Approach

Start at `(i, j) = (0, m - 1)` and repeat while `i < n` and `j >= 0`:

- if `matrix[i][j] == target`, return `true`;
- if `matrix[i][j] > target`, do `j -= 1` (drop the column);
- otherwise do `i += 1` (drop the row).

If the walk leaves the matrix, return `false`.

```text
i = 0; j = m - 1
while i < n and j >= 0:
    v = matrix[i][j]
    if v == target: return true
    if v > target: j -= 1
    else:          i += 1
return false
```

The invariant is that if the target is anywhere in the matrix, it lies in the submatrix with rows `i..n-1` and columns `0..j` - or the answer is already `true`. Initially that region is the whole matrix. Each step discards a row or column whose cells are all provably on the wrong side of the target, using the row and column ordering respectively, so the invariant is preserved. When the region becomes empty, the target is absent. Some language references take a different route and binary-search each row (`O(n log m)`); that uses only the row ordering, while the staircase uses both and is `O(n + m)`.

## Complexity

- **Time:** `O(n + m)` - each step removes a row or a column.
- **Space:** `O(1)`.

## Edge cases

- Empty matrix (`0` rows or `0` columns): the loop never runs and the answer is `false`.
- A single row or single column: degenerates to a linear scan in the right direction.
- Target smaller than `matrix[0][0]` or larger than `matrix[n-1][m-1]`: the walk exits quickly with `false`.
- Repeated values are harmless - the comparisons only rely on the row and column ordering guarantees.
