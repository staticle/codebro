Place a dartboard of radius `r` anywhere on the plane to cover as many of `n` given dart points as possible; return that maximum. With `n <= 100`, the question is which centers to try. The traps: assuming the best center sits on a dart (a disk can often cover more by sitting between points), or trying only midpoints of pairs - the optimal center is generally off to one side.

## The key observation

Some optimal placement has two darts on the boundary of the dartboard (unless the optimum is 1). Starting from any disk that covers an optimal set, move its center while keeping the set covered until the boundary touches a dart, then pivot around that dart until a second dart hits the boundary. So it suffices to enumerate every pair of darts and both radius-`r` circles through them, and count.

## Approach

- Start `best = 1`, since any single dart fits.
- For every pair `(i, j)` with distance `d`: if `d > 2r`, no radius-`r` circle passes through both, so skip it.
- Otherwise the circle centers lie on the perpendicular bisector: at the midpoint, offset by $h = \sqrt{r^2 - (d/2)^2}$ along the unit perpendicular `(dy/d, -dx/d)`.
- For each of the two centers, count darts within distance `r` (plus a small epsilon) and update `best`.

```text
best = 1
for i < j:
    dx = xj - xi; dy = yj - yi
    d = sqrt(dx*dx + dy*dy)
    if d > 2r: continue
    mx = (xi + xj)/2; my = (yi + yj)/2
    h = sqrt(r*r - (d/2)*(d/2))
    for center in [(mx + h*dy/d, my - h*dx/d),
                   (mx - h*dy/d, my + h*dx/d)]:
        count = number of darts with distance(center, dart) <= r + eps
        best = max(best, count)
return best
```

By the observation, an optimal disk through two darts is among the candidates, and for each pair within distance `2r` the two computed centers are exactly the centers of all radius-`r` circles through them (when `d = 2r` they coincide at the midpoint). Every count is achievable by the disk centered there, so no candidate overestimates, and the best candidate attains the optimum - the maximum is exact. The epsilon absorbs rounding from the square roots.

## Complexity

- **Time:** $O(n^3)$ - $O(n^2)$ pairs, two centers, each counted against `n` darts; about $2 \cdot 10^6$ checks for `n = 100`.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `n = 1`: the pair loop is empty, returns 1.
- All darts fit in one disk: returns `n`.
- Pairs farther apart than `2r`: skipped, no circle can contain both.
- `d = 2r`: `h = 0`, both centers are the midpoint.
- Darts exactly at distance `r`: must count, hence `r + eps` rather than `r`.
- Distinct darts guarantee `d > 0` for `i != j`, so dividing by `d` is safe.
- Negative coordinates are fine - only squared distances and differences are used.
