Hens and grains sit on a line; each second a hen moves one unit, hens act simultaneously, and the goal is to eat every grain as fast as possible. The answer is a time (up to roughly `2 * 10^9`), so the natural shape is binary search on the time with a feasibility check. The hard part is the check: one hen may eat grains on both sides of its start, so simple nearest-grain assignment is not enough (`n, m <= 2 * 10^4`).

## The key observation

Feasibility is monotone: if every grain can be eaten within `t`, the same routes finish within `t + 1`. So binary search finds the smallest feasible `t`.

## Approach

Sort both arrays. `check(t)` keeps `j`, the first uneaten grain, and walks hens in increasing position:

- If no grains remain, return true.
- If the leftmost grain `y` is right of the hen `x`, the hen can only eat rightward: consume every grain with `grains[j] - x <= t`.
- If `y <= x`, the hen must reach left to `y`: `d = x - y`; if `d > t`, return false (later hens are even farther from `y`). On the way it eats every grain between `y` and `x`. With time left it can also eat grains `z > x`: the cheapest route covering both `y` and `z` is `min(d, z - x) + (z - y)` - go left first then right, or right first then left - and it eats `z` while that stays within `t`.

An upper bound is `|hens[0] - grains[0]| + grains[-1] - grains[0] + 1`: the first hen alone can walk to the first grain and then to the end.

```text
sort hens, sort grains
check(t):
    j = 0
    for x in hens:
        if j == m: return true
        y = grains[j]
        if y <= x:
            d = x - y
            if d > t: return false
            while j < m and grains[j] <= x: j += 1
            while j < m and min(d, grains[j] - x) + grains[j] - y <= t: j += 1
        else:
            while j < m and grains[j] - x <= t: j += 1
    return j == m
binary search the smallest t in [0, upper bound] with check(t)
```

For a fixed `t`, grains assigned to hens can always be uncrossed - swapping two hens' grains never increases either route - so an optimal plan gives each hen a consecutive block in grain order. The greedy grants each hen the longest block starting at the first uneaten grain; by induction it leaves no more grains than any feasible plan after the same hens, since taking a grain now only shortens the next hen's block. The early `false` is safe because the current hen is the leftmost remaining and no other hen is closer to `y`. Hence `check` is exact and the binary search returns the minimum time.

## Complexity

- **Time:** `O((n + m) log(n + m) + (n + m) log R)` - sorting plus about 31 checks over the range `R`.
- **Space:** `O(1)` beyond the input (or `O(n + m)` if the sort is not in place).

## Edge cases

- Hen exactly on a grain: `d = 0`, it eats it for free.
- All grains left of all hens: only the left-going case runs.
- All grains right of all hens: only the right-going case runs.
- One hen and one grain: the answer is the distance.
- Duplicate positions: coinciding grains or hens are consumed in order.
