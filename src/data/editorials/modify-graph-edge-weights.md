Every edge with weight `-1` must be assigned a positive weight in `[1, 2 * 10^9]` so that the shortest `source`-to-`destination` distance becomes exactly `target`; edges with positive weights are fixed. The key constraint is monotonicity: raising an edge's weight can only lengthen shortest paths. So the distance is sandwiched between the value with all unknown edges removed (largest possible) and the value with all unknown edges set to 1 (smallest possible). Return any valid assignment, or `[]`. The naive trap is tuning each unknown weight independently.

## The key observation

Blocking every unknown edge gives the maximum distance `d`; if `d < target`, no assignment works. Otherwise, enable unknown edges one at a time at weight 1: the distance can only drop, and when it drops to at most `target`, the edge just enabled lies on every path of length `<= target`. Raising that edge by `target - d` pins the shortest distance to `target`, and later unknown edges can be set to the maximum weight so they cannot disturb it.

## Approach

The reference runs an $O(n^2)$ Dijkstra over an adjacency matrix, skipping `-1` edges; it measures the all-blocked distance, then walks the unknown edges in order, adjusting weights as described.

```text
function dijkstra(edges):
    g = n x n matrix of INF
    for (a, b, w) in edges:
        if w == -1: continue
        g[a][b] = g[b][a] = w
    dist = [INF] * n; dist[source] = 0; visited = [false] * n
    repeat n times:
        k = unvisited vertex with smallest dist
        visited[k] = true
        for j in 0 .. n-1: dist[j] = min(dist[j], dist[k] + g[k][j])
    return dist[destination]

d = dijkstra(edges)
if d < target: return []
ok = (d == target)
for e in edges:
    if e.weight != -1: continue
    if ok:
        e.weight = INF
    else:
        e.weight = 1
        d = dijkstra(edges)
        if d <= target:
            ok = true
            e.weight += target - d
return edges if ok else []
```

While `ok` is false, processed unknown edges have weight 1 and the distance exceeds `target`; while `ok` is true, the distance is exactly `target` and remaining unknown edges become `INF`. Initially unknown edges are absent, giving the maximum distance; `d < target` is hopeless because adding edges can only lower it. When setting an edge to 1 makes `d <= target`, any path that short must use it: other edges are unchanged and the previous distance exceeded `target`. Raising the edge by `target - d` lengthens every path through it by that amount, so the shortest distance becomes `target`; setting the rest to `INF` cannot lower it. If the loop ends without `ok`, even the all-ones graph exceeds `target`, so nothing can reach it.

## Complexity

- **Time:** $O(E \cdot n^2)$ - one $O(n^2)$ Dijkstra per unknown edge, with $E \le n(n-1)/2$; for $n \le 100$ that is about $5 \cdot 10^7$ steps.
- **Space:** $O(n^2)$ for the adjacency matrix and distance arrays.

## Edge cases

- Positive-edge distance already below `target`: impossible, return `[]`.
- Positive-edge distance exactly `target`: unknown edges get `2 * 10^9`, the maximum.
- No unknown edges: return them iff the distance is `target`.
- Unknown edges irrelevant to every shortest path: they become `INF` once `ok`.
- Disconnected when unknown edges are ignored: `d = INF`, handled like any `d > target`.
- Target never reachable: all unknown edges are 1 and `d > target`, return `[]`.
- Any valid modification is accepted; the adjusted weight `1 + target - d` lies in `[1, 1 + 10^9]`, and unused edges at `2 * 10^9` are within the allowed maximum.
