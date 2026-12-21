A ball sits at `(startRow, startColumn)` in an `m x n` grid and may make at most `maxMove` moves in four directions, possibly crossing the boundary. Count the paths that leave the grid, modulo $10^9 + 7$. Enumerating the $4^{maxMove}$ move sequences is the naive trap - with `maxMove = 50` that is hopeless - but the state is tiny: at most $50 \times 50 \times 51$ positions and remaining moves, so memoizing by state collapses the explosion.

## Approach

Define `dfs(i, j, k)` as the number of ways to leave the grid starting from `(i, j)` with `k` moves remaining:

1. If `(i, j)` is outside the grid, the move that brought the ball here already left it: return `1`.
2. If `k == 0`, the ball is still inside with no moves left: return `0`.
3. Otherwise sum `dfs` over the four neighbours with `k - 1`, reducing modulo $10^9 + 7$.

Memoize the in-grid states `(i, j, k)` so each is computed once. The answer is `dfs(startRow, startColumn, maxMove)`.

```text
dirs = [(-1,0), (1,0), (0,-1), (0,1)]
mod = 10^9 + 7

dfs(i, j, k):
    if i < 0 or i >= m or j < 0 or j >= n: return 1
    if k == 0: return 0
    if memo[i][j][k] is set: return it
    ans = 0
    for (di, dj) in dirs:
        ans = (ans + dfs(i + di, j + dj, k - 1)) % mod
    memo[i][j][k] = ans
    return ans

return dfs(startRow, startColumn, maxMove)
```

Correctness follows by induction on `k`. Every exiting walk has a unique first step that leaves the grid; if that step is the first move, the walk contributes `1`, and otherwise the remainder is an exiting walk from the neighbouring cell with `k - 1` moves left. The recurrence partitions exactly by this first exit step, so it neither double-counts (a walk terminates at its exit and is never continued) nor misses anything. "At most `maxMove`" is handled naturally: walks that exit early are counted at the depth where they exit, and the `k == 0` base case drops walks that never leave.

## Complexity

- **Time:** $O(m \cdot n \cdot maxMove)$ - each state does four constant-time transitions.
- **Space:** $O(m \cdot n \cdot maxMove)$ for the memo table, plus $O(maxMove)$ recursion stack.

## Edge cases

- `maxMove = 0`: the ball starts inside, so the answer is `0`.
- `1 x 1` grid: every first move exits, so the answer is `4` for any `maxMove >= 1`.
- Starting on a corner or edge: fewer neighbours stay inside, so more of the sum exits early - the recurrence handles this without special cases.
- Thin grids (`m = 1` or `n = 1`): only two or three neighbours exist in-grid.
- Huge path counts: every accumulation is reduced modulo $10^9 + 7$.
