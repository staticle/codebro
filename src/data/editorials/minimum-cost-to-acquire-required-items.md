Cover two requirements - at least `need1` units of type 1 and `need2` units of type 2 - using single-type items and dual items that count toward both. The needs reach $10^9$, so per-unit iteration is impossible; only constant-time reasoning about the purchase mix works.

## The key observation

Fix the number $k$ of dual items bought. The cheapest completion then buys singles for the leftovers, giving `cost(k) = k * costBoth + max(0, need1 - k) * cost1 + max(0, need2 - k) * cost2`. This is piecewise linear in $k$ with breakpoints exactly at $k = 0$, $k = \min(\text{need}_1, \text{need}_2)$ and $k = \max(\text{need}_1, \text{need}_2)$, and the slope beyond $\max$ is `costBoth > 0`, so buying more dual items than the larger need is pure waste. A piecewise-linear function attains its minimum at a breakpoint, so three candidates suffice.

## Approach

Evaluate the three strategies and return the minimum: buy everything as singles; buy everything as duals, using `max(need1, need2)` of them; or buy `min(need1, need2)` duals to cover the shared part and singles for the remainder.

```text
a = need1 * cost1 + need2 * cost2
b = costBoth * max(need1, need2)
mn = min(need1, need2)
c = costBoth * mn + (need1 - mn) * cost1 + (need2 - mn) * cost2
return min(a, b, c)
```

The invariant is that the optimal purchase plan is fully described by $k$, the dual count: given $k$, the leftover requirements are `need1 - k` and `need2 - k` clamped at zero, and singles are the unique cheapest way to finish since each contributes exactly one unit. On $[0, \min]$ the slope is `costBoth - cost1 - cost2` (constant, so the minimum sits at an endpoint), on $[\min, \max]$ it is `costBoth - max(cost1, cost2)` (again endpoint-minimal), and beyond $\max$ every extra dual only adds positive cost. The three candidates are precisely the values of $cost(k)$ at $k = 0$, $k = \min$, and $k = \max$, so the minimum over them is the global optimum.

## Complexity

- **Time:** $O(1)$ - a fixed number of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- A zero need: `min` becomes 0 and the formulas degenerate cleanly to the other strategies (example: needs 0 and 0 cost 0).
- Dual items cheaper than either single: the all-dual candidate wins.
- Dual items expensive: the all-single candidate wins.
- Products reach $10^9 \times 10^6 = 10^{15}$: compute in 64-bit integers.
- `costBoth` between `cost1` and `cost2`, or between their sum and either: the mixed candidate covers the intermediate regimes.