Given an undirected graph with n vertices and up to 2 * 10^5 edges, decide whether source and destination lie in the same connected component. Two traps: storing the graph as an n x n matrix (memory blows up) and enumerating paths (exponentially many). One traversal of an adjacency list settles it.

## The key observation

Connectivity only needs reachability, not a path count or a shortest path. A DFS (or BFS, or union-find) from source that marks visited vertices will either reach destination or exhaust the component. Cycles are harmless once vertices are marked.

## Approach

- Build `g` as a list of lists and add both directions of every edge.
- Keep a visited array (or set).
- `dfs(i)`: return true if `i == destination`; mark `i`; recurse into each unvisited neighbor and propagate success; otherwise return false.
- Return `dfs(source)`.

```text
g = [[] for each vertex]
for (u, v) in edges:
    g[u].push(v)
    g[v].push(u)

vis = [false] * n
dfs(i):
    if i == destination: return true
    vis[i] = true
    for j in g[i]:
        if not vis[j] and dfs(j): return true
    return false

return dfs(source)
```

The invariant is that `dfs(i)` returns true if and only if destination is reachable from i without revisiting the vertices already marked. Every vertex on any simple path is unvisited when the search first explores it, so a reachable destination is never skipped; conversely, the search only follows real edges, so a returned true implies a genuine path. Marking on entry prevents infinite recursion on cycles.

## Complexity

- **Time:** `O(n + m)` - each vertex and each edge endpoint is examined once.
- **Space:** `O(n + m)` for the adjacency list and visited marks.

## Edge cases

- `source == destination`: the first call returns true immediately.
- No edges and distinct endpoints: false.
- Disconnected components, triangles and cycles: handled uniformly.
- A long chain (n = 2 * 10^5) can overflow the call stack with recursion; an explicit stack or BFS queue is the safer variant.
- The graph is simple - no self-loops or parallel edges - but the algorithm would tolerate them.
