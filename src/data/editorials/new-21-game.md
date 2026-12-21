Alice draws uniform values from `1..maxPts` while her score is below `k`, stops once it reaches `k`, and we want the probability that her final score is at most `n`, with `k <= n` and both up to `10^4`. Enumerating draw sequences grows exponentially, and a DP over scores with a loop over all `maxPts` transitions is `O(k * maxPts)` - up to `10^8`. The useful observation is that consecutive states share almost all of their averaging window, so each state can be computed from the previous one in constant time.

## The key observation

Let `f(i)` be the probability that, starting from score `i`, Alice finishes with at most `n`. For `i < k`, the first draw is uniform over `1..maxPts`, so `f(i) = (f(i+1) + ... + f(i+maxPts)) / maxPts`. For `i >= k` the game is over: `f(i) = 1` if `i <= n`, else `0`. Because `f(i+1)` is the average of the window starting one step later, `f(i) = f(i+1) + (f(i+1) - f(i+maxPts+1)) / maxPts`: the element entering the window is `f(i+1)` and the one leaving is `f(i+maxPts+1)`.

## Approach

- Memoize `dfs(i)`.
- If `i >= k`, return `1` when `i <= n`, else `0`.
- If `i == k - 1`, every draw ends the game with a value in `k..k-1+maxPts`, so return `min(n - k + 1, maxPts) / maxPts`.
- Otherwise return `dfs(i+1) + (dfs(i+1) - dfs(i+maxPts+1)) / maxPts`.
- The answer is `dfs(0)`.

```text
memo = {}
dfs(i):
    if i >= k:
        return 1 if i <= n else 0
    if i == k - 1:
        return min(n - k + 1, maxPts) / maxPts
    if i in memo:
        return memo[i]
    memo[i] = dfs(i+1) + (dfs(i+1) - dfs(i+maxPts+1)) / maxPts
    return memo[i]
return dfs(0)
```

The recurrence is the law of total probability over the first draw, and the boundary cases are terminal states, so `f` as defined is exactly the required probability and `dfs(0)` returns it. The `k - 1` shortcut merely sums the boundary values directly: there are `min(n - k + 1, maxPts)` winning outcomes out of `maxPts`. The sliding-window identity is algebra: if `f(i+1)` is the average of `f(i+2)..f(i+1+maxPts)`, then the average of `f(i+1)..f(i+maxPts)` adds `f(i+1)` and removes `f(i+maxPts+1)`, scaled by `1/maxPts`. Memoization evaluates each state once.

## Complexity

- **Time:** `O(k)` - states `0..k-1`, each with constant work.
- **Space:** `O(k)` for the memo and the recursion depth.

## Edge cases

- `k = 0`: no draw happens, score `0 <= n`, answer `1`.
- `n = k`: the answer is `1 / maxPts`, the probability of drawing exactly `k` from `k - 1`.
- `maxPts = 1`: play is deterministic with total `k`, so the answer is `1`.
- `n - k + 1 >= maxPts`: from `k - 1` every draw is at most `n`, so the base case is `1`.
- `n` far above `k + maxPts`: many states are certain wins.
- Recursion reaches depth `k` (up to `10^4`): raise the recursion limit or compute `f` iteratively from `k - 1` down to `0`.
