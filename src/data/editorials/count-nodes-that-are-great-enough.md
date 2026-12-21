A node is great enough if its subtree has at least `k` nodes and its value is greater than the value of at least `k` nodes in that subtree. `k <= 10` and the tree has at most `10^4` nodes. The naive traps are: gathering every subtree's values into a list (quadratic in the worst case), sorting each subtree, or comparing against the `k`-th largest value instead of the `k`-th smallest. "Greater than at least `k` nodes" is a statement about the small end of the subtree.

## The key observation

A node is great enough iff its subtree has at least `k` nodes and `node.val` is strictly greater than the `k`-th smallest value in its subtree. Because `k <= 10`, no subtree needs more than its `k` smallest values - everything else is irrelevant. A max-heap capped at `k` elements holds exactly those, with its top equal to the `k`-th smallest.

## Approach

Post-order DFS returning a capped max-heap.

1. `null` returns an empty heap.
2. Recurse into both children; merge the right heap into the left one, popping whenever the size exceeds `k`.
3. If the heap has exactly `k` elements and its top is less than `node.val`, count the node.
4. Push `node.val`, trim to `k`, and return the heap.

```text
countGreatEnoughNodes(root, k):
    ans = 0
    dfs(node):
        if node is null:
            return empty max-heap
        h = dfs(node.left)
        for v in dfs(node.right):
            push v into h
            if size(h) > k:
                pop h
        if size(h) == k and top(h) < node.val:
            ans += 1
        push node.val into h
        if size(h) > k:
            pop h
        return h
    dfs(root)
    return ans
```

The invariant is that `dfs(node)` returns a max-heap containing the `min(k, size(subtree))` smallest values of the subtree. For a leaf it is just `{val}`. For an inner node, merging the children's heaps yields the smallest values of both subtrees combined; trimming to `k` leaves exactly the `k` smallest, and the top is the largest of them - the `k`-th smallest overall. The heap has `k` elements exactly when the subtree has at least `k` nodes, and `top < node.val` exactly when at least `k` subtree nodes are strictly smaller, so the test counts exactly the great enough nodes. Pushing the node's own value and trimming restores the invariant for the parent.

## Complexity

- **Time:** `O(n k log k)` - each node merges at most `k` heap entries with `O(log k)` pushes.
- **Space:** `O(n k)` worst case for the heaps held on the recursion stack (`O(k)` per level).

## Edge cases

- `k = 1`: a node is great iff at least one descendant value is strictly smaller.
- A single node: no value is smaller than itself - never great, even for `k = 1`.
- Duplicates: equal values are not "smaller"; the strict comparison `top < node.val` handles ties correctly.
- Skewed tree: heaps stay size `k`, but recursion depth reaches `n`.
- `k` larger than the subtree: the heap is smaller than `k`, so the node is never counted.
- `k` larger than the whole tree: answer 0.
