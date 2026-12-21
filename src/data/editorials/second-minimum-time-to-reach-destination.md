A connected undirected graph has $n$ vertices, each edge takes `time` minutes, and every vertex has a synchronized traffic signal that alternates green and red every `change` minutes, all starting green at time 0. You may enter a vertex at any time but may leave only on green, and may not wait while green. Return the second minimum time - the smallest value strictly larger than the minimum - to travel from vertex 1 to vertex $n$.

The naive traps are running Dijkstra on the earliest arrival only (the second-best route can pass through a vertex whose best label is already fixed, so one label per vertex is not enough), and treating the answer as "second shortest path times `time`" (waiting at red lights depends on arrival times).

## The key observation

Waiting depends only on elapsed time, not on which vertex you are at: all signals are synchronized and share `change`. So for a walk with $L$ edges the arrival time is a deterministic function $F(L)$: after each edge add `time`, and if the light is red, round up to the next multiple of `change` before taking the next edge. $F$ is strictly increasing, because each extra edge adds at least `time` and waiting never subtracts. Therefore the second minimum arrival time is $F$ applied to the second smallest distinct number of edges of any walk from 1 to $n$. That length comes from a BFS that keeps the two smallest distinct distances per vertex - walks may revisit vertices, so it is not simply the shortest distance plus one.

## Approach

BFS stores `dist[v] = [d1, d2]`, the two smallest distinct edge counts reached at $v$. A neighbor at `nd = d + 1` replaces `d1` if smaller; otherwise it becomes `d2` only if it is strictly between `d1` and `d2`. Then simulate the time along `dist[n][1]` edges, waiting only before another edge is taken.

```text
dist[v] = [inf, inf] for all v; dist[1][1] = 0
queue = [(1, 0)]
while queue:
    u, d = pop
    for v in adj[u]:
        nd = d + 1
        if nd < dist[v][0]:
            dist[v][0] = nd; push(v, nd)
        elif dist[v][0] < nd < dist[v][1]:
            dist[v][1] = nd; push(v, nd)
steps = dist[n][1]
t = 0
for i in 0 .. steps - 1:
    t += time
    if i < steps - 1 and (t // change) % 2 == 1:
        t = ceil(t / change) * change
return t
```

The source is seeded with `[inf, 0]`; it is never the destination, so its labels only start the BFS. FIFO order makes the first recorded values the smallest ones, and each vertex is enqueued at most twice, so `dist[n][1]` is the second distinct walk length. The simulation adds one edge at a time and rounds up exactly when the signal is red, so it computes $F(steps)$; the last edge needs no wait because no further edge is taken.

## Complexity

- **Time:** $O(n + m)$ for the BFS plus $O(steps)$ for the simulation, with $steps = O(n)$.
- **Space:** $O(n + m)$ for the graph, distance pairs and queue.

## Edge cases

- $n = 2$ with one edge: the second walk is 1-2-1-2, three edges.
- Arriving exactly at a multiple of `change`: the light just turned red, so the full `change` is waited.
- Odd cycle: the second distinct distance can be $d_1 + 1$; bipartite graphs give $d_1 + 2$.
- `time` a multiple of `change`: only the red/green interval matters.
- Revisiting vertices is allowed and is exactly what produces the second length.
