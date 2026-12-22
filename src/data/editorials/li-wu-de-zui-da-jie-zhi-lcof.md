An `m x n` board of positive gift values, entered at the top-left and left at the bottom-right, moving only right or down: return the maximum total value collected. Enumerating paths is the trap - there are `C(m+n-2, m-1)` of them, astronomical at 200 x 200 - while the structure is a textbook dynamic program because every path's value decomposes into the value of a path to a neighboring cell plus the current gift.

## Approach

Fill a table `f` of size `(m+1) x (n+1)` using 1-based indices, with `f[0][*]` and `f[*][0]` left at zero. For each cell, the best path arrives either from above or from the left:

`f[i][j] = max(f[i-1][j], f[i][j-1]) + grid[i-1][j-1]`

```text
m, n = number of rows, columns
f = (m + 1) x (n + 1) zeros
for i in 1 .. m:
    for j in 1 .. n:
        f[i][j] = max(f[i - 1][j], f[i][j - 1]) + grid[i - 1][j - 1]
return f[m][n]
```

The invariant is that `f[i][j]` equals the maximum value collectible on a path from the start to cell `(i, j)` (1-based). Any path to `(i, j)` must enter from `(i-1, j)` or `(i, j-1)`, and its value is the value of that prefix path plus the gift at `(i, j)`; so the optimum is the gift plus the better of the two optimal prefixes. The recurrence is exactly that statement, and induction over `i + j` proves it. The zero border is a sentinel: because every gift is positive, it never beats a real prefix, and it lets the first row and column use the same formula without special cases. `f[m][n]` is the answer.

## Complexity

- **Time:** `O(mn)` - one constant-time recurrence per cell.
- **Space:** `O(mn)` for the table. Only the previous row is ever read, so rolling two (or one) row(s) reduces this to `O(n)` - a worthwhile swap when memory matters.

## Edge cases

- 1 x 1 board: returns the single gift.
- One row or one column: the path is forced, so the answer is the sum of the line.
- 200 x 200: 40,000 cells - comfortably fast.
- All gifts positive is what makes the zero border safe; with negative values the sentinel would wrongly allow "entering from outside", and the border would need `-infinity`.
- Large gift values: the result can exceed 32 bits for a full board, so accumulate in 64 bits if the values are big.
