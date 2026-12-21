We choose a subset of dishes, cook them in some order (one unit of time each), and maximize the sum of `time * satisfaction` over the cooked dishes; uncooked dishes are discarded. The constraint that matters is that times are `1, 2, 3, ...`, so a dish's contribution grows with how late it is cooked. The naive trap is to take every dish, or to cook in the given order: negative dishes can be dropped entirely, and even among chosen dishes the order matters. A second trap is stopping at the wrong point when sorting - the boundary is a prefix sum, not an individual value.

## The key observation

For a fixed set of `m` dishes, the best order is ascending satisfaction: swapping an adjacent out-of-order pair `x < y` cooked at times `t, t+1` changes the total by `t*x + (t+1)*y` versus `t*y + (t+1)*x`, a gain of `x - y < 0` for the descending order - so the smallest should come first, the largest last. Equivalently, if the values are sorted descending `a1 >= a2 >= ...`, choosing the `m` largest and cooking them ascending gives total `a1*m + a2*(m-1) + ... + am*1`. Any other subset of size `m` can only be worse, since replacing a chosen value by a larger unchosen one at the same time increases the sum.

## Approach

Sort descending and scan, maintaining the running prefix sum `s` and the answer:

- `s += x` for the next dish.
- If `s <= 0`, stop: this dish and all later ones are non-positive (a positive value would make `s` positive), so every further prefix sum is also `<= 0` and adding more dishes cannot increase the total.
- Otherwise `ans += s`.

```text
sort satisfaction descending
ans = 0; s = 0
for x in satisfaction:
    s += x
    if s <= 0: break
    ans += s
return ans
```

The accumulation is deliberate: after processing `m` dishes, `ans` equals the total for the best `m`-dish selection, and the marginal gain of extending to `m+1` dishes is exactly `s` (every existing dish shifts one time unit later, gaining `a1 + ... + am`, plus the new dish contributes `a_{m+1}`). So `ans` tracks the best value over all prefix lengths, and the scan stops at the first non-positive marginal gain.

For each size `m`, the descending prefix is the optimal subset, and its value is the sum of the first `m` prefix sums. Adding the `(m+1)`-th dish changes the value by the `(m+1)`-th prefix sum. Prefix sums are non-increasing once non-positive (later values are no larger), so the sequence of values is unimodal in the relevant region: it increases while prefix sums are positive and can never recover after one is `<= 0`. The scan therefore returns the maximum over all `m`, including `m = 0` (`ans` stays 0 when nothing helps).

## Complexity

- **Time:** `O(n log n)` for the sort, then one linear scan.
- **Space:** `O(1)` auxiliary beyond the sorted input.

## Edge cases

- All satisfactions negative: the first prefix sum is negative, returns 0 - cook nothing (example 3).
- All positive: every prefix sum is positive, so all dishes are cooked, the largest last.
- A zero dish: harmless while `s > 0`; when `s == 0` the scan stops, correct since later values are `<= 0`.
- Mixed signs (example 1): dishes are dropped from the low end until the prefix sum turns positive.
- `n = 1`: returns `satisfaction[0]` if positive, else 0.
