Decide whether `n` nodes and the given undirected edges form a tree. A tree is connected and acyclic, which for `n` nodes means exactly `n - 1` edges plus connectivity. Checking only the edge count is the classic trap: `n - 1` edges can also be a triangle plus an isolated component. The reference uses union-find, which catches both failure modes in a single pass without building an adjacency list.

## Approach

1. Start with `parent[i] = i`, and let `n` stand for the number of components (initially every node).
2. For each edge `(a, b)`, find both roots with path compression.
3. If the roots are equal, the edge closes a cycle - return `false`.
4. Otherwise link one root under the other and decrement `n`, because two components became one.
5. After all edges, return `n == 1`.

```text
p = [0 .. n-1]

find(x):
    if p[x] != x: p[x] = find(p[x])
    return p[x]

for (a, b) in edges:
    ra = find(a)
    rb = find(b)
    if ra == rb: return false
    p[ra] = rb
    n -= 1

return n == 1
```

Invariant: `p` represents the connected components of the edges processed so far, and `n` equals their number. An edge whose endpoints share a root joins two already-connected vertices, so it creates a cycle, which a tree cannot contain. An edge with different roots merges two components and is safe at that moment. At the end, no cycle was seen, and the graph is connected exactly when one component remains. Conversely, a connected acyclic graph merges exactly `n - 1` times and finishes with `n == 1`, so genuine trees return `true`.

## Complexity

- **Time:** `O((n + m) · α(n))` with path compression, effectively linear in the number of nodes and edges.
- **Space:** `O(n)` for the parent array.

## Edge cases

- `n = 1`, no edges: true - a single node is a tree.
- Disconnected graph: false, `n` stays above 1.
- Cycle: false immediately, before the edge count could look right.
- `n - 1` edges forming a cycle plus an isolated node: false, exactly the case edge counting misses.
- A self-loop (excluded by the constraints) would also be caught, since both endpoints share a root.
