Place heaters of one shared radius so every house is covered, and minimize that radius. With up to `3 * 10^4` houses and heaters, checking each house against every heater is about `9 * 10^8` comparisons - too slow. The naive trap is computing each house's nearest heater by scanning; sorting and exploiting monotonicity is the way. In `houses = [1,5]`, `heaters = [2]`, the answer is 3.

## Approach

Sort houses and heaters. Binary search the radius `r` in `[0, 10^9]` against a monotone feasibility check.

`check(r)` sweeps both sorted arrays with `i` for the house and `j` for the heater:

- If `j` runs out while a house remains, the rest cannot be covered: false.
- The current heater covers `[heaters[j]-r, heaters[j]+r]`.
- If `houses[i]` is left of that interval: false - this heater and every later one are even further right, so the house can never be covered.
- If `houses[i]` is right of it: `j += 1` - this heater cannot cover it, try the next.
- Otherwise the heater covers the house: `i += 1`.

Feasibility is monotone - a larger radius covers everything a smaller one did - so binary search finds the smallest feasible `r`.

```text
sort houses, sort heaters
lo, hi = 0, 1e9
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo

check(r):
    i = j = 0
    while i < len(houses):
        if j == len(heaters): return false
        if houses[i] < heaters[j] - r: return false
        if houses[i] > heaters[j] + r: j += 1
        else: i += 1
    return true
```

The sweep invariant is that all houses before `i` are covered and `j` is the first heater that could still cover house `i`. The three comparisons are exhaustive: a house left of the current interval cannot be covered by a later, further-right heater, so failing is correct; a house to the right simply advances the heater; otherwise it is covered. Hence `check` decides exactly whether `r` suffices, and binary search over a monotone predicate returns the minimum.

## Complexity

- **Time:** `O(h log h + H log H + (h + H) log 10^9)` - sorting plus roughly 30 sweeps.
- **Space:** `O(1)` beyond the sorted inputs (or `O(h + H)` if copies are made).

## Edge cases

- One heater: the radius is the farthest house distance from it.
- House left of every heater: only the first heater can ever cover it.
- House right of every heater: the sweep reaches the end of the heater list.
- House exactly on a heater: that house needs radius 0.
- Duplicate positions: handled by the sweep without special cases.
- Largest coordinates: the upper bound `10^9` covers every allowed position.
