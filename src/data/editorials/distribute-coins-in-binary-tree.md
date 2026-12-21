Every node of a binary tree holds some coins, and the total equals the number of nodes, so redistributing to one coin per node is always possible. A move shifts one coin across one edge, and the goal is the minimum number of moves. With `n <= 100` the trap is simulating moves greedily - how many coins a subtree must exchange depends on the whole subtree, not on local counts, so a node-by-node greedy can move coins back and forth.

## The key observation

Cut an edge and look at the subtree below it: if it has `s` nodes and `c` coins, exactly `c - s` coins must cross that edge - inward when negative, outward when positive - no matter how the moves are ordered. The required flow across each edge is independent of the others, so the answer is the sum of `|c - s|` over all edges.

## Approach

1. Postorder DFS returning the excess coins of a subtree, `sum(val - 1) = coins - nodes`.
2. At each node: `left = dfs(left)`, `right = dfs(right)`; add `|left| + |right|` to the answer, since those are the flows across the two child edges.
3. Return `left + right + node.val - 1` - the excess the parent edge must carry.

```text
ans = 0
dfs(node):
    if node == null: return 0
    left  = dfs(node.left)
    right = dfs(node.right)
    ans += abs(left) + abs(right)
    return left + right + node.val - 1

dfs(root)
return ans
```

For every edge, the subtree below it needs `|c - s|` coins moved across it in some direction - a lower bound no strategy can beat - and the DFS sums exactly these lower bounds. The bound is achievable: route the flows along the tree, and at each node they balance because the returned excess is precisely what the parent edge must carry. Hence the sum is the minimum number of moves. The root's return value is zero by the coin-count guarantee, so no flow leaves the tree.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` for the recursion stack, `h` the height, up to `O(n)`.

## Edge cases

- A single node with one coin: `0`.
- All coins at the root, `[3, 0, 0]`: `2`.
- All coins in one leaf of a two-level tree: `3`.
- Nodes with zero coins: contribute a negative excess, pulling coins in.
- A self-sufficient subtree (excess 0): nothing crosses its edge.
- A long chain: the flow accumulates along the return values.
