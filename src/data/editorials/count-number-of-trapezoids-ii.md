Given up to `500` pairwise distinct points, count all trapezoids — convex quadrilaterals with at least one pair of parallel sides — formed by four of them. Brute force over `C(500, 4) ≈ 2.6·10^9` quadruples is far too slow. The reference instead works on pairs: only `C(500, 2) ≈ 125k` of them, and hashing captures parallelism exactly.

## The key observation

Every trapezoid is witnessed by two point pairs with the same slope lying on two distinct lines. Grouping all pairs by slope and, within a slope, by line, makes candidate trapezoids a cross-product count. Two corrections remain: pairs on the same line are collinear and must not combine (the line grouping excludes them), and a parallelogram has two pairs of parallel sides, so it gets counted twice and must be subtracted once — two pairs sharing a midpoint with different slopes are exactly such a parallelogram.

## Approach

- For every pair, compute direction `(dx, dy)`; derive slope key `k` (sentinel for vertical) and intercept key `b`; increment `cnt1[k][b]`.
- Encode the pair's midpoint as `p = (x1 + x2 + 2000) * 4001 + (y1 + y2 + 2000)`; increment `cnt2[p][k]`.
- `ans` = for each slope, the cross-line pair combinations (`s * t` accumulation over lines) minus, for each midpoint, the cross-slope pair combinations.

```text
for each pair (p1, p2):
    dx, dy = p2 - p1
    k = vertical sentinel if dx == 0 else dy / dx
    b = x1 if dx == 0 else (y1 * dx - x1 * dy) / dx
    cnt1[k][b] += 1
    cnt2[encode(x1 + x2, y1 + y2)][k] += 1

ans = 0
for line-counts in cnt1:            # same slope, distinct lines
    s = 0
    for t in line-counts:
        ans += s * t
        s += t
for slope-counts in cnt2:           # same midpoint, different slopes
    s = 0
    for t in slope-counts:
        ans -= s * t
        s += t
return ans
```

Correctness rests on the keys being canonical. All coordinates are at most `1000`, so every numerator in `k` and `b` is an exact small integer and each key is a single division of an exact rational: equal slopes and equal lines always produce bit-identical keys, and distinct rationals with denominators up to `2000` differ by at least `1/(2000·2000)`, far above float spacing, so they never collide. Two same-slope pairs sharing a point lie on the same line, so cross-line combinations never reuse a point; and three collinear points cannot span two distinct parallel lines, so every counted combination is a genuine trapezoid — except parallelograms, counted once per parallel-side pairing. The subtraction loop removes exactly those: equal midpoint with different slopes. Equal midpoint with equal slope forces the same line, which the first loop never counted, so the cross-slope restriction is precisely right. The answer stays under `C(125k, 2) ≈ 7.8·10^9`, within 64-bit range, so no modulus is needed.

## Complexity

- **Time:** `O(n^2)` — one pass over all point pairs with `O(1)` hashing each.
- **Space:** `O(n^2)` for the two pair maps.

## Edge cases

- Vertical pairs (`dx = 0`): the sentinel slope and `b = x1` keep them a class of their own.
- Scaled directions like `(2, 4)` and `(1, 2)`: both reduce to the same slope, landing in one class.
- Parallelograms: subtracted exactly once via the shared-midpoint groups.
- Four or more collinear points: all their pairs share one line, so the first loop counts nothing for that slope — no phantom trapezoids.
- `n = 4`: the minimum input still exercises the full pipeline.