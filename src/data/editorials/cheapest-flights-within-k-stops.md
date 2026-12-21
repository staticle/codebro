We need the cheapest route from `src` to `dst` using at most `k` intermediate stops, i.e. at most `k + 1` flights. The naive traps are easy to fall into: a plain Dijkstra on price can return a cheap path with too many hops, a BFS on stops returns the fewest-stops path rather than the cheapest, and a Bellman-Ford that relaxes in place lets a single round chain several edges, silently exceeding the stop limit.

## The key observation

The stop limit is a limit on the number of edges, so this is a shortest-path problem with a hop constraint. Layering solves both constraints at once: run `k + 1` rounds of edge relaxation, where round `r` only extends paths that used at most `r - 1` edges. A snapshot of the distances before each round is what enforces this - within a round every relaxation reads the previous round's values.

## Approach

- `dist[src] = 0`, all other distances infinity.
- Repeat `k + 1` times: copy `dist` into `backup`; for every flight `(u, v, price)`, set `dist[v] = min(dist[v], backup[u] + price)`.
- Return `dist[dst]`, or `-1` if it is still infinity.

```text
dist = [infinity] * n
dist[src] = 0
repeat k + 1 times:
    backup = copy of dist
    for (u, v, price) in flights:
        dist[v] = min(dist[v], backup[u] + price)
return -1 if dist[dst] == infinity else dist[dst]
```

By induction, after round `r`, `dist[v]` is the cheapest cost of a path from `src` to `v` using at most `r` edges. A path with at most `r` edges either has at most `r - 1` edges and is already in `dist` (carried over), or is a path with at most `r - 1` edges plus one final edge - and that edge is relaxed using `backup`, which holds exactly the previous round's values. Conversely every relaxed value corresponds to a real path, so distances are never underestimated. After `k + 1` rounds, `dist[dst]` is exactly the cheapest route with at most `k` stops.

## Complexity

- **Time:** $O((k + 1) \cdot E)$, where `E` is the number of flights - `k + 1` rounds over all edges.
- **Space:** $O(n)$ - two distance arrays.

## Edge cases

- `k = 0`: only direct flights are allowed, one relaxation round.
- No route within the limit: `dist[dst]` stays infinite, return `-1`.
- No flights at all: `-1`.
- A cheaper path with too many stops must be ignored - it can only appear after more than `k + 1` rounds.
- Prices are positive, so there are no negative cycles to worry about.
