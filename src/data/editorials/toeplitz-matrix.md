Given an `m x n` matrix, decide whether every diagonal running from top-left to bottom-right is constant. The dimensions are tiny (`m, n <= 20`), so almost anything passes, but the naive trap is enumerating diagonals with bookkeeping for their starting offsets - or worse, checking the *anti*-diagonals, which is a different property. The clean characterization is local: a diagonal is constant exactly when every cell equals the cell one step up-left.

## Approach

1. For every `i >= 1` and `j >= 1`:
2. Compare `matrix[i][j]` with `matrix[i-1][j-1]`.
3. Return `false` on the first mismatch; return `true` if none.

```text
for i in 1..m-1:
    for j in 1..n-1:
        if matrix[i][j] != matrix[i-1][j-1]:
            return false
return true
```

If the matrix is Toeplitz, each diagonal is constant, so each cell trivially equals its upper-left neighbor - every check passes. Conversely, if every check passes, take any two cells on the same diagonal: they are connected by steps of `(+1, +1)`, and equality propagates along those steps by induction, so the whole diagonal is constant. Cells on different diagonals are never compared, which is correct - they may differ freely. Hence the local condition is equivalent to the global one. The first row and first column have no upper-left neighbor and need no check; every other cell is covered exactly once.

## Complexity

- **Time:** `O(m n)` - each cell beyond the first row and column is checked once.
- **Space:** `O(1)` extra.

## Edge cases

- A single row or column: no `(i, j)` with both indices positive, vacuously `true`.
- `1 x 1` matrix: `true`.
- Non-square matrices: the loops use separate `m` and `n` bounds.
- `[[1,2],[2,2]]`: fails at `(1,1)` since `2 != 1`.
- Values only matter by equality; ranges up to 99 need no special handling.

Follow-up: when only one row fits in memory, keep the previous row and compare `prev[j-1]` with `cur[j]` while streaming; for partial rows, process in chunks that overlap by one column so the diagonal neighbor is never lost.
