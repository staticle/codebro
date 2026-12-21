Given two arrays `nums1` and `nums2`, each index `i` is a point `(nums1[i], nums2[i])`. A pair `(i, j)` with `i < j` is beautiful if its Manhattan distance `|nums1[i] - nums1[j]| + |nums2[i] - nums2[j]|` is minimal among all pairs, with the lexicographically smallest pair breaking ties. With `n` up to `10^5`, checking all pairs is `O(n^2)` and too slow. The naive trap is to trust the rotation trick `max over signs of (±x ± y)` for the closest pair: it gives the farthest pair's value, not the closest one, and it loses the indices needed for the tie-break.

## The key observation

If two indices share the same point, their distance is `0`, which cannot be beaten. Then the lexicographically smallest answer is found by scanning indices in order and, at the first index whose point repeats later, returning it together with the second occurrence.

Otherwise all points are distinct and the task is the classic closest pair under Manhattan distance, which divide and conquer solves in near-linear time.

## Approach

- Map each point to the list of indices where it occurs. On the first index with a repeated point, return `[i, second occurrence]`.
- Sort the points `(x, y, index)` by `x`.
- `dfs(l, r)` returns the best `(distance, i, j)` for that range, with `i < j` and lexicographic tie-breaking; for `l >= r` it returns infinity.
- Recurse on both halves, then keep the better of the two results.
- Build the strip of points with `|x - x_mid| <= d`, sort it by `y`, and test pairs in order while the `y` gap is at most `d`.
- Update on a strictly smaller distance, or an equal distance with a smaller `(i, j)`.

```text
for i, (x, y) in points:
    if point (x, y) occurs again:
        return [i, second_index(x, y)]

points = [(x, y, i)] sorted by x
dfs(l, r):
    if l >= r: return (infinity, -1, -1)
    m = (l + r) / 2; x = points[m].x
    best = better(dfs(l, m), dfs(m + 1, r))
    strip = [p in points[l..r] if |p.x - x| <= best.dist] sorted by y
    for each pair (a, b) in strip with b.y - a.y <= best.dist:
        pi, pj = sorted(a.idx, b.idx)
        best = better(best, (dist(a, b), pi, pj))
    return best
```

The recursion returns the true minimum over its range by induction: a closest pair lies either inside one half, covered recursively, or crosses the split. A crossing pair shorter than `d` has both endpoints within `d` in `x` of the split line - each endpoint is closer than `d` to the other, and the line lies between them - so both are in the strip. Sorted by `y`, a pair that could beat `d` has `y` gap below `d`, so the scan that stops beyond `d` examines every improving pair. Tie-breaking by `(distance, i, j)` keeps the lexicographically smallest pair at every merge.

## Complexity

- **Time:** `O(n log^2 n)` - the strip is re-sorted at each of the `O(log n)` levels.
- **Space:** `O(n)` - points, strip, recursion, and the point map.

## Edge cases

- Duplicate points: distance `0` is returned immediately.
- `n = 2`: the single pair is returned.
- Many points with equal `x`: the strip contains all of them, and the `y` ordering still bounds the scan.
- Ties in distance: the lexicographically smallest index pair wins, including across the left/right merge.
- Identical `nums1` values: ordering by `x` still splits correctly; only `y` differentiates.
