Find the side length of the largest contiguous $k \times k$ subgrid whose rows, columns, and both diagonals all share one sum. Grid sides are at most 50 and entries up to $10^6$. Recomputing every row, column, and diagonal of every candidate square survives at this size but wastes work, so the reference precomputes row and column prefix sums. The traps are forgetting the diagonals, or comparing row sums among themselves without anchoring them to a common value.

## Approach

Build two prefix tables: `rowsum[i][j]` is the sum of `grid[i-1][0..j-1]` (prefix within each row) and `colsum[i][j]` is the sum of `grid[0..i-1][j-1]` (prefix within each column). Any row or column segment is then one subtraction.

Then try sizes from largest to smallest:

1. For `k = min(m, n)` down to 2, slide a $k \times k$ window over every top-left corner.
2. Take `val` to be the sum of the window's first row.
3. Require every remaining row sum, every column sum, and both diagonal sums to equal `val`.
4. Return the first `k` that passes; return 1 if none does.

```text
largestMagicSquare(grid):
    build rowsum and colsum
    for k = min(m, n) down to 2:
        for each top-left (i, j) with i + k <= m and j + k <= n:
            if check(i, j, i + k - 1, j + k - 1):
                return k
    return 1

check(x1, y1, x2, y2):
    val = row sum of row x1 over [y1, y2]
    for each row i in x1 + 1 .. x2:
        if row sum != val: return false
    for each col j in y1 .. y2:
        if col sum != val: return false
    if main diagonal sum != val: return false
    if anti diagonal sum != val: return false
    return true
```

The prefix sums reproduce exact segment sums, and `check` tests precisely the definition: one common value shared by all rows, all columns, and both diagonals. Trying sizes in decreasing order and returning on the first success yields the maximum. The final `1` is always valid because every $1 \times 1$ square is trivially magic.

## Complexity

- **Time:** $O(m n K^2)$ where $K = \min(m, n)$: $O(K)$ work per check and $O(m n)$ windows per size. At $50 \times 50$ that is a few million operations.
- **Space:** $O(m n)$ for the two prefix tables.

## Edge cases

- A single row or column: answer 1, no $2 \times 2$ window fits.
- $1 \times 1$ grid: 1.
- All entries equal: the whole $\min(m,n)$ square is magic.
- $2 \times 2$ windows: rows, columns, and both diagonals must all match.
- Non-square grids: `k` is capped by the shorter side.
