Find any cell strictly greater than its four orthogonal neighbors in an `m x n` matrix (the outside perimeter is `-1`, and no two adjacent cells are equal), in `O(m log n)` or `O(n log m)` time. Grid sides are at most 500. A full scan is $O(mn)$ and would pass comfortably at this size, but the problem demands the logarithmic factor. The naive traps are binary searching both dimensions at once without a sound rule, or declaring a row's maximum a peak without checking vertically.

## Approach

Binary search over rows, using each row's maximum as the only candidate worth testing.

1. Set `l = 0`, `r = m - 1`.
2. While `l < r`, take `mid = (l + r) / 2` and let `j` be a column of the maximum in row `mid`.
3. If `mat[mid][j] < mat[mid + 1][j]`, the larger neighbor is below: `l = mid + 1`. Otherwise `r = mid`.
4. Return `[l, j]` with `j` the maximum column of row `l`.

Each iteration scans one row, so the search costs `O(n)` per halving of the row range.

```text
findPeakGrid(mat):
    l, r = 0, m - 1
    while l < r:
        mid = (l + r) / 2
        j = argmax(mat[mid])
        if mat[mid][j] < mat[mid + 1][j]:
            l = mid + 1
        else:
            r = mid
    j = argmax(mat[l])
    return [l, j]
```

At termination `l == r`, and the maximum of row `l` is a peak. It beats its left and right neighbors by maximality (strictly, since adjacent cells differ). For the vertical neighbors, every comparison that moved a boundary was made at that boundary row using its row maximum: when `r` was last set to `l`, we learned `mat[l][j] > mat[l + 1][j]`; when `l` was last set, we learned that row `l`'s maximum exceeds row `l - 1`'s maximum at the latter's best column, hence `mat[l][j] > mat[l - 1][j]` for row `l`'s maximum `j` as well. A boundary that never moved is the outer edge of the matrix, where the neighbor is `-1`. So both vertical neighbors are also smaller.

## Complexity

- **Time:** $O(n \log m)$ - one row scan per binary-search step. (Searching columns instead would give $O(m \log n)$.)
- **Space:** $O(1)$ beyond the input.

## Edge cases

- A single row: the loop does not run and the row maximum is returned.
- A single column: the search reduces to finding a local maximum along the column.
- A single cell: `[0, 0]`.
- A peak on the boundary row or column: the `-1` perimeter makes it valid.
- No plateaus by the constraints, so the strict comparisons are safe.
