Mark every edge that lies on at least one shortest path from `0` to `n - 1`, returning one boolean per input edge. With `n` and `m` up to `5 * 10^4`, the naive traps are enumerating all shortest paths (exponential) or re-running Dijkstra with each edge removed (`O(m * (m log n))`). Two linear-ish passes after one Dijkstra suffice.

## The key observation

Let `dist[v]` be the shortest distance from `0`. An edge `(b, a, w)` oriented away from the source is on a shortest path only if it is tight: `dist[a] = dist[b] + w`. Among tight edges, the useful ones are exactly those lying on a path from `0` to `n - 1`, which we find by walking backwards from `n - 1` along tight edges.

## Approach

- Build an adjacency list storing `(neighbor, weight, edge index)`.
- Run Dijkstra from `0` to get `dist`.
- If `dist[n - 1]` is infinity, return all `false`.
- BFS or DFS from `n - 1`: for each edge `(a, b, w, i)` from the current node `a`, if `dist[a] == dist[b] + w`, set `answer[i] = true` and push `b`.
- Return `answer`.

```text
dist = dijkstra(0)
ans = [false] * m
if dist[n - 1] == inf: return ans
queue = [n - 1]
while queue not empty:
    a = queue.pop()
    for (b, w, i) in graph[a]:
        if dist[a] == dist[b] + w:
            ans[i] = true
            queue.push(b)
return ans
```

Every marked edge is tight, so `0 -> b` (length `dist[b]`) plus the edge plus the already-walked chain from `a` to `n - 1` (length `dist[n - 1] - dist[a]`, telescoping because each backward step lowers `dist` by `w`) totals `dist[n - 1]`: a genuine shortest path. Conversely, any edge on a shortest path is tight in the source-to-target direction, and the rest of that path is tight too, so the backward walk reaches it. Each edge is tight in at most one direction because weights are positive.

## Complexity

- **Time:** `O((n + m) log n)` - Dijkstra dominates; the backward traversal is `O(n + m)`.
- **Space:** `O(n + m)` - adjacency list, distances, queue and answer.

## Edge cases

- `n - 1` unreachable: all `false`.
- Unique shortest path: exactly its edges are `true`.
- Several shortest paths sharing edges: shared edges are marked once.
- Positive weights mean a tight edge cannot be tight in both directions, so no double marking.
- A node may be pushed more than once, but each edge is marked once, so the traversal stays linear.
