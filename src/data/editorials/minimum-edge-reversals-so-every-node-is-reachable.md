The directed edges form a tree when treated as undirected, and for every possible start we need the minimum number of edges to flip so that every node is reachable from it. With `n` up to `10^5`, running a fresh DFS per start is the naive trap - `O(n^2)`. The cost for one root can be computed once, and the cost for a neighboring root then follows from it by a single edge's contribution.

## The key observation

Root the tree at a start node. To reach every node, every edge must point away from the root, so the answer for that root is simply the number of edges whose given direction points toward the root - each must be reversed once. If we know this count for node `i`, moving the root across an edge to child `j` changes it by `+1` when the edge is `i -> j` (it now points toward the new root) and by `-1` when it is `j -> i` (it now points away). This is a rerooting DP.

## Approach

- Build adjacency with a sign: for edge `u -> v`, store `(v, +1)` at `u` and `(u, -1)` at `v`.
- DFS from 0: for each traversed edge add 1 to `ans[0]` when the sign is `-1`, i.e. the edge points toward the root.
- Second DFS: for child `j` of `i` with sign `w`, set `ans[j] = ans[i] + w` and recurse.
- Return `ans`.

```text
g = [[] for each node]
for (u, v) in edges:
    g[u].append((v, 1))     # with the edge
    g[v].append((u, -1))    # against the edge

ans[0] = 0
dfs(i, parent):
    for (j, w) in g[i]:
        if j != parent:
            ans[0] += (w < 0)
            dfs(j, i)

reroot(i, parent):
    for (j, w) in g[i]:
        if j != parent:
            ans[j] = ans[i] + w
            reroot(j, i)

dfs(0, -1)
reroot(0, -1)
return ans
```

For a fixed root `r`, a node is reachable from `r` iff every edge on its path points away from `r`. Edges pointing toward `r` must be reversed, and reversing all of them makes every path directed outward, so the minimum is exactly the count of toward-root edges. The first DFS computes that count for root 0 by charging one for every edge traversed against its direction.

The second DFS maintains the invariant that `ans[v]` is the reversal count for root `v`. Crossing edge `i -> j` turns an away edge into a toward edge (`+1`); crossing `j -> i` does the reverse (`-1`); all other edges keep their relation to the root. Since the graph is a tree, every node is reached from 0 exactly once, so the invariant is established for all nodes.

## Complexity

- **Time:** `O(n)` - two traversals, each examining every edge once per direction.
- **Space:** `O(n)` for adjacency and the recursion stack.

## Edge cases

- `n = 2` with edge `[0, 1]`: `[0, 1]`.
- All edges directed away from 0: `ans[0] = 0`.
- Star with all edges pointing into the center: the center needs `n - 1` reversals, each leaf `n - 2`.
- A chain of consistently directed edges: answers increase by one along the chain.
- Recursion depth can be `n`; use an iterative DFS or raise the stack limit in languages with shallow recursion.
- The input is guaranteed to be a tree when undirected, so no cycle handling is needed.
