We have `n` cities connected by `n - 1` one-way roads whose underlying graph is a tree, and we want every city to be able to reach city 0. Each road may be reversed at a cost of one, and we need the minimum number of reversals. The naive trap is trying subsets of edges - $2^{n-1}$ - or running a separate search from every city. The tree structure is the whole point: root it at 0 and each edge becomes independent.

## The key observation

For an edge connecting a parent `a` to a child `b` (when rooted at 0), the entire subtree of `b` can only leave through that single edge. So the road must point from `b` to `a`; if it points the other way it must be flipped, and flipping it once is enough. Requirements for different edges never conflict, so the answer is simply the number of roads pointing away from the root.

## Approach

Build an undirected adjacency list where each entry also records whether traversing it in that direction means flipping:

1. For a road `a -> b`, add `(b, 1)` to `a` and `(a, 0)` to `b`.
2. DFS from city 0, skipping the parent.
3. At node `a`, sum `cost + dfs(neighbor)` over each non-parent neighbor: the cost is 1 when the stored road points from `a` to the neighbor (away from the root).

```text
g = adjacency lists
for (a, b) in connections:
    g[a].add((b, 1))
    g[b].add((a, 0))
return dfs(0, -1)

dfs(a, parent):
    total = 0
    for (b, cost) in g[a]:
        if b != parent:
            total += cost + dfs(b, a)
    return total
```

The DFS roots the tree at 0 and visits each edge once from its parent endpoint. At the parent `a`, the stored cost for `(b, cost)` is exactly 1 iff the original road is `a -> b`, i.e. points away from the root and must be reversed for `b`'s subtree to reach 0. Every edge pointing toward the root needs no change, so the sum is both achievable and a lower bound - hence minimal. The recursion returns the total for the whole subtree.

## Complexity

- **Time:** $O(n)$ - each city and road is processed once.
- **Space:** $O(n)$ for the adjacency list plus $O(n)$ recursion stack in the worst case.

## Edge cases

- All roads already point toward 0: the answer is 0.
- A star with edges pointing outward from 0: every edge is flipped.
- A chain pointing away from 0: `n - 1` flips.
- A deep chain of $5 \cdot 10^4$ cities: recursion depth can be large; an iterative DFS avoids stack limits while computing the same sum.
- The guarantee that all cities become able to reach 0 is automatic - the underlying graph is a tree, so edges can always be reoriented.
