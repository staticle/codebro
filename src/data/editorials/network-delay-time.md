A directed weighted graph has `n` nodes and a signal starts at node `k`. Return the earliest time by which every node has received it, or `-1` if some node is unreachable. That earliest time is the maximum shortest-path distance from `k`. The naive traps are BFS by edge count, which ignores weights, and relaxing edges in arbitrary order, which needs repeated passes. With `n <= 100`, the reference uses dense Dijkstra - simple and fast enough.

## Approach

- Build an `n x n` matrix `g` with `g[u][v] = w` for each edge and infinity elsewhere (the pairs are unique, so no minimum is needed).
- Set `dist[k-1] = 0`, all other distances to infinity, and `vis` to all false.
- Repeat `n` times: pick the unvisited node `t` with the smallest distance, mark it visited, then relax every `j` with `dist[j] = min(dist[j], dist[t] + g[t][j])`.
- Return the maximum distance, or `-1` if it is still infinity.

```text
g = inf matrix n x n
for (u, v, w) in times: g[u-1][v-1] = w
dist = [inf] * n; dist[k-1] = 0
vis = [false] * n
for _ in 1 .. n:
    t = argmin { dist[j] : not vis[j] }
    vis[t] = true
    for j in 0 .. n-1:
        dist[j] = min(dist[j], dist[t] + g[t][j])
ans = max(dist)
return -1 if ans == inf else ans
```

When `t` is selected, its distance is final: all weights are non-negative, so any shorter path would have to leave the settled set through some unvisited node whose tentative distance is already at least `dist[t]` - otherwise that node would have been selected instead - and could only grow from there. Thus after `n` rounds every reachable node holds its true shortest distance, and unreachable nodes keep infinity. The signal travels along shortest paths, so the time until all nodes are informed is exactly the largest of those distances; the last node to hear determines the total. Directed edges are respected because the matrix stores only `u -> v`.

## Complexity

- **Time:** `O(n^2 + E)` - `n` rounds each scanning `n` nodes and relaxing `n` edges, plus reading the `E` edges. With `n <= 100` that is trivial.
- **Space:** `O(n^2)` for the adjacency matrix and `O(n)` for `dist` and `vis`.

## Edge cases

- Some node unreachable from `k`: returns `-1`, as when `k = 2` and the only edge is `1 -> 2`.
- `n = 1`: the maximum over `[0]` is `0`, with no edges needed.
- Zero-weight edges are legal; Dijkstra only requires non-negative weights.
- The infinity sentinel must exceed any real path length (at most `99 * 100 = 9900`), which is why the Java reference uses `1 << 29`.
- Directed edges must never be added in reverse.
