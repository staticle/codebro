With at most `k` transactions - each a buy followed later by a sell, never two open at once - maximize total profit over the price series. `k` is at most 100 and there are at most 1000 days, so a DP over days and transactions is comfortable, while enumerating which days to split into transactions is exponential. Greedy "take the k biggest daily jumps" fails because a jump only counts inside a completed buy-sell pair and trades cannot overlap. The clean formulation is a memoized search over (day, transactions left, holding?).

## Approach

Define `dfs(i, j, holding)` as the best profit obtainable from day `i` onward with `j` transactions still available and a stock held or not. On each day there are three options:

1. Do nothing: `dfs(i + 1, j, holding)`.
2. If holding, sell today: `prices[i] + dfs(i + 1, j, 0)`.
3. If not holding and `j > 0`, buy today: `-prices[i] + dfs(i + 1, j - 1, 1)`.

Taking the maximum, and memoizing on `(i, j, holding)`, gives the answer at `dfs(0, k, 0)`. A transaction is counted at buy time, which is why selling does not decrement `j`.

```text
dfs(i, j, holding):
    if i == n: return 0
    best = dfs(i + 1, j, holding)
    if holding:
        best = max(best, prices[i] + dfs(i + 1, j, 0))
    else if j > 0:
        best = max(best, -prices[i] + dfs(i + 1, j - 1, 1))
    memo[i][j][holding] = best
    return best

return dfs(0, k, 0)
```

The recursion enumerates every feasible trading plan exactly once: each day either passes, buys (only when flat and a transaction remains), or sells (only when holding), and the state carries everything the future needs - past profit is additive and already summed. By induction on the remaining days, the maximum over the three options equals the true optimum from that state, and memoization only avoids recomputation, never changes the value. The empty suffix returns 0, matching the base case.

## Complexity

- **Time:** `O(nk)` - `2n(k+1)` states, constant work each.
- **Space:** `O(nk)` - the memo table, plus `O(n)` recursion depth.

## Edge cases

- `k = 0`: nothing can be bought, answer 0.
- One day: base case immediately, 0.
- Strictly decreasing prices: every buy loses, the "do nothing" branch wins, 0.
- `k` larger than the number of profitable trades: extra states are simply never useful.
- All prices equal: 0.
