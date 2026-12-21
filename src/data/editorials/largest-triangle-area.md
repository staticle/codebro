Given up to 50 distinct points on the plane, return the area of the largest triangle formed by any three of them. The coordinates are small integers in `[-50, 50]`, so with $n \le 50$ there are only $\binom{50}{3} = 19600$ triples - enumeration is trivially cheap. The naive trap is reaching for a geometric shortcut: computing base and height requires distances and square roots, which invites floating-point errors, and a "take the three extreme points" heuristic is simply wrong. Another common mistake is integer division of the cross product, which truncates every half-integer area (`1/2` becomes `0`).

## Approach

The reference solution enumerates every ordered triple of points - indices may repeat - and measures each triangle with the cross product.

1. Start `ans = 0`.
2. For each ordered triple `(p1, p2, p3)`, form the vectors `u = p2 - p1` and `v = p3 - p1`.
3. The triangle area is `|u.x * v.y - u.y * v.x| / 2` - half the magnitude of the 2-D cross product.
4. Keep the maximum and return it as a floating-point number.

```text
ans = 0
for (x1, y1) in points:
    for (x2, y2) in points:
        for (x3, y3) in points:
            u1, v1 = x2 - x1, y2 - y1
            u2, v2 = x3 - x1, y3 - y1
            ans = max(ans, abs(u1 * v2 - u2 * v1) / 2)
return ans
```

## Correctness

For three points, the cross product `u1 * v2 - u2 * v1` is twice the signed area of the parallelogram spanned by `u` and `v`, so half its absolute value is exactly the triangle area; it is also the shoelace formula with the third vertex as origin. Every triple of distinct points occurs among the ordered triples, so `ans` is at least the true maximum. Conversely every value considered is the area of some triangle: distinct points give real triangles, and repeated indices give zero, which never exceeds a valid area. Hence `ans` equals the maximum over distinct triples. Using vectors instead of distances avoids square roots entirely, and dividing as a floating-point value preserves half-integer areas.

## Complexity

- **Time:** `O(n^3)` - three nested loops over the points; with `n = 50` this is about 125000 constant-time iterations.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All points collinear: every cross product is zero, so the answer is `0`.
- Exactly three points: the single triangle's area is returned.
- Repeated loop indices: contribute zero and never win unless every area is zero.
- Negative coordinates: differences and the absolute value handle them without special cases.
- Integer inputs, half-integer output: the result is a float (e.g. `0.5`), matching the expected tolerance.
- The order of the three points does not matter because the absolute value removes the sign.
