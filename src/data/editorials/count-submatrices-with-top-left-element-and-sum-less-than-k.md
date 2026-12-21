Every submatrix that contains the top-left cell is pinned by its bottom-right corner: it is exactly rows `0..i` and columns `0..j` for some `i, j`. So there are only `m * n` candidates, and the naive trap of enumerating all rectangles and summing each is both unnecessary and far too slow at `1000 x 1000`. The sum of the anchored rectangle ending at `(i, j)` is precisely the 2D prefix sum at `(i, j)`, so one pass computes every candidate sum at once.

## Approach

Build a prefix table `s` with an extra zero row and column, so `s[i][j]` is the sum of `grid[0..i-1][0..j-1]`. Fill it with inclusion-exclusion: add the cell, the rectangle above, and the rectangle to the left, then subtract the overlap counted twice. Each filled entry is one anchored submatrix, so increment the answer whenever it is at most `k`.

```text
s = (m+1) x (n+1) matrix of zeros
ans = 0
for i in 1..m:
    for j in 1..n:
        s[i][j] = s[i-1][j] + s[i][j-1] - s[i-1][j-1] + grid[i-1][j-1]
        if s[i][j] <= k:
            ans += 1
return ans
```

By induction, `s[i][j]` equals the sum of the top-left anchored rectangle with bottom-right corner `(i-1, j-1)`: the recurrence is the standard union of the two overlapping rectangles plus the new cell. There is a bijection between board cells and anchored submatrices - each corner determines exactly one rectangle - so counting entries with `s[i][j] <= k` counts exactly the valid submatrices.

## Complexity

- **Time:** `O(m * n)` - one constant-time recurrence per cell.
- **Space:** `O(m * n)` for the prefix table; a rolling row would reduce it to `O(n)`.

## Edge cases

- `k` smaller than `grid[0][0]`: nothing qualifies, including the single-cell submatrix, so the answer is `0`.
- An all-zero grid: every one of the `m * n` anchored submatrices qualifies.
- Values are non-negative, so anchored sums only grow down and to the right; a row-wise early break is possible but not required.
- The largest possible sum is `1000 * 1000 * 1000 = 10^9`, which still fits in a signed 32-bit integer alongside `k <= 10^9`.
