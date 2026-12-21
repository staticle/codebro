Stock prices are given per day along with a fixed fee charged for each completed transaction, and we may trade as often as we like but cannot hold more than one share at a time. The goal is maximum profit. The naive traps are exponential enumeration of buy/sell choices and the greedy "sell every time the price rises by more than the fee", which can be forced into a bad sale before a much larger rise. The clean formulation is a two-state decision process over the days.

## Approach

Define `dfs(i, holding)`: the best profit obtainable from day `i` onward, where `holding` is 1 if a share is currently owned and 0 otherwise. At day `i`:

- Do nothing: `dfs(i + 1, holding)`.
- If holding, sell today: `prices[i] + dfs(i + 1, 0) - fee`.
- If flat, buy today: `-prices[i] + dfs(i + 1, 1)`.

Take the maximum, and return `dfs(0, 0)`. The fee is charged once at the sale, which is equivalent to charging it at the buy since each transaction has exactly one of each. The reference memoizes the two-dimensional state so each `(i, holding)` is solved once.

```text
memo = {}
dfs(i, holding):
    if i == n: return 0
    if (i, holding) in memo: return memo[(i, holding)]
    best = dfs(i + 1, holding)
    if holding:
        best = max(best, prices[i] + dfs(i + 1, 0) - fee)
    else:
        best = max(best, -prices[i] + dfs(i + 1, 1))
    memo[(i, holding)] = best
    return best
return dfs(0, 0)
```

Correctness is by induction on `n - i`. In an optimal plan from day `i`, the first thing that happens is either nothing on day `i` - covered by the skip branch - or a transaction on day `i`: a buy if flat, a sell if holding. After that action the remaining plan is optimal for the resulting state, otherwise swapping in a better continuation would improve the whole plan. The recurrence takes the best over exactly these possibilities, so it returns the optimum. Memoization is sound because the value depends only on `(i, holding)`, not on how that state was reached.

## Complexity

- **Time:** `O(n)` - there are `2n` states and each does constant work.
- **Space:** `O(n)` for the memo table plus `O(n)` recursion depth, both reducible to `O(1)` by evaluating the recurrence iteratively with two running values.

## Edge cases

- One day: any buy is followed by the end of the data, so the answer is `0`.
- Fee at least every possible gain: the answer is `0`.
- Strictly decreasing prices: never buy, answer `0`.
- A single rise: buy at the minimum before it and sell at the maximum, paying one fee.
- `fee = 0`: multiple trades collapse to the sum of all positive day-to-day increases.
- Repeated equal prices: no trade is forced; the skip branch handles them.
- Holding at the end: the plan is never forced to sell, so an unsold share simply contributes nothing.
