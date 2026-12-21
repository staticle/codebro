You are given a directed weighted graph on `n` nodes and edges `[u, v, w]`. Each node has a switch, usable at most once, that reverses one of its incoming edges `u -> v` into `v -> u` for a single immediate traversal costing `2w`. Return the minimum cost from `0` to `n - 1`, or `-1`. With `n` up to `5 * 10^4` and `10^5` edges, the trap is to put switch state into the search - remembering which switches are spent would explode the state space - or to run a plain BFS that ignores the weights.

## The key observation

Build a new graph with two arcs per given edge: `u -> v` at cost `w`, and `v -> u` at cost `2w` (the switch at `v` used on the incoming edge). The "at most once" rule seems to constrain paths, but every weight is positive, so a shortest path can be chosen simple, with no node repeated. On a simple path each node is entered and left once, so its switch is used at most once. The constraint therefore disappears: the answer is an ordinary shortest path in the doubled graph.

## Approach

- Build an adjacency list: for each `[u, v, w]`, add `(v, w)` to `u` and `(u, 2w)` to `v`.
- Run Dijkstra from `0`: `dist[0] = 0`, all others infinity, and a min-heap of `(distance, node)`.
- Pop the smallest entry; skip it if it is stale (`d > dist[u]`).
- If `u == n - 1`, return `d` - the first pop of the target is final.
- Otherwise relax every outgoing arc: if `d + cost < dist[v]`, update and push.
- If the heap empties, the target is unreachable: return `-1`.

```text
g = adjacency list of n empty lists
for [u, v, w] in edges:
    g[u].push((v, w))
    g[v].push((u, 2 * w))

dist = [infinity] * n
dist[0] = 0
heap = [(0, 0)]

while heap not empty:
    d, u = pop smallest
    if d > dist[u]: continue
    if u == n - 1: return d
    for (v, cost) in g[u]:
        if d + cost < dist[v]:
            dist[v] = d + cost
            push (dist[v], v)

return -1
```

Dijkstra's invariant: when `(d, u)` is popped with `d == dist[u]`, no shorter path to `u` exists, because any path leaving the settled set would start with a heap entry at least as large and weights are non-negative. So the first pop of the target is optimal. The construction preserves the cost of every valid route, and every simple path in it respects the switch rule, so this optimum is the answer to the original problem.

## Complexity

- **Time:** `O((n + E) log n)` - each of the `2E` arcs is relaxed once and each heap operation is logarithmic; `E` is the number of given edges.
- **Space:** `O(n + E)` - adjacency list, distance array and heap.

## Edge cases

- Target unreachable: the heap empties and `-1` is returned.
- Only a reversed route exists, e.g. a single edge `1 -> 0`: the path `0 -> 1` costs `2w`.
- Parallel edges: relaxation keeps the cheaper one automatically.
- Self-loop `u == v`: adds a useless `u -> u` arc that never improves `dist`.
- `n = 2` with `[0, 1, w]`: the answer is `w`.
- Large distances: use a sentinel like `MAX / 2` so `d + cost` cannot overflow.
