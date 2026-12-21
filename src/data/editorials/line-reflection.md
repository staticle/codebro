Decide whether a set of points is symmetric about some line parallel to the y-axis, that is, some vertical line `x = c`. Repeated points may occur, coordinates are as large as $10^8$ in magnitude, and there can be $10^4$ points. The naive trap is testing candidate lines per pair of points, which is $O(n^2)$ - exactly what the follow-up asks to beat - or comparing points by distance without respecting the y-coordinate.

## The key observation

If a symmetry line exists, it must lie exactly halfway between the leftmost and rightmost x-coordinates: `c = (minX + maxX) / 2`. So there is only one candidate line to test. To avoid fractions, keep the doubled value `s = minX + maxX`; the mirror of `(x, y)` is then `(s - x, y)`.

## Approach

1. Scan the points once: track `minX` and `maxX`, and insert every `(x, y)` into a set (which discards repeats).
2. Compute `s = minX + maxX`.
3. Scan again: every point must have its mirror `(s - x, y)` in the set.

```text
minX = +inf, maxX = -inf, S = {}
for (x, y) in points:
    minX = min(minX, x); maxX = max(maxX, x); S.add((x, y))
s = minX + maxX
for (x, y) in points:
    if (s - x, y) not in S: return false
return true
```

If the check passes, the map `(x, y) -> (s - x, y)` sends the set into itself. The map is an involution, hence a bijection of a finite set onto itself, which is precisely symmetry about the line `x = s / 2`. Conversely, if the set is symmetric about some `x = c`, the leftmost point's mirror is the rightmost x, so `minX` and `maxX` are equidistant from `c`, forcing `c = (minX + maxX) / 2 = s / 2`; every mirror is then present and the check passes. Deduplication is safe because the property concerns the set of points, not how many times each is listed.

## Complexity

- **Time:** `O(n)` expected with a hash set (`O(n log n)` with a balanced tree), two scans.
- **Space:** `O(n)` for the point set.

## Edge cases

- A single point: always true; any vertical line through it works.
- All points on one vertical line: true, the line itself.
- Repeated identical points: deduplicated, still true.
- Same x, different y: each must be mirrored at the opposite x with the same y.
- Negative coordinates: the doubled sum handles them without division.
- `[[1,1],[-1,-1]]`: false - the x values mirror but the y values differ.
- Points already symmetric about the y-axis: `s = 0` and every mirror is `(-x, y)`.
