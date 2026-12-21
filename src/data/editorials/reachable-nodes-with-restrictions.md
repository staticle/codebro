A tree on $n$ nodes, a set of restricted nodes, and a start at node 0 (never restricted). The answer is how many nodes are reachable from 0 without stepping on a restricted node. The naive trap is to treat restricted nodes as merely "not counted" and still pass through them: a restricted node blocks its whole subtree, not just itself. The visited set must be seeded with the restricted nodes before the search starts.

## Approach

Build an adjacency list from `edges`. Seed the visited set with every restricted node so the search can never enter one, then run DFS from 0, returning 1 plus the sum of DFS results over unvisited neighbours.

```text
g = adjacency list of edges
vis = set(restricted)
dfs(i):
    vis.add(i)
    return 1 + sum(dfs(j) for j in g[i] if j not in vis)
return dfs(0)
```

In a tree the path from 0 to any node is unique, so the DFS from 0 visits exactly the nodes connected to 0 in the graph obtained by deleting the restricted nodes. Marking restricted nodes visited up front means an edge into one is never followed, which is precisely "do not visit". Every visited node is counted once thanks to the `vis` guard, and every reachable node is reached along its unique parent path. The returned sum is therefore the size of 0's component.

## Complexity

- **Time:** $O(n)$ - each node and each edge is handled once.
- **Space:** $O(n)$ for the adjacency list and visited set, plus recursion depth.

## Edge cases

- A restricted neighbour of 0 excludes its whole subtree.
- A restricted node deep in a branch cuts off everything beyond it.
- Node 0 is guaranteed unrestricted.
- A path-shaped tree of $10^5$ nodes can exceed Python's default recursion limit; the reference is recursive, and an explicit stack is the iterative equivalent.
- `n = 2` with the only other node restricted returns `1`.
