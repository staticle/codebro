Two robots traverse a `2 x n` grid from `(0,0)` to `(1,n-1)` moving only right or down. The first robot collects points and zeroes its cells; the second then collects the rest. The first minimizes the second's total, the second maximizes it, and both play optimally. The naive trap is a game DP over the joint positions of both robots, `O(n^2)` states or worse. The key constraint is the grid's height: every path is just a top-row prefix followed by a bottom-row suffix.

## The key observation

Any path from `(0,0)` to `(1,n-1)` in a 2-row grid moves right some number of times, goes down exactly once at some column `j`, then moves right again. So the first robot's whole strategy is choosing `j`: it takes top cells `0..j` and bottom cells `j..n-1`. What remains is top `j+1..n-1` (a suffix sum) and bottom `0..j-1` (a prefix sum), and these two regions are separated - the second robot must cross down at some column and can only harvest one side of the crossing: descending at or before `j` yields at most the bottom prefix, descending at or after `j` yields at most the top suffix. Both bounds are achievable (descend at column 0 for the bottom prefix, or at the last column for the top suffix), so the second robot gets exactly `max(top suffix, bottom prefix)`. The first robot picks the descent column minimizing that maximum.

## Approach

- Compute `s1 = sum(grid[0])`, the whole top row, and `s2 = 0`.
- For each column `j`, remove `grid[0][j]` from `s1`, so `s1` is now the top suffix after `j`.
- The second robot's score for this descent is `max(s1, s2)`; keep the minimum over all `j`.
- Add `grid[1][j]` to `s2`, extending the bottom prefix to include `j`, and continue.

```text
ans = +infinity
s1 = sum(grid[0])
s2 = 0
for j = 0 to n-1:
    s1 -= grid[0][j]
    ans = min(ans, max(s1, s2))
    s2 += grid[1][j]
return ans
```

The sweep enumerates every possible descent column `j` for the first robot, and `s1`/`s2` are maintained as exactly the two regions the second robot can still reach: after the subtraction, `s1 = sum(grid[0][j+1..n-1])`, and before the addition, `s2 = sum(grid[1][0..j-1])`. The argument above shows the second robot's optimal score for a fixed `j` is `max(s1, s2)`, so taking the minimum over all `j` is exactly the first robot's optimal choice. No other first-robot path exists, so the sweep is complete.

## Complexity

- **Time:** `O(n)` - one pass after an `O(n)` sum.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 1`: the first robot takes both cells, `ans = 0`.
- All values are positive, so sums grow: with `n = 5 * 10^4` and values up to 10^5 the total reaches `5 * 10^9`, which needs a 64-bit integer.
- The first robot's descent at the last column leaves no top suffix and the whole bottom prefix.
- The second robot may reuse cells zeroed by the first; they contribute nothing, which the sums already reflect.
- Ties between the two sides do not matter: `max` handles them.
