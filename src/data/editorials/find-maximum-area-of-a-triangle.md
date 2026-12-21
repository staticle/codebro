We are given up to `10^5` distinct points and must find a triangle, using any three of them, with one side parallel to an axis, maximizing twice its area (so no fractions), or `-1` if none exists. Trying all triples is `O(n^3)`, and even pairing every point against every point that shares a coordinate is `O(n^2)` — too slow at `n = 10^5`. The structure to exploit is that an axis-parallel side is fully described by one coordinate: a vertical side lives inside a single column.

## The key observation

Fix a vertical side at column `x`. Its length is maximized by taking the lowest and highest points of that column, and the third point's contribution — the horizontal distance to it — does not depend on which two points of the column form the side. So the best triangle with a vertical side in column `x` has area value `(maxY[x] - minY[x]) * max(globalMaxX - x, x - globalMinX)`: the column's y-spread times the largest horizontal distance to a global x-extreme. Horizontal sides are the same computation with the axes swapped.

## Approach

Sweep the points once into per-column minimum and maximum y and track the global minimum and maximum x. For each column with a positive y-spread, multiply the spread by the larger of the two horizontal distances to the global extremes and keep the maximum. Then repeat the identical sweep on the coordinate-swapped points to cover horizontal sides. The reference swaps each point in place between the two passes. If nothing positive was found, no valid triangle exists and the answer is `-1`.

```text
calc(points):
    colMin, colMax = {}, {}
    mn = +inf, mx = -inf
    for (x, y) in points:
        mn = min(mn, x)
        mx = max(mx, x)
        colMin[x] = min(colMin.get(x, +inf), y)
        colMax[x] = max(colMax.get(x, -inf), y)
    best = 0
    for x in colMin:
        best = max(best, (colMax[x] - colMin[x]) * max(mx - x, x - mn))
    return best

ans = max(calc(coords), calc(points with x and y swapped))
return ans if ans > 0 else -1
```

Correctness: any axis-parallel triangle has either a vertical or a horizontal side; the first family is exactly what the first pass optimizes and the second is the first pass on transposed points. Within a column, enlarging the side to the y-extremes never shrinks the third point's horizontal distance, and the farthest point is a global x-extreme; that extreme lies in a different column whenever the distance is positive, so the three points are never collinear and the area is strictly positive. Columns with a single point, or configurations where every column has zero spread, contribute nothing, so a zero result correctly means no triangle.

## Complexity

- **Time:** `O(n)` for the sweeps plus the hashing, run twice.
- **Space:** `O(n)` for the two per-column maps.

## Edge cases

- All points share one x (or one y): no horizontal spread anywhere, answer `-1`.
- Points on a diagonal with all coordinates distinct, like `[[1,1],[2,2],[3,3]]`: no shared coordinate, `-1`.
- A column whose points are not contiguous in y: the side spans the full min-to-max spread regardless of gaps.
- A column with exactly one point: zero spread, contributes nothing.
- Coordinates are guaranteed unique, so no duplicate-point degenerate triangles.
- `n = 1`: no triangle, `-1`.
- The answer is returned as twice the area, so all values stay integral.