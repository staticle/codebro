Each `1` may be flipped to `0`; the goal is a matrix where no two `1`s share an edge. Minimize flips, with up to `300 x 300` cells. The naive traps are greedy removal of the highest-degree `1` or "for each connected component of ones, remove popcount - 1". Both fail: a plus shape of five `1`s is one component, but flipping only its center isolates all four arms - one operation, not four.

## The key observation

Build the adjacency graph of `1`-cells (edges between 4-neighbors). Flipped cells must touch every edge - they form a vertex cover - and conversely any vertex cover leaves no adjacent `1`s. So the answer is the minimum vertex cover of this graph. The graph is bipartite: color each cell by `(i + j) % 2`, and every edge joins opposite colors. By Konig's theorem, in a bipartite graph the minimum vertex cover equals the maximum matching.

## Approach

The reference builds adjacency lists only from odd-parity cells (the left side) to their `1`-valued neighbors, then runs Kuhn's augmenting-path algorithm: for each left vertex, search for an augmenting path through the current matching, moving matches when one is found. The size of the final matching is the answer.

```text
g = {}
for each cell (i, j) with grid[i][j] == 1 and (i + j) odd:
    g[node(i, j)] = [node of each 4-neighbor that is 1]

match = [-1] * (m * n)
ans = 0
find(u):
    for v in g[u]:
        if v in vis: continue
        vis.add(v)
        if match[v] == -1 or find(match[v]):
            match[v] = u
            return true
    return false

for u in g.keys():
    vis = set()
    if find(u): ans += 1
return ans
```

Kuhn's algorithm maintains a matching and tries to extend it by one for each left vertex; if an augmenting path exists, the matching grows, and if `find` fails no augmenting path starts at `u`, so after all left vertices the matching is maximum. Konig's theorem converts that maximum matching into a minimum vertex cover of the same size, which is a valid set of flips. No smaller flip set can exist: a matching's edges are disjoint, so any vertex cover needs a distinct cell for each of them.

## Complexity

- **Time:** `O(V * E)` worst case for Kuhn, where `V` is the number of odd-parity `1`-cells and `E` the number of adjacencies - `O((mn)^2)` as a theoretical bound, but the short augmenting paths of a grid keep it fast for `300 x 300`.
- **Space:** `O(V + E)` for the graph and matching.

## Edge cases

- No `1`s: empty graph, matching `0`.
- Checkerboard pattern: no adjacency edges, `0` flips.
- A single `1`: `0`.
- A fully filled `2 x 2`: matching `2` (diagonal pairs), so `2` flips.
- A plus shape: matching `1` through the center, matching the one-flip optimum.
