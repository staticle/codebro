An infection starts at a given node of a binary tree at minute 0 and spreads to neighbors one edge per minute. Return how many minutes pass until every node is infected. The tree can have up to 10^5 nodes, so simulating minute by minute is wasteful. The naive trap is to treat `start` as the root and only look downward: the infection also travels upward through ancestors and then into sibling subtrees, so a pure subtree-height calculation undercounts.

## The key observation

A tree is an undirected graph with exactly one path between any two nodes, so the minute at which a node gets infected is simply its distance from `start`. The whole tree is infected once the farthest node is reached, and the answer is the maximum distance from `start` to any node - the eccentricity of `start`. Re-rooting the tree at `start` and taking its height computes exactly that number.

## Approach

- First pass (`dfs`): walk the tree from `root` with a parent pointer and record every parent-child edge in both directions in an adjacency map `g` keyed by node value. Values are unique, so they identify nodes.
- Second pass (`dfs2`): from `start`, explore `g` recursively, skipping the parent to avoid walking back along the edge just used, and return one plus the best child depth.
- `dfs2(start, -1)` is the answer; it returns 0 when the tree has a single node.

```text
g = empty map from value to list of neighbors
dfs(node, parent):
    if node is null: return
    if parent is not null:
        g[node.val].append(parent.val)
        g[parent.val].append(node.val)
    dfs(node.left, node)
    dfs(node.right, node)

dfs2(node, parent):
    best = 0
    for nxt in g[node]:
        if nxt != parent:
            best = max(best, 1 + dfs2(nxt, node))
    return best

dfs(root, null)
return dfs2(start, -1)
```

After the first pass `g` contains exactly the tree's edges: every node is visited once and each edge is added once from the child side, in both directions. In `dfs2(node, parent)` the parent guard makes the recursion visit exactly the nodes whose unique path from `start` passes through `node`, and by induction the returned value is the greatest distance from `node` into that component. Therefore `dfs2(start, -1)` is the greatest distance from `start` to any node. The infection spread is a BFS from `start` on that same graph, so each node is infected at the minute equal to its distance, and the farthest node determines the total time.

## Complexity

- **Time:** `O(n)` - each node and edge is handled a constant number of times in each pass.
- **Space:** `O(n)` for the adjacency map plus the recursion stack, which is `O(n)` for a skewed tree.

## Edge cases

- Single node: `dfs2` returns 0.
- `start` is a leaf: the answer is the height from that leaf, which can exceed the height at the root (it may be the tree's diameter).
- `start` is the root: the answer is the ordinary height of the tree.
- A fully skewed tree: recursion depth reaches n, so an iterative BFS or explicit stack is safer where the call stack is small.
- Sibling subtrees are reached through the parent edge; the undirected graph handles this without special cases.
