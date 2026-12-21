Given a binary tree of digits and an array `arr`, decide whether `arr` appears as the values along a path from the root down to a leaf - the entire array, starting at the root, ending exactly at a leaf.

The naive traps are subtle: finding `arr` anywhere in the tree rather than on a root-to-leaf path, or accepting a matching path that ends at an internal node. The third example shows the difference - `0 -> 1 -> 1` exists as a path, but it does not end at a leaf, so it is not a valid sequence. The array must also be consumed exactly: a path shorter than `arr` cannot match, and a path that reaches a leaf before `arr` ends is invalid.

## Approach

A depth-first search that walks the tree and the array together:

1. If the node is null or its value differs from `arr[u]`, this subtree cannot continue the sequence - return false.
2. If `u` is the last index, the sequence is complete, so return true only if the node is a leaf (`left` and `right` both null).
3. Otherwise try the left and right children with `u + 1`, returning true if either succeeds.

```text
dfs(node, u):
    if node is null or node.val != arr[u]: return false
    if u == len(arr) - 1: return node.left is null and node.right is null
    return dfs(node.left, u + 1) or dfs(node.right, u + 1)
return dfs(root, 0)
```

`dfs(node, u)` returns true exactly when the subtree rooted at `node` contains a path starting at `node`, matching `arr[u..]` element for element, and ending at a leaf with no array elements left over. The proof is induction on the number of remaining elements: the base case is the last element, where matching is necessary and the leaf condition is exactly "the path ends and the array ends together". For the step case, any valid path must match `node` and then continue in one of the two children, which the disjunction explores; conversely a true child result extends to a valid path through `node`. Since a valid sequence must start at the root, the answer is the call with `u = 0`. Mismatched values, missing nodes and early leaves all return false along the way.

## Complexity

- **Time:** $O(n)$ - a node at depth $u$ is only examined while matching `arr[u]`, and each node is reached through one parent path, so work is bounded by the node count. The short-circuiting `or` prunes most subtrees when the array diverges early.
- **Space:** $O(h)$ recursion stack for tree height $h$, at most $O(n)$.

## Edge cases

- Empty tree: the first check returns false immediately.
- Single-node tree with `arr = [root.val]`: the node is a leaf and the array is exhausted, so true.
- `arr` longer than any root-to-leaf path: recursion runs off the leaves into null children and returns false.
- `arr` ends at an internal node (example 3): the leaf check rejects it.
- Root value mismatch: rejected at the first call.
- Values are single digits including 0: matching treats them as array entries, so leading zeros are fine.
- A matching path in one subtree while the other diverges: the disjunction returns true from the valid side.
