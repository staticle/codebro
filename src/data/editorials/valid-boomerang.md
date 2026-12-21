Three points form a boomerang when they are all distinct and not in a straight line. The input always has exactly three points, so the work is constant; the trap is checking the two requirements separately with slopes, dividing by a difference that may be zero, or forgetting that coincident points make the "triangle" degenerate.

## The key observation

The cross product of the vectors $p_1 \to p_2$ and $p_2 \to p_3$ vanishes exactly when the three points are collinear, and it also vanishes whenever two points coincide, because a zero-length vector makes the product zero. So one inequality decides both requirements at once.

## Approach

- Destructure the three points into their coordinates.
- Return the comparison `(y2 - y1) * (x3 - x2) != (y3 - y2) * (x2 - x1)`.

```text
(x1, y1), (x2, y2), (x3, y3) = points
return (y2 - y1) * (x3 - x2) != (y3 - y2) * (x2 - x1)
```

This is the slope test with the division cleared: the slopes of $p_1p_2$ and $p_2p_3$ are equal precisely when the two cross-multiplied products are equal. Comparing products instead of quotients also removes the need to special-case vertical segments.

If the points are pairwise distinct, the two differences on each side are the components of the corresponding vector, and equality of the products is exactly equality of slopes, i.e. collinearity. If two points coincide, say $p_1 = p_2$, then $y_2 - y_1 = x_2 - x_1 = 0$, so the left side is $0$ and the right side contains the factor $x_2 - x_1 = 0$; both sides are zero and the result is `false`, which is correct because a boomerang needs distinct points. The case $p_2 = p_3$ is symmetric, and $p_1 = p_3$ makes the two products identical. Hence the inequality holds exactly when the points are distinct and non-collinear.

## Complexity

- **Time:** `O(1)` - a fixed number of arithmetic operations.
- **Space:** `O(1)` - only the coordinate locals.

## Edge cases

- Duplicate points, e.g. `[[0,0],[0,0],[1,1]]`: returns `false`.
- Vertical layout where `x1 == x2`: multiplication handles it without division by zero.
- Horizontal collinear points: equal products, `false`.
- Diagonal collinear points such as `[[1,1],[2,2],[3,3]]`: `false`.
- Any ordering of the three points: the test is symmetric, so the input order does not matter.
- All three coordinates equal: both sides are zero, `false`.
