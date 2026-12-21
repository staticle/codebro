Edges carry a removal time. After removing every edge with time `<= t`, count the connected components; we need the smallest `t` that leaves at least `k` of them. The component count only grows as `t` grows, so the predicate is monotone and binary searching `t` while rebuilding a DSU each time is a correct `O(E log E log T)` approach - it is the obvious trap, not the best one. The answer is always either `0` or the time of some edge, so one sort plus a single pass finds it.

## The key observation

Run the process backwards: at `t = infinity` every edge is gone, giving `n` components. Lowering `t` brings edges back in decreasing time order and merges components, so the count is non-increasing during this pass. The first merge that pushes the count below `k` is exactly the edge whose removal, going forward, was the last one needed to reach `k` components - its time is the answer.

## Approach

- Sort the edges by time ascending.
- Initialize a union-find over `n` nodes and `cnt = n` (no edges kept).
- Walk the edges from the largest time down. Union each pair; if the union succeeds, decrement `cnt`, and return the edge's time as soon as `cnt < k`.
- If the pass ends without that happening, the original graph already had at least `k` components, so return `0`.

```text
sort edges by time ascending
uf = UnionFind(n)
cnt = n
for (u, v, t) in reverse(edges):
    if uf.union(u, v):
        cnt -= 1
        if cnt < k:
            return t
return 0
```

The invariant is that after processing every edge with time greater than `t`, the DSU holds exactly the graph that remains when all edges with time `<= t` are removed, and `cnt` is its component count. Component counts are monotone in `t`, so let `t*` be the smallest valid time: the graph at `t* - 1` has fewer than `k` components while the graph at `t*` has at least `k`. In the reverse pass, the moment before the first edge of time `t*` is added the count is at least `k`, and adding edges of time `t*` eventually drops it below `k` - the pass returns exactly `t*`. If `t = 0` is already valid (nothing removable at time zero), the count never drops below `k` and the function returns `0`.

## Complexity

- **Time:** `O(E log E)` for the sort plus `O(E * alpha(n))` for the unions.
- **Space:** `O(n)` for the union-find, `O(E)` for the sorted edges.

## Edge cases

- Already at least `k` components initially: `0`.
- `k = 1`: always valid, `0`.
- `k = n`: every edge must go, so the answer is the largest removal time.
- Several edges sharing a time: whichever merge crosses the threshold, the returned time is the same.
- No edges: `n` components from the start, `0`.
- Disconnected input: the count starts high and the answer may be `0`.
