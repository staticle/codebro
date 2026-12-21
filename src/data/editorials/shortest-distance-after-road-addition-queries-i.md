We have `n` cities connected by one-way roads `i -> i+1`, and each query adds another one-way road `u -> v`; after every query we must report the shortest distance from 0 to `n-1`. With `n` and the number of queries both at most 500, the graph has at most a thousand vertices and edges in total. The interesting question is what not to do: Floyd-Warshall over a graph that changes after every query, or a heap-based Dijkstra, both add machinery that this small unweighted instance does not need.

## Approach

Keep an adjacency list, initially `g[i] = [i+1]`, append `v` to `g[u]` for each query, then run a plain BFS from 0 and read the level at which `n-1` is reached. BFS on an unweighted graph visits vertices in non-decreasing distance order, so the first time `n-1` is dequeued its level is the shortest distance. Recomputing from scratch after every query costs `O(n + q)` per query, which is comfortably inside the limits; the hard version, with `n` and `q` up to 10^5, needs the incremental structure instead.

```text
g[i] = [i + 1] for i in 0..n-2
g[n - 1] = []
ans = []
for (u, v) in queries:
    g[u].append(v)
    dist = [-1] * n
    dist[0] = 0
    q = queue([0])
    while q not empty:
        x = q.pop()
        for y in g[x]:
            if dist[y] == -1:
                dist[y] = dist[x] + 1
                q.push(y)
    ans.append(dist[n - 1])
return ans
```

After the `i`-th iteration the graph contains exactly the chain plus the first `i+1` query edges, and BFS computes exact shortest distances on it: `dist[y]` is assigned only when a neighbor at distance `d` is expanded, giving `d+1`, the smallest possible value, and marking at enqueue time prevents any later larger assignment. The chain keeps every city reachable, so `dist[n-1]` is never `-1` and each appended value is the required answer.

## Complexity

- **Time:** `O(q (n + q))` - one BFS per query, each scanning all vertices and edges.
- **Space:** `O(n + q)` for the graph, queue and distance array.

## Edge cases

- A query `(0, n-1)` makes the distance 1 immediately.
- A redundant query changes nothing; BFS simply ignores the extra edge.
- Several queries from the same `u`: all edges are kept.
- `n = 3` with query `(0, 2)`: the distance drops from 2 to 1.
- Edges always point forward, so the graph is acyclic and BFS finishes after at most `n` levels.
