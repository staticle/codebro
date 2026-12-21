Each day paints the half-open interval `[start, end)` and we report how much of it was unpainted before. The coordinate bound is only `5 * 10^4` while there can be `10^5` days, so the same unit segments get repainted over and over. The naive trap is scanning every unit in the interval each day - `O(n * maxCoord)`, up to five billion steps. With a bounded coordinate line, a segment tree over unit segments answers "how much of this range is already painted" and "paint this range" in logarithmic time.

## Approach

Index unit segments `1..100010`, where segment `x` is `[x-1, x)`. A half-open paint interval `[start, end)` is exactly the closed segment range `[start + 1, end]`. Each day: query the sum of painted segments over `[l, r]`, record `(r - l + 1) - painted` as the new area, then range-assign `1` over `[l, r]`. The tree is a lazy segment tree with `v` (painted count in the node's range) and `add` (pending assignment). A full cover sets `v` to the range length and `add = 1`; a partial cover pushes the pending assignment into lazily created children, recurses on the overlapping side(s), and pulls the sum back up.

```text
tree = SegmentTree over [1, 100010]
ans = []
for (start, end) in paint:
    l, r = start + 1, end
    painted = tree.query(l, r)
    ans.append(r - l + 1 - painted)
    tree.modify(l, r, 1)
return ans
```

The invariant is that for every node, `v` equals the number of painted unit segments inside its range once all pending ancestor assignments are pushed down, which `pushdown` guarantees before any partial descent. Initially nothing is painted. The query therefore returns exactly the already-painted measure of the day's range, so the complement is the new area, and the assignment afterwards makes the range fully painted. Since painting is idempotent and never removes paint, this is correct day by day by induction.

## Complexity

- **Time:** `O(n log C)` - each day does one query and one assignment, each touching `O(log C)` nodes, with `C = 10^5` the coordinate bound.
- **Space:** `O(C)` for the tree in the worst case (nodes are created lazily, `O(log C)` per operation).

## Edge cases

- A fully overlapped interval: the query returns the whole length, so the day contributes `0`.
- Touching intervals `[1,4)` and `[4,7)`: they map to `[2,4]` and `[5,7]`, which do not overlap.
- Nested intervals `[1,5)` then `[2,4)`: the second day reports `0`.
- Identical intervals repeated: only the first day contributes.
- A single day, or an interval spanning the entire coordinate range: handled by the same code path.
