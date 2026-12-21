Walk from `(0, 0)` to `(m - 1, n - 1)` moving only right or down, where a cell worth `0`, `1` or `2` adds that much to your score and costs one unit of budget if its value is nonzero. With `m, n <= 200` and `k <= 10^3`, a plain memoized search over `(row, col, remaining budget)` is enough; the trap is treating every cell as costing exactly its value, when a `2` pays double for a single unit of cost.

## Approach

The reference recurses backwards from the bottom-right corner with the budget still unspent. `dfs(i, j, k)` assumes `k` is the remaining budget *before* paying for cell `(i, j)`: it adds `grid[i][j]` to the score, decrements `k` by one only when the cell is nonzero, and takes the better of coming from above or from the left. Out-of-bounds positions and a negative remaining budget return `-inf`, so a path that overruns `k` can never win; `(0, 0)` is the base case with score `0`.

```text
dfs(i, j, k):
    if i < 0 or j < 0 or k < 0: return -inf
    if i == 0 and j == 0: return 0
    res = grid[i][j]
    if grid[i][j] > 0: k -= 1
    return res + max(dfs(i-1, j, k), dfs(i, j-1, k))

ans = dfs(m-1, n-1, k)
return -1 if ans < 0 else ans
```

The invariant: `dfs(i, j, k)` returns the best score of any right/down path from `(0, 0)` to `(i, j)` whose cost is at most `k + cost(i, j)`, or `-inf` if none fits. Each call pays exactly the cell's own charge and defers the choice to its two predecessors, so every monotone path is explored exactly once per budget value, and the budget dimension makes the "no cell paid twice" and "total cost <= k" constraints automatic. A negative answer means the corner is unreachable within budget, which the final check maps to `-1`.

## Complexity

- **Time:** `O(m * n * k)` states, each with constant work - about `4 * 10^7` in the worst case, fine for the given limits.
- **Space:** `O(m * n * k)` for the memo, plus recursion depth `O(m + n)`.

## Edge cases

- A cell of value `2` scores `2` for one cost; only value `0` is free.
- `k = 0`: only an all-zero path counts; any nonzero cell (including the corner) makes the answer `-1`.
- `m = 1` or `n = 1`: the path is forced along the single row or column.
- The start cell is guaranteed to be `0`, so the base case never overpays.
- Unreachable corners and budget-exhausting paths both collapse to the same `-inf`, surfaced as `-1`.