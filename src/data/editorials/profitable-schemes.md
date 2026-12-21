We choose a subset of crimes. It is valid when the sum of `group` over the subset is at most `n` and the sum of `profit` is at least `minProfit`; we count valid subsets modulo `10^9 + 7`. Crimes are indexed, so two crimes with identical numbers are still distinct choices. The naive trap is enumerating all `2^m` subsets (`m` up to 100); a subtler one is tracking the exact profit sum, which can reach `10^4`, when the goal only cares whether `minProfit` was reached.

## The key observation

Once accumulated profit is at least `minProfit`, its exact value no longer matters: every such scheme succeeds. Capping the profit state at `minProfit` leaves `(members used, capped profit)` with at most `(n + 1)(minProfit + 1)` combinations per crime index.

## Approach

- `dfs(i, j, k)` counts schemes using only crimes `i..m-1`, with `j` members already used and capped profit `k`.
- If `i == m`, return 1 when `k == minProfit`, else 0.
- Skipping crime `i` contributes `dfs(i + 1, j, k)`.
- Taking it, only when `j + group[i] <= n`, contributes `dfs(i + 1, j + group[i], min(k + profit[i], minProfit))`.
- Sum both, reduce modulo `10^9 + 7`, and memoize on `(i, j, k)`.
- The answer is `dfs(0, 0, 0)`.

```text
dfs(i, j, k):
    if i == m: return (k == minProfit) ? 1 : 0
    if f[i][j][k] is computed: return f[i][j][k]
    ans = dfs(i + 1, j, k)
    if j + group[i] <= n:
        ans += dfs(i + 1, j + group[i], min(k + profit[i], minProfit))
    f[i][j][k] = ans % 1000000007
    return f[i][j][k]

return dfs(0, 0, 0)
```

The invariant is that `dfs(i, j, k)` counts exactly the subsets of crimes `i..m-1` whose member total is at most `n - j` and whose profit, added to `k`, reaches `minProfit` - where `k` is capped, so `k == minProfit` already means the goal is met. The base case is exact because an empty suffix succeeds precisely when the goal is met. For the step, each subset either excludes crime `i` or includes it (only when it fits), two disjoint and exhaustive cases, and the capped profit is equivalent to the true sum for the success test. Induction over the suffix length proves the root counts every valid scheme once.

## Complexity

- **Time:** `O(m * n * minProfit)` - at most about `10^6` states, each with `O(1)` transitions.
- **Space:** `O(m * n * minProfit)` for the memo; an iterative 0/1-knapsack over crimes can keep a single `(n + 1) x (minProfit + 1)` layer instead.

## Edge cases

- `minProfit = 0`: every subset that fits counts, including the empty one.
- A crime needing more members than remain: only the skip branch.
- `n` smaller than every `group[i]`: answer is 1 when `minProfit = 0`, else 0.
- Zero-profit crimes: they consume members but are still distinct schemes.
- Large counts: reduce modulo at every addition.
