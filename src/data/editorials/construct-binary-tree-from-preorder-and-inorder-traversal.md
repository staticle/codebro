Given `preorder` and `inorder` traversals of the same binary tree with unique values, rebuild the tree. Preorder visits root, left subtree, right subtree; inorder visits left subtree, root, right subtree. Up to 3000 nodes.

The naive trap is searching for each root in `inorder` with a linear scan and slicing both arrays per call. That is `O(n)` work per node - `O(n^2)` overall - with extra copies at every level. The values being unique is the permission slip for a hash map from value to its inorder index, which makes each split `O(1)`.

## The key observation

The first element of any preorder segment is its root. In inorder that root sits at index `k`: everything before `k` is the left subtree, everything after is the right subtree. So the left subtree has `k - j` nodes, and in preorder it occupies exactly the next `k - j` positions after the root; the remainder is the right subtree.

## Approach

1. Build `index` mapping each inorder value to its position.
2. Define `dfs(i, j, n)`: build the subtree whose preorder segment starts at `i`, inorder segment starts at `j`, and size is `n`.
3. If `n == 0`, return null.
4. `v = preorder[i]`, `k = index[v]`, `leftSize = k - j`.
5. Left child: `dfs(i + 1, j, leftSize)`.
6. Right child: `dfs(i + 1 + leftSize, k + 1, n - 1 - leftSize)`.
7. Return a node holding `v` with both children attached.
8. The answer is `dfs(0, 0, preorder.length)`.

```text
index = {value: position in inorder}
dfs(i, j, n):
    if n == 0: return null
    v = preorder[i]
    k = index[v]
    leftSize = k - j
    left = dfs(i + 1, j, leftSize)
    right = dfs(i + 1 + leftSize, k + 1, n - 1 - leftSize)
    return Node(v, left, right)
return dfs(0, 0, len(preorder))
```

Invariant: `dfs(i, j, n)` returns the unique tree whose preorder segment starting at `i` and inorder segment starting at `j` both have length `n`. The root must be `preorder[i]`, and uniqueness makes its inorder index `k` well-defined. Inorder forces the left subtree to be the `k - j` values before `k`, and preorder places exactly those values immediately after the root, so the remaining `n - 1 - (k - j)` form the right subtree. By induction both recursive calls return the correct subtrees, and attaching them to the root reconstructs the tree.

## Complexity

- **Time:** `O(n)` - the map lookup is `O(1)` and each call creates exactly one node.
- **Space:** `O(n)` for the index map, plus `O(n)` recursion depth in the worst case (a completely skewed tree).

## Edge cases

- Single element: one leaf.
- Fully skewed shapes: `leftSize` is `0` or `n - 1` at every step; the index arithmetic still holds.
- Negative values: the map is keyed by value, not position, so signs are irrelevant.
- Duplicate values are excluded by the constraints, which is what keeps the reconstruction unique.
