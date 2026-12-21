Buy each stock at most once, spending at most `budget`, to maximize `future[i] - present[i]` summed over the stocks bought. With `n` and `budget` both up to `1000`, trying every subset is `2^n` - the naive trap - and greedy is also wrong: taking the largest profit first can waste budget that two smaller profits would have used better, and profit-per-cost ratios fail on integral budgets.

## The key observation

Each stock is an item with weight `present[i]` and value `future[i] - present[i]`, and each may be taken at most once: this is exactly 0/1 knapsack. Stocks whose future price does not exceed their present price are never worth buying, so the Python reference skips them outright, but the DP is correct either way.

## Approach

- Let `f[i][j]` be the best profit using a subset of the first `i` stocks with total cost at most `j`.
- `f[0][j] = 0` for every budget.
- For stock `i` with cost `w = present[i-1]` and profit `p = future[i-1] - w`: either skip it, keeping `f[i-1][j]`, or buy it when `j >= w`, giving `f[i-1][j-w] + p`. Take the maximum.
- The answer is `f[n][budget]`.

```text
f = [[0] * (budget + 1) for _ in range(n + 1)]
for i = 1 to n:
    w = present[i-1]
    p = future[i-1] - w
    for j = 0 to budget:
        f[i][j] = f[i-1][j]
        if j >= w:
            f[i][j] = max(f[i][j], f[i-1][j-w] + p)
return f[n][budget]
```

By induction on `i`: any selection of the first `i` stocks either excludes stock `i`, and is covered by `f[i-1][j]`, or includes it, leaving at most `j - w` for the remaining `i - 1` stocks, which `f[i-1][j-w]` bounds optimally. Both branches are feasible, so the maximum is exact. Since `f[i]` depends only on `f[i-1]`, the table can be collapsed to one row by iterating `j` downward - the reference keeps the full table for clarity.

## Complexity

- **Time:** `O(n * budget)` - one constant-time transition per item and budget.
- **Space:** `O(n * budget)` for the table, `O(budget)` if rolled into one row.

## Edge cases

- No stock affordable: every transition is a skip, answer `0`.
- `budget = 0`: only stocks with `present[i] = 0` can be bought.
- Free stock with positive future price: taken at zero cost.
- `future[i] <= present[i]`: buying can only lose or tie, so the skip branch wins.
- All stocks identical: still at most one copy each, so duplicates are not special.
- Budget larger than the total cost: buy every profitable stock.
