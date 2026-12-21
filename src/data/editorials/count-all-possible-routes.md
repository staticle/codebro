We start at city `start` with `fuel` units and may hop between distinct cities any number of times, paying the absolute distance on each hop. Count the routes that end at `finish` without fuel ever going negative, modulo $10^9+7$. Routes may revisit cities, so enumerating paths is hopeless - the trap is counting only simple paths, or forgetting that when `start == finish` the empty route counts. Memoizing on `(city, fuel left)` collapses the exponential tree of routes into at most `n * (fuel + 1)` states.

## Approach

- Define `dfs(i, k)` as the number of routes from city `i` to `finish` with `k` fuel remaining.
- If `k` is smaller than the direct distance `|locations[i] - locations[finish]|`, return 0: no route can cover even that gap.
- Start the count at 1 when `i == finish` - the route that stops here - and 0 otherwise.
- For every `j != i`, the first hop costs `d = |locations[i] - locations[j]|`; add `dfs(j, k - d)`.
- Reduce every addition modulo $10^9+7$ and return `dfs(start, fuel)`.

```text
memo = {}
dfs(i, k):
    if k < abs(locations[i] - locations[finish]): return 0
    if (i, k) in memo: return memo[i][k]
    ans = 1 if i == finish else 0
    for j in 0..n-1, j != i:
        d = abs(locations[i] - locations[j])
        ans = (ans + dfs(j, k - d)) mod 1e9+7
    memo[i][k] = ans
    return ans
return dfs(start, fuel)
```

Every route from `(i, k)` either ends immediately - possible only at `finish` - or has a unique first hop to some `j`, followed by a route from `(j, k - d)`. Grouping routes by that first hop partitions them, so the loop sums each route exactly once. The recursion terminates because every hop is between distinct locations and costs at least 1, so `k` strictly decreases. The prune is sound by the triangle inequality: any route to `finish` costs at least the direct distance, so with less fuel there is nothing to count. Memoization returns the same exact value for repeated states and cannot change the result.

## Complexity

- **Time:** `O(n^2 * fuel)` - each of the `O(n * fuel)` states tries `n` next cities.
- **Space:** `O(n * fuel)` for the memo table, plus the recursion depth, which is at most `fuel`.

## Edge cases

- `start == finish`: the empty route is counted, plus every round trip that returns with fuel left.
- No route within budget: the prune zeroes everything and returns 0.
- Revisiting cities is allowed and is exactly why the state must be `(city, fuel)`, not just city.
- Fuel exactly equal to the direct distance: exactly one route (the direct hop) survives.
- Large answer: reduce modulo at every step.
- `n = 2`: the count is the number of times you can bounce to `finish` and back within the fuel budget.
