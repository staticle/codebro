The transpose flips a matrix over its main diagonal: the entry at row `i`, column `j` moves to row `j`, column `i`, and an `m x n` matrix becomes `n x m`. The dimensions swapping is the part that matters. The naive trap is an in-place swap of `matrix[i][j]` with `matrix[j][i]`: it is correct only for square matrices, and for rectangular ones it either walks out of bounds or silently drops entries because the storage shape has to change. The reference allocates a new `n x m` result instead.

## Approach

Allocate `ans` with `n` rows and `m` columns - the swapped shape. Loop `i` over the new rows (`0..n-1`) and `j` over the new columns (`0..m-1`), assigning `ans[i][j] = matrix[j][i]`. Every source entry is read exactly once and written exactly once. In languages with slicing, the same operation is a zip of the rows: `zip(*matrix)` iterates the columns of the input as tuples, which is precisely the transpose.

```text
m = number of rows of matrix
n = number of columns of matrix
ans = new matrix with n rows and m columns
for i in 0..n-1:
    for j in 0..m-1:
        ans[i][j] = matrix[j][i]
return ans
```

By definition the transpose's entry at `(i, j)` is the original entry at `(j, i)`. The double loop covers every pair `(i, j)` with `0 <= i < n` and `0 <= j < m` exactly once, and the source index `(j, i)` is always in bounds because `j < m` and `i < n`. So the result has the correct shape and every cell holds exactly the transposed value. For a square matrix the same code still works; it simply writes into an equally shaped array.

## Complexity

- **Time:** `O(m * n)` - one constant-time copy per entry, and every entry must be touched.
- **Space:** `O(m * n)` for the output; the transpose changes shape, so a new array is unavoidable in general.

## Edge cases

- `1 x 1`: returns the same single value.
- Single row `[1, 2, 3]`: becomes a single column `[[1], [2], [3]]`.
- Single column: becomes a single row.
- Rectangular `2 x 3`: returns `3 x 2`.
- Square matrix: the in-place intuition works, but the allocating version handles it uniformly.
- Values may be negative or as large as `10^9`; the logic is value-independent.
- `m * n` up to `10^5`: the linear copy is well within limits.
