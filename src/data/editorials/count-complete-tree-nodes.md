Count every node of a complete binary tree. Completeness means every level except possibly the last is full, and the last level is packed to the left, so a tree of height $h$ has between $2^h$ and $2^{h+1}-1$ nodes - the count is always close to a power of two. The constraint that matters is the statement's explicit request for better than $O(n)$: a blind traversal answers the question but ignores the guarantee that makes it interesting. The naive trap is treating the tree as arbitrary, or trying to count the last level by index without handling the fact that it may be only partially filled.

## Approach

The reference solution takes the direct postorder count. An empty subtree has no nodes, so it returns zero. Any non-empty tree is its root plus its left subtree plus its right subtree, disjointly, so the recursion returns one plus both recursive counts. Children are counted before the parent is added on the way back up.

```text
count(root):
    if root is null:
        return 0
    return 1 + count(root.left) + count(root.right)
```

Why is this exact? By structural induction: the empty tree has zero nodes, and for a non-empty tree the root together with its two disjoint subtrees is the whole tree, so adding one to the two correct subtree counts gives the correct total. Every node is visited exactly once, so the recursion terminates and returns the true size.

## Complexity

- **Time:** $O(n)$ - one constant-time visit per node.
- **Space:** $O(h)$ for the recursion stack, which is $O(\log n)$ here because a complete tree has logarithmic height.

The completeness guarantee enables something better than the reference: compute the leftmost height of each child. If the two heights are equal, the left subtree is perfect with $2^{h}-1$ nodes, and only the right subtree needs recursion; otherwise the right subtree is perfect and only the left does. Each call computes heights in $O(\log n)$ and descends one level, for $O(\log^2 n)$ time.

## Edge cases

- Empty tree: returns `0`.
- Single node: `1 + 0 + 0 = 1`.
- A perfect tree (last level full): counted exactly, no special case.
- Last level with one node: all imbalance is on the left path; the recursion is insensitive to shape.
- Node values never matter, only the links.
