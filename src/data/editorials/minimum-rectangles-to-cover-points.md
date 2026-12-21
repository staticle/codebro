Points must be covered by axis-aligned rectangles whose lower side lies on `y = 0`, upper end is `(x2, y2)` with `y2 >= 0`, and width satisfies `x2 - x1 <= w`. The naive trap is treating this as a two-dimensional covering problem - sorting by `y`, dynamic programming over subsets, or trying candidate rectangle placements per point. That is wasted work: since every `y` is non-negative and `y2` may be arbitrarily large, a rectangle can always be made tall enough, so only the `x` coordinates matter. The problem is covering points on a line with intervals of length at most `w`.

## Approach

Sort the points by `x` (the references sort the pairs lexicographically, which orders by `x` first). Sweep left to right keeping `x1`, the right edge of the last rectangle placed. When the current point's `x` exceeds `x1`, it is uncovered: start a new rectangle whose left edge is at this `x`, so its right edge is `x + w`, and count it. Points with `x <= x1` are already covered.

```text
sort points by x
ans = 0
x1 = -1
for (x, y) in points:
    if x > x1:
        ans += 1
        x1 = x + w
return ans
```

The greedy is optimal by an exchange argument. Take the first uncovered point `x`. Any solution must cover it with some rectangle whose left edge is at most `x` and whose right edge is at most `left + w <= x + w`. Sliding that rectangle right until its left edge sits at `x` keeps it valid and covers a superset of the remaining points: everything in `[x, old right]` is inside `[x, x + w]`, and no point left of `x` is still relevant. So placing the rectangle as far right as possible is never worse, and by induction the greedy uses the minimum number of rectangles. The `y` coordinate is ignored because a rectangle covering a set of points can set `y2` to their maximum `y`, which is allowed to be any non-negative value.

## Complexity

- **Time:** `O(n log n)` for the sort, then `O(n)` for the sweep.
- **Space:** `O(1)` extra beyond the sorted input.

## Edge cases

- `w = 0`: each new `x` starts a rectangle, so the answer is the number of distinct `x` values; duplicate `x` points share one rectangle because `x > x1` is false for them.
- A single point: one rectangle.
- Many points with the same `x` but different `y`: still one rectangle - height is free.
- All `x` within a span of `w`: one rectangle.
- The sentinel `x1 = -1` is safe because all `x` are non-negative, so the first point always starts a rectangle (even `x = 0`).
- `y` values up to `10^9` are irrelevant to the count.
