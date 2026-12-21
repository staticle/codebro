Given at most ten distinct points, find the largest axis-aligned rectangle whose four corners are given points and which contains no other point inside or on its border, or return -1. With `n <= 10`, trying every 4-subset is cheap, but validation is where the trap lies: it is easy to check only for points strictly inside and forget points lying on an edge, or to count the corners themselves as violations.

## The key observation

Any axis-aligned rectangle is determined by two opposite corners. Enumerate every pair of points as opposite corners, normalize them into `(x1, y1)` bottom-left and `(x2, y2)` top-right, then test the bounding box: every point inside or on the border must be one of the four corners, and all four corners must exist. Points outside the box are irrelevant.

## Approach

- Write a `check` that scans all points, skips those outside `[x1, x2] x [y1, y2]`, counts points sitting on a corner, and rejects any other point inside or on the border. Accept only when exactly four corner points were counted.
- For each pair `(i, j)` with `j < i`, build the box from the coordinate-wise min and max and run `check`.
- Track the maximum area `(x2 - x1) * (y2 - y1)`, starting at -1.

```text
check(x1, y1, x2, y2):
    cnt = 0
    for (x, y) in points:
        if x < x1 or x > x2 or y < y1 or y > y2: continue
        if (x == x1 or x == x2) and (y == y1 or y == y2):
            cnt += 1
            continue
        return false
    return cnt == 4

ans = -1
for i, (x1, y1) in enumerate(points):
    for (x2, y2) in points[:i]:
        x3, y3 = min(x1, x2), min(y1, y2)
        x4, y4 = max(x1, x2), max(y1, y2)
        if check(x3, y3, x4, y4):
            ans = max(ans, (x4 - x3) * (y4 - y3))
return ans
```

The check's invariant: it returns true exactly when the box's only points are its four corners. A point on an edge but not a corner falls through to the false branch, and so does an interior point; missing corners leave `cnt < 4`. A valid rectangle passes for any pair of its opposite corners, and a pair of adjacent corners produces the same box, so the enumeration never misses a valid rectangle and never accepts an invalid one. Degenerate boxes, where the two points share an x or y coordinate, contain at most two corner points and are never counted.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` pairs times an `O(n)` check.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Fewer than four points: no pair passes and the answer is -1.
- All points collinear: -1.
- A point on an edge between two corners: the rectangle is rejected even though it has four corners.
- A point exactly at a corner cannot happen, since points are unique.
- Several valid rectangles: the maximum area wins.
- A unit rectangle with corners one apart: area 1.
