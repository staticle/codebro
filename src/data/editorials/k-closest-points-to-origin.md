Given `n` points on the plane and an integer `k`, return the `k` points closest to the origin. The order of the answer does not matter, and the intended set is guaranteed unique. With `n` up to `10^4`, comparing every candidate against every other is wasteful. The naive traps are taking square roots into floating point - needless precision risk - and re-scanning for the minimum once per selected point, which is `O(n k)`.

## The key observation

Distance to the origin is monotone in `x^2 + y^2`, so squared distance orders points exactly like the true Euclidean distance. Coordinates are at most `10^4` in absolute value, so a squared distance is at most `2 * 10^8` - comfortably inside a 64-bit integer, and even a 32-bit one.

## Approach

The reference solution sorts by distance and slices:

1. Compute the key `x * x + y * y` for each point (the reference uses `hypot`, which is monotone in it and produces the same ordering).
2. Sort the points by that key ascending.
3. Return the first `k` points.

```text
key(p) = p.x * p.x + p.y * p.y
sort points by key ascending
return points[0 .. k-1]
```

Sorting orders every point by non-decreasing distance, so the first `k` are exactly the `k` nearest and every remaining point is no closer than the `k`-th. The uniqueness guarantee means ties at the boundary cannot change which set is returned, only its order. A size-`k` max-heap would give `O(n log k)` and is the better choice for huge `n`, but at `10^4` the sort is simpler and fast enough.

## Complexity

- **Time:** `O(n log n)` for the sort.
- **Space:** `O(n)` for the sort's working copy; the output itself is `O(k)`.

## Edge cases

- `k == n`: every point is returned.
- `k == 1`: just the nearest point.
- Duplicate points: kept as separate entries.
- Points equidistant from the origin: the uniqueness guarantee covers the selection.
- Negative coordinates: squares make the sign irrelevant.
- The origin itself: distance `0`, always selected first.
- Large coordinates: squared distance stays well within 64-bit range.
