`nums` is 0-indexed, you start at index 0, and you may jump from `i` to any `j > i` with `-target <= nums[j] - nums[i] <= target` - that is, `|nums[i] - nums[j]| <= target`. Return the maximum number of jumps that ends exactly at index `n - 1`, or `-1` if the end is unreachable. The constraint that matters is `n <= 1000`: an `O(n^2)` dynamic program is fast, while enumerating jump sequences is exponential and a greedy "jump as far as possible" rule can strand you or settle for fewer jumps than allowed.

## The key observation

Every jump strictly increases the index, so the jump graph is a DAG even though the values are arbitrary. Asking for the maximum number of jumps from 0 to `n - 1` is therefore a longest-path problem on a DAG, which memoized recursion solves directly: from `i`, try every reachable `j > i` and continue optimally from `j`.

## Approach

- Let `f[i]` be the maximum number of jumps from `i` to `n - 1`, with `f[n - 1] = 0`.
- If `f[i]` is cached, return it. Otherwise start `best = -infinity` and relax `best = max(best, 1 + dfs(j))` for every `j` in `(i, n)` with `|nums[i] - nums[j]| <= target`.
- Cache and return `best`. A negative result means no continuation reaches the end - the sentinel propagates through `1 + best` and stays negative.
- The answer is `dfs(0)`, mapped to `-1` when negative. The C reference runs the same recurrence bottom-up: `dp[n-1] = 0`, then `i` from `n-2` down to `0`, relaxing over reachable `j` whose `dp[j]` is not the sentinel.

```text
dfs(i):
    if i == n - 1: return 0
    if f[i] is cached: return f[i]
    best = -infinity
    for j from i + 1 to n - 1:
        if abs(nums[i] - nums[j]) <= target:
            best = max(best, 1 + dfs(j))
    f[i] = best
    return best

ans = dfs(0)
return ans < 0 ? -1 : ans
```

`f[i]` is correct by induction on `i` from `n - 1` downwards, equivalently on the distance to the end: a path from `i` either stops at `n - 1` or makes one jump to a feasible `j` and then follows any path from `j`. Taking the best `f[j]` over exactly the feasible successors gives the best path from `i`. The DAG property guarantees the recursion terminates, and memoization solves each state once. A state is nonnegative exactly when it can reach `n - 1`, so the final sign test is exactly the reachability test.

## Complexity

- **Time:** $O(n^2)$ - `n` states, each trying up to `n` successors.
- **Space:** $O(n)$ for the memo, plus $O(n)$ recursion depth in the worst case.

## Edge cases

- `target = 0`: only jumps between equal values are allowed.
- `n = 2`: the answer is `1` if the pair fits, else `-1`.
- Unreachable end: every `f` stays at the sentinel and the answer is `-1`.
- `|nums[i] - nums[j]|` can reach $2 \cdot 10^9$; compare in a 64-bit type in C/C++ to be safe.
- The answer counts jumps (edges), not visited indices.
- With all values equal and `target = 0`, the optimal path visits every index: `n - 1` jumps.
