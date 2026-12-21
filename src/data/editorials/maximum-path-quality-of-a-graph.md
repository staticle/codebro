Find a walk that starts at node 0, ends at node 0, lasts at most `maxTime`, and maximizes the sum of values of the distinct nodes it touches. The naive trap is a shortest-path or DP formulation: quality depends on the set of visited nodes, which a distance-based DP cannot represent, and enumerating only simple paths misses walks that revisit nodes in order to get back to 0. What makes brute force correct is the budget: every edge costs at least 10 and `maxTime <= 100`, so a walk has at most 10 edges, and with at most four edges per node there are only about $4^{10}$ walk prefixes.

## Approach

DFS from 0 carrying `(u, cost, value)`. `vis` marks the nodes on the current walk prefix; entering an already-visited node adds nothing, entering a fresh one adds its value and marks it, and the mark is undone on backtrack. At every node, recurse over each incident edge that still fits in the budget. Whenever `u == 0` - including the empty walk at the start - update the answer with `value`.

```text
g = adjacency lists of (v, time)
vis = [false] * n; vis[0] = true
ans = 0

dfs(u, cost, value):
    if u == 0: ans = max(ans, value)
    for (v, t) in g[u]:
        if cost + t <= maxTime:
            if vis[v]:
                dfs(v, cost + t, value)
            else:
                vis[v] = true
                dfs(v, cost + t, value + values[v])
                vis[v] = false

dfs(0, 0, values[0])
return ans
```

The invariant is that on entry to `dfs(u, cost, value)`, `vis` is exactly the set of nodes on the current walk, `cost` its total time, and `value` the sum of their values. Each call extends the walk by one edge, so every explored walk is valid whenever it returns to 0 within the budget. Conversely, every valid walk is explored: at each node the DFS branches on all edges that fit, and pruning happens only when the budget would be exceeded. The maximum over all entries with `u == 0` is therefore the maximum quality. Termination is guaranteed because `cost` grows by at least 10 per edge.

## Complexity

- **Time:** `O(V + E)` to build the graph plus the search, bounded by the number of walk prefixes - at most about $4^{\text{maxTime}/10} \le 4^{10}$.
- **Space:** `O(V)` for `vis` and the recursion stack, whose depth is at most 11.

## Edge cases

- No edges: the empty walk gives `values[0]`.
- `maxTime < 20`: the robot cannot leave 0 and return, so `values[0]` again.
- A node reachable but not returnable within the budget never improves the answer.
- Zero-valued nodes: revisiting them is harmless.
- Disconnected graph: only 0's component matters.
- Values up to $10^8$ over up to 1000 nodes: the quality needs 64-bit arithmetic but fits easily.
