You stand at `location`, cannot move, and can rotate; a point is visible when its direction from you falls in an interval of width `angle` degrees. Points at your exact location are always visible. The task is the maximum number of points visible for some rotation. The naive traps are comparing point pairs without accounting for the circular wrap at the ±180° boundary, or treating the field of view as open when it is inclusive. Converting directions to radians and sliding a window over a doubled, sorted list solves both.

## Approach

- For each point, if it equals `location`, increment `same`; otherwise push `atan2(dy, dx)` onto an angle list.
- Sort the angles and append a copy of each shifted by `2π`, turning the circle into a line.
- Convert the field of view to radians: `t = angle * π / 180`.
- Slide a window `[i, j]` over the doubled list: advance `i` while `v[j] - v[i] > t`, and record the largest window size `j - i + 1`.
- Return the largest window plus `same`.

```text
v = []
same = 0
for p in points:
    if p == location: same += 1
    else: v.append(atan2(p.y - location.y, p.x - location.x))
sort(v)
n = len(v)
v += [a + 2π for a in v]
t = angle * π / 180
mx = 0
i = 0
for j in 0 .. 2n - 1:
    while i < j and v[j] - v[i] > t:
        i += 1
    mx = max(mx, j - i + 1)
return mx + same
```

A rotation sees a set of points exactly when their directions fit inside some circular interval of angular width `t`: rotate so the interval's midpoint faces the set. The doubled array linearizes every circular interval, because a window crossing the ±π seam appears contiguously in the second copy. The sliding window keeps the widest span within `t` and cannot include a point twice, since `t < 2π` (as `angle < 360`). The comparison `> t` keeps the endpoints, matching the inclusive field of view. Points at `location` have no defined direction and are visible under every rotation, so they are counted separately and added at the end.

## Complexity

- **Time:** `O(n log n)` - computing and sorting the angles dominates; the two-pointer scan is linear.
- **Space:** `O(n)` for the doubled angle list.

## Edge cases

- All points at `location`: the list is empty, the window maximum stays 0, and the answer is `same`.
- Directions close to `π` and `-π` are exactly what the doubled list fixes.
- Several points on the same ray all count and enter the window together.
- `angle = 0`: only points sharing an identical direction can be seen together.
- Duplicate coordinates are allowed and counted independently.
