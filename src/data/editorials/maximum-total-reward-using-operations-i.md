Total reward `x` starts at `0`; at any step you may take an unmarked reward `v` with `v > x`, adding it to `x`. Maximize the final total. With `n` and each value at most 2000, a brute-force search over all orders is exponential, and the tempting greedy - always take the largest usable value - is wrong: for `[2, 3, 6]`, taking `6` first ends at `6`, while `2, 3, 6` reaches `11`.

## The key observation

After sorting, the only thing that matters about the past is the current total `x`: the usable rewards are exactly the sorted values greater than `x`. And `x` is bounded: taking `v > x` gives a new total `x + v < 2v <= 2 * max`, so every reachable total is below `2 * max`. Duplicates do not matter either - after using one copy of `v`, the total is at least `v`, so no other copy is ever usable.

## Approach

- Sort `rewardValues`.
- Memoize `dfs(x)`, the best additional reward from total `x`, in a table of size `2 * max`.
- In `dfs(x)`, find the first value greater than `x` (binary search) and try each such `v`: `v + dfs(x + v)`.
- Return `dfs(0)`.

```text
sort(rewardValues)
memo = array of size 2 * max(rewardValues), filled with -1

dfs(x):
    if memo[x] != -1: return memo[x]
    best = 0
    for v in rewardValues where v > x:
        best = max(best, v + dfs(x + v))
    memo[x] = best
    return best

return dfs(0)
```

`dfs(x)` is the maximum sum obtainable from state `x`: any first move picks some usable `v > x`, gains `v`, and continues optimally from `x + v`, so the maximum over `v` is exact by optimal substructure. The result depends only on `x`, not on which indices were used - a value already taken can never be usable again, so the state is complete - which makes memoization sound. Recursion terminates because `x` strictly increases and stays below `2 * max`, which also keeps every index inside the table.

## Complexity

- **Time:** `O(M n)` where `M = max(rewardValues)` - at most `2M` states, each scanning up to `n` values (a binary search finds the suffix start).
- **Space:** `O(M)` for the memo table plus `O(M)` recursion depth in the worst case.

## Edge cases

- One reward: the answer is that value.
- All values equal (`[5, 5]`): the answer is `5`; the second copy can never be used.
- `[1, 1, 3, 3]`: `1` then `3` gives `4`; another `3` is not usable afterwards.
- Rewards smaller than the first pick are simply skipped by the suffix search.
- Very large single values: the table is sized from the maximum, so it stays within bounds.
