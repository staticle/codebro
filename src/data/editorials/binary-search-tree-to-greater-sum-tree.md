Every key of a BST is replaced by itself plus the sum of all keys greater than it. The tree has at most 100 nodes, so anything polynomial fits, but the trap is per-node work: for each node, searching its right subtree and ancestors is `O(n log n)` on a balanced tree and `O(n^2)` on a chain, and flattening to a sorted array then rebuilding is extra space and extra passes for no reason.

## The key observation

An in-order traversal of a BST visits keys in ascending order, so a reverse in-order traversal - right subtree, node, left subtree - visits them in descending order. A running total accumulated during that walk therefore holds exactly the sum of all keys greater than the current one at the moment the current node is processed.

## Approach

- Keep one integer `s`, initially 0.
- `visit(node)`: return on null; recurse into `node.right`; add `node.val` to `s`; store `s` back into `node.val`; recurse into `node.left`.
- Call `visit(root)` and return `root`; the conversion is done in place.

```text
s = 0
visit(node):
    if node is null: return
    visit(node.right)
    s = s + node.val
    node.val = s
    visit(node.left)
visit(root)
return root
```

The invariant is that when `visit(node)` finishes with a node, `s` equals the sum of the original values of every node visited so far. Reverse in-order visits all nodes in decreasing key order, so before a node is handled, everything already visited has a strictly greater key: its whole right subtree, plus ancestors from which the traversal descended left. Adding the node's own value and writing `s` into it therefore produces exactly "original key plus sum of greater keys". Left-subtree nodes are handled afterwards, when `s` already includes this node and all larger keys, so the same argument applies inductively.

Mutating values in place is safe because each original value is read exactly once, at the start of its node's step, and immediately folded into `s`; no later step needs it again.

## Complexity

- **Time:** `O(n)` - every node is visited once, with constant work per visit.
- **Space:** `O(h)` for the recursion stack, where `h` is the tree height; `h` can be `n` for a skewed tree, but the constraint caps `n` at 100.

## Edge cases

- A single node: `s` becomes its value, so it is unchanged.
- A right-leaning chain: each node keeps its value plus everything to its right, so the root stays the same and lower nodes grow.
- A left-leaning chain: every node ends up with the total sum.
- Nodes with value `0`: `s` does not change and the stored value is the sum of greater keys, as required.
- A root with an empty left subtree: nothing follows the root, which is fine.
