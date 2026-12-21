Exactly one node in a binary tree has a right pointer aimed at another node that sits at the same depth but further right - not at its child. We must delete that invalid node together with its whole subtree, keeping the node it wrongly pointed to, and return the root. The naive trap is to hunt for the defect by value, or to treat the bad pointer as a cycle: the target is at the same depth, so it is not an ancestor, and a plain DFS will not loop forever - it silently visits the target's subtree twice and hands back a still-broken structure. Depth bookkeeping could identify the edge too, but it needs extra state threaded through the recursion.

## The key observation

Traverse each subtree right side first, in preorder. For two nodes at the same depth, the rightmost is visited first, so by the time the walk reaches the invalid node, the node it points to has already been seen. In a genuine tree a node's right child is always visited after the node itself, so `node.right` can only already be in the visited set when that edge is the one bogus pointer.

## Approach

1. Keep a set `vis` of nodes already visited.
2. `dfs(node)`: if `node` is null, or `vis` contains `node.right`, return null - the latter means we are standing on the invalid node, so its entire subtree is dropped.
3. Otherwise add `node` to `vis`, recurse into `node.right` and assign the result back, then recurse into `node.left` and assign it back. Return `node`.
4. The answer is `dfs(root)`.

```text
vis = empty set
dfs(node):
    if node == null or node.right in vis:
        return null
    vis.add(node)
    node.right = dfs(node.right)
    node.left  = dfs(node.left)
    return node
return dfs(root)
```

Correctness follows from an invariant on the traversal: when `dfs(v)` is entered, `vis` contains exactly the nodes reached earlier in right-first preorder - all ancestors of $v$, everything in their right subtrees, and in particular every node at $v$'s depth lying to its right. If $v.\text{right} \in \mathit{vis}$, that pointer cannot be a child edge, because a real child is visited after its parent; it is the unique invalid edge, and the problem asks exactly for $v$'s subtree to be removed, which returning null accomplishes. Otherwise both recursive calls rebuild the subtree correctly by induction and the parent reattaches the result. The target node survives because it is reached through its legitimate parent first and is never scheduled for removal.

## Complexity

- **Time:** $O(N)$ - each surviving node is entered once, and the cut subtree is never traversed.
- **Space:** $O(N)$ for the visited set plus $O(H)$ recursion stack, where $H$ is the tree height.

## Edge cases

- The target is a leaf: it stays; only the invalid node's subtree disappears.
- The invalid node has its own left subtree: it is removed along with the node.
- The invalid node is a left child: its parent's left pointer becomes null; the splice works the same way.
- Deep, skewed trees up to $10^4$ nodes: the recursion can be $10^4$ deep, which may need an increased stack limit in some runtimes.
- Values are irrelevant: the solution compares node identity, so negative or very large values change nothing.
