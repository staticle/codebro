A robot walks from the top-left to the bottom-right of an `m x n` grid using only right and down moves. Cells add their value when positive, and subtract it when they hold a robber (negative value), except that up to two robber cells on the path can be neutralized for free. With `m, n <= 500` the trap is obvious: the number of monotone paths is a huge binomial coefficient, so trying them all is out. A greedy "neutralize the most negative cells" fails too, because which robbers you meet depends on the path - the neutralizations and the route have to be optimized together.

## Approach

Dynamic programming over `(i, j, k)`, where `k` is how many neutralizations are still available. Let `dfs(i, j, k)` be the maximum profit from cell `(i, j)` to the goal:

- Out of bounds: negative infinity.
- At the goal: if `k > 0` the answer is `max(coins[i][j], 0)` (neutralize it when it is negative), otherwise `coins[i][j]`.
- Otherwise, take the cell normally: `coins[i][j] + max(dfs(i+1, j, k), dfs(i, j+1, k))`.
- If the cell is a robber and `k > 0`, also consider neutralizing it: `max(dfs(i+1, j, k-1), dfs(i, j+1, k-1))`, with no value added and one charge spent.
- The state's answer is the maximum of those options.

Memoize on `(i, j, k)`; there are only `3` values of `k`. The reference DFS implementations use a 3-layer cache, and the C version fills the same recurrence iteratively with two rolling rows.

```text
dfs(i, j, k):
    if i >= m or j >= n: return -inf
    if (i, j) is the goal: return k > 0 ? max(coins[i][j], 0) : coins[i][j]
    if memo[i][j][k] is known: return it
    best = coins[i][j] + max(dfs(i+1, j, k), dfs(i, j+1, k))
    if coins[i][j] < 0 and k > 0:
        best = max(best, dfs(i+1, j, k-1), dfs(i, j+1, k-1))
    memo[i][j][k] = best
    return best

answer = dfs(0, 0, 2)
```

The invariant is that `dfs(i, j, k)` equals the best profit over all monotone paths from `(i, j)` to the goal that neutralize at most `k` robbers. Every such path either pays for `(i, j)` - covered by the first branch - or, when the cell is a robber, spends a charge on it, covered by the second. The two options are exhaustive and their subproblems are independent, so taking the maximum is exact. `k` is a budget, not a quota, which models "at most 2".

## Complexity

- **Time:** `O(m * n)` - three states per cell, constant work each.
- **Space:** `O(m * n)` for the memo (`O(n)` in the rolling-row C version).

## Edge cases

- 1x1 grid: a negative cell is neutralized to 0 when charges remain.
- All positive cells: the answer is the ordinary maximum path sum; charges are just unused.
- Long stretches of robbers: at most two are forgiven, so the result can still be negative.
- Charges are wasted on positive cells, so the recurrence only offers neutralization for negatives.
- Negative answers are legal; initialize sentinels low enough (C uses `long long` with `-4e9`).
