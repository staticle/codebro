Given up to 500 distinct points in the plane, find the minimum area of an axis-aligned rectangle whose four corners are all among the points, or `0` if none exists. The naive approach checks every quadruple of points - $O(n^4)$ - or, slightly better, every pair as a diagonal while scanning for the other two corners. The constraint is small, but the right structure is much sharper: rectangles share their horizontal sides between pairs of columns.

## Approach

Group the `y` coordinates by `x`, then sweep columns from left to right. For each column, sort its `y`s and consider every pair `y1 < y2`. A pair seen at an earlier column `x'` forms a rectangle of area `(x - x') * (y2 - y1)` with the current column. Record the pair with the current `x`, overwriting the older one.

```text
d = map x -> list of y
pos = {}                    # (y1, y2) -> most recent x
ans = infinity
for x in sorted(d):
    ys = sorted(d[x])
    for i, y1 in enumerate(ys):
        for y2 in ys[i+1:]:
            if (y1, y2) in pos:
                ans = min(ans, (x - pos[(y1, y2)]) * (y2 - y1))
            pos[(y1, y2)] = x
return 0 if ans == infinity else ans
```

Keeping only the most recent `x` is enough: for a fixed `y1, y2`, the area `(x - x') * (y2 - y1)` decreases as `x'` grows, so the nearest previous column is always the best partner for the current one. The C++ reference encodes the pair as `y1 * 40001 + y2` to fit an integer hash key, using the coordinate bound.

## Correctness

Every axis-aligned rectangle with corners in the point set is determined by two columns `x' < x` and two rows `y1 < y2` present in both. When the sweep reaches `x`, the pair `(y1, y2)` from the nearest earlier such column is in `pos`, and the candidate area is minimized over all pairs and columns, so `ans` never exceeds the true minimum. Conversely, every candidate uses four existing points with two shared columns and two shared rows, so it is a real rectangle and cannot make `ans` smaller than the true minimum. Hence `ans` equals the optimum.

## Complexity

- **Time:** `O(n^2)` - the pairs total $\sum_x \binom{k_x}{2} \le \binom{n}{2}$, plus sorting in `O(n log n)`.
- **Space:** `O(n^2)` - up to one hash entry per row pair.

## Edge cases

- Fewer than four points, or no matching pair of columns: no rectangle, return `0`.
- All points in one column or one row: no pair is ever matched, return `0`.
- Multiple candidate rectangles: the minimum is kept.
- Huge coordinates: maximum area `4e4 * 4e4 = 1.6e9` still fits a signed 32-bit integer.
- Duplicate points cannot occur by the constraints, so every pair is genuine.
- A square is just a rectangle with equal sides and is handled uniformly.
