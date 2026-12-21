Given an undirected graph with a success probability on each edge, find the path from `start` to `end` whose product of edge probabilities is largest, returning 0 when no path exists. With up to $10^4$ nodes and $2 \times 10^4$ edges there can be exponentially many paths, so the naive trap is enumerating them, or running a plain search that keeps the first path found. Ordinary Dijkstra minimizes a sum; here the objective is a product to maximize, so the priority order and the relaxation test both have to change. Since every probability is at most 1, a longer path can never have a larger product than its prefix, which is exactly what makes a Dijkstra-style greedy finalization valid.

## Approach

Build an adjacency list where each edge stores its probability. Treat the problem as shortest paths in the "multiplicative, maximize" semiring: initialize `dist[start] = 1` and all others to 0, and use a max-priority queue (in Python, a min-heap of negated values). Pop the node with the best tentative probability `w`; if `dist[a] > w`, the entry is stale and is skipped. For each neighbor `b` with edge probability `p`, the candidate is `t = w * p`; if `t > dist[b]`, store it and push `-t`. When the queue empties, `dist[end]` is the answer, and it stays 0 if `end` was unreachable.

```text
g = adjacency list of (neighbor, probability)
dist = [0] * n
dist[start] = 1
pq = max-heap containing (1, start)
while pq is not empty:
    w, a = pop maximum
    if dist[a] > w:
        continue
    for (b, p) in g[a]:
        t = w * p
        if t > dist[b]:
            dist[b] = t
            push (t, b)
return dist[end]
```

When a node `a` is popped with `w == dist[a]`, no better path to `a` exists. Any other path from `start` to `a` must leave the set of already finalized nodes at some node `c`; the probability of its prefix is at most the current `dist[c]` (the best known prefix), and since all edge probabilities are at most 1 the whole path is at most that prefix. The queue gives `dist[c] <= w`, so the alternative is no better. By induction the popped values are optimal, and in particular `dist[end]` is the maximum path probability. Unreachable nodes keep 0, as required.

## Complexity

- **Time:** $O((n + m) \log n)$ with a binary heap, where $m$ is the number of edges.
- **Space:** $O(n + m)$ for the adjacency list, distances and heap.

## Edge cases

- No path between `start` and `end`: `dist[end]` remains 0.
- An edge with probability 0: it can only produce 0 and never improves a distance.
- All probabilities 1: the answer is 1 if `end` is reachable, 0 otherwise.
- Multiple routes with equal products: any of them gives the same answer.
- The judge accepts an absolute error of $10^{-5}$; comparisons on floats are consistent with that tolerance.
- `start != end` is guaranteed, and there is at most one edge between two nodes.
