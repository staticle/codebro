A binary tree with distinct values has some nodes deleted, and the remaining nodes form a forest; return the roots of its trees in any order. With at most 1000 nodes and values in `1..1000`, both an array marking deleted values and a full DFS are cheap.

The naive trap is deleting during a top-down traversal: if you record the children of every deleted node as new roots, a child that is itself deleted is recorded wrongly, and a surviving grandchild can be recorded twice or missed. The order of work matters - children must be settled before deciding what a deleted node leaves behind. Post-order DFS fixes this: recurse first, then decide, and return what the parent should keep pointing at.

## Approach

1. Mark every value in `to_delete` in a boolean array.
2. Run a post-order DFS that returns the root of the surviving subtree: for `null` return `null`; otherwise set `node.left = dfs(node.left)` and `node.right = dfs(node.right)`.
3. If the node survives, return it unchanged.
4. If it is deleted, append its non-null children (now the roots of separate trees) to the answer and return `null`, which disconnects it from its parent.
5. After the DFS, append the original root if it survived.

```text
delNodes(root, to_delete):
    deleted = boolean array, true for each value in to_delete
    ans = []
    dfs(node):
        if node == null: return null
        node.left = dfs(node.left)
        node.right = dfs(node.right)
        if not deleted[node.val]: return node
        if node.left != null: ans.push(node.left)
        if node.right != null: ans.push(node.right)
        return null
    if dfs(root) != null: ans.push(root)
    return ans
```

The invariant is that `dfs(v)` returns the root of the remaining part of `v`'s subtree, and every tree of the forest that is fully inside that subtree and separated from `v` has already been appended. For a surviving `v`, both children are already repaired and `v` is the root of its component, so returning it is right. For a deleted `v`, each non-null child is the root of a complete component and is recorded, and returning `null` makes the parent drop `v`. Induction on the tree gives correctness, and at the top level the root is appended exactly when it survives. Each component root is recorded once: either as the child of a deleted parent or as the original root.

## Complexity

- **Time:** $O(N + D)$ - every node is visited once and every deletion is marked once.
- **Space:** $O(N)$ - the recursion can reach the tree height, plus the answer; the marker array is $O(1)$ because values are bounded by 1000.

## Edge cases

- The root is deleted - its children become roots.
- Every node is deleted - the answer is empty.
- Nothing is deleted - the answer is `[root]`.
- `to_delete` contains values not in the tree - harmless, they are never visited.
- A deleted leaf - it simply returns `null`.
- A chain-shaped tree - recursion depth up to 1000.
- A deleted node with one surviving child - that child becomes a root.
