We are given the row sums and column sums of an unknown matrix of non-negative integers, and may return any matrix matching them; the input is guaranteed consistent. The naive traps are backtracking over the entries or solving it as a flow, both far more machinery than needed. A single greedy sweep fills every cell with the largest amount both the current row and column can still afford.

## Approach

- Allocate an `m x n` answer matrix of zeros.
- Visit cells in row-major order. At cell `(i, j)`, put `x = min(rowSum[i], colSum[j])`.
- Subtract `x` from both `rowSum[i]` and `colSum[j]`.
- After the sweep every remaining row and column sum is zero, so return the matrix.

```text
m, n = len(rowSum), len(colSum)
ans = m x n zeros
for i in 0 .. m - 1:
    for j in 0 .. n - 1:
        x = min(rowSum[i], colSum[j])
        ans[i][j] = x
        rowSum[i] -= x
        colSum[j] -= x
return ans
```

The invariant is that before cell `(i, j)`, `rowSum[i]` and `colSum[j]` are the amounts still needed by row `i` and column `j`, all remaining sums are non-negative, and the total remaining row sums equal the total remaining column sums. Assigning the minimum satisfies one of the two immediately, and a satisfied sum only meets zeros afterwards, so it stays satisfied. Row `i` is guaranteed to be satisfied by its last column: at that point the remaining column sum is the total of all remaining row sums, which is at least `rowSum[i]`. Symmetrically, each column is satisfied by the last row. Therefore every assignment is feasible and all sums end at zero, so the produced matrix matches the requirements. Entries are non-negative by construction.

## Complexity

- **Time:** `O(m * n)` - one constant-time step per cell.
- **Space:** `O(m * n)` for the returned matrix; `O(1)` extra working space beyond it.

## Edge cases

- A row sum or column sum of zero leaves its entire row or column zero.
- `1 x 1` input: the single cell takes the common value.
- A single row or single column: the sweep simply copies the given sums.
- Values up to `10^8` fit comfortably in a 32-bit integer, and every entry is at most the smaller of its row and column sums.
- The guarantee `sum(rowSum) == sum(colSum)` is what makes the greedy finish with zeros everywhere.
