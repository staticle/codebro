Distance in a tree is counted in edges, and `target` is a node, not a value to search for. The nodes at distance `k` from it are not confined to its subtree: they include ancestors and nodes in sibling branches reached by climbing through a parent and descending again. The naive trap is a single downward DFS from `target`, which silently drops everything above it. With at most 500 nodes, an `O(n)` traversal that treats the tree as an undirected graph is easily fast enough.

## Approach

The input only exposes child pointers, so first make the missing direction explicit. A DFS over the tree records a `parent` map: for every node, its parent (the root maps to null). Now every node has up to three neighbors - left child, right child, parent - and distance is ordinary graph distance.

Walk outward from `target`, carrying the node you came from. At each step, recurse into each neighbor except `from`, decreasing `k` by one. Skipping `from` prevents walking straight back and looping forever. When `k == 0`, the current node is exactly `k` edges from the target, so append its value and stop descending. Starting the walk at `target` with the same base case also handles `k == 0`.

```text
parent = {}

dfs(node, fa):
    if node == null: return
    parent[node] = fa
    dfs(node.left, node)
    dfs(node.right, node)

ans = []

walk(node, from, k):
    if node == null: return
    if k == 0:
        ans.append(node.val)
        return
    for nxt in [node.left, node.right, parent[node]]:
        if nxt != from:
            walk(nxt, node, k - 1)

dfs(root, null)
walk(target, null, k)
return ans
```

After the first DFS, the neighbor list of every node is complete: parent pointers supply the one edge the tree representation omits. The walk enumerates every simple path of length `k` starting at `target`, and in a tree a simple path is the unique path between its endpoints - so a node is reached if and only if its distance from the target is exactly `k`, and it is reached exactly once. The `from` check removes only the edge just used, so no valid path is lost. Because the walk stops at `k == 0`, exactly the nodes at distance `k` are collected.

## Complexity

- **Time:** `O(n)` - the parent DFS touches every node once, and the walk visits each node within distance `k` at most once.
- **Space:** `O(n)` for the parent map plus the recursion stack, which is `O(n)` in the worst case of a skewed tree.

## Edge cases

- `k = 0`: returns `[target.val]`.
- `target` is the root: only descendants are reachable, and its parent entry is null.
- `k` larger than the tree's eccentricity: returns `[]`.
- Single-node tree with `k = 3`: returns `[]`.
- Values are unique, so the parent map and the result have no ambiguity.
- The result order is arbitrary, as the problem allows.
