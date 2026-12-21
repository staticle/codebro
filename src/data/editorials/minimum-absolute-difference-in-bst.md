Given the root of a binary search tree, return the smallest absolute difference between any two node values. The tree has up to 10,000 nodes; comparing every pair is quadratic and wasteful. The BST ordering is the whole point: an inorder traversal visits values in sorted order, and in a sorted sequence the closest pair is always adjacent - so we only need to compare consecutive values as they are visited.

## Approach

Run a recursive inorder traversal carrying two pieces of state:

- `pre`: the value of the previously visited node, initialized to a sentinel `-inf`.
- `ans`: the best difference so far, initialized to `+inf`.

At each node: recurse left, then compute `node.val - pre`, update `ans`, set `pre = node.val`, and recurse right. Because inorder yields nondecreasing values, the difference is never negative; the sentinel makes the first comparison huge and harmless.

```text
ans = +inf
pre = -inf

dfs(node):
    if node is null:
        return
    dfs(node.left)
    ans = min(ans, node.val - pre)
    pre = node.val
    dfs(node.right)

dfs(root)
return ans
```

Correctness: inorder of a BST produces the node values in sorted order, so `pre` always holds the predecessor of the current value in that order, and after the traversal `ans` is the minimum over all adjacent pairs. That is also the global minimum over all pairs: for any two values `x < y`, `y - x` is the sum of the adjacent gaps between them, hence at least as large as the smallest adjacent gap. The closest pair overall is therefore an adjacent pair, and the traversal examines all of them.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height - `O(log n)` when balanced, but `O(n)` for a completely skewed tree.

## Edge cases

- Only two nodes: their difference.
- A skewed tree (all left or all right children): still correct, but recursion depth reaches `n`, which can overflow the stack in some languages - an iterative inorder avoids that.
- Duplicate values, if they ever occur: the difference becomes `0`, the correct minimum.
- The first node compared against the sentinel: the huge difference never lowers `ans` below a real candidate.
- Values up to 10^5: differences fit easily in 32-bit integers; the sentinel `1 << 30` is chosen to stay inside `int` in languages like Java.
