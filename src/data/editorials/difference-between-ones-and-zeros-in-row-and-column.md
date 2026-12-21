Given an `m x n` binary matrix, build a difference matrix where each cell is

$$\text{diff}[i][j] = \text{onesRow}_i + \text{onesCol}_j - \text{zerosRow}_i - \text{zerosCol}_j.$$

Since $m \cdot n \le 10^5$, an $O(mn)$ solution is the target. The naive trap is to count ones and zeros in the row and column for every cell separately: that is $O(mn(m+n))$, far too slow when one dimension is large.

## The key observation

For a binary matrix the zero counts are just complements of the one counts: a row has `n` entries, so `zerosRow[i] = n - onesRow[i]`, and `zerosCol[j] = m - onesCol[j]`. Substituting gives

$$\text{diff}[i][j] = 2\cdot\text{onesRow}_i + 2\cdot\text{onesCol}_j - n - m,$$

so each cell only needs a row total and a column total. Both totals come from a single pass over the grid, and then the output is filled in a second pass.

## Approach

The reference solution keeps two arrays, `rows` of length `m` and `cols` of length `n`. The first nested loop adds `grid[i][j]` to `rows[i]` and to `cols[j]`. The second nested loop writes `rows[i] + cols[j] - (n - rows[i]) - (m - cols[j])` into `diff[i][j]`.

```text
rows = [0] * m
cols = [0] * n
for i in 0..m-1:
    for j in 0..n-1:
        rows[i] += grid[i][j]
        cols[j] += grid[i][j]

diff = m x n matrix
for i in 0..m-1:
    for j in 0..n-1:
        diff[i][j] = rows[i] + cols[j] - (n - rows[i]) - (m - cols[j])
return diff
```

The invariant after the first pass is that `rows[i]` equals the number of ones in row `i` and `cols[j]` the number of ones in column `j` - each cell contributes to exactly those two counters. The second pass then evaluates the definition literally, with `n - rows[i]` and `m - cols[j]` standing in for the zero counts. Because the matrix is binary, a row or column entry is either a one or a zero, so these complements are exact and the written value equals the required `onesRow + onesCol - zerosRow - zerosCol` for every cell. Nothing outside a cell's own row and column influences it, which is why the totals are sufficient.

## Complexity

- **Time:** $O(mn)$ - one pass to count and one pass to fill, each touching every cell once.
- **Space:** $O(m+n)$ extra for the row and column totals, aside from the $O(mn)$ output.

## Edge cases

- `1 x 1` grid with value `0` - `diff[0][0] = -2` (zero ones, two zeros across the row and column).
- `1 x 1` grid with value `1` - `diff[0][0] = 2`.
- All ones - every entry is `m + n`.
- All zeros - every entry is `-(m + n)`.
- A single row or a single column - the formulas still hold with `m = 1` or `n = 1`.
- Negative results are expected and valid; no clamping is applied.
- With $m \cdot n \le 10^5$, every value fits comfortably in a 32-bit integer.
