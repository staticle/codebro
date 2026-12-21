A valid path is any connected sequence of nodes - it may start and end anywhere, need not touch the root - along which all node values are distinct. With up to 1000 nodes and values in $[-1000, 1000]$, the trap is treating this like the classic root-down "binary tree maximum path sum": here a path may bend through any internal node, duplicate values invalidate a whole branch, and negative values mean extending is optional. The reference solution handles all three by restarting a value-aware DFS from every node.

## The key observation

In a tree, the path between any two nodes is unique, and revisiting a node would repeat its value, so valid paths are exactly simple paths with distinct values. Every simple path has an endpoint. If you root the DFS at that endpoint and only walk away from it, the path becomes a downward chain - and chains are easy to maximize greedily. So enumerating all start nodes and, from each, computing the best distinct-value chain covers every valid path at least once (in fact once per endpoint).

## Approach

- First DFS: build an undirected adjacency map where each node lists its parent, left child, and right child.
- Second DFS, run once per start node: maintain a set `vis` of values on the current chain. `dfs2(node)` returns 0 for a null node or a node whose value is already visited; otherwise it marks the value, takes `best` = maximum of `dfs2(neighbor)` over all neighbors, unmarks, and returns `node.val + best`.
- The answer is the maximum of `dfs2(start)` over every node, with `vis` cleared between starts.

```text
g = adjacency: for each node, [parent, left, right]
ans = -inf
for start in nodes:
    vis = {}
    ans = max(ans, dfs2(start))
dfs2(node):
    if node is null or node.val in vis: return 0
    vis.add(node.val)
    best = max(dfs2(nxt) for nxt in g[node], default 0)
    vis.remove(node.val)
    return node.val + best
return ans
```

The recursion is correct because a chain from a start node picks one neighbor first and never returns, so subproblems on different branches are independent and the max over branches is exact. The value set enforces distinctness along the current chain only - it is restored on unwind, so sibling branches each see the full history of their own route. Starting `best` at 0 makes stopping at the current node free, which correctly allows single-node paths and refuses to extend through negative sums. Since every valid path is a chain from one of its endpoints, the outer loop finds the optimum.

## Complexity

- **Time:** `O(V^2)` worst case - each of up to $V \le 1000$ start-node DFS runs visits each node at most once, since a node is entered only while its value is unmarked.
- **Space:** `O(V)` for the adjacency map, recursion depth, and the value set.

## Edge cases

- Negative values: chains never extend for free negative sums; a lone negative node still yields its own value.
- Duplicate values blocking long routes, e.g. `[2,2,1]`: the duplicate branch returns 0 and the answer comes from `2 -> 1`.
- A path bending through an internal node is found from whichever endpoint the outer loop starts at.
- Single-node tree: the answer is that node's value.
- Values repeat across branches: `vis` is per-run, so different branches may reuse a value.
