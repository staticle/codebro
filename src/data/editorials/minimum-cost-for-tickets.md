You are given the days of the year on which you will travel, in strictly increasing order, and the prices of 1-, 7- and 30-day passes. A pass bought on a travel day covers a consecutive window starting there, and every listed day must be covered at minimum total cost. The constraint that matters is that the calendar is tiny - at most 365 travel days - so an exact DP over the travel days is cheap, while the tempting greedy choices are not correct. Picking the pass with the lowest price per day, or always buying the longest pass that fits the next cluster, fails when the gaps between trips decide what a pass is worth: a 7-day pass at 7 dollars can beat two 1-day passes at 2 dollars each, and a 30-day pass at 15 dollars can lose to five 1-day passes.

## Approach

Dynamic programming over the index of the first uncovered travel day, memoized.

- Let `dfs(i)` be the minimum cost to cover `days[i..n-1]`, with `dfs(n) = 0`.
- For each pass `k` with duration `valid[k]` of 1, 7 or 30, buy it on `days[i]`. It covers `days[i]` through `days[i] + valid[k] - 1`, so the next uncovered day is `j = lower_bound(days, days[i] + valid[k])`.
- `dfs(i)` is the minimum of `costs[k] + dfs(j)` over the three passes.
- Cache results in `f[i]`; the answer is `dfs(0)`.

```text
valid = [1, 7, 30]
memo = array(n), unset

dfs(i):
    if i >= n: return 0
    if memo[i] is set: return memo[i]
    best = infinity
    for k in 0..2:
        j = lower_bound(days, days[i] + valid[k])
        best = min(best, costs[k] + dfs(j))
    memo[i] = best
    return best

return dfs(0)
```

There is an optimal plan in which the pass covering `days[i]` is bought on `days[i]`: any pass covering that day but bought earlier can be shifted right to start there, which still covers `days[i]` and every later day it covered, while days before `i` are already handled. So the first decision is which pass starts at `days[i]`. After paying `costs[k]`, exactly the days below `days[i] + valid[k]` are covered, and the suffix from `j` is an independent subproblem. By induction on `i` from `n` down to 0, `dfs(i)` is optimal, and the binary search returns the first day not covered.

## Complexity

- **Time:** `O(n log n)` - `n` states, three transitions each, and each transition does a binary search over `days`.
- **Space:** `O(n)` for the memo plus `O(n)` recursion depth in the worst case.

## Edge cases

- A single travel day: the cheapest of the three passes.
- A day exactly `days[i] + 7`: a 7-day pass does not cover it, and `lower_bound` correctly leaves it for the next state.
- All days inside one 30-day window: the DP still compares a single 30-day pass against combinations of shorter ones.
- Gaps larger than 30: each cluster is solved independently.
- Very cheap long passes: they may cover untraveled days, which is allowed and often optimal.
- `days` starts at 1 or ends at 365: the DP never indexes the calendar, so no bounds special cases exist.
