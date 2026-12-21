Given up to `10^5` points, remove exactly one and minimize the largest remaining pairwise Manhattan distance. Manhattan distance couples the coordinates through `|dx| + |dy|`, so the direct approach - recompute all pairwise distances after each removal - is far beyond the limit (`O(n^3)` if done literally, `O(n^2)` even with clever prefix/suffix tables). The way out is a change of coordinates that decouples the sum.

## The key observation

For two points define `du = (x1 + y1) - (x2 + y2)` and `dv = (x1 - y1) - (x2 - y2)`. A short case check gives `|dx| + |dy| = max(|du|, |dv|)`. The maximum of `|du|` over all pairs is simply `max(u) - min(u)` where `u = x + y`, and likewise for `v = x - y`. So the largest pairwise Manhattan distance of a set depends only on four extremes: `max u`, `min u`, `max v`, `min v`. The coordinate `y` never needs to be compared directly.

## Approach

Keep two sorted lists, one of all `x + y` values and one of all `x - y` values. For every point in turn, remove its two values, read the largest distance of the remaining set as the max of the two ranges, update the answer, and reinsert the values. Each removal and insertion is `O(log n)`, and after trying all points the answer is the smallest maximum seen.

```text
U = sorted([x + y for (x, y) in points])
V = sorted([x - y for (x, y) in points])
ans = infinity
for (x, y) in points:
    remove x + y from U
    remove x - y from V
    ans = min(ans, max(U.last - U.first, V.last - V.first))
    insert x + y into U
    insert x - y into V
return ans
```

For any set `S`, the maximum pairwise distance equals `max(range(U), range(V))`: every pair has distance `max(|du|, |dv|)` bounded by that quantity, and the pair realizing `max u` and `min u` has `|du|` equal to the whole `u` range, so it attains at least `range(U)`; symmetrically for `v`. Each iteration of the loop evaluates exactly the set obtained by deleting one specific point, and every possible deletion is tried, so the minimum over iterations is precisely the requested value. Since `n >= 3`, at least two points always remain and both ranges are well defined.

## Complexity

- **Time:** `O(n log n)` - sorting once, then `n` removals and insertions each costing `O(log n)`.
- **Space:** `O(n)` for the two sorted lists.

## Edge cases

- All points identical: both ranges are `0`, so the answer is `0`.
- Duplicate coordinates are fine: removal deletes one copy by value, exactly matching the one point being removed.
- Removing a point that is not an extreme never helps, but the loop evaluates it uniformly and it does no harm.
- `x - y` can be negative; the range computation only uses differences, so it is unaffected.
- With coordinates up to `10^8`, both `u` and the ranges fit in a 32-bit signed integer (`u` reaches `2 * 10^8`), though the Python reference simply uses arbitrary precision.
