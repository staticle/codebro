Each balloon is a closed interval `[start, end]` on the x-axis, and an arrow shot at `x` bursts every balloon whose interval contains `x`. We need the minimum number of points that stab all intervals. The naive trap is to sort by start and shoot at the first start: that point can fall outside many later intervals and waste arrows, as in `[[1,10],[2,3],[4,5]]`. The references instead sort by right endpoint and always shoot at the earliest-finishing balloon.

## Approach

- Sort the intervals by right endpoint ascending.
- Keep `last`, the x-coordinate of the most recent arrow, starting at negative infinity, and a counter `ans`.
- For each `[a, b]` in that order, if `a > last`, no existing arrow lies inside this balloon: every processed balloon ends at or before `b`, and the last arrow was placed at an earlier endpoint. Shoot a new arrow at `b`, incrementing `ans` and setting `last = b`.
- Otherwise `a <= last <= b` (the second inequality holds because endpoints are sorted), so the existing arrow bursts this balloon and nothing is done.
- The intervals are closed, so touching endpoints share a point and the test must be strict: `a > last`, not `>=`.
- The Java reference stores `last` in a `long`, because coordinates reach `-2^31` and the sentinel must be below that.

```text
sort points by end ascending
ans = 0
last = -infinity
for [a, b] in points:
    if a > last:
        ans += 1
        last = b
return ans
```

Greedy exchange proves optimality. Take the balloon with the smallest end `b`. Any valid solution must shoot some arrow at `x <= b` to burst it. No balloon ends before `b`, so any balloon hit by that arrow has end at least `b`; and since its start is at most `x <= b`, it also contains `b`. Moving the arrow to `b` therefore loses no balloon. So some optimal solution shoots at `b`, matching the greedy choice. Removing every balloon containing `b` and repeating the argument on the rest gives optimality by induction.

## Complexity

- **Time:** `O(n log n)` for the sort; the sweep is `O(n)`.
- **Space:** `O(1)` extra beyond the sort's own stack/working storage.

## Edge cases

- A single balloon needs one arrow.
- Disjoint intervals need one arrow each.
- All intervals sharing a common point need one arrow.
- Touching intervals such as `[1,2]` and `[2,3]` are both burst at `2`, so the answer is 1.
- Nested intervals such as `[1,10]` and `[2,3]`: sorting by end handles the inner one first, and one arrow at `3` bursts both.
- Negative and near-limit coordinates require a sentinel below `-2^31` and wide comparison arithmetic.
