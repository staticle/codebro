We count monotone (down/right) paths from the top-left to the bottom-right whose element sum is a multiple of `k`. The grid can have up to `5 * 10^4` cells and `k <= 50`. Enumerating paths is exponential, and keeping full path sums would create far too many distinct values; the only thing a future step cares about is the current sum modulo `k`, which has at most 50 states.

## Approach

- Let `f[i][j][r]` be the number of paths to `(i, j)` with sum `≡ r (mod k)`.
- Base: `f[0][0][grid[0][0] % k] = 1`.
- Process cells in row-major order. For each remainder `r`, a path arriving at `(i, j)` had remainder `r0 = ((r - grid[i][j]) % k + k) % k` just before adding this cell.
- Add `f[i-1][j][r0]` (from above) and `f[i][j-1][r0]` (from the left) when those cells exist, reducing modulo `10^9 + 7`.
- Return `f[m-1][n-1][0]`.

```text
mod = 10^9 + 7
f[0][0][grid[0][0] % k] = 1
for i in 0 .. m-1:
    for j in 0 .. n-1:
        for r in 0 .. k-1:
            r0 = ((r - grid[i][j] % k) + k) % k
            if i > 0: f[i][j][r] += f[i-1][j][r0]
            if j > 0: f[i][j][r] += f[i][j-1][r0]
            f[i][j][r] %= mod
return f[m-1][n-1][0]
```

The invariant is that after `(i, j)` is processed, `f[i][j][r]` equals the number of monotone paths from `(0, 0)` to `(i, j)` whose sum is congruent to `r`. It holds at the base cell, which has exactly one path and its own remainder. Every other path into `(i, j)` comes from exactly one of the two predecessors, and its remainder before the last cell is `r0` by construction; the two predecessor counts partition all paths, so the recurrence is exact. Row-major order guarantees both predecessors are finalized before they are read, and the answer is the count of full paths with remainder `0`.

## Complexity

- **Time:** `O(m n k)` - each cell does `k` constant-time updates.
- **Space:** `O(m n k)` for the table (a rolling-rows variant would use `O(n k)`).

## Edge cases

- `k = 1`: every path qualifies, so the answer is the binomial count of paths modulo `10^9 + 7`.
- `1 x 1` grid: answer is `1` if `grid[0][0] % k == 0`, else `0`.
- One row or one column: exactly one path, so the answer is `1` or `0`.
- Zero entries: `r0 = r`, so the remainder is unchanged.
- Entries that are multiples of `k` also leave the remainder unchanged.
- The `+ k` before the final `% k` keeps `r0` non-negative in languages with signed modulo.
