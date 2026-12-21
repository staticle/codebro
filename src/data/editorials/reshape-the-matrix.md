Given an `m x n` matrix `mat` and two integers `r` and `c`, reshape the matrix to `r x c` while preserving the original row-major (row-traversing) order of the elements. If the reshape is impossible, return the original matrix. Both matrices are non-empty, with dimensions up to 100 and values in a small range. The naive trap is copying row by row with leftover bookkeeping across row boundaries, or forgetting the legality check and indexing out of bounds. Row-major order gives a flat index, and both matrices are just different views of the same flat sequence.

## Approach

1. Read `m = mat.length` and `n = mat[0].length`.
2. If `m * n != r * c`, the elements cannot fill the requested shape exactly, so return `mat`.
3. Allocate an `r x c` result.
4. For every flat index `i` from `0` to `m*n - 1`, copy `mat[i // n][i % n]` into `ans[i // c][i % c]`.
5. Return `ans`.

```text
matrixReshape(mat, r, c):
    m = mat.length
    n = mat[0].length
    if m * n != r * c:
        return mat
    ans = new r x c matrix
    for i in 0..m*n-1:
        ans[i // c][i % c] = mat[i // n][i % n]
    return ans
```

Row-major order is a bijection between flat indices and cells: `(i // n, i % n)` enumerates the cells of `mat`, and `(i // c, i % c)` enumerates the cells of `ans`. The loop reads the `i`-th element of `mat` in that order and writes it to the `i`-th position of `ans` in the same order, so the result is exactly the requested reshape - no element is dropped or reordered. When `m * n != r * c`, no `r x c` matrix can hold all the elements without loss or padding, so the problem asks for the original matrix, which is what is returned.

## Complexity

- **Time:** `O(mn)` - one constant-time copy per element.
- **Space:** `O(rc)` for the result, which is `O(mn)` when the reshape is legal; `O(1)` extra when it is not.

## Edge cases

- `r * c != m * n`: return the original matrix, not an error or an empty matrix.
- Same shape: returns an equal copy with the same values in the same positions.
- `r = 1` or `c = 1`: a single row or single column, handled by the same index arithmetic.
- `1 x 1`: the only legal reshape is to itself.
- Negative values and duplicates: order is positional, so the values themselves do not matter.
