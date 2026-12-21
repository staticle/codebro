Each peak `(x, y)` describes an isosceles right triangle standing on the x-axis, with sides of slope `1` and `-1`. A mountain is visible when its peak is not inside another mountain - border included. Count them, with up to `10^5` peaks. The naive trap is checking every pair of peaks for containment: `O(n^2)` geometry, and floating-point intersections if you actually draw the triangles.

## The key observation

A peak `(x, y)` gives a mountain whose base spans `[x-y, x+y]` on the x-axis. Peak B lies inside mountain A (including its border) exactly when `A.left <= B.left` and `B.right <= A.right`: the peak condition `|x_b - x_a| + y_b <= y_a` is precisely these two inequalities. So the geometry becomes plain interval containment.

## Approach

- Map each peak to the interval `(x-y, x+y)`.
- Count how many times each interval occurs.
- Sort by left endpoint ascending, and for equal left endpoints by right endpoint descending.
- Sweep with `cur` = the largest right endpoint seen. If `r <= cur`, the interval is contained - skip it. Otherwise update `cur = r` and count it only if the interval is unique.

```text
arr = [(x - y, x + y) for (x, y) in peaks]
freq = frequency of each interval in arr
sort arr by (left ascending, right descending)
ans = 0; cur = -infinity
for (l, r) in arr:
    if r <= cur: continue
    cur = r
    if freq[(l, r)] == 1: ans += 1
return ans
```

The sort guarantees every potential container of the current interval appears earlier: a container has `left <= l`, and if the left endpoints are equal its right endpoint is at least `r`, which the descending order puts first. The running maximum is therefore the largest right end among all potential containers, and `r > cur` is exactly "not contained". A later interval cannot contain it either - later left endpoints are larger, except for duplicates, which the uniqueness check removes. Duplicated intervals contain each other, so none of them is visible.

## Complexity

- **Time:** `O(n log n)` for the sort.
- **Space:** `O(n)` for the intervals and the frequency map.

## Edge cases

- Identical peaks, e.g. `[[1,3],[1,3]]`: `0` - each is inside the other.
- A single peak: `1`.
- Strictly nested mountains: only the outer one counts.
- Touching borders (equal right endpoint, or a peak on a side): hidden, because containment includes the border and the check uses `<=`.
- Equal left endpoints: the taller mountain comes first and hides the shorter one.
- Different peaks can share a base interval only if they are identical, which the frequency count covers.
