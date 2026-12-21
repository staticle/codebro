A directed weighted graph on `n <= 500` nodes has up to 10000 edges, and we need the shortest distance from a source `s` to any marked node, or `-1` if none is reachable. The naive traps are a BFS, which ignores weights, and a DFS over paths, which is exponential. With such a small node count, an $O(n^2)$ dense Dijkstra is simpler and fast enough, and repeated edges must be reduced to their minimum weight.

## Approach

Build an `n x n` adjacency matrix filled with infinity, keeping the minimum weight for each ordered pair. Run Dijkstra in dense form from `s`: repeatedly select the unvisited node with the smallest tentative distance, mark it final, and relax every neighbor through the matrix row. No heap is needed because scanning all nodes is cheap at this size. Finally take the minimum distance over the marked nodes and replace infinity with `-1`.

```text
minimumDistance(n, edges, s, marked):
    g = n x n matrix of infinity
    for (u, v, w) in edges:
        g[u][v] = min(g[u][v], w)
    dist = [infinity] * n
    dist[s] = 0
    visited = [false] * n
    repeat n times:
        t = unvisited node with smallest dist
        visited[t] = true
        for j in 0..n-1:
            dist[j] = min(dist[j], dist[t] + g[t][j])
    ans = min(dist[m] for m in marked)
    return -1 if ans == infinity else ans
```

Dijkstra's invariant is that a selected node already has its final distance: all edge weights are positive, so any shorter path would have to leave the visited set through some unvisited node whose tentative distance is smaller than the selected one, which the selection rule excludes. Induction over the rounds shows that `dist` becomes the true shortest-path distance from `s`, after which the minimum over marked nodes is the closest marked distance. Unreachable nodes keep infinity, which maps to `-1`.

## Complexity

- **Time:** $O(n^2 + E)$ - building the matrix, then `n` rounds each scanning and relaxing `n` nodes, where `E` is the number of edges.
- **Space:** $O(n^2)$ for the adjacency matrix, plus $O(n)$ for distances and visited flags.

## Edge cases

- All marked nodes unreachable: `-1`.
- Repeated edges between the same pair: the smallest weight is kept.
- Directed edges: nothing is relaxed in the reverse direction.
- Several marked nodes at different distances: the minimum wins.
- A marked node reachable only through a long detour: Dijkstra still finds it.
- `n = 2` with one edge: the answer is that edge's weight or `-1`.
