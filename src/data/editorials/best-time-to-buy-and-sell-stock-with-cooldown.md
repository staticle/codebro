You may trade as often as you like, but after selling you must sit out the next day, and you can never hold two shares at once. The cooldown makes a simple "sum every rising edge" strategy wrong: selling at a local peak can force you to miss the next day's rebound. The useful state is small - which day you are on and whether you currently hold a share - so a memoized search over that state captures every legal schedule without enumerating transactions.

## Approach

Define `dfs(i, holding)` as the best profit obtainable from day `i` onward, given whether a share is held. At day `i`:

- Do nothing: `dfs(i + 1, holding)`.
- If holding, sell at `prices[i]` and skip the cooldown day: `prices[i] + dfs(i + 2, 0)`.
- If not holding, buy at `prices[i]`: `-prices[i] + dfs(i + 1, 1)`.

Take the maximum of the available choices, and return `0` once `i` is past the end. Cache each `(i, holding)` pair; the reference implements the cache with `@cache` in Python and a `memset(-1)` table in C++. The answer is `dfs(0, 0)`.

```text
dfs(i, holding):
    if i >= n: return 0
    best = dfs(i + 1, holding)          # rest today
    if holding:
        best = max(best, prices[i] + dfs(i + 2, 0))   # sell, then cooldown
    else:
        best = max(best, -prices[i] + dfs(i + 1, 1))  # buy
    return best

return dfs(0, 0)
```

Every legal trading schedule is a sequence of rest, buy and sell decisions, and the recursion considers all three at each state, so it can produce any schedule. The cooldown is enforced exactly where it occurs: a sale jumps to `i + 2`, so the day after a sale can never be used to buy. Conversely, every path the recursion takes is a legal schedule, so the maximum it returns is achievable. Memoization does not change which values are explored, and induction on the remaining days shows each cached entry equals the true optimum.

## Complexity

- **Time:** `O(n)` - there are `2n` distinct states, each with constant work.
- **Space:** `O(n)` for the memo table and the recursion depth.

## Edge cases

- One day: no transaction is possible, returns `0`.
- Strictly falling prices: buying always loses, so the "rest" branch keeps the answer at `0`.
- Strictly rising prices: buy and sell repeatedly, but each sale costs a day, so a run of `k` rising days yields `k - 1` gains.
- `[1,2,3,0,2]`: the optimal schedule is buy at `1`, sell at `3`, cooldown, buy at `0`, sell at `2`, for `3`.
- A price of `0`: buying costs nothing, and the state machine handles it like any other price.
- Two days `[1,5]`: sell on day two, no cooldown needed afterward, profit `4`.
