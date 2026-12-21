Select $k$ of the given boundary points of a square so that the minimum pairwise Manhattan distance is as large as possible. With $k \le 25$ checking a candidate distance is cheap, but up to $15\,000$ points and coordinates up to $10^9$ make enumerating $k$-subsets hopeless. The naive trap is searching the Manhattan distance in the plane directly, or testing subsets; the geometry reduces it to one dimension first.

## The key observation

Unwrap the square's boundary into a line of length $4 \cdot side$: from `(0,0)` up the left edge, across the top, down the right edge, and back along the bottom. For boundary points the Manhattan distance is at most the shorter boundary path, equal to it on the same or adjacent edges; on opposite edges both are at least $side$. So for a target $d \le side$, "all pairwise Manhattan distances at least $d$" is equivalent to "all pairwise gaps along the perimeter at least $d$". The task becomes packing $k$ points on a circle of circumference $4 \cdot side$ with every circular gap at least $d$ - a feasibility check plus binary search.

## Approach

- Map each point to a perimeter coordinate: left edge `y`, top edge `side + x`, right edge `3·side - y`, bottom edge `4·side - x`. Corners map consistently under the branches. Sort the coordinates.
- Binary search `d` in `[1, side]`.
- `check(d)`: try every point as the first chosen one, `start`, and set `end = start + 4·side - d` so the wrap-around gap also stays at least `d`. Then greedily take the first point at least `d` past the current one (`lower_bound`), `k - 1` times, failing if it passes `end`.
- Trying every start handles the circle having no origin: any valid selection contains a chosen point, and starting there the greedy succeeds.

```text
coords = sorted perimeter coordinates of points
total = 4 * side

check(d):
    for start in coords:
        end = start + total - d
        cur = start
        repeat k - 1 times:
            idx = lower_bound(coords, cur + d)
            if idx == len(coords) or coords[idx] > end:
                fail this start
            cur = coords[idx]
        return true
    return false

lo, hi = 1, side
while lo < hi:
    mid = (lo + hi + 1) / 2
    if check(mid): lo = mid
    else: hi = mid - 1
return lo
```

For a fixed start, taking the earliest possible next point is optimal by exchange - it leaves the widest remaining window. If some start fits $k$ points, every cyclic gap is at least $d$, hence all pairwise perimeter distances are at least $d$, and since $d \le side$ so are all Manhattan distances. Conversely, rotate a selection achieving Manhattan distance $d$ to begin at one of its points: $k \ge 4$ forces $d \le side$ by pigeonhole, and the greedy finds at least its chain. The predicate is monotone, so binary search returns the optimum.

## Complexity

- **Time:** $O(n \log n + n k \log n \log side)$ - sorting, then each of the $O(\log side)$ checks tries $n$ starts doing $k-1$ binary searches.
- **Space:** $O(n)$ for the coordinates.

## Edge cases

- `k` equals the number of points: all are used, and the check still applies.
- Four corners with `k = 4`: the answer is `side`.
- `side == 1`: the range `[1, 1]` returns 1 immediately.
- Points on corners: the mapping branches agree, so each point gets one coordinate.
- The search starts at 1: distinct integer points are at least 1 apart, so 1 is always feasible.
