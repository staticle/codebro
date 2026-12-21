Given at most ten points, cover all of them with the fewest straight lines. Ten points fit in a 1024-state bitmask of "already covered" sets, which is the constraint that matters. The naive traps are enumerating lines and running a general set cover, or greedily picking the line through the most points - greedy can be suboptimal, because a line that covers three points now may strand two others that shared a different line.

## Approach

Run a memoized search over the covered set. In a state, take an uncovered point `i`, and for every other point `j > i` consider the line through them: mark `i`, `j`, and every still-uncovered `k` collinear with them as covered, then recurse with one more line. Collinearity is tested with a cross product, `(x2 - x1) * (y3 - y1) == (x3 - x1) * (y2 - y1)`, which needs no division and handles vertical lines. When the only remaining uncovered point is the last index, no partner exists, so it is covered with a line of its own.

```text
check(i, j, k) = cross product of (i, j, k) is zero

dfs(state):
    if state covers all points: return 0
    ans = infinity
    for i uncovered:
        for j > i:
            nxt = state | i | j
            for k > j uncovered and check(i, j, k):
                nxt |= k
            ans = min(ans, 1 + dfs(nxt))
        if i == n - 1:
            ans = min(ans, 1 + dfs(state | i))
    return ans

return dfs(0)
```

The invariant is that `dfs(state)` is the minimum number of additional lines needed to cover every point outside `state`, assuming points inside `state` are already covered. The recurrence is complete: pick the smallest uncovered `i`, and consider an optimal solution for the rest. The line covering `i` either passes through another point `j`, in which case it is exactly the line through `i` and `j` and absorbing all collinear points never hurts, or it covers `i` alone - and a singleton line can always be swapped for a line through `i` and some other point at no extra cost, so it only needs to be considered when no other point remains, which is the `i == n - 1` branch. Taking the minimum over all partners therefore matches the optimum, and memoization only reuses exact subproblems.

## Complexity

- **Time:** `O(2^n * n^3)` - at most `2^n` states, each trying `O(n^2)` pairs and `O(n)` collinear scans.
- **Space:** `O(2^n)` for the memo table.

## Edge cases

- One point: the lone-point branch returns `1`.
- Two points: the single line through them returns `1`.
- All points collinear: the first pair absorbs everything, returning `1`.
- No three collinear: each line covers a pair, giving `ceil(n / 2)`.
- Vertical lines and negative coordinates: the cross product handles both without special cases.
