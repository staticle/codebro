The diameter of a tree is the number of edges on its longest path. With up to $10^4$ nodes, comparing every pair of nodes with a shortest-path computation is $O(n^2)$ and wasteful, and enumerating paths is worse. The saving observation is that a tree has a very rigid notion of "far away": starting from any node, walk to the farthest node, and that node is guaranteed to be an endpoint of a diameter. One more walk from there measures the diameter.

## The key observation

For any root $r$, let $x$ maximize $dist(r, x)$. If $x$ were not an endpoint of any diameter, take a diameter $u-v$ and let $w$ be the point of it closest to $x$. Because $x$ is farthest from $r$, it is at least as far from $w$ as either endpoint is, so $dist(x,u) = dist(x,w) + dist(w,u) \ge dist(w,v) + dist(w,u) = dist(u,v)$. A path longer than the diameter is impossible, so equality holds: $x-u$ is itself a diameter and $x$ is an endpoint. Running the walk from $x$ therefore reaches the other endpoint, and its maximum depth equals the diameter.

## Approach

Build adjacency lists from the edges. Run a depth-first search from node 0, carrying the parent (so the tree is not walked back) and the current depth; track the maximum depth and the node where it was reached, call it `a`. Run the same search from `a` and return the maximum depth. The reference uses recursive DFS and records `a` whenever `t` exceeds the best `ans` seen so far.

```text
g = adjacency lists of the edges
ans = a = 0

dfs(i, parent, depth):
    for j in g[i] where j != parent:
        dfs(j, i, depth + 1)
    if depth > ans:
        ans = depth
        a = i

dfs(0, -1, 0)
dfs(a, -1, 0)
return ans
```

The first traversal returns the farthest node from 0, which the observation says is a diameter endpoint. The second returns the farthest distance from that endpoint, which is exactly the diameter. The parent check makes each DFS a simple walk of the tree, so it visits every node once and computes true distances from the start.

## Complexity

- **Time:** $O(n)$ - two traversals, each visiting every node and edge once.
- **Space:** $O(n)$ for the adjacency lists and the recursion stack.

## Edge cases

- A single node (no edges): both searches return depth 0.
- Two nodes: the answer is 1.
- A star: from the center the farthest leaf is an endpoint, and the diameter is 2.
- A path graph: the answer is $n - 1$.
- A deep path of $10^4$ nodes recurses $10^4$ levels; languages with a low recursion limit need an explicit stack or a raised limit.
- Disconnected input cannot occur: the statement guarantees a tree.
