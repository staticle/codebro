Count the lattice points (integer coordinates) that lie in at least one circle, boundary included. The constraint that shapes the solution is `r <= min(x, y)`: every circle fits in the non-negative quadrant, and with centers and radii at most 100 the whole union lives in a box of about 200 by 200 points. That is at most 40 000 points to test against at most 200 circles, so brute-force enumeration is the intended solution. The traps are using floating-point distances, starting the scan at 1 instead of 0, and counting a point once per circle instead of once overall.

## Approach

1. Compute the bounding box: `mx = max(x + r)`, `my = max(y + r)`, both at most 200.
2. For every integer point `(i, j)` in `[0..mx] x [0..my]`, test each circle with squared integer arithmetic: `(i - x)^2 + (j - y)^2 <= r^2`.
3. On the first circle that contains the point, count it once and break.

```text
mx = max(x + r for (x, y, r) in circles)
my = max(y + r for (x, y, r) in circles)
ans = 0
for i in 0..mx:
    for j in 0..my:
        for (x, y, r) in circles:
            dx = i - x
            dy = j - y
            if dx * dx + dy * dy <= r * r:
                ans += 1
                break
return ans
```

The invariant is that a point is counted exactly once if it is inside at least one circle. The squared-distance test is exact and the non-strict inequality includes the circumference. The `break` handles overlaps: a point in several circles is still one lattice point. No point of the union is missed: a point inside a circle centered at `(x, y)` satisfies `x - r <= i <= x + r <= mx` and likewise for `j`, and `r <= x` guarantees `x - r >= 0`, so it lies in the scanned box. Conversely, every counted point passed the inside test for a real circle.

## Complexity

- **Time:** `O(mx * my * n)` - at most about `201 * 201 * 200 ≈ 8 * 10^6` distance tests.
- **Space:** `O(1)` beyond the input.

## Edge cases

- One circle of radius 1: five points - the center plus its four axis neighbors.
- Overlapping circles: shared points are counted once thanks to the `break`.
- Points exactly on the boundary: `<=`, not `<`.
- A circle touching an axis, `x = r`: points with coordinate 0 are inside, which is why the scan starts at 0.
- Duplicate circles: harmless, the first hit breaks.
- Many small circles clustered together: each point is still counted once.
