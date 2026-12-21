An undirected graph has `n` nodes with `scores[i]`, and a valid length-4 sequence is four distinct nodes where each consecutive pair is connected by an edge; its score is the sum of the four scores. Return the maximum score, or `-1` if no such sequence exists. With `n` and the number of edges up to `5 * 10^4`, enumerating quadruples is hopeless, and a greedy that takes the best neighbor of each endpoint independently can pick the same node twice or reuse an endpoint.

## The key observation

A length-4 sequence `c - a - b - d` is determined by its middle edge `(a, b)` plus a neighbor `c` of `a` and a neighbor `d` of `b`. For a fixed edge, the best `c` is among the three highest-scoring neighbors of `a`: at most two neighbors are unavailable (`b` and the chosen `d`), so one of the top three is always free. The same holds for `d`. Keeping only the top three neighbors per node loses nothing, and each edge then needs only `3 x 3` checks.

## Approach

Build adjacency lists, sort each by score descending and truncate to three. For every edge `(a, b)`, try every `c` in `g[a]` and `d` in `g[b]`, accept the combination when `c != b`, `c != d` and `a != d`, and maximize `scores[a] + scores[b] + scores[c] + scores[d]`. Initialize the answer to `-1`.

```text
g = adjacency lists of the graph
for each node u:
    sort g[u] by scores descending
    truncate g[u] to 3
ans = -1
for (a, b) in edges:
    for c in g[a]:
        for d in g[b]:
            if c != b and c != d and a != d:
                ans = max(ans, scores[a] + scores[b] + scores[c] + scores[d])
return ans
```

The checks cover all collisions: `c != b` keeps `c` off the edge's other endpoint, `a != d` keeps `d` off `a`, and `c != d` keeps the outer nodes apart; `a != c` and `b != d` are automatic because the graph has no self-loops and `c`, `d` are proper neighbors. Every accepted quadruple is a valid sequence, so the answer never exceeds the true maximum. Conversely, take an optimal sequence: its middle edge is examined, and for the chosen `d` a top-three neighbor `c'` of `a` is free with score at least that of the optimal `c`, so the valid pair `(c', d)` is enumerated and attains at least the optimal score. With all scores positive, `-1` is only returned when no quadruple exists.

## Complexity

- **Time:** `O(E log E)` for sorting the adjacency lists plus `O(E)` for the enumeration - at most nine checks per edge.
- **Space:** `O(E)` for the truncated adjacency lists.

## Edge cases

- No length-4 path, e.g. a single edge: returns `-1`.
- A star: the center can appear once, so no sequence exists.
- Triangles with a tail, and graphs where the best middle edge is not the highest-scoring one.
- Ties in scores: any of the tied neighbors works, the sort order does not matter.
- All scores positive, so `-1` cannot collide with a real score.
