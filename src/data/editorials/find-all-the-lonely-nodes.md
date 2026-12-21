In a binary tree, a node is **lonely** when it is the only child of its parent; the root is never lonely because it has no parent. Return the values of all lonely nodes in any order. The tree has at most 1000 nodes, so any traversal works. The naive traps are judging nodes by level or by value - loneliness is purely the property of a parent having exactly one non-null child - or missing that a node with a sibling is never lonely even when the sibling's subtree is empty.

## Approach

Walk every node once and, at each node, compare its two children:

1. If both children are null, there is nothing lonely below this node; the recursion still ends cleanly.
2. If exactly one child is non-null, append that child's value.
3. Recurse into both children.

```text
getLonelyNodes(root):
    ans = []
    dfs(node):
        if node == null: return
        if node.left == null and node.right != null: ans.append(node.right.val)
        if node.right == null and node.left != null: ans.append(node.left.val)
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    return ans
```

Each non-root node has exactly one parent, and it is lonely exactly when that parent has one child. The DFS visits every parent once and appends precisely its sole child, so every lonely node is appended once and no other node is ever appended. The root is only ever examined as a parent, never as a child, so it cannot enter the answer. The traversal is pre-order, which satisfies the "any order" requirement.

## Complexity

- **Time:** `O(n)` - each node is visited once and does constant work.
- **Space:** `O(h)` for the recursion stack, where `h` is the height (`O(n)` worst case for a chain), plus `O(n)` for the output.

## Edge cases

- A single node: no children, answer `[]`.
- A perfect tree: every parent has two children, answer `[]`.
- A chain: every node except the root is lonely.
- Only left children or only right children: both cases are handled symmetrically.
- Values need not be unique, so the answer can repeat a value.
- Depth up to 1000 is well within a normal recursion limit.
