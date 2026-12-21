There are `n` cities (up to 1000) joined by weighted bidirectional roads (up to 2000), and an apple costs `appleCost[u]` in city `u`. Starting from city `i`, you travel to some city, buy exactly one apple, and return; the return trip multiplies every road cost by `k`. Return the minimum total cost for each starting city. The naive trap is pairing every start with every purchase city and searching paths inside that loop, or treating the roads as unweighted. The reference runs Dijkstra once per start and folds the purchase decision into the relaxation.

## The key observation

For a fixed start `i` and purchase city `u`, the best trip is a shortest path `i -> u`, the purchase, and a shortest path back with every edge cost multiplied by `k`. Both directions traverse the same path, so the total is `appleCost[u] + (k + 1) * dist(i, u)`. The purchase city is then just a minimum over `u` - no separate search per purchase city is needed, and weighted roads require Dijkstra rather than BFS.

## Approach

- Build the undirected adjacency list, converting the 1-based cities to 0-based.
- For each start `i`, run Dijkstra from `i`.
- Whenever a city `u` is popped with its final distance `d`, update `best = min(best, appleCost[u] + d * (k + 1))`.
- Store `best` as the answer for `i`.

```text
for each start i:
    dist = [inf] * n; dist[i] = 0
    pq = [(0, i)]; best = inf
    while pq not empty:
        d, u = pop min
        best = min(best, appleCost[u] + d * (k + 1))
        for (v, w) in g[u]:
            if dist[v] > d + w:
                dist[v] = d + w
                push (dist[v], v)
    answer[i] = best
return answer
```

With non-negative weights, Dijkstra finalizes distances in non-decreasing order, so each popped `d` is the true shortest distance to `u`. For every `u`, the candidate equals the cost of the optimal round trip that buys at `u`, and every possible trip costs at least its candidate, since replacing the outbound and return walks by shortest paths can only lower the cost. Taking the minimum over popped cities therefore gives the optimum for start `i`. Buying at `i` itself is included with `d = 0`, so `best` is always finite even if some cities are unreachable.

## Complexity

- **Time:** `O(n (n + m) log n)` - one Dijkstra per city, with `n <= 1000` and `m <= 2000`.
- **Space:** `O(n + m)` for the graph, the distance array, and the heap.

## Edge cases

- Buying in the starting city: cost `appleCost[i]`, always a candidate.
- `k = 1`: the return trip costs as much as the outbound one.
- Large costs: `d * (k + 1)` can exceed 32 bits, so use 64-bit integers.
- `roads` are 1-based while the graph is 0-based; convert consistently.
- Unreachable cities never become candidates, but the start city always does, so no answer stays infinite.
- Because the cost is `appleCost[u] + (k+1) * dist`, one multi-source Dijkstra seeded with all `appleCost` values would also work - but repeated Dijkstra is comfortable at these limits and is what the reference does.
