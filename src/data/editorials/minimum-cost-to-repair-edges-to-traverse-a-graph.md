An undirected graph has every edge damaged. You pick a budget `money`, all edges with repair cost at most `money` become usable, and you must travel from node 0 to node `n - 1` using at most `k` edges. With `n` up to 5 * 10^4, `m` up to 10^5 and weights up to 10^9, the traps are searching `money` over its whole numeric range and enumerating short paths.

## The key observation

Feasibility is monotone in the budget: repairing more edges never destroys an existing short path, so if some `money` works, everything larger works too. And the optimal budget is always the weight of some edge - between consecutive weights the set of usable edges does not change. So the question reduces to: which prefix of the weight-sorted edges first connects 0 to `n - 1` within `k` hops? That is a binary search.

## Approach

Sort edges by weight. `check(idx)` builds the graph from `edges[0..idx]`, runs BFS from node 0 one level at a time, and returns true if node `n - 1` is popped at level at most `k`. Binary search for the smallest index where `check` is true; the answer is that edge's weight, or -1 when even the full edge set fails.

```text
sort edges by weight ascending
check(idx):
    adjacency = graph from edges[0..idx]
    BFS from node 0, level by level
    when node n-1 is popped at level d: return d <= k
    if BFS exhausts: return false
l, r = 0, m - 1
while l < r:
    mid = (l + r) / 2
    if check(mid): r = mid
    else: l = mid + 1
return edges[l][2] if check(l) else -1
```

`check` is monotone: a larger prefix is a superset of edges, so any path found earlier survives, which is exactly what binary search needs. The budget `edges[l][2]` repairs that prefix - and possibly more edges when weights tie, a superset that stays feasible - while any strictly smaller budget repairs only a prefix ending before `l`, all of which failed the check. The BFS level at which `n - 1` is popped is the minimum number of edges on any 0-to-`n-1` path within the prefix, which is precisely the hop constraint.

## Complexity

- **Time:** `O((n + m) log m)` - one sort plus `O(n + m)` BFS work for each of `O(log m)` checks.
- **Space:** `O(n + m)` for the adjacency lists and visited array rebuilt per check.

## Edge cases

- Node `n - 1` unreachable even with every edge repaired: return -1.
- Shortest path longer than `k` even with every edge repaired: return -1.
- `k = 1`: only a direct edge from node 0 can qualify.
- Duplicate weights at the boundary: the answer is a single weight value; ties only enlarge the repaired set, never shrink it.
- Weights up to 10^9: the answer is read off an edge, never computed arithmetically.
- Node 0 is the source at BFS level 0, so the hop count matches the edge count of the path.
