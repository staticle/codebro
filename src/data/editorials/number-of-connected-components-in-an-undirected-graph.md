Count the connected components of an undirected graph with `n` nodes and up to 5000 edges. The naive trap is arithmetic on edges - `n - edges` or counting nodes that appear - which fails on cycles, isolated vertices and multiple edges. A component is a maximal set of mutually reachable nodes, so the right primitive is traversal from an unvisited node.

## Approach

Build an adjacency list from the edges (both directions), keep a `visited` set, and scan nodes `0..n-1`. When node `i` is unvisited, it belongs to a component not yet counted: run a DFS from it that marks every reachable node visited, and add one to the answer. Nodes already marked are skipped because their component was handled by the first node that discovered it.

```text
g = adjacency list of size n
for a, b in edges:
    g[a].append(b); g[b].append(a)

vis = set()
count = 0
for i in 0..n-1:
    if i not in vis:
        dfs(i)        # marks i and everything reachable
        count += 1
return count
```

The reference expresses the same scan as a sum: `dfs(i)` returns `1` for an unvisited node (after marking it and recursing into its neighbors) and `0` for an already visited one, so `sum(dfs(i) for i in range(n))` is the component count.

DFS from `i` visits exactly the nodes reachable from `i`, i.e. exactly `i`'s component. The outer scan counts a component at the first (smallest) node of that component that is unvisited; all later nodes of the same component are already marked and add nothing. Every node belongs to exactly one component, so the count is exact.

## Complexity

- **Time:** `O(n + e)` - each node is visited once and each edge is examined once per endpoint.
- **Space:** `O(n + e)` for the adjacency list plus `O(n)` for the visited set (and recursion depth up to `n`).

## Edge cases

- No edges: every node is isolated and the answer is `n`.
- Fully connected chain or star: one component.
- Cycles: traversal marks each node once and the count stays correct, unlike `n - e`.
- `n = 1`: one component.
- Disconnected clusters of different sizes, as in `[[0,1],[1,2],[3,4]]` with `n = 5`: three nodes form one component, two another, answer `2`.
