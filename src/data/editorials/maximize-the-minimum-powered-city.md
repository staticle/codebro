We may build `k` extra power stations (each covering a radius `r`) anywhere, and want the largest possible minimum city power. The feasibility test "can every city reach power at least $x$?" is monotone in $x$ - a plan that works for $x$ also works for any smaller target - so the answer can be binary searched. The naive feasibility check would rebuild every city's power from scratch per candidate placement, $O(n^2)$ per test; the reference instead sweeps once with a difference array.

## Approach

Precompute each city's initial power with a difference array: station count `stations[i]` covers `[max(0, i-r), min(n-1, i+r)]`, so range-add it and take prefix sums into `s`.

For a candidate `x`, scan cities left to right and keep a second difference array `d` for the stations added during this test. At city `i`, `t += d[i]` gives the extra coverage currently active, so its power is `s[i] + t`. If that is below `x`:

1. The deficit `x - (s[i] + t)` stations are mandatory - no decision made later can cover city `i`.
2. Place them as far right as possible while still covering `i`: at `j = min(i + r, n - 1)`.
3. Range-add them over `[j-r, j+r]` (clamped), decrement `k`, and add them to `t` immediately.

If `k` runs out, `x` is infeasible. Binary search the largest feasible `x`.

```text
s = prefix sums of initial coverage (difference array over stations)
check(x):
    d = [0] * (n + 1), t = 0, budget = k
    for i in 0..n-1:
        t += d[i]
        need = x - (s[i] + t)
        if need > 0:
            if need > budget: return false
            budget -= need
            j = min(i + r, n - 1)
            d[max(0, j - r)] += need
            d[min(j + r, n - 1) + 1] -= need
            t += need
    return true
binary search x in [0, 2^40]
```

Why the greedy is optimal: consider the first city that is short. Every placement that can help it lies within `[i-r, i+r]`, and placing at `i+r` (clamped) covers the largest suffix of still-unprocessed cities among all those positions - it dominates any other choice for the future. So there is an optimal solution that places exactly the forced deficit at `j`, and the invariant "all cities before `i` are satisfied using the fewest stations" is maintained by induction. If the greedy cannot reach `x`, no placement can.

## Complexity

- **Time:** $O(n \log 2^{40})$ - each check is one linear sweep, about 40 binary-search steps.
- **Space:** $O(n)$ for the two difference arrays and the prefix-sum array.

## Edge cases

- `r = 0`: each station covers only its own city; the sweep degenerates to per-city deficits.
- `k = 0`: the answer is simply the minimum initial power, which the check accepts at that value.
- Large `k` (up to $10^9$): the upper bound $2^{40}$ comfortably exceeds any reachable answer, and deficits must be tracked in 64-bit.
- `n = 1` with `r = 0`: answer is `stations[0] + k`.
- Coverage at the borders is clamped, so a station near an end still covers every city it can.
