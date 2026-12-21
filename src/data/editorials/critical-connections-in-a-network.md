An undirected connected network has up to `10^5` servers and edges. An edge is critical (a bridge) if removing it disconnects some pair of servers. Return all of them. The naive trap is testing each edge by removing it and running a connectivity check: `O(m(n + m))`, around `10^10` operations at the limits. A single DFS can identify every bridge.

## Approach

Build adjacency lists, then run Tarjan's DFS with a discovery time `dfn` and a low-link `low`. Start from server 0 - the network is connected, so one traversal reaches everything - and skip only the parent node. On entering a vertex, stamp it with an increasing timer and initialize `low` to the same value. For each neighbor:

- If it is unvisited, recurse. Afterwards `low[a] = min(low[a], low[b])`, and if `low[b] > dfn[a]` the edge `a-b` is a bridge, because nothing in `b`'s subtree can reach `a` or above without it.
- If it is already visited and is not the parent, it is a back edge: `low[a] = min(low[a], dfn[b])`, since `a` can reach an ancestor at `b`'s discovery time.

```text
timer = 0
dfn = [0] * n
low = [0] * n
bridges = []

dfs(a, parent):
    timer += 1
    dfn[a] = low[a] = timer
    for b in graph[a]:
        if b == parent:
            continue
        if dfn[b] == 0:
            dfs(b, a)
            low[a] = min(low[a], low[b])
            if low[b] > dfn[a]:
                bridges.append([a, b])
        else:
            low[a] = min(low[a], dfn[b])

dfs(0, -1)
return bridges
```

`low[v]` is the smallest discovery time reachable from `v`'s DFS subtree using tree edges plus at most one back edge. For a tree edge `a-b` with `b` a child, every path from `b`'s subtree to the rest of the graph must use `a-b` unless a back edge escapes to `a` or an ancestor of `a`; that escape exists exactly when `low[b] <= dfn[a]`. Hence `low[b] > dfn[a]` characterizes a bridge. Non-tree edges always lie on a cycle (the tree path plus the edge), so they are never bridges, and every bridge is a tree edge. Skipping only the single parent edge is correct because the input has no repeated connections.

## Complexity

- **Time:** `O(n + m)` - each vertex is entered once and each edge examined twice.
- **Space:** `O(n + m)` for the adjacency lists, the two arrays and the recursion stack.

## Edge cases

- `n = 2` with one connection: that edge is a bridge.
- A triangle: no bridges, every edge sits on a cycle.
- A path graph: every edge is a bridge.
- A back edge to an ancestor lowers `low` and protects the whole path below it.
- Deep path graphs can overflow recursion; raise the limit or use an iterative DFS.
- Parallel edges would break parent-skipping, but the constraints exclude them.
