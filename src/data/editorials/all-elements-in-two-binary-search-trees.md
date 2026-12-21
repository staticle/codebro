Two binary search trees with up to 5000 nodes each must be flattened into one ascending list of all values. The naive trap is to collect every value and sort: `O(N log N)` ignores the strongest fact in the input - each tree is already a BST, so its inorder traversal is sorted. A second trap is inserting one tree into the other, which mutates the input and can degrade to a chain.

## Approach

- Inorder-DFS each tree into its own list: recurse left, append the node value, recurse right.
- Merge the two sorted lists with two pointers, always taking the smaller front value (`<=` for ties), then drain whichever list remains.
- Return the merged list.

The Java reference implements this with a `dfs` helper and the standard merge loop.

```text
a = inorder(root1)
b = inorder(root2)
ans = []
i = 0, j = 0
while i < len(a) and j < len(b):
    if a[i] <= b[j]:
        ans.append(a[i]); i += 1
    else:
        ans.append(b[j]); j += 1
append a[i:] and b[j:] to ans
return ans
```

Inorder traversal of a BST visits keys in ascending order - the left subtree is smaller, then the node, then the right subtree - so `a` and `b` are sorted. At every merge step the smallest unmerged value is the smaller of the two current fronts, so taking it is optimal; the final drains finish the ordering. Every node appears exactly once in one of the lists, so the result is a sorted permutation of all values.

## Complexity

- **Time:** `O(m + n)` - each node is visited once in traversal and once in merging.
- **Space:** `O(m + n)` for the two lists and the answer, plus `O(h)` recursion stack for the traversals.

## Edge cases

- Both trees empty: both lists are empty and the merge returns `[]`.
- One tree empty: the merge drains the other list, returning its inorder.
- Duplicate values across trees: `<=` keeps both copies, so `[1,1,8,8]` is produced correctly.
- Negative values: ordinary numeric ordering, no special case.
- A skewed tree: traversal is still correct, though recursion depth can reach the node count.
- Single-node trees: each list has one element and the merge orders them.
