An undirected graph is given that started as a tree on `n` nodes and gained exactly one extra edge, so it has `n` edges and one cycle. Return an edge whose removal restores a tree; when several work, return the one appearing last in the input. With $n \le 1000$ a brute force that removes each edge and runs a connectivity check is $O(n^2)$ and easy to get wrong; the tie-break is the real trap, because the extra edge is not necessarily the last edge in the array.

## The key observation

Every edge of the unique cycle is a valid answer, and no other edge is. Process the edges in input order with a union-find: the first edge whose endpoints are already connected closes the cycle. All other cycle edges were processed before it, so this edge is the last cycle edge in input order - exactly the required tie-break.

## Approach

- Map nodes `1..n` to `0..n-1` and initialize each as its own parent.
- For each `[a, b]` in order, find both roots.
- If the roots are equal, return `[a, b]`.
- Otherwise attach one root to the other.

```text
parent = [0, 1, ..., n-1]
find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
for [a, b] in edges:
    ra, rb = find(a - 1), find(b - 1)
    if ra == rb: return [a, b]
    parent[ra] = rb
```

Before each edge, the union-find components are exactly the connected components of the edges seen so far. If `find(a) == find(b)`, there is already a path from `a` to `b`, so `[a, b]` closes a cycle. Removing it keeps that path, so the remaining `n-1` edges stay connected, and a connected graph with `n-1` edges is a tree. The problem guarantees a full tree plus one edge, so a return always happens. Because the first detected cycle edge is the last edge of the cycle in input order, it is also the required answer among the cycle edges.

## Complexity

- **Time:** `O(n α(n))` with union by rank; the reference does path compression alone, which is `O(n log n)` amortized - near-linear either way for `n ≤ 1000`.
- **Space:** `O(n)` for the parent array.

## Edge cases

- Extra edge completing a triangle: `[[1,2],[1,3],[2,3]]` returns `[2,3]`.
- Extra edge closing a long loop: `[[1,2],[2,3],[3,4],[1,4],[1,5]]` returns `[1,4]`.
- The extra edge may appear before unrelated tree edges; input order, not array position of the "last" edge, decides.
- Node labels are 1-based, so the `-1` mapping is required.
- `n = 3` is the smallest input.
- No repeated edges, so a self-loop cannot occur.
