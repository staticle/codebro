Delete target-valued leaves, then repeat: a parent that becomes a leaf after its children are deleted is itself deleted if its value is the target. The naive trap is to run a full scan per round, delete the leaves found, and rescan - on a chain of equal values that is $O(n^2)$. One post-order traversal removes the need for rounds: process the children first, then decide about the node using their already-pruned results.

## Approach

1. `dfs(u)`: if `u` is null, return null.
2. Prune both subtrees: `u.left = dfs(u.left)` and `u.right = dfs(u.right)`.
3. If both children are now null and `u.val == target`, return null - delete `u`.
4. Otherwise return `u`.

```text
dfs(u):
    if u == null:
        return null
    u.left  = dfs(u.left)
    u.right = dfs(u.right)
    if u.left == null and u.right == null and u.val == target:
        return null
    return u

removeLeafNodes(root, target) = dfs(root)
```

Claim: `dfs(u)` returns the subtree of `u` with exactly the nodes removed that the repeated leaf-deletion process would eventually remove, and the returned tree has no leaf of value `target`. Prove it by induction on height. The children are pruned correctly by hypothesis. If `u` still has a child, `u` is not a leaf and stays. If both children vanished, `u` is a leaf in the pruned tree, and it is removed exactly when its value is the target - matching one more round of the process. Its removal may make the parent a target leaf, but the parent's own frame checks that after this call returns. The cascade is therefore handled bottom-up, and the root itself may end up null.

## Complexity

- **Time:** `O(n)` - each node and edge is visited once.
- **Space:** `O(h)` for the recursion stack, `O(n)` worst case for a chain.

## Edge cases

- Root deleted: the result is the empty tree.
- Target absent: the tree is unchanged.
- Target-valued internal node: kept, as in example 2 where the root `3` has a surviving descendant.
- A chain of target values: everything is deleted.
- `[1,2,null,2,null,2]` with target `2` collapses to `[1]`.
- Depth up to 3000, which stays within normal stack limits.
