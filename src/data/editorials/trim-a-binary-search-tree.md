Given the root of a binary search tree and bounds `[low, high]`, delete every node outside the range while keeping the relative structure of the survivors: a kept node's descendant must remain its descendant. The naive trap is to flatten the tree, filter the values and rebuild - even a balanced rebuild changes the ancestor relationships, and the problem guarantees a unique answer. Because the input is a BST, entire subtrees can be discarded at once.

## Approach

Recurse on the subtree root:

- If the node is null, return null.
- If `node.val > high`, the node and its whole right subtree are too large (BST ordering), so return the trimmed left subtree.
- If `node.val < low`, the node and its whole left subtree are too small, so return the trimmed right subtree.
- Otherwise the node survives: trim both children, assign the results, and return the node.

```text
trim(node):
    if node is null: return null
    if node.val > high: return trim(node.left)
    if node.val < low:  return trim(node.right)
    node.left  = trim(node.left)
    node.right = trim(node.right)
    return node
```

The proof is by induction on the subtree height. In the first two cases, BST ordering guarantees that every node in the discarded subtree violates the same bound, so skipping it loses nothing, and the returned subtree is exactly the trimmed version of the side that may still contain valid nodes. In the last case the root is inside the range and stays, while both children are trimmed recursively; since each kept node remains attached under its original ancestors, the relative structure is preserved. Every in-range node is kept and every out-of-range node removed, which matches the unique answer.

## Complexity

- **Time:** `O(n)` - each node is visited at most once, and discarded subtrees are skipped entirely.
- **Space:** `O(h)` recursion depth, up to `O(n)` for a skewed tree.

## Edge cases

- `root = null`: returns null.
- `low == high`: only nodes with exactly that value survive.
- All values below `low` (or above `high`): the result is empty.
- The root itself is out of range: the new root is found deeper in one subtree.
- Node values are unique, so there are no tie decisions.
- `0` is a legal value, so compare against `null` explicitly rather than testing truthiness.
