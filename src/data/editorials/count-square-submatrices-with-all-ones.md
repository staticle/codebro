Given a binary matrix, count every square submatrix filled with ones - of every size, not just the maximal ones. A `k x k` all-ones square contributes one to the count for each `k`, and squares are identified by their position and size.

The naive approach tries every top-left corner and every size, checking the square with prefix sums: `O(m * n * min(m, n))` checks, too slow at `300 x 300`. The structure to exploit is that a square ending at a cell is built from smaller squares ending at its neighbours.

## The key observation

Let `f[i][j]` be the side length of the largest all-ones square whose bottom-right corner is `(i, j)`. A square of side `s` ending there contains squares of side `s-1` ending at `(i-1, j-1)`, `(i-1, j)`, and `(i, j-1)`. Conversely, if those three cells each have a square of side at least `t`, their union plus `(i, j)` is an all-ones square of side `t+1`. Hence `f[i][j] = min(three neighbours) + 1` when the cell is `1`.

## Approach

Fill `f` row by row. For a `1` cell: on the first row or column `f = 1`, otherwise `f[i][j] = min(f[i-1][j-1], f[i-1][j], f[i][j-1]) + 1`. Add `f[i][j]` to the answer immediately; a `0` cell leaves `f = 0` and adds nothing.

```text
ans = 0
f = zeros(m, n)
for i in 0..m-1:
    for j in 0..n-1:
        if matrix[i][j] == 0: continue
        if i == 0 or j == 0:
            f[i][j] = 1
        else:
            f[i][j] = min(f[i-1][j-1], f[i-1][j], f[i][j-1]) + 1
        ans += f[i][j]
return ans
```

`f[i][j]` counts the all-ones squares ending at `(i, j)`: squares of every side `1..f[i][j]` end there and none larger does. Every square has exactly one bottom-right corner, so summing `f` over all cells counts each square exactly once. The recurrence is proved by induction: a `(t+1)`-square ending at `(i, j)` splits into a `t`-square ending at each of the three neighbours plus the cell itself, and the minimum gives the largest `t` for which all three exist.

## Complexity

- **Time:** `O(m * n)` - one constant-work visit per cell.
- **Space:** `O(m * n)` for `f`, reducible to `O(n)` with a rolling row.

## Edge cases

- All zeros: answer `0`.
- A single row or column: the answer is the number of ones.
- A single cell: `1` if it is one, else `0`.
- All ones: every position and size counts, e.g. a `3 x 3` block gives `9 + 4 + 1 = 14`.
- Rectangular matrices: `m` and `n` are used independently, so no square assumption is made.
- The total fits in 32 bits for `300 x 300` (at most about 9 million squares), but summing into a wider type is harmless.
