Paint `n` walls with two painters. Hiring the paid painter for wall `i` costs `cost[i]` and occupies `time[i]` units; the free painter paints any wall in one unit but only while the paid painter is busy. Minimize the total cost. With `n` up to 500, greedy choices like cheapest cost per unit of time fail, and so does assuming exactly half the walls must be paid for. The right view is a DP over walls with the free painter's remaining capacity as the state.

## The key observation

Only the paid painter's choices matter. If the paid walls have total time `T`, the free painter can paint at most `T` walls, one per unit. Conversely, scheduling all paid walls first makes any assignment with `T >= number of free walls` feasible. So we need the cheapest assignment of each wall to either painter such that total paid time covers the number of free walls.

## Approach

Memoize `dfs(i, j)`: the minimum cost to finish walls `i..n-1` with balance `j`, where `j` is paid time accumulated minus walls already assigned to the free painter. If `n - i <= j`, the remaining walls all fit in the free painter's capacity, so the answer is 0. If no walls remain and the balance is insufficient, the state is impossible. Otherwise try both painters for wall `i` and take the smaller cost.

```text
paintWalls(cost, time):
    n = len(cost)
    memo = empty map
    function dfs(i, j):
        if n - i <= j: return 0
        if i == n: return infinity
        if (i, j) in memo: return memo[(i, j)]
        res = min(cost[i] + dfs(i+1, j + time[i]),   # paid painter
                  dfs(i+1, j - 1))                    # free painter
        memo[(i, j)] = res
        return res
    return dfs(0, 0)
```

The invariant is that `dfs(i, j)` is the minimum cost over assignments of walls `i..n-1` that end with non-negative balance, where `j` is the current surplus. Intermediate negative balances are harmless because the assignment can be reordered: run every paid wall first, and the free painter then has its full total time to paint the delegated walls. The recurrence examines both choices for wall `i`, and the base case stops as soon as the remaining walls fit the capacity, so the result is exactly the cheapest feasible assignment.

## Complexity

- **Time:** $O(n^2)$ - balances stay within $[-n, n]$ once the early base case caps growth, and each state is computed once.
- **Space:** $O(n^2)$ for the memoized states.

## Edge cases

- `n = 1`: the only wall must be paid for, `cost[0]`.
- A large `time[i]`: one paid wall can cover many free walls.
- All `time[i] = 1`: at least half the walls (rounded up) must be paid for, and the DP picks the cheapest such set.
- Large costs: the answer can approach $5 \cdot 10^8$, still within a 32-bit integer.
- `j` negative in intermediate states: allowed, since later paid walls can repay the balance.
