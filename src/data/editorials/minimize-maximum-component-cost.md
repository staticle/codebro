You are given a connected weighted graph with `n` nodes, `edges[i] = [u, v, w]`, and an integer `k`. You may delete edges so that at most `k` components remain; a component costs its maximum edge weight (0 if edgeless), and you must minimize the maximum cost across components. With `n` up to `5 * 10^4` and `edges` up to `10^5`, the trap is thinking every edge subset must be enumerated, or that this is a minimum spanning tree problem in disguise that needs a full MST build followed by analysis.

## The key observation

Reframe the goal as a threshold question: for a candidate value `T`, keeping only edges of weight at most `T` yields components whose costs never exceed `T`, so the answer is the smallest `T` for which that filtered graph has at most `k` components. Sweeping `T` upward is exactly Kruskal's algorithm - add edges in ascending weight and watch the component count fall.

## Approach

- If `k == n`, every node can stand alone, so delete all edges and return `0`.
- Sort the edges by weight ascending.
- Run union-find over the nodes with `cnt = n` components. For each edge in order, if its endpoints are in different components, merge them and decrement `cnt`.
- The moment `cnt <= k`, return the weight of the edge just merged. If the loop never triggers (it cannot, since the graph is connected and `k >= 1`), return `0`.

```text
if k == n:
    return 0
sort edges by weight ascending
uf = UnionFind(n)
cnt = n
for (u, v, w) in edges:
    if uf.find(u) != uf.find(v):
        uf.union(u, v)
        cnt -= 1
        if cnt <= k:
            return w
return 0
```

The invariant is that after processing a prefix of the sorted edges, the kept edges connect exactly the nodes that were connected using only weights up to the current edge, and `cnt` is the resulting component count. When `cnt` first drops to `k`, any smaller threshold would have left more than `k` components, so the current weight is the minimum feasible maximum; the merged edge itself certifies a component costing exactly that much, so the bound is attained.

## Complexity

- **Time:** `O(E log E + E * alpha(n))` - sorting dominates, with near-constant union-find work per edge.
- **Space:** `O(n + E)` for the union-find arrays and the sorted edge list.

## Edge cases

- `k == n`: return `0` immediately; the early check matters because the loop would never reduce the count below `n`.
- `k == 1`: the whole graph stays connected, and the answer is the maximum edge weight of a minimum spanning tree, which the sweep produces as the last merged weight.
- `n == 1`: one node, `k == 1`, no edges needed, answer `0`.
- Self-loops and duplicate edges: union-find ignores them naturally since the endpoints already share a root.
- Equal weights at the threshold: sorting ties do not matter; any order of equal weights merges the same components.
- The graph is guaranteed connected, so the fallback `return 0` after the loop is unreachable defensive code.