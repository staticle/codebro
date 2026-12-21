You must visit `n` points in the given order on a 2D grid. In one second you may move one unit vertically, one unit horizontally, or one unit diagonally - a diagonal step advances both coordinates at once. The order is fixed, so the legs are independent and the question is only how long each leg takes.

The naive trap is to add Manhattan distances, or to simulate a path step by step. Neither is needed: the cost of a leg depends only on the coordinate gaps.

## The key observation

For a leg from `(x1, y1)` to `(x2, y2)`, let `dx = abs(x2 - x1)` and `dy = abs(y2 - y1)`. Every second changes each coordinate by at most one, so after `t` seconds we need `t >= dx` and `t >= dy`, i.e. `t >= max(dx, dy)`. The bound is achievable: take `min(dx, dy)` diagonal steps to close the smaller gap while shrinking the larger one, then move straight for the remaining difference. So the leg costs exactly `max(dx, dy)` - the Chebyshev distance.

## Approach

Walk over consecutive pairs and add the Chebyshev distance. Every reference solution is the same loop: keep a running total, and for `i` from `1` to `n-1` add `max(abs(x_i - x_{i-1}), abs(y_i - y_{i-1}))`.

```text
ans = 0
for i in 1..n-1:
    dx = abs(points[i][0] - points[i-1][0])
    dy = abs(points[i][1] - points[i-1][1])
    ans += max(dx, dy)
return ans
```

An optimal path can always be chosen leg by leg, because nothing about one leg constrains the next: the path is forced through the points in order, and any extra wandering can only add time.

The invariant is that after processing pair `i`, `ans` equals the minimum time to visit `points[0..i]` in order. For `i = 1` this is the single-leg result above. For the step, any path visiting the prefix and then `points[i]` costs at least the optimal prefix time plus the leg lower bound, and concatenating an optimal prefix path with an optimal leg path achieves that sum. Hence the final `ans` is optimal for the whole list.

## Complexity

- **Time:** `O(n)` - one constant-work step per consecutive pair.
- **Space:** `O(1)` - only the running total.

## Edge cases

- A single point: there are no legs, answer `0`.
- Repeated consecutive points: `dx = dy = 0`, the leg costs `0`.
- Negative coordinates: absolute differences handle them directly.
- A diagonal step covers `sqrt(2)` of Euclidean distance in one second, but only time is counted, so that never changes the formula.
- Passing through a later point on the way to an earlier one does not count as visiting it, so legs cannot be merged into a shorter tour.
