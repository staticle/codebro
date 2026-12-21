You are given `cost`, where `cost[i]` is what it costs to leave step `i`. After paying you may climb one or two steps, you may start on step 0 or step 1, and the top is the position just past the last step, index `n`. Return the minimum total cost to get there. With `n` up to 1000 and non-negative costs, the naive traps are greedy (always take the cheaper of the next two steps - a cheap step can lead into an expensive run, so locally cheapest is not globally cheapest) and plain recursion, which recomputes the same suffixes exponentially often.

## Approach

- Let `dfs(i)` be the minimum cost to reach the top from step `i`.
- If `i >= n` you are already at the top: return 0.
- Otherwise you must pay `cost[i]` and then choose one or two steps: `cost[i] + min(dfs(i + 1), dfs(i + 2))`.
- Memoize by index, so each step is solved once.
- The answer is `min(dfs(0), dfs(1))`, because either starting step is allowed.
- Written bottom-up, the same recurrence is `f[i] = cost[i] + min(f[i+1], f[i+2])` with `f[n] = f[n+1] = 0`; two variables then replace the memo table.

```text
memo = array of size n, unset

dfs(i):
    if i >= n: return 0
    if memo[i] is unset:
        memo[i] = cost[i] + min(dfs(i + 1), dfs(i + 2))
    return memo[i]

return min(dfs(0), dfs(1))
```

Every route from step `i` pays `cost[i]` first and then continues as a route from `i+1` or `i+2`; conversely every continuation is a valid route, so the minimum over the two branches is exactly the optimum from `i`. The base case is right because once `i >= n` no more cost is owed. Every route starts at 0 or 1, so the final minimum covers all of them. Memoization stores these exact values and cannot change them.

## Complexity

- **Time:** `O(n)` - there are at most `n` states and each is computed once with constant work.
- **Space:** `O(n)` for the memo and the recursion stack, or `O(1)` with the bottom-up two-variable form.

## Edge cases

- `cost = [10, 15, 20]`: the answer is 15, starting at index 1 and jumping straight to the top.
- `n = 2`: the answer is `min(cost[0], cost[1])`, since one jump reaches the top from either start.
- Zero costs: free steps; the recurrence still follows a valid path.
- `[999, 999]`: the answer is 999 - you never pay the second step when a two-step jump clears it.
- Large `cost[i]`: the total stays under 10^6, well inside 32-bit range.
- Starting at index 1 can win even when `cost[0]` is small, because of the run that follows it.
