We have an `n x n` grid of ones with mines turned to zero, and want the largest order `k` of an axis-aligned plus: a center plus arms of length `k - 1` in all four directions. With `n <= 500` and up to 5000 mines, the naive trap is, for every center, growing the arms step by step - `O(n^3)` in the worst case, with four directions checked at each step. The right structure is to compute, for every cell, the four directional run lengths of consecutive non-mine cells and take their minimum; each direction is a simple linear sweep.

## Approach

- Initialize `dp[r][c] = n` everywhere (an upper bound on any arm) and `dp[x][y] = 0` for each mine.
- For each index `i`, sweep `j` upward and `k` downward simultaneously, maintaining four counters:
  - `left`, `right` for row `i` (cells `(i, j)` and `(i, k)`),
  - `up`, `down` for column `i` (cells `(j, i)` and `(k, i)`).
- A counter resets to 0 at a mine and increments otherwise.
- Fold each counter into its cell with `dp = min(dp, counter)`.

```text
dp = n x n matrix filled with n
for (x, y) in mines: dp[x][y] = 0
for i in 0..n-1:
    left = right = up = down = 0
    for j in 0..n-1, k = n-1-j:
        left = dp[i][j] ? left + 1 : 0
        right = dp[i][k] ? right + 1 : 0
        up = dp[j][i] ? up + 1 : 0
        down = dp[k][i] ? down + 1 : 0
        dp[i][j] = min(dp[i][j], left)
        dp[i][k] = min(dp[i][k], right)
        dp[j][i] = min(dp[j][i], up)
        dp[k][i] = min(dp[k][i], down)
return max(dp)
```

`left` at `(i, j)` counts consecutive free cells ending at `j` in that row; `right` counts from `k` rightward; `up` and `down` do the same in the column. Taking the minimum with the stored value accumulates the smallest of the four arm lengths at each cell - the order of the largest plus centered there, because an arm of order `k` needs exactly `k - 1` free cells beyond the center in *every* direction. A mine keeps `dp = 0`, so no plus can use it. The answer is the maximum over all centers; if every cell is a mine it is 0.

## Complexity

- **Time:** `O(n^2)` - four constant-time updates per cell.
- **Space:** `O(n^2)` for `dp`.

## Edge cases

- `n = 1` with a mine: answer 0.
- A mine on the border only shortens one arm of nearby centers.
- Several mines in a line: the run counters reset at each.
- No plus possible: every center has a zero arm, answer 0.
- All free (conceptually): the center's order is `ceil(n/2)`, limited by the borders.
