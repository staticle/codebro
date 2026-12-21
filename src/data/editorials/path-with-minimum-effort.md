You are given a grid of heights and must walk from the top-left cell to the bottom-right cell, moving up, down, left or right. A route's effort is the maximum absolute height difference between two consecutive cells on it, and you want the route whose effort is as small as possible. With up to $100 \times 100$ cells the grid is a small graph, but the naive trap is ordinary shortest-path thinking: summing edge costs or exploring in BFS order optimizes the wrong quantity, because one steep step dominates any number of gentle ones.

## The key observation

For a fixed threshold $w$, ask whether the corners are connected using only moves whose height difference is at most $w$. The answer to the problem is the smallest $w$ for which this is true. That is a bottleneck (minimax) path, and it can be found without a priority queue: sort all neighboring-cell edges by their height difference and add them one at a time, exactly like Kruskal's algorithm.

## Approach

1. For every cell, look at its right and down neighbors (each undirected edge is generated once) and record `(difference, cell, neighbor)`, with cells flattened to `i * columns + j`.
2. Sort the edges by difference ascending.
3. Union the two endpoints of each edge in a disjoint-set structure over the $rows \times columns$ cells.
4. After each union, if the top-left and bottom-right cells share a root, return that edge's difference - it is the first threshold at which a route exists.
5. If no edge ever connects them (the $1 \times 1$ grid), return `0`.

```text
edges = []
for i in rows, j in columns:
    for (x, y) in ((i+1, j), (i, j+1)) inside the grid:
        edges.append((abs(heights[i][j] - heights[x][y]), i*cols+j, x*cols+y))
sort edges by weight
uf = UnionFind(rows * cols)
for (w, a, b) in edges:
    uf.union(a, b)
    if uf.connected(0, rows*cols - 1):
        return w
return 0
```

Consider the moment an edge of weight $w^*$ first connects start and end. Every earlier union used edges of weight at most $w^*$, so the connection certifies a route whose every step is at most $w^*$ - effort at most $w^*$. Conversely, before that moment start and end lie in different components of the graph of processed edges, and a route of effort less than $w^*$ would consist only of edges strictly below $w^*$, all of which were processed earlier - a contradiction. The first connecting weight is therefore both achievable and optimal. Edges of equal weight may be processed in any order; the returned weight is the same.

## Complexity

- **Time:** $O(E \log E)$ for sorting, where $E = 2RC - R - C$ is the number of grid edges, plus $O(E\,\alpha(RC))$ for near-constant-time union-find operations.
- **Space:** $O(E)$ for the edge list and $O(RC)$ for the disjoint-set arrays.

## Edge cases

- A $1 \times 1$ grid has no edges; the loop never connects anything and `0` is returned.
- A flat grid produces only zero-weight edges, so the answer is `0`.
- A single row or column is handled by the same edge enumeration - just fewer edges.
- Height differences are bounded by $10^6 - 1$, so ordinary integers are safe.
- Duplicate weights are fine: the answer is the weight at the first successful connectivity check, not a unique edge.
