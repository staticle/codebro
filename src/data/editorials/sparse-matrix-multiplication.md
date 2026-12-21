We need the product of an `m x k` matrix and a `k x n` matrix, and the inputs are sparse - most entries are zero. The definition gives `(mat1 x mat2)[i][j] = sum over t of mat1[i][t] * mat2[t][j]`, which is `O(m k n)` work. That is at most `10^6` operations here, so the straightforward computation is already fast enough, and the reference solution keeps exactly that: three nested loops with no special handling of zeros.

## Approach

Allocate an `m x n` result filled with zeros. For each row `i` of `mat1` and each column `j` of `mat2`, accumulate the dot product of row `i` with column `j` by walking the shared dimension `t`. Add `mat1[i][t] * mat2[t][j]` to `ans[i][j]` for every `t`.

```text
m = len(mat1); n = len(mat2[0]); k = len(mat2)
ans = m x n matrix of zeros
for i in 0 .. m-1:
    for j in 0 .. n-1:
        for t in 0 .. k-1:
            ans[i][j] += mat1[i][t] * mat2[t][j]
return ans
```

The triple loop computes each entry's sum term by term, which is precisely the definition of matrix multiplication, so the result is correct. Because the matrices are sparse, a term is zero whenever `mat1[i][t]` or `mat2[t][j]` is zero; skipping those terms is a safe refinement that changes no result, though the reference keeps the uniform loop. The accumulation order does not matter for exact integer arithmetic.

## Complexity

- **Time:** `O(m k n)` - one multiply-add per `(i, j, t)` triple; with the given bounds at most `10^6` operations.
- **Space:** `O(m n)` for the returned matrix, beyond the input.

## Edge cases

- `mat1 = [[0]]`, `mat2 = [[0]]`: the single entry stays zero.
- `k = 1`: the product is an outer product of a column and a row.
- All-zero matrices: every accumulator remains zero.
- Negative entries: they cancel normally; the zero initialization is still correct.
- A single row or column: the loops reduce to one dot product per output entry.
- Large sparsity with a few nonzero entries: the result is mostly zeros, and the dense loop still produces them correctly.
