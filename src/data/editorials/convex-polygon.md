The points are given in order around a simple polygon, and we must decide whether it is convex. There can be `10^4` points, and coordinates reach `10^4` in magnitude.

The naive trap is to inspect interior angles with dot products. A dot product cannot tell a left turn from a right turn, and it does not distinguish an angle of `170` degrees from `190` without extra orientation information; numeric angle comparisons are fragile besides. Another correct but slow option is checking every edge's half-plane against every point - `O(n^2)` - which is unnecessary for `10^4` points.

## The key observation

For a simple polygon, convexity is equivalent to every turn having the same orientation: all left turns or all right turns, with collinear vertices allowed. The turn at `p2` is given by the sign of the 2D cross product

$$(p_2 - p_1) \times (p_3 - p_1) = (p_2 - p_1) \times (p_3 - p_2)$$

A positive value is a left turn, a negative value a right turn, and zero means the three points are collinear. A reflex vertex is exactly a turn whose sign disagrees with the polygon's overall orientation, so scanning consecutive triples and requiring a single sign decides convexity.

Watch the arithmetic: edge components reach `2 * 10^4` and a cross product reaches about `8 * 10^8`, but comparing two crosses by multiplying them reaches about `6 * 10^17` - far beyond 32 bits. The Java reference stores them in `long`.

## Approach

- Keep `pre = 0`, meaning no nonzero turn has been seen yet.
- For each `i`, take `p1 = points[i]`, `p2 = points[(i+1) % n]`, `p3 = points[(i+2) % n]` and compute the cross product above.
- If it is nonzero: fail when `cross * pre < 0` (the sign flipped); otherwise set `pre = cross`.
- Return `true` if the loop finishes.

```text
pre = 0
for i in 0 .. n-1:
    p1 = points[i], p2 = points[(i+1) % n], p3 = points[(i+2) % n]
    cross = (p2.x - p1.x) * (p3.y - p1.y) - (p3.x - p1.x) * (p2.y - p1.y)
    if cross != 0:
        if cross * pre < 0: return false
        pre = cross
return true
```

The first nonzero cross multiplies against `0`, so it simply establishes the orientation; collinear vertices are skipped without affecting `pre`.

At each vertex, the cross product's sign is the turn direction, and the turn is convex (interior angle at most 180 degrees) exactly when it matches the polygon's orientation. A simple polygon is convex exactly when it has no reflex vertex, so a sign change is both necessary and sufficient for non-convexity. Conversely, if the polygon is convex every nonzero turn has the same sign and the scan returns `true`. If every cross is zero, the "polygon" is degenerate (collinear points) and the reference returns `true`.

## Complexity

- **Time:** `O(n)` - one cross product per vertex.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A square: all turns agree → `true`.
- Collinear points sitting on an edge: zero crosses are skipped → still `true`.
- One point pushed inward (a notch): that vertex's turn flips sign → `false`.
- A triangle: always convex → `true`.
- All points collinear: all crosses are zero → the reference returns `true`.
- Large coordinates: use 64-bit arithmetic for the cross product and its sign comparison.
