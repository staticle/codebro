Connect two groups of points, with `cost[i][j]` the price of an edge between point `i` of the first group and point `j` of the second, so that every point of both groups touches at least one edge. The second group has at most 12 points, which is the hint: enumerate which of its points are already connected as a bitmask.

The naive trap is greedy matching - connect each point to its cheapest partner. That fails because one edge can serve both endpoints, and because a point may need several edges: the first group is larger, so some second-group points must be shared, and the cheapest local edge may leave a second-group point unconnected.

## Approach

- Let `m` and `n` be the group sizes (`m >= n`).
- `f[i][mask]`: minimum cost after handling the first `i` points of group 1, where `mask` is the set of group-2 points already connected.
- `f[0][0] = 0`, everything else infinity.
- For `i = 1..m`, for each `mask`, for each `k` in `mask` with cost `c = cost[i-1][k]`, relax:
- `f[i][mask ^ (1<<k)] + c` - point `i` connects `k` for the first time, having already connected other second-group points itself.
- `f[i-1][mask] + c` - `k` was connected earlier; point `i` still needs at least one edge and takes this one.
- `f[i-1][mask ^ (1<<k)] + c` - `k` was unconnected; point `i` connects it.
- Answer: `f[m][(1<<n) - 1]`.

```text
f[0][0] = 0, all other f[i][mask] = infinity
for i in 1 .. m:
    for mask in 0 .. (1<<n)-1:
        for k in bits of mask:
            c = cost[i-1][k]
            f[i][mask] = min(f[i][mask],
                             f[i][mask ^ (1<<k)] + c,
                             f[i-1][mask] + c,
                             f[i-1][mask ^ (1<<k)] + c)
return f[m][(1<<n)-1]
```

Each DP state corresponds to a partial edge set: every one of the first `i` first-group points has degree at least one, exactly the second-group points in `mask` have degree at least one, and `f` is the minimum cost of such a set. The three transitions cover every way the next edge `(i, k)` can extend it: `k` freshly connected by `i`, `i`'s edge being an extra one to an already-connected `k`, or `k` connected by an earlier point. Conversely every edge set can be built edge by edge in this order, and each edge's cost is added exactly once, so `f` is exact by induction. At the end `mask = (1<<n) - 1` forces every second-group point to be connected, while the row-by-row construction forces every first-group point to be connected - the transitions always add an edge when `mask` is non-empty, and `f[i][0]` stays infinite for `i > 0`. Iterating masks in increasing order makes `mask ^ (1<<k)` (numerically smaller) already final within the row.

## Complexity

- **Time:** $O(m \cdot n \cdot 2^n)$ - at most $12 \cdot 12 \cdot 4096$.
- **Space:** $O(m \cdot 2^n)$ for the table.

## Edge cases

- `n = 1`: every group-1 point must connect to the only group-2 point, so the answer is the sum of that column.
- `m = n = 1`: the single cost.
- Zero costs: allowed and preferred.
- Several edges from one point: handled by the same-row transition.
- Large costs (at most $12 \cdot 12 \cdot 100$ for a full edge set): still tiny, no overflow.
